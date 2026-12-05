// Supabase Edge Function: booking-transition
// Enforces role-based booking lifecycle transitions, logs audit history, and dispatches FCM/APNs alerts.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_TRANSITIONS: Record<string, Array<{ next: string; roles: string[]; serviceTypes?: string[] }>> = {
  request_submitted: [
    { next: "driver_assigned", roles: ["admin"] },
    { next: "cancelled", roles: ["customer", "admin"] }
  ],
  driver_assigned: [
    { next: "driver_accepted", roles: ["driver"] },
    { next: "request_submitted", roles: ["driver", "admin"] },
    { next: "driver_assigned", roles: ["admin"] },
    { next: "cancelled", roles: ["customer", "admin"] }
  ],
  driver_accepted: [
    { next: "driver_on_the_way", roles: ["driver"] },
    { next: "driver_assigned", roles: ["admin"] },
    { next: "cancelled", roles: ["customer", "admin"] }
  ],
  driver_on_the_way: [
    { next: "driver_arrived", roles: ["driver"] },
    { next: "cancelled", roles: ["admin"] }
  ],
  driver_arrived: [
    { next: "vehicle_collected", roles: ["driver"], serviceTypes: ["showroom_delivery"] },
    { next: "trip_started", roles: ["driver"], serviceTypes: ["driver_for_my_car"] },
    { next: "cancelled", roles: ["admin"] }
  ],
  vehicle_collected: [
    { next: "trip_started", roles: ["driver"], serviceTypes: ["showroom_delivery"] }
  ],
  trip_started: [{ next: "trip_completed", roles: ["driver"] }],
  trip_completed: [],
  cancelled: []
};

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } }
  });
  const adminClient = createClient(supabaseUrl, serviceKey);

  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) {
    return new Response(JSON.stringify({ error: "Invalid session" }), { status: 401 });
  }

  const { bookingId, nextStatus, driverId, note, handoverNotes } = await req.json();

  const { data: profile } = await adminClient
    .from("profiles")
    .select("id, role")
    .eq("id", userData.user.id)
    .single();

  const { data: booking } = await adminClient
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .single();

  if (!profile || !booking) {
    return new Response(JSON.stringify({ error: "Booking or profile not found" }), { status: 404 });
  }

  const rules = ALLOWED_TRANSITIONS[booking.status] ?? [];
  const valid = rules.some(
    (r) =>
      r.next === nextStatus &&
      r.roles.includes(profile.role) &&
      (!r.serviceTypes || r.serviceTypes.includes(booking.service_type))
  );

  if (!valid) {
    return new Response(
      JSON.stringify({ error: `Transition ${booking.status} -> ${nextStatus} not permitted for ${profile.role}` }),
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === "driver_assigned" && driverId) {
    updates.driver_id = driverId;
    updates.assigned_at = new Date().toISOString();
  }
  if (nextStatus === "request_submitted" && profile.role === "driver") {
    updates.driver_id = null;
  }
  if (nextStatus === "trip_started") updates.started_at = new Date().toISOString();
  if (nextStatus === "trip_completed") {
    updates.completed_at = new Date().toISOString();
    if (handoverNotes) updates.handover_notes = handoverNotes;
  }
  if (nextStatus === "cancelled") {
    updates.cancelled_at = new Date().toISOString();
    updates.cancelled_by = profile.id;
    if (note) updates.cancellation_reason = note;
  }

  const { error: updateErr } = await adminClient.from("bookings").update(updates).eq("id", bookingId);
  if (updateErr) {
    return new Response(JSON.stringify({ error: updateErr.message }), { status: 500 });
  }

  await adminClient.from("booking_status_history").insert({
    booking_id: bookingId,
    from_status: booking.status,
    to_status: nextStatus,
    changed_by: profile.id,
    changed_by_role: profile.role,
    note: note ?? null
  });

  // TODO: Dispatch FCM HTTP v1 push notification to customer/driver device_tokens

  return new Response(JSON.stringify({ ok: true, status: nextStatus }), {
    headers: { "Content-Type": "application/json" }
  });
});
