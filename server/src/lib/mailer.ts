import { createTransport } from "nodemailer";

import { config } from "../config";

export interface Mail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

const transport = config.mail.smtpUrl
  ? createTransport(config.mail.smtpUrl, { from: config.mail.from, connectionTimeout: 10_000, greetingTimeout: 10_000 } as object)
  : null;

/** Gửi email qua SMTP_URL. Chưa cấu hình: chế độ dev in ra màn hình (để bấm link), chạy thật thì báo lỗi. */
export async function sendMail(mail: Mail): Promise<void> {
  if (transport) {
    await transport.sendMail({ from: config.mail.from, ...mail });
    return;
  }
  if (config.isProduction) throw new Error("Chưa cấu hình SMTP_URL nên không gửi được email.");
  console.info(`\n[mail] Chưa cấu hình SMTP_URL, email chỉ in ở đây.\nTới: ${mail.to}\nTiêu đề: ${mail.subject}\n\n${mail.text}\n`);
}
