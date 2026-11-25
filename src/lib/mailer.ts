import { Resend } from "resend";

export type EnquiryEmailData = {
  name: string;
  email: string;
  phone?: string;
  division: string;
  item?: string;
  experienceType?: string;
  travelDate?: string;
  guests?: string;
  adults?: string;
  children?: string;
  pickupLocation?: string;
  serviceType?: string;
  vehicleClass?: string;
  pickupDate?: string;
  returnDate?: string;
  crossBorder?: string;
  message: string;
};

const BRAND = {
  ink: "#0b0b0b",
  gold: "#c8a14a",
  paper: "#faf9f6",
  white: "#ffffff",
  muted: "#6b6b66",
  line: "#e7e2d8",
  logo: "https://cdn.sanity.io/images/7zk2mk45/production/d1ead7fbdd42f09280aa5b1cadd1c242896fa7a9-1080x1080.jpg",
  address: "21 Livingstone Way, Victoria Falls, Zimbabwe",
  siteUrl: "https://africadreamadventures.co.zw",
  fromAddress: "Africa Dream Adventures <info@africadreamadventures.co.zw>",
  // Email clients can't load Google Fonts (Playfair/Cinzel/Jakarta) — these are
  // the closest email-safe stand-ins that render everywhere.
  fontDisplay: "Georgia, 'Times New Roman', serif",
  fontBody: "Arial, Helvetica, sans-serif",
};

// Enquiry fields come straight from a public form — escape them before they go into HTML,
// otherwise anyone could inject markup or links into an email sent from our domain.
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.ENQUIRY_TO_EMAIL);
}

function fieldLabel(key: string) {
  const labels: Record<string, string> = {
    item: "Enquiring about",
    experienceType: "Experience",
    travelDate: "Travel date",
    guests: "Guests",
    adults: "Adults",
    children: "Children",
    pickupLocation: "Pickup location",
    serviceType: "Service",
    vehicleClass: "Vehicle",
    crossBorder: "Border crossing",
    pickupDate: "Pickup date",
    returnDate: "Return date",
    phone: "Phone",
  };
  return labels[key] ?? key;
}

function emailShell(bodyHtml: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:${BRAND.paper};font-family:${BRAND.fontBody};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.paper};padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:${BRAND.white};border-radius:4px;overflow:hidden;">
            <tr>
              <td align="center" style="background:${BRAND.ink};padding:32px;">
                <img src="${BRAND.logo}" width="56" height="56" alt="Africa Dream Adventures" style="border-radius:8px;display:block;margin:0 auto 12px;" />
                <div style="color:${BRAND.gold};font-family:${BRAND.fontBody};font-size:12px;letter-spacing:2px;text-transform:uppercase;">Africa Dream Adventures</div>
              </td>
            </tr>
            <tr>
              <td style="padding:40px 32px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="background:${BRAND.ink};padding:24px 32px;">
                <div style="color:rgba(255,255,255,0.55);font-family:${BRAND.fontBody};font-size:12px;line-height:1.6;">
                  ${BRAND.address}<br />
                  <a href="${BRAND.siteUrl}" style="color:${BRAND.gold};text-decoration:none;">${BRAND.siteUrl.replace("https://", "")}</a>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function confirmationHtml(data: EnquiryEmailData, whatsapp: string) {
  const topic = data.item ?? data.division;
  const whatsappHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi, I just sent an enquiry (${topic}) — following up here.`)}`;
  return emailShell(`
    <div style="color:${BRAND.gold};font-family:${BRAND.fontBody};font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:16px;">Message received</div>
    <h1 style="margin:0 0 16px;color:${BRAND.ink};font-family:${BRAND.fontDisplay};font-size:26px;font-weight:600;line-height:1.25;">Thanks for reaching out, ${escapeHtml(data.name)}.</h1>
    <p style="margin:0 0 24px;color:${BRAND.muted};font-family:${BRAND.fontBody};font-size:15px;line-height:1.6;">
      Your ${escapeHtml(data.item ? `${data.item}` : data.division)} enquiry has been received. Availability and pricing will be confirmed separately; this does not confirm a booking. We'll reply to this email address — if it's urgent, message us directly on WhatsApp below.
    </p>
    ${
      data.message
        ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.paper};border:1px solid ${BRAND.line};border-radius:4px;margin-bottom:28px;">
      <tr>
        <td style="padding:18px 20px;">
          <div style="color:${BRAND.muted};font-family:${BRAND.fontBody};font-size:11px;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">Your message</div>
          <div style="color:${BRAND.ink};font-family:${BRAND.fontBody};font-size:14px;line-height:1.6;font-style:italic;white-space:pre-line;">"${escapeHtml(data.message)}"</div>
        </td>
      </tr>
    </table>`
        : ""
    }
    <table role="presentation" cellpadding="0" cellspacing="0">
      <tr>
        <td style="background:${BRAND.gold};border-radius:100px;">
          <a href="${whatsappHref}" style="display:inline-block;padding:14px 28px;color:${BRAND.ink};font-family:${BRAND.fontBody};font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;text-decoration:none;">Message us on WhatsApp</a>
        </td>
      </tr>
    </table>
  `);
}

function notificationHtml(data: EnquiryEmailData) {
  const rows = Object.entries(data)
    .filter(([key, value]) => value && key !== "message")
    .map(
      ([key, value]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:${BRAND.muted};font-family:${BRAND.fontBody};font-size:13px;white-space:nowrap;">${fieldLabel(key)}</td><td style="padding:8px 0;color:${BRAND.ink};font-family:${BRAND.fontBody};font-size:14px;">${escapeHtml(String(value))}</td></tr>`,
    )
    .join("");

  return emailShell(`
    <div style="color:${BRAND.gold};font-family:${BRAND.fontBody};font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:16px;">New enquiry</div>
    <h1 style="margin:0 0 24px;color:${BRAND.ink};font-family:${BRAND.fontDisplay};font-size:24px;font-weight:600;">${escapeHtml(data.division)} enquiry from ${escapeHtml(data.name)}</h1>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;border-top:1px solid ${BRAND.line};">
      ${rows}
    </table>
    ${
      data.message
        ? `<div style="color:${BRAND.muted};font-family:${BRAND.fontBody};font-size:11px;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">Message</div>
    <p style="margin:0;color:${BRAND.ink};font-family:${BRAND.fontBody};font-size:15px;line-height:1.6;white-space:pre-line;">${escapeHtml(data.message)}</p>`
        : ""
    }
  `);
}

export async function sendEnquiryEmail(data: EnquiryEmailData, whatsapp: string): Promise<{ sent: boolean }> {
  if (!isConfigured()) {
    // Logged without the visitor's details. On Cloudflare these must be set as runtime
    // Variables/Secrets on the Worker, not only as build variables.
    console.error(
      `[enquiry] Email not configured — RESEND_API_KEY ${process.env.RESEND_API_KEY ? "set" : "MISSING"}, ENQUIRY_TO_EMAIL ${process.env.ENQUIRY_TO_EMAIL ? "set" : "MISSING"}. ${data.division} enquiry not delivered.`,
    );
    return { sent: false };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const [notification, confirmation] = await Promise.allSettled([
    resend.emails.send({
      from: BRAND.fromAddress,
      to: process.env.ENQUIRY_TO_EMAIL!,
      replyTo: data.email,
      subject: `New ${data.item ?? data.division} enquiry from ${data.name}`,
      html: notificationHtml(data),
    }),
    resend.emails.send({
      from: BRAND.fromAddress,
      to: data.email,
      subject: "We've received your message — Africa Dream Adventures",
      html: confirmationHtml(data, whatsapp),
    }),
  ]);

  // Resend resolves with { error } when it rejects a send (bad key, unverified sender, invalid
  // recipient) rather than throwing, so a fulfilled promise alone doesn't mean it was sent.
  const failure = (r: typeof notification) =>
    r.status === "rejected" ? r.reason : r.value.error ? r.value.error : null;

  const notificationError = failure(notification);
  const confirmationError = failure(confirmation);
  if (notificationError) console.error("[enquiry] Business notification not sent:", notificationError);
  if (confirmationError) console.error("[enquiry] Customer confirmation not sent:", confirmationError);

  // The business notification is the one that actually matters for the lead —
  // treat that as the source of truth for whether this "sent" successfully.
  return { sent: !notificationError };
}
