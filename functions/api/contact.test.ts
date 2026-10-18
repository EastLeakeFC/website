import { describe, expect, it, vi } from 'vitest';
import { CONTACT_FROM, CONTACT_TO, handleContact, type EmailSender, type OutboundEmail } from './contact';

function post(body: unknown): Request {
  return new Request('https://eastleakefc.co.uk/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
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
    expect(sent[0]?.from).toEqual({ email: CONTACT_FROM, name: 'East Leake FC' });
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
});
