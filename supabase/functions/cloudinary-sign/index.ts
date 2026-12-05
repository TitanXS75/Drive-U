// Supabase Edge Function: cloudinary-sign
// Issues short-lived signed upload params for vehicle collection/delivery photos.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function sha1Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } }
  });
  const adminClient = createClient(supabaseUrl, serviceKey);

  const { data: userData } = await userClient.auth.getUser();
  if (!userData.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const { bookingId, stage } = await req.json();
  if (!bookingId || !["collection", "delivery"].includes(stage)) {
    return new Response(JSON.stringify({ error: "Invalid bookingId or stage" }), { status: 400 });
  }

  const { data: booking } = await adminClient
    .from("bookings")
    .select("id, driver_id")
    .eq("id", bookingId)
    .single();

  if (!booking || booking.driver_id !== userData.user.id) {
    return new Response(JSON.stringify({ error: "Forbidden for this booking" }), { status: 403 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `drivepro/bookings/${bookingId}/${stage}`;
  const apiSecret = Deno.env.get("CLOUDINARY_API_SECRET") ?? "";
  const apiKey = Deno.env.get("CLOUDINARY_API_KEY") ?? "";
  const cloudName = Deno.env.get("EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME") ?? "";

  const signature = await sha1Hex(`folder=${folder}&timestamp=${timestamp}${apiSecret}`);

  return new Response(
    JSON.stringify({ cloudName, apiKey, folder, timestamp, signature }),
    { headers: { "Content-Type": "application/json" } }
  );
});
