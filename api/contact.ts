import type { IncomingMessage, ServerResponse } from 'node:http';

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  service?: unknown;
  message?: unknown;
  inquiryId?: unknown;
  website?: unknown; // honeypot
}

const ALLOWED_SERVICES = new Set([
  'Website Design & Development',
  'Website Management',
  'Social Media Marketing',
  'Digital Marketing',
  'Business Solutions',
  'IT Support',
  'Real Estate Services',
  'Data Entry',
]);

const MAX_NAME = 120;
const MAX_EMAIL = 180;
const MAX_PHONE = 40;
const MAX_MESSAGE = 4000;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendJson(res: ServerResponse, statusCode: number, body: Record<string, unknown>) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: IncomingMessage): Promise<ContactPayload | null> {
  const maybeReq = req as IncomingMessage & { body?: unknown };
  if (maybeReq.body && typeof maybeReq.body === 'object') {
    return maybeReq.body as ContactPayload;
  }
  if (typeof maybeReq.body === 'string') {
    try {
      return JSON.parse(maybeReq.body) as ContactPayload;
    } catch {
      return null;
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const MAX_BYTES = 32 * 1024;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BYTES) {
        resolve(null);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as ContactPayload) : null);
      } catch {
        resolve(null);
      }
    });

    req.on('error', () => resolve(null));
  });
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, {
      ok: false,
      error: 'Method not allowed. Please submit the form using POST.',
    });
  }

  const body = await readJsonBody(req);
  if (!body) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Invalid JSON request body.',
    });
  }

  // Honeypot anti-spam check
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Submission rejected.',
    });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const service = typeof body.service === 'string' ? body.service.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || name.length < 2 || name.length > MAX_NAME) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Please enter a valid name (2–120 characters).',
    });
  }

  if (!email || email.length > MAX_EMAIL || !isValidEmail(email)) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Please enter a valid email address so Zaryab can reply to you.',
    });
  }

  if (phone.length > MAX_PHONE) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Phone number is too long.',
    });
  }

  if (!ALLOWED_SERVICES.has(service)) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Please select a valid service category.',
    });
  }

  if (!message || message.length < 10 || message.length > MAX_MESSAGE) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Please enter a project message between 10 and 4000 characters.',
    });
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!resendApiKey || !toEmail || !fromEmail) {
    return sendJson(res, 503, {
      ok: false,
      code: 'EMAIL_NOT_CONFIGURED',
      error:
        'Email delivery is not configured yet on the server. Please set RESEND_API_KEY, CONTACT_TO_EMAIL, and CONTACT_FROM_EMAIL in Vercel environment variables.',
    });
  }

  const rawInquiryId = typeof body.inquiryId === 'string' ? body.inquiryId.trim() : '';
  const inquiryId = /^[a-zA-Z0-9_-]{1,128}$/.test(rawInquiryId) ? rawInquiryId : '';

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = phone ? escapeHtml(phone) : 'Not provided';
  const safeService = escapeHtml(service);
  const safeInquiryId = inquiryId ? escapeHtml(inquiryId) : '';
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const submittedAt = new Date().toISOString();

  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background: #0C0C0C; color: #D7E2EA; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px;">New Portfolio Inquiry</h2>
        <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.75;">Submitted on ${escapeHtml(submittedAt)}</p>
      </div>
      <div style="padding: 24px; line-height: 1.6;">
        ${safeInquiryId ? `<p style="margin: 0 0 8px;"><strong>Inquiry ID:</strong> ${safeInquiryId}</p>` : ''}
        <p style="margin: 0 0 8px;"><strong>Name:</strong> ${safeName}</p>
        <p style="margin: 0 0 8px;"><strong>Email:</strong> ${safeEmail}</p>
        <p style="margin: 0 0 8px;"><strong>Phone / WhatsApp:</strong> ${safePhone}</p>
        <p style="margin: 0 0 16px;"><strong>Service:</strong> ${safeService}</p>
        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px;">
          <p style="margin: 0 0 6px; font-weight: bold;">Message:</p>
          <p style="margin: 0;">${safeMessage}</p>
        </div>
      </div>
    </div>
  `;

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `New Inquiry: ${service} — ${name}`,
        html,
        text: [
          `New Portfolio Inquiry`,
          `Submitted: ${submittedAt}`,
          ...(inquiryId ? [`Inquiry ID: ${inquiryId}`] : []),
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone || 'Not provided'}`,
          `Service: ${service}`,
          ``,
          `Message:`,
          message,
        ].join('\n'),
      }),
    });

    const result = (await resendResponse.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: { message?: string };
    };

    if (!resendResponse.ok || !result.id) {
      const providerError =
        result.error?.message || result.message || 'Email provider rejected the message.';
      return sendJson(res, 502, {
        ok: false,
        code: 'EMAIL_PROVIDER_ERROR',
        error: `Email delivery failed: ${providerError}`,
      });
    }

    return sendJson(res, 200, {
      ok: true,
      emailSent: true,
      messageId: result.id,
      receivedAt: submittedAt,
    });
  } catch {
    return sendJson(res, 502, {
      ok: false,
      code: 'EMAIL_NETWORK_ERROR',
      error: 'Unable to reach the email delivery service. Please try again or contact via WhatsApp.',
    });
  }
}
