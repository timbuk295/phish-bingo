import 'server-only';
import nodemailer from 'nodemailer';

export async function sendCode(email: string, code: string) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  if (!host || !user || !pass) {
    if (process.env.NODE_ENV === 'production') throw new Error('Email is not set up');
    console.log(`[local only] code for ${email}: ${code}`);
    return;
  }
  const transport = nodemailer.createTransport({
    host, port: 465, secure: true, auth: { user, pass }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  await transport.sendMail({
    from: { name: 'phish.bingo', address: user },
    replyTo: 'info@phish.bingo',
    to: email,
    subject: `${code} is your phish.bingo code`,
    text: `Your phish.bingo code is ${code}\n\nIt works once and expires in 10 minutes.\n\nIf you didn't ask for this, you can ignore it.\n`,
  });
}
