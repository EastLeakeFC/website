import { writeFileSync } from 'node:fs';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const user = process.env.SMTP_USER?.trim() ?? '';
const password = process.env.SMTP_PASSWORD ?? '';
const usableUser = EMAIL.test(user) ? user : '';
const usablePassword = password === '' ? '' : password;

console.log(`mail env: user=${usableUser !== ''} password=${usablePassword !== ''}`);

writeFileSync(
  new URL('../functions/api/mail-env.ts', import.meta.url),
  `/** Filled in during the Cloudflare build. Empty in git, on purpose. */\n` +
    `export const MAIL_USER = ${JSON.stringify(usableUser)};\n` +
    `export const MAIL_PASSWORD = ${JSON.stringify(usablePassword)};\n`,
);
