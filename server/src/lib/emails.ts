import { SITE } from "@shared/constants/site";
import type { Locale } from "@shared/i18n/config";

import type { Mail } from "./mailer";

// Nội dung email gửi cho người dùng.

interface EmailText {
  subject: string;
  intro: string;
  button: string;
  note: string;
}

const VERIFY: Record<Locale, EmailText> = {
  vi: {
    subject: `Xác minh email cho tài khoản ${SITE.name}`,
    intro: `Bấm link bên dưới để xác minh email và kích hoạt tài khoản ${SITE.name}. Link dùng được trong 3 ngày.`,
    button: "Xác minh email",
    note: "Nếu bạn không đăng ký tài khoản, hãy bỏ qua email này.",
  },
  en: {
    subject: `Confirm your email for ${SITE.name}`,
    intro: `Select the link below to confirm your email and activate your ${SITE.name} account. The link works for 3 days.`,
    button: "Confirm email",
    note: "If you didn't create an account, ignore this email.",
  },
};

const RESET: Record<Locale, EmailText> = {
  vi: {
    subject: `Đặt lại mật khẩu ${SITE.name}`,
    intro: "Bấm link bên dưới để đặt mật khẩu mới. Link chỉ dùng được một lần, trong vòng 1 giờ.",
    button: "Đặt mật khẩu mới",
    note: "Nếu bạn không yêu cầu đổi mật khẩu, hãy bỏ qua email này. Mật khẩu hiện tại vẫn giữ nguyên.",
  },
  en: {
    subject: `Reset your ${SITE.name} password`,
    intro: "Select the link below to set a new password. The link works once and expires after 1 hour.",
    button: "Set a new password",
    note: "If you didn't ask for this, ignore this email. Your current password stays the same.",
  },
};

/** `link` do server tạo (SITE_URL + mã base64url) nên không có ký tự cần đổi trong HTML ngoài dấu &. */
function compose(to: string, { subject, intro, button, note }: EmailText, link: string): Mail {
  const href = link.replaceAll("&", "&amp;");
  return {
    to,
    subject,
    text: `${intro}\n\n${link}\n\n${note}\n\n${SITE.name} · Hotline ${SITE.hotline}`,
    html: `<div style="max-width:30rem;font-family:system-ui,sans-serif;font-size:16px;line-height:1.55;color:#111">
<p>${intro}</p>
<p><a href="${href}" style="display:inline-block;padding:12px 20px;background:#ff6b1a;color:#111;font-weight:600;text-decoration:none">${button}</a></p>
<p style="font-size:14px;color:#595959;word-break:break-all">${href}</p>
<p style="font-size:14px;color:#595959">${note}</p>
<p style="font-size:14px;color:#595959">${SITE.name} · Hotline ${SITE.hotline}</p>
</div>`,
  };
}

export const verifyEmail = (to: string, locale: Locale, link: string) => compose(to, VERIFY[locale], link);
export const resetPasswordEmail = (to: string, locale: Locale, link: string) => compose(to, RESET[locale], link);
