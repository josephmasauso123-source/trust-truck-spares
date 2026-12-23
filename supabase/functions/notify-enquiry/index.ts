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

  const brevoKey = Deno.env.get("BREVO_API_KEY");
  const fromEmail = Deno.env.get("ENQUIRY_FROM_EMAIL");
  const fromName = Deno.env.get("ENQUIRY_FROM_NAME") || "Trust Truck Spares Limited";
  if (!brevoKey || !fromEmail) {
    return new Response(JSON.stringify({ error: "Brevo email service is not configured" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }

  const sendBrevoEmail = async (message: Record<string, unknown>) => {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": brevoKey,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        sender: { email: fromEmail, name: fromName },
        ...message
      })
    });
    const result = await response.json().catch(() => ({}));
    return { response, result };
  };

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

    const adminMessage: Record<string, unknown> = {
      to: [{ email: recipient }],
      subject: "New website enquiry: " + customerName,
      htmlContent: html,
      textContent: textBody
    };
    if (customerEmail && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(customerEmail)) {
      adminMessage.replyTo = { email: customerEmail };
    }

    const { response, result } = await sendBrevoEmail(adminMessage);
    if (!response.ok) {
      console.error("Brevo admin notification failed:", response.status, result);
      return new Response(JSON.stringify({ error: "Brevo rejected the admin notification" }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    let customerConfirmationSent = false;
    let customerConfirmationId: string | null = null;
    if (customerEmail && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(customerEmail)) {
      const confirmationHtml = `
        <h2>Thank you for contacting Trust Truck Spares</h2>
        <p>Hello ${escapeHtml(customerName)},</p>
        <p>We have received your enquiry and our team will get back to you as soon as possible.</p>
        <p><strong>Enquiry details</strong></p>
        <p>Product: ${escapeHtml(productName)}</p>
        <p>Message: ${escapeHtml(message || "No additional message")}</p>
        <p>For urgent assistance, please contact our team directly.</p>
        <p>Trust Truck Spares Limited</p>
      `;
      const { response: confirmationResponse, result: confirmationResult } = await sendBrevoEmail({
        to: [{ email: customerEmail, name: customerName }],
        subject: "We received your enquiry | Trust Truck Spares",
        htmlContent: confirmationHtml,
        textContent: [
          "Thank you for contacting Trust Truck Spares.",
          "Hello " + customerName + ",",
          "We have received your enquiry and our team will get back to you as soon as possible.",
          "Product: " + productName,
          "Message: " + (message || "No additional message"),
          "Trust Truck Spares Limited"
        ].join("\\n")
      });
      if (confirmationResponse.ok) {
        customerConfirmationSent = true;
        customerConfirmationId = confirmationResult.messageId ?? null;
      } else {
        console.error("Brevo customer confirmation failed:", confirmationResponse.status, confirmationResult);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      admin_email_id: result.messageId ?? null,
      customer_confirmation_sent: customerConfirmationSent,
      customer_confirmation_id: customerConfirmationId
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("Enquiry notification failed:", error);
    return new Response(JSON.stringify({ error: "Could not send enquiry notification" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
