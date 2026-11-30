import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST } from '@/app/api/send-email/route';

describe('POST /api/send-email validation', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.TO_EMAIL = 'to@example.com';
    process.env.FROM_EMAIL = 'from@example.com';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('returns 503 when email configuration is missing', async () => {
    delete process.env.RESEND_API_KEY;
    const req = new Request('http://localhost/api/send-email', {
      method: 'POST',
      body: JSON.stringify({ email: 'a@b.com', message: 'hello', token: 'tok' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(503);
  });

  it('returns 400 on invalid JSON', async () => {
    const req = new Request('http://localhost/api/send-email', {
      method: 'POST',
      body: '{not-json',
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('silently accepts honeypot submissions with 200', async () => {
    const req = new Request('http://localhost/api/send-email', {
      method: 'POST',
      body: JSON.stringify({ email: 'bot@spam.com', message: 'buy now', company: 'Spam LLC', token: '' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
  });

  it('rejects invalid email addresses and CRLF injection', async () => {
    for (const email of ['not-an-email', 'a@b', 'user@example.com\r\nBcc: evil@example.com']) {
      const req = new Request('http://localhost/api/send-email', {
        method: 'POST',
        body: JSON.stringify({ email, message: 'hello', token: 'tok' }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    }
  });

  it('rejects empty or oversized messages', async () => {
    for (const message of ['   ', 'a'.repeat(5001)]) {
      const req = new Request('http://localhost/api/send-email', {
        method: 'POST',
        body: JSON.stringify({ email: 'user@example.com', message, token: 'tok' }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    }
  });

  it('requires a Turnstile captcha token', async () => {
    const req = new Request('http://localhost/api/send-email', {
      method: 'POST',
      body: JSON.stringify({ email: 'user@example.com', message: 'hello' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
