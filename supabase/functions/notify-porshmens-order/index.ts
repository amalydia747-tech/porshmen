import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const DEFAULT_OWNER_SMS_PHONE = "233553241877";
const DEFAULT_OWNER_EMAIL = "support@porshmensperfume.com";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
}

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeGhanaSmsPhone(raw: string): string {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("233") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return "233" + digits.slice(1);
  if (digits.length === 9) return "233" + digits;
  return digits.length >= 10 ? digits : "";
}

async function sendArkeselSms(recipients: string[], message: string) {
  const apiKey = Deno.env.get("ARKESEL_API_KEY");
  if (!apiKey) {
    return { ok: false, skipped: true, reason: "ARKESEL_API_KEY not set in Supabase Secrets" };
  }
  const sender = (Deno.env.get("ARKESEL_SENDER_ID") || "Porshmens").trim();
  const cleanRecipients = Array.from(
    new Set(recipients.map(normalizeGhanaSmsPhone).filter((p) => p.length >= 10))
  );
  if (cleanRecipients.length === 0) {
    return { ok: false, skipped: true, reason: "No valid phone number" };
  }

  try {
    const res = await fetch("https://sms.arkesel.com/api/v2/sms/send", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender,
        message,
        recipients: cleanRecipients,
      }),
    });
    const out = await res.json().catch(() => ({}));
    return {
      ok: res.ok && out?.status === "success",
      httpStatus: res.status,
      sender,
      recipients: cleanRecipients,
      out,
    };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

async function sendResendEmail(to: string, subject: string, html: string, text: string) {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!resendKey) return { ok: false, skipped: true, reason: "RESEND_API_KEY not set" };
  if (!to || !to.includes("@")) return { ok: false, skipped: true, reason: "No valid email" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Porshmens Perfume <orders@porshmensperfume.com>",
        to: [to],
        reply_to: DEFAULT_OWNER_EMAIL,
        subject,
        html,
        text,
      }),
    });
    const out = await res.json().catch(() => ({}));
    return { ok: res.ok, httpStatus: res.status, out };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

const STATUS_LABELS: Record<string, string> = {
  new: "Order Received",
  paid: "Payment Confirmed",
  packed: "Packed & Ready for Delivery",
  delivered: "Delivered — Thank You!",
  cancelled: "Order Cancelled",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return jsonResponse({ ok: false, error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const ownerPhone = (Deno.env.get("OWNER_SMS_PHONE") || DEFAULT_OWNER_SMS_PHONE).trim();
    const ownerEmailAddr = (Deno.env.get("OWNER_NOTIFY_EMAIL") || DEFAULT_OWNER_EMAIL).trim();
    const eventType = String(body?.event_type || body?.order_type || "new_order");

    // 1. LIVE ARKESEL SMS TEST
    if (eventType === "test_sms") {
      const targetPhone = String(body?.phone || ownerPhone);
      const smsRes = await sendArkeselSms(
        [targetPhone],
        "Porshmens Perfume: Live Arkesel SMS test succeeded! Your order & delivery alerts on porshmensperfume.com are active."
      );
      return jsonResponse({ ok: Boolean(smsRes.ok), sms: smsRes });
    }

    // 1B. DEVELOPER CODE / DATABASE / PAYMENT ERROR ALERT (Email + Optional Telegram Instant Push)
    if (eventType === "dev_error") {
      const devEmail = (Deno.env.get("DEV_ALERT_EMAIL") || ownerEmailAddr).trim();
      const tgToken = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
      const tgChat = (Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();
      const site = String(body?.site || "porshmensperfume.com");
      const source = String(body?.source || "runtime");
      const errMsg = String(body?.message || "Unknown error");
      const errUrl = String(body?.url || "");
      const errStack = String(body?.stack || "");
      const errCtx = body?.context ? JSON.stringify(body.context).slice(0, 600) : "";

      const textSummary = `[DEV ALERT · ${site}]\nSource: ${source}\nError: ${errMsg}\nURL: ${errUrl}\nContext: ${errCtx}`;

      const [emailRes, tgRes] = await Promise.all([
        sendResendEmail(
          devEmail,
          `[DEV ERROR · ${site}] ${source}: ${errMsg.slice(0, 80)}`,
          `<div style="font-family:monospace;max-width:640px;margin:0 auto;border:1px solid #fecaca;border-top:5px solid #EF232A;padding:20px;background:#ffffff;">
            <p style="margin:0;font-size:11px;font-weight:700;color:#EF232A;text-transform:uppercase;">Developer Error Alert · ${esc(site)}</p>
            <h2 style="margin:8px 0 12px 0;font-size:18px;color:#111827;">${esc(source)}</h2>
            <p style="background:#FEF2F2;border:1px solid #FECACA;padding:12px;color:#991B1B;font-size:13px;">${esc(errMsg)}</p>
            <p style="font-size:12px;color:#374151;"><strong>URL:</strong> ${esc(errUrl)}<br/><strong>Time:</strong> ${esc(body?.timestamp || new Date().toISOString())}</p>
            ${errCtx ? `<p style="font-size:12px;color:#374151;"><strong>Context:</strong> ${esc(errCtx)}</p>` : ""}
            ${errStack ? `<pre style="background:#F3F4F6;padding:12px;font-size:11px;overflow:auto;white-space:pre-wrap;">${esc(errStack)}</pre>` : ""}
          </div>`,
          textSummary
        ),
        tgToken && tgChat
          ? fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chat_id: tgChat, text: textSummary.slice(0, 3500) }),
            })
              .then((r) => ({ ok: r.ok, status: r.status }))
              .catch((e) => ({ ok: false, error: String(e) }))
          : Promise.resolve({ skipped: true }),
      ]);

      return jsonResponse({ ok: true, emailRes, tgRes });
    }

    // 2. NEW CUSTOMER REVIEW NOTIFICATION
    if (eventType === "review" || body?.order_type === "review") {
      const reviewer = String(body?.customer_name || "A Customer");
      const msg = `Porshmens Alert: New review from ${reviewer} waiting for approval at porshmensperfume.com/admin`;
      const [ownerSms, ownerEmail] = await Promise.all([
        sendArkeselSms([ownerPhone], msg),
        sendResendEmail(
          ownerEmailAddr,
          `New Customer Review — ${reviewer}`,
          `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-top:5px solid #D81B60;padding:24px;background:#ffffff;">
            <p style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#E83E8C;margin:0;">Porshmens Perfume · New Review</p>
            <h2 style="color:#1A1115;margin:8px 0 12px 0;">Review from ${esc(reviewer)}</h2>
            <p style="font-size:14px;color:#374151;line-height:1.6;">${esc(body?.delivery_note || "")}</p>
            <p style="font-size:12px;color:#6b7280;margin-top:16px;">Approve it at <a href="https://porshmensperfume.com/admin" style="color:#D81B60;">porshmensperfume.com/admin</a></p>
          </div>`,
          msg
        ),
      ]);
      return jsonResponse({ ok: true, ownerSms, ownerEmail });
    }

    const order = body?.order || body;
    const orderCode = String(order?.order_code || "PP-ORDER");
    const orderType = String(order?.order_type || "retail");
    const customerName = String(order?.customer_name || "Valued Customer");
    const customerPhone = String(order?.customer_phone || "");
    const customerEmail = String(order?.customer_email || "").trim();
    const deliveryZone = String(order?.delivery_zone || "Nationwide Delivery");
    const deliveryNote = String(order?.delivery_note || "");
    const giftNote = String(order?.gift_note || "");
    const totalGhs = Number(order?.total_ghs || 0);
    const paymentStatus = String(order?.payment_status || "unpaid");
    const items = Array.isArray(order?.items) ? order.items : [];

    // 3. ORDER STATUS UPDATE (Sends Arkesel SMS + Email to Customer)
    if (eventType === "status_update") {
      const nextStatus = String(order?.status || "packed");
      const niceStatus = STATUS_LABELS[nextStatus] || nextStatus;

      const customerSmsText = `Porshmens Perfume: Hello ${customerName}, your order ${orderCode} is now "${niceStatus}". Questions? WhatsApp 0553241877.`;

      const [smsRes, emailRes] = await Promise.all([
        customerPhone
          ? sendArkeselSms([customerPhone], customerSmsText)
          : Promise.resolve({ skipped: true }),
        customerEmail && customerEmail.includes("@")
          ? sendResendEmail(
              customerEmail,
              `Order ${orderCode}: ${niceStatus} — Porshmens Perfume`,
              `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-top:5px solid #D81B60;background:#ffffff;">
                <div style="height:4px;background:#EF232A;"></div>
                <div style="padding:24px;">
                  <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#E83E8C;">Porshmens Perfume · Order Update</div>
                  <h2 style="margin:8px 0 12px 0;color:#1A1115;font-size:22px;">${esc(niceStatus)}</h2>
                  <p style="font-size:14px;color:#374151;line-height:1.6;">Hello <strong>${esc(customerName)}</strong>,<br/>Your order <strong>${esc(orderCode)}</strong> is now <strong>${esc(niceStatus)}</strong>.</p>
                  <div style="background:#F9FAFB;border-left:4px solid #E83E8C;padding:12px 14px;margin:16px 0;font-size:13px;color:#1A1115;">
                    <strong>Order Number:</strong> ${esc(orderCode)}<br/>
                    ${totalGhs > 0 ? `<strong>Total:</strong> GHS ${totalGhs.toLocaleString()}<br/>` : ""}
                    <strong>Delivery:</strong> ${esc(deliveryZone)}
                  </div>
                  <p style="font-size:12px;color:#6b7280;">Need help? WhatsApp Portia at <strong>+233 55 324 1877</strong> or reply to <strong>${DEFAULT_OWNER_EMAIL}</strong>.</p>
                </div>
              </div>`,
              customerSmsText
            )
          : Promise.resolve({ skipped: true }),
      ]);

      return jsonResponse({ ok: true, sms: smsRes, email: emailRes });
    }

    // 4. NEW ORDER / SURPRISE BOX / WHOLESALE / RESTOCK ALERT
    const isWholesale = orderType === "wholesale";
    const isBox = orderType === "surprise_box";
    const isRestock = orderType === "restock";
    const isPaid = paymentStatus === "paid";

    const typeLabel = isWholesale
      ? "Wholesale Inquiry"
      : isBox
        ? "Birthday Box Order"
        : isRestock
          ? "Restock Request"
          : isPaid
            ? "PAID Order"
            : "New Order";

    const ownerSmsMsg = isWholesale
      ? `Porshmens Alert: New Wholesale Inquiry ${orderCode} from ${customerName || "Buyer"} (${customerPhone || "WhatsApp"}). ${deliveryNote}. Open porshmensperfume.com/admin`
      : `Porshmens Alert: ${typeLabel} ${orderCode} (GHS ${totalGhs.toLocaleString()}) from ${customerName} (${customerPhone || "WhatsApp"}, ${deliveryZone}). Open porshmensperfume.com/admin`;

    const customerSmsMsg = isWholesale
      ? `Porshmens Perfume: Thank you ${customerName}! We received your wholesale request ${orderCode}. Portia will reply shortly on WhatsApp 0553241877.`
      : isPaid
        ? `Porshmens Perfume: Payment confirmed! Order ${orderCode} (GHS ${totalGhs.toLocaleString()} · PAID) is now being prepared. WhatsApp Portia: 0553241877.`
        : `Porshmens Perfume: Thank you ${customerName}! We received your order ${orderCode} (GHS ${totalGhs.toLocaleString()} · Unpaid / Pay on Delivery). WhatsApp Portia: 0553241877.`;

    const resolveEmailImg = (raw: unknown): string => {
      const s = String(raw || "").trim();
      if (!s) return "";
      if (/^https?:\/\//i.test(s)) return s;
      return `https://porshmensperfume.com${s.startsWith("/") ? s : `/${s}`}`;
    };

    const customerWaDigits = normalizeGhanaSmsPhone(customerPhone);

    const itemsRows = items
      .map((it: any) => {
        const lineAmt = Number(it?.priceGhs || it?.price_ghs || 0) * Number(it?.qty || 1);
        const imgUrl = resolveEmailImg(it?.image || it?.image_url);
        return `<tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;width:62px;vertical-align:middle;">
            ${
              imgUrl
                ? `<img src="${esc(imgUrl)}" alt="${esc(it?.name || "Item")}" width="54" height="54" style="width:54px;height:54px;object-fit:contain;border-radius:8px;border:1px solid #e5e7eb;background:#f9fafb;display:block;" />`
                : `<div style="width:54px;height:54px;border-radius:8px;border:1px solid #e5e7eb;background:#f3f4f6;text-align:center;line-height:54px;font-size:11px;color:#9ca3af;">IMG</div>`
            }
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;color:#1A1115;vertical-align:middle;">
            <strong>${Number(it?.qty || 1)}x</strong> ${esc(it?.name || "Item")}
            ${it?.subtitle ? `<div style="font-size:11px;color:#6b7280;margin-top:2px;">${esc(it.subtitle)}</div>` : ""}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;color:#D81B60;vertical-align:middle;white-space:nowrap;">
            ${lineAmt > 0 ? `GHS ${lineAmt.toLocaleString()}` : "Inquiry"}
          </td>
        </tr>`;
      })
      .join("");

    const ownerHtml = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-top:5px solid #D81B60;background:#ffffff;">
      <div style="height:4px;background:#EF232A;"></div>
      <div style="padding:24px;">
        <div style="display:inline-block;background:${isPaid ? "#047857" : "#EF232A"};color:#ffffff;font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;text-transform:uppercase;">${esc(typeLabel)}</div>
        <h2 style="margin:10px 0 6px 0;color:#1A1115;font-size:22px;">Order ${esc(orderCode)}</h2>
        <div style="background:#FDF2F8;border:1px solid #FBCFE8;padding:12px 14px;margin:12px 0 16px 0;font-size:13px;color:#1A1115;line-height:1.6;">
          <strong>Customer:</strong> ${esc(customerName)} ${customerPhone ? `· ${esc(customerPhone)}` : ""}<br/>
          <strong>Delivery Option:</strong> ${esc(deliveryZone)}<br/>
          <strong>Delivery Location / Address:</strong> ${esc(deliveryNote || "Not specified — confirm with customer")}
        </div>
        ${
          customerWaDigits
            ? `<div style="margin:0 0 16px 0;">
                <a href="tel:+${esc(customerWaDigits)}" style="display:inline-block;background:#1A1115;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:8px 14px;border-radius:999px;margin-right:8px;">Call Customer</a>
                <a href="https://wa.me/${esc(customerWaDigits)}?text=${encodeURIComponent(`Hello ${customerName}, thank you for your Porshmens Perfume order ${orderCode}!`)}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:8px 14px;border-radius:999px;">WhatsApp Customer</a>
              </div>`
            : ""
        }
        ${itemsRows ? `<table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">${itemsRows}</table>` : ""}
        <div style="background:#F9FAFB;border-left:4px solid #D81B60;padding:12px 14px;font-size:15px;font-weight:700;color:#1A1115;">
          ${totalGhs > 0 ? `Order Total: GHS ${totalGhs.toLocaleString()} (${isPaid ? "PAID" : "Pay on Delivery / Pending"})` : "Wholesale / Inquiry Lead"}
        </div>
        ${giftNote ? `<p style="margin:10px 0 0 0;font-size:12px;color:#D81B60;"><strong>Birthday Card Note:</strong> "${esc(giftNote)}"</p>` : ""}
        <p style="margin:16px 0 0 0;font-size:12px;color:#6b7280;">Open Dashboard: <a href="https://porshmensperfume.com/admin" style="color:#D81B60;">porshmensperfume.com/admin</a></p>
      </div>
    </div>`;

    const customerHtml = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-top:5px solid #D81B60;background:#ffffff;">
      <div style="height:4px;background:#EF232A;"></div>
      <div style="padding:24px;">
        <h2 style="margin:0 0 8px 0;color:#1A1115;font-size:22px;">Thank You, ${esc(customerName)}!</h2>
        <p style="margin:0 0 14px 0;font-size:14px;color:#374151;">We received your order <strong>${esc(orderCode)}</strong> at Porshmens Perfume Kumasi.</p>
        ${itemsRows ? `<table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">${itemsRows}</table>` : ""}
        <div style="background:#F9FAFB;border-left:4px solid #E83E8C;padding:12px 14px;font-size:15px;font-weight:700;color:#1A1115;">
          ${totalGhs > 0 ? `Total: GHS ${totalGhs.toLocaleString()}` : "Our team will reply with wholesale prices shortly"}
        </div>
        <p style="margin:14px 0 0 0;font-size:12px;color:#6b7280;">Delivery: ${esc(deliveryZone)}<br/>Need quick help? WhatsApp Portia at <strong>+233 55 324 1877</strong>.</p>
      </div>
    </div>`;

    const [ownerSms, customerSms, ownerEmail, custEmail] = await Promise.all([
      sendArkeselSms([ownerPhone], ownerSmsMsg),
      customerPhone ? sendArkeselSms([customerPhone], customerSmsMsg) : Promise.resolve({ skipped: true }),
      sendResendEmail(
        ownerEmailAddr,
        `${typeLabel} ${orderCode} — GHS ${totalGhs.toLocaleString()} (${customerName})`,
        ownerHtml,
        ownerSmsMsg
      ),
      customerEmail && customerEmail.includes("@") && customerEmail.toLowerCase() !== ownerEmailAddr.toLowerCase()
        ? sendResendEmail(
            customerEmail,
            `Order Received: ${orderCode} — Porshmens Perfume`,
            customerHtml,
            customerSmsMsg
          )
        : Promise.resolve({ skipped: true }),
    ]);

    return jsonResponse({ ok: true, ownerSms, customerSms, ownerEmail, custEmail });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) }, 500);
  }
});
