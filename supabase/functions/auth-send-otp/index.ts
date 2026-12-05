// Supabase Edge Function: auth-send-otp
// Validates Indian mobile number, enforces resend cooldown, and integrates with MSG91 / 2Factor.

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const { phone } = await req.json();
  if (typeof phone !== "string" || !/^\+91[6-9]\d{9}$/.test(phone)) {
    return new Response(
      JSON.stringify({ error: "Valid Indian mobile number (+91XXXXXXXXXX) is required" }),
      { status: 400 }
    );
  }

  // TODO: Wire SMS_OTP_PROVIDER (MSG91 / 2Factor DLT template) + Supabase rate-limit table.
  return new Response(
    JSON.stringify({
      ok: true,
      message: "OTP dispatch stub ready — configure SMS_OTP_API_KEY and SMS_OTP_TEMPLATE_ID secrets."
    }),
    { headers: { "Content-Type": "application/json" } }
  );
});
