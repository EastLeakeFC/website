import copy from '../../src/content/copy.json';
import links from '../../src/content/links.json';
import { MAIL_PASSWORD, MAIL_USER } from './mail-env';
import { deliverSmtp, openPurelymail, type MailLine } from './smtp';

/** The club inbox. Never taken from the form. */
export const CONTACT_TO = links.contactTo;

const TOPICS = copy.contact.topics;

export interface OutboundEmail {
  to: string;
  from: { email: string; name: string };
  replyTo: string;
  subject: string;
  text: string;
}

export interface EmailSender {
  send(message: OutboundEmail): Promise<unknown>;
}

export interface EmailEnv {
  SMTP_USER?: string;
  SMTP_PASSWORD?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+().\-\s]{5,30}$/;

/** The dashboard variables are visible to the build, not to the running function. The build copies them in. */
export function senderFromEnv(
  env: EmailEnv,
  connect: () => Promise<MailLine> = openPurelymail,
  embedded: { user: string; password: string } = { user: MAIL_USER, password: MAIL_PASSWORD },
): EmailSender | undefined {
  const user = (env.SMTP_USER?.trim() || embedded.user).trim();
  const password = env.SMTP_PASSWORD || embedded.password;
  if (!EMAIL.test(user) || password === '') {
    console.log(JSON.stringify({ contact: 'unconfigured', user: EMAIL.test(user), password: password !== '' }));
    return undefined;
  }
  return {
    async send(message) {
      const io = await connect();
      try {
        await deliverSmtp(io, { user, password }, {
          to: message.to,
          name: message.from.name,
          replyTo: message.replyTo,
          subject: message.subject,
          text: message.text,
        });
      } finally {
        await io.close();
      }
    },
  };
}

export interface ContactFields {
  name: string;
  email: string;
  phone: string;
  about: string;
  message: string;
  /** Left blank by people. A filled value is dropped and not mailed. */
  company: string;
}

export type ContactFailure = 'invalid' | 'unavailable';

export type ContactResult = { ok: true } | { ok: false; status: number; error: ContactFailure };

function oneLine(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

export function readContact(body: unknown): ContactFields {
  const record = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const message = typeof record.message === 'string' ? record.message.replace(/\u0000/g, '').trim().slice(0, 4000) : '';
  return {
    name: oneLine(record.name, 80),
    email: oneLine(record.email, 120),
    phone: oneLine(record.phone, 30),
    about: oneLine(record.about, 40),
    message,
    company: oneLine(record.company, 80),
  };
}

export async function submitContact(fields: ContactFields, sender: EmailSender | undefined): Promise<ContactResult> {
  if (fields.company) return { ok: true };

  const topic = TOPICS.find((item) => item.id === fields.about);
  const emailOk = EMAIL.test(fields.email);
  const phoneOk = fields.phone === '' || PHONE.test(fields.phone);
  if (!fields.name || !emailOk || !phoneOk || !topic || !fields.message) {
    return { ok: false, status: 400, error: 'invalid' };
  }
  if (!sender) return { ok: false, status: 503, error: 'unavailable' };

  const lines = [`Name: ${fields.name}`, `Email: ${fields.email}`];
  if (fields.phone) lines.push(`Phone: ${fields.phone}`);
  lines.push(`About: ${topic.label}`, '', fields.message);

  try {
    await sender.send({
      to: CONTACT_TO,
      from: { email: CONTACT_TO, name: links.clubName },
      replyTo: fields.email,
      subject: `Website: ${topic.label} — ${fields.name}`,
      text: lines.join('\n'),
    });
  } catch {
    console.log(JSON.stringify({ contact: 'smtp failed' }));
    return { ok: false, status: 502, error: 'unavailable' };
  }
  return { ok: true };
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export async function handleContact(request: Request, sender: EmailSender | undefined): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'invalid' }, 405);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid' }, 400);
  }
  const result = await submitContact(readContact(body), sender);
  if (!result.ok) return json({ error: result.error }, result.status);
  return json({ ok: true }, 200);
}

export function onRequestPost(context: { request: Request; env: EmailEnv }): Promise<Response> {
  return handleContact(context.request, senderFromEnv(context.env));
}
