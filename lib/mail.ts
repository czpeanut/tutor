import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

// 沒設定 SMTP_HOST 時（本機開發）只把信印在終端機，不真的寄出
let transporter: Transporter | null | undefined;

function getTransporter() {
  if (transporter !== undefined) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST) return (transporter = null);
  const port = Number(SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });
  return transporter;
}

export function siteUrl(path = "") {
  const base =
    process.env.APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return `${base.replace(/\/$/, "")}${path}`;
}

export type Mail = { to: string; subject: string; text: string };

// 寄信失敗只記錄，不影響預約等主要操作
export async function sendMail(mail: Mail) {
  const subject = mail.subject.replace(/[\r\n]+/g, " ");
  const t = getTransporter();
  if (!t) {
    console.log(`[mail] (未設定 SMTP，未寄出) to=${mail.to} subject=${subject}\n${mail.text}`);
    return;
  }
  try {
    await t.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: mail.to,
      subject,
      text: mail.text,
    });
  } catch (err) {
    console.error(`[mail] 寄送失敗 to=${mail.to} subject=${subject}`, err);
  }
}
