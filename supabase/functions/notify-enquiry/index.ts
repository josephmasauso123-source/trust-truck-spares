const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-enquiry-webhook-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const escapeHtml = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char] as string));

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }

  const expectedSecret = Deno.env.get("ENQUIRY_WEBHOOK_SECRET");
  const suppliedSecret = request.headers.get("x-enquiry-webhook-secret");
  if (!expectedSecret || !suppliedSecret || suppliedSecret !== expectedSecret) {
    return new Response(JSON.stringify({ error: "Unauthorized webhook" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("ENQUIRY_FROM_EMAIL");
  if (!resendKey || !fromEmail) {
    return new Response(JSON.stringify({ error: "Email service is not configured" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }

  try {
    const payload = await request.json();
    const record = payload?.record ?? {};
    const recipient = String(payload?.recipient_email ?? "").trim();
    if (payload?.type !== "INSERT" || payload?.table !== "tts_enquiries" ||
        !recipient || !record.customer_name || !record.phone) {
      return new Response(JSON.stringify({ error: "Invalid enquiry payload" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const customerName = String(record.customer_name);
    const phone = String(record.phone);
    const customerEmail = String(record.email ?? "");
    const message = String(record.message ?? "");
    const productName = String(payload.product_name ?? "Not specified");
    const html = `
      <h2>New Trust Truck Spares enquiry</h2>
      <p><strong>Customer:</strong> ${escapeHtml(customerName)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(customerEmail || "Not provided")}</p>
      <p><strong>Product:</strong> ${escapeHtml(productName)}</p>
      <p><strong>Message:</strong><br>${escapeHtml(message || "No additional message")}</p>
      <p><small>Enquiry ID: ${escapeHtml(record.id)}</small></p>
    `;
    const textBody = [
      "New Trust Truck Spares enquiry",
      "Customer: " + customerName,
      "Phone: " + phone,
      "Email: " + (customerEmail || "Not provided"),
      "Product: " + productName,
      "Message: " + (message || "No additional message"),
      "Enquiry ID: " + String(record.id ?? "")
    ].join("\n");

    const emailPayload: Record<string, unknown> = {
      from: fromEmail,
      to: [recipient],
      subject: "New website enquiry: " + customerName,
      html,
      text: textBody
    };
    if (customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      emailPayload.reply_to = customerEmail;
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + resendKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(emailPayload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Resend email request failed:", response.status, result);
      return new Response(JSON.stringify({ error: "Email provider rejected the notification" }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ success: true, email_id: result.id ?? null }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Enquiry notification failed:", error);
    return new Response(JSON.stringify({ error: "Could not send enquiry notification" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
