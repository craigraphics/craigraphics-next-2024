import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

async function verifyTurnstile(token: string, remoteip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error('Turnstile secret key is missing');
    return false;
  }

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret,
        response: token,
        ...(remoteip ? { remoteip } : {}),
      }),
    });
    const outcome = (await res.json()) as { success: boolean };
    return outcome.success === true;
  } catch (err) {
    console.error('Turnstile verification request failed:', err);
    return false;
  }
}

export async function POST(req: Request) {
  // Check if API key and email config are set
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !process.env.TO_EMAIL || !process.env.FROM_EMAIL) {
    console.error('Missing required email configuration:', {
      apiKey: !!apiKey,
      toEmail: !!process.env.TO_EMAIL,
      fromEmail: !!process.env.FROM_EMAIL,
    });
    return NextResponse.json({ message: 'Email service is not configured' }, { status: 503 });
  }

  let body: { email?: unknown; message?: unknown; company?: unknown; token?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON request body' }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field. Bots do.
  // Silently accept (200) but drop the message so bots don't learn they were caught.
  if (typeof body?.company === 'string' && body.company.trim() !== '') {
    console.warn('Honeypot triggered - dropping spam submission');
    return NextResponse.json({ message: 'Email sent successfully' }, { status: 200 });
  }

  // Input validation
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!email || email.length > MAX_EMAIL_LENGTH || /[\r\n]/.test(email) || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ message: 'A valid email address is required' }, { status: 400 });
  }

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { message: `Message is required and must be under ${MAX_MESSAGE_LENGTH} characters` },
      { status: 400 }
    );
  }

  // Captcha verification (server-side enforcement — the client check is not enough)
  const token = typeof body?.token === 'string' ? body.token : '';
  if (!token) {
    return NextResponse.json({ message: 'Captcha verification required' }, { status: 400 });
  }
  const remoteip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for');
  const captchaOk = await verifyTurnstile(token, remoteip);
  if (!captchaOk) {
    return NextResponse.json({ message: 'Captcha verification failed' }, { status: 400 });
  }

  const resend = new Resend(apiKey);

  try {
    // Construct email message
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message);
    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL,
      to: [process.env.TO_EMAIL],
      replyTo: email,
      subject: 'New Message from craigraphics.com',
      text: `From: ${email}\nMessage: ${message}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>From:</strong> ${safeEmail}</p>
        <p><strong>Message:</strong></p>
        <p>${safeMessage}</p>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json({ message: 'Error sending email' }, { status: 500 });
    }

    return NextResponse.json(
      {
        message: 'Email sent successfully',
        messageId: data?.id,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error sending email:', error);
    return NextResponse.json({ message: 'Error sending email' }, { status: 500 });
  }
}
