import { describe, expect, it, vi } from 'vitest';
import { challengeFromEnv, CONTACT_TO, fromOurDeployment, handleContact, senderFromEnv, TURNSTILE_VERIFY, type EmailSender, type OutboundEmail } from './contact';
import { deliverSmtp, type MailLine } from './smtp';

function post(body: unknown, url = 'https://eastleakefc.co.uk/api/contact'): Request {
  return new Request(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: new URL(url).origin },
    body: JSON.stringify(body),
  });
}

const message = {
  name: 'Sam Taylor',
  email: 'sam@example.com',
  phone: '0115 123 456',
  about: 'bantams',
  message: 'Which pitch on Sunday?',
  company: '',
};

describe('contact form', () => {
  it('mails the club inbox and replies to the sender, not to whatever address was posted', async () => {
    const sent: OutboundEmail[] = [];
    const sender: EmailSender = {
      send: vi.fn(async (email: OutboundEmail) => {
        sent.push(email);
      }),
    };
    const response = await handleContact(
      post({ ...message, to: 'someone-else@example.com', from: 'spoof@example.com' }),
      sender,
    );
    expect(response.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe(CONTACT_TO);
    expect(sent[0]?.to).toBe('info@eastleakefc.co.uk');
    expect(sent[0]?.from).toEqual({ email: CONTACT_TO, name: 'East Leake FC' });
    expect(sent[0]?.replyTo).toBe('sam@example.com');
    expect(sent[0]?.subject).toBe('Website: Bantams — Sam Taylor');
    expect(sent[0]?.text).toContain('Which pitch on Sunday?');
    expect(sent[0]?.text).toContain('Phone: 0115 123 456');
    expect(sent[0]?.text).not.toContain('someone-else@example.com');
  });

  it('drops a filled-in honeypot without sending', async () => {
    const sender: EmailSender = { send: vi.fn() };
    const response = await handleContact(post({ ...message, company: 'acme' }), sender);
    expect(response.status).toBe(200);
    expect(sender.send).not.toHaveBeenCalled();
  });

  it('refuses a message with no reply address', async () => {
    const sender: EmailSender = { send: vi.fn() };
    const response = await handleContact(post({ ...message, email: 'not-an-email' }), sender);
    expect(response.status).toBe(400);
    expect(sender.send).not.toHaveBeenCalled();
  });

  it('does not pretend the message went when mail is not connected', async () => {
    const response = await handleContact(post(message), undefined);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: 'unavailable' });
  });

  it('posts to the email API with the sender as reply-to, and stays quiet without both secrets', async () => {
    expect(senderFromEnv({})).toBeUndefined();
    expect(senderFromEnv({ SMTP_USER: 'info@eastleakefc.co.uk' })).toBeUndefined();
    const written: string[] = [];
    const replies = [
      '220 ready',
      '250 AUTH LOGIN',
      '334 user',
      '334 pass',
      '235 ok',
      '250 ok',
      '250 ok',
      '354 go',
      '250 queued',
    ];
    const connect = async (): Promise<MailLine> => ({
      write: async (chunk) => {
        written.push(chunk);
      },
      read: async () => {
        const next = replies.shift();
        if (!next) throw new Error('empty');
        return next;
      },
      close: async () => undefined,
    });
    const sender = senderFromEnv({ SMTP_USER: 'info@eastleakefc.co.uk', SMTP_PASSWORD: 'mailbox-secret' }, connect);
    await sender?.send({
      to: CONTACT_TO,
      from: { email: CONTACT_TO, name: 'East Leake FC' },
      replyTo: 'sam@example.com',
      subject: 'Website: General — Sam',
      text: 'Hello',
    });
    const session = written.join('');
    expect(session).toContain('MAIL FROM:<info@eastleakefc.co.uk>');
    expect(session).toContain('RCPT TO:<info@eastleakefc.co.uk>');
    expect(session).toContain('Reply-To: sam@example.com');
    expect(session).not.toContain('mailbox-secret');
    expect(session).toContain('\r\n.\r\n');
  });

  it('does not send unless the request came from one of our deployments', async () => {
    const sender: EmailSender = { send: vi.fn() };
    const preview = await handleContact(
      post(message, 'https://mvp-public-site.eastleakefc.pages.dev/api/contact'),
      sender,
    );
    expect(preview.status).toBe(200);
    const stranger = await handleContact(post(message, 'https://example.com/api/contact'), sender);
    expect(stranger.status).toBe(403);
    const spoofed = new Request('https://eastleakefc.co.uk/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://example.com' },
      body: JSON.stringify(message),
    });
    expect((await handleContact(spoofed, sender)).status).toBe(403);
    expect(sender.send).toHaveBeenCalledTimes(1);
    expect(fromOurDeployment(new Request('http://localhost/api/contact'))).toBe(true);
  });

  it('refuses a server that rejects the login', async () => {
    const io: MailLine = {
      write: async () => undefined,
      read: async () => '535 no',
      close: async () => undefined,
    };
    await expect(
      deliverSmtp(io, { user: 'info@eastleakefc.co.uk', password: 'nope' }, {
        to: CONTACT_TO,
        name: 'East Leake FC',
        replyTo: 'sam@example.com',
        subject: 'Hi',
        text: 'Hello',
      }),
    ).rejects.toThrow('smtp rejected');
  });
});

describe('contact spam check', () => {
  const sender = (): EmailSender => ({ send: vi.fn(async () => undefined) });

  it('is off unless both the site key and the secret are set', () => {
    expect(challengeFromEnv({}, null)).toBeUndefined();
    expect(challengeFromEnv({ TURNSTILE_SECRET_KEY: 'secret' }, null)).toBeUndefined();
    expect(challengeFromEnv({}, 'site-key')).toBeUndefined();
    expect(challengeFromEnv({ TURNSTILE_SECRET_KEY: 'secret' }, 'site-key')).toBeTypeOf('function');
  });

  it('refuses a message without a passing token and does not send it', async () => {
    const mail = sender();
    const check = vi.fn(async () => false);
    const response = await handleContact(post({ ...message, turnstile: 'bad' }), mail, check);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'challenge' });
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('sends once the token passes, and never mails the token', async () => {
    const mail = sender();
    const check = vi.fn(async () => true);
    const response = await handleContact(post({ ...message, turnstile: 'good-token' }), mail, check);
    expect(response.status).toBe(200);
    expect(check).toHaveBeenCalledWith('good-token', null);
    const sent = vi.mocked(mail.send).mock.calls[0]?.[0] as OutboundEmail;
    expect(sent.text).not.toContain('good-token');
  });

  it('asks Cloudflare about the token with the secret, and fails closed when Cloudflare cannot be reached', async () => {
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      const form = init?.body as FormData;
      expect(form.get('secret')).toBe('secret');
      expect(form.get('response')).toBe('tok');
      expect(form.get('remoteip')).toBe('203.0.113.9');
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    const check = challengeFromEnv({ TURNSTILE_SECRET_KEY: 'secret' }, 'site-key', fetchImpl as unknown as typeof fetch)!;
    expect(await check('tok', '203.0.113.9')).toBe(true);
    expect(fetchImpl).toHaveBeenCalledWith(TURNSTILE_VERIFY, expect.objectContaining({ method: 'POST' }));
    expect(await check('', null)).toBe(false);

    const down = challengeFromEnv({ TURNSTILE_SECRET_KEY: 'secret' }, 'site-key', (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch)!;
    expect(await down('tok', null)).toBe(false);
  });
});
