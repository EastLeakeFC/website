/** Purelymail's published submission server. SSL on 465, no Workers Paid plan. */
export const SMTP_HOST = 'smtp.purelymail.com';
export const SMTP_PORT = 465;

export interface SmtpMessage {
  to: string;
  name: string;
  replyTo: string;
  subject: string;
  text: string;
}

export interface MailLine {
  write(chunk: string): Promise<void>;
  read(): Promise<string>;
  close(): Promise<void>;
}

function lastLine(reply: string): string {
  return (
    reply
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .pop() ?? ''
  );
}

function expectCode(reply: string, code: string): void {
  const line = lastLine(reply);
  if (!line.startsWith(`${code} `) && line !== code) throw new Error('smtp rejected');
}

function encodeBytes(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function encodedSubject(value: string): string {
  const raw = encodeBytes(value);
  const parts: string[] = [];
  for (let index = 0; index < raw.length; index += 40) {
    parts.push(`=?UTF-8?B?${raw.slice(index, index + 40)}?=`);
  }
  return parts.join('\r\n ');
}

function mime(message: SmtpMessage, from: string): string {
  const body = encodeBytes(message.text).replace(/.{1,76}/g, '$&\r\n');
  return [
    `From: ${message.name} <${from}>`,
    `To: ${message.to}`,
    `Reply-To: ${message.replyTo}`,
    `Subject: ${encodedSubject(message.subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
    '.',
    '',
  ].join('\r\n');
}

/** One message, already on a connected SMTP session. The password is never written into the message. */
export async function deliverSmtp(
  io: MailLine,
  auth: { user: string; password: string },
  message: SmtpMessage,
): Promise<void> {
  expectCode(await io.read(), '220');
  await io.write('EHLO eastleakefc.co.uk\r\n');
  expectCode(await io.read(), '250');
  await io.write('AUTH LOGIN\r\n');
  expectCode(await io.read(), '334');
  await io.write(`${encodeBytes(auth.user)}\r\n`);
  expectCode(await io.read(), '334');
  await io.write(`${encodeBytes(auth.password)}\r\n`);
  expectCode(await io.read(), '235');
  await io.write(`MAIL FROM:<${auth.user}>\r\n`);
  expectCode(await io.read(), '250');
  await io.write(`RCPT TO:<${message.to}>\r\n`);
  expectCode(await io.read(), '250');
  await io.write('DATA\r\n');
  expectCode(await io.read(), '354');
  await io.write(mime(message, auth.user));
  expectCode(await io.read(), '250');
  await io.write('QUIT\r\n');
}

interface TlsSocket {
  readable: ReadableStream<Uint8Array>;
  writable: WritableStream<Uint8Array>;
  close(): void;
}

export async function openPurelymail(): Promise<MailLine> {
  const name = ['cloudflare', 'sockets'].join(':');
  const sockets = (await import(/* @vite-ignore */ name)) as {
    connect: (address: { hostname: string; port: number }, options: { secureTransport: 'on' }) => TlsSocket;
  };
  const socket = sockets.connect({ hostname: SMTP_HOST, port: SMTP_PORT }, { secureTransport: 'on' });
  const reader = socket.readable.getReader();
  const writer = socket.writable.getWriter();
  const decoder = new TextDecoder();
  let buffer = '';
  let closed = false;
  return {
    async write(chunk) {
      await writer.write(new TextEncoder().encode(chunk));
    },
    async read() {
      for (;;) {
        const lines = buffer.split('\n');
        for (let index = 0; index < lines.length; index += 1) {
          const finished = index < lines.length - 1 || buffer.endsWith('\n');
          if (!finished) break;
          if (/^\d{3} /.test(lines[index].replace(/\r$/, ''))) {
            const taken = lines.slice(0, index + 1).join('\n');
            buffer = lines.slice(index + 1).join('\n');
            return taken;
          }
        }
        const { value, done } = await reader.read();
        if (done) throw new Error('smtp closed');
        buffer += decoder.decode(value, { stream: true });
      }
    },
    async close() {
      if (closed) return;
      closed = true;
      try {
        await writer.close();
      } catch {
        /* already shut */
      }
      socket.close();
    },
  };
}
