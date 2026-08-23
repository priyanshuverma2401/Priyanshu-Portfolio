/**
 * Outbound notification mail, via Resend's HTTP API.
 *
 * Only one thing is sent from here: a ping when a call request lands, so the
 * admin panel does not have to be checked on spec. The visitor-facing OTP mail
 * is sent by Supabase, which is pointed at Resend over SMTP — same account,
 * same sending domain, configured in the Supabase dashboard rather than here.
 *
 * Plain fetch rather than the `resend` package: it is one endpoint, and Node
 * has had global fetch for several majors now.
 *
 * Unset credentials make every call a no-op, so local development needs no
 * mail setup at all.
 */
const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const NOTIFY_TO = (process.env.NOTIFY_TO || process.env.ADMIN_EMAIL || '').trim();
const NOTIFY_FROM = (process.env.NOTIFY_FROM || '').trim();
const ADMIN_URL = (process.env.ADMIN_URL || '').trim().replace(/\/$/, '');

export const usingResend = Boolean(RESEND_API_KEY && NOTIFY_TO && NOTIFY_FROM);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** A visitor's message is untrusted input — escape, then restore line breaks. */
function paragraph(text) {
  return escapeHtml(text).replace(/\n/g, '<br />');
}

/**
 * Tell the owner that a call request arrived.
 *
 * Callers should NOT await this on the request path. The request is already
 * safely in MongoDB by the time it runs, so a Resend outage must never turn a
 * captured lead into a 500 — and not waiting keeps roughly 300ms off the
 * visitor's submit.
 */
export async function notifyNewContact({ email, phone, message, verified }) {
  if (!usingResend) return;

  const rows = [
    ['Email', escapeHtml(email)],
    ['Phone', phone ? escapeHtml(phone) : '—'],
    ['Verified', verified ? 'yes — emailed code confirmed' : 'no'],
  ]
    .map(
      ([label, value]) =>
        `<tr>
           <td style="padding:6px 16px 6px 0;color:#6b7280;font:12px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em;vertical-align:top">${label}</td>
           <td style="padding:6px 0;color:#111827;font:14px -apple-system,Segoe UI,sans-serif">${value}</td>
         </tr>`
    )
    .join('');

  const body = message
    ? `<div style="margin-top:24px;padding-top:20px;border-top:1px solid #e5e7eb">
         <p style="margin:0 0 8px;color:#6b7280;font:12px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em">Message</p>
         <p style="margin:0;color:#111827;font:14px/1.7 -apple-system,Segoe UI,sans-serif;white-space:pre-wrap">${paragraph(message)}</p>
       </div>`
    : '';

  const link = ADMIN_URL
    ? `<p style="margin:28px 0 0"><a href="${escapeHtml(ADMIN_URL)}" style="color:#2563eb;font:14px -apple-system,Segoe UI,sans-serif">Open the admin panel &rarr;</a></p>`
    : '';

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: NOTIFY_FROM,
      to: [NOTIFY_TO],
      // Hitting Reply in the mail client answers the lead directly.
      reply_to: email,
      subject: `New call request — ${email}`,
      text: [
        `New call request from ${email}`,
        `Phone: ${phone || '—'}`,
        `Verified: ${verified ? 'yes' : 'no'}`,
        '',
        message || '(no message)',
      ].join('\n'),
      html: `<div style="max-width:560px;margin:0 auto;padding:32px 24px">
               <h1 style="margin:0 0 24px;color:#111827;font:600 18px -apple-system,Segoe UI,sans-serif">New call request</h1>
               <table style="border-collapse:collapse">${rows}</table>
               ${body}
               ${link}
             </div>`,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Resend responded ${response.status}: ${detail.slice(0, 200)}`);
  }
}

export const mailMode = usingResend
  ? `Resend → ${NOTIFY_TO}`
  : 'off (set RESEND_API_KEY, NOTIFY_FROM and NOTIFY_TO to enable)';
