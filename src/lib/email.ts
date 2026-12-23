import nodemailer from "nodemailer";
import { Resend } from "resend";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendEmailResult {
  deliveredVia: "resend" | "smtp" | "console";
}

export async function sendEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  const resendKey = process.env.RESEND_API_KEY;
  const resendFrom = process.env.RESEND_FROM_EMAIL;

  // 1. Primary: Resend
  if (resendKey && resendFrom) {
    const resend = new Resend(resendKey);
    const { error } = await resend.emails.send({
      from: resendFrom,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    if (!error) {
      return { deliveredVia: "resend" };
    }
    console.warn("Resend failed, trying SMTP fallback:", error);
  }

  // 2. Fallback: SMTP Nodemailer
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpPort = Number(process.env.SMTP_PORT ?? 465);
  const smtpSecure = process.env.SMTP_SECURE !== "false" && smtpPort === 465;
  const smtpFrom = process.env.SMTP_FROM || `"Kindy" <${smtpUser}>`;

  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    await transporter.sendMail({
      from: smtpFrom,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    return { deliveredVia: "smtp" };
  }

  // 3. Local dev console fallback
  console.info("\n========== KINDY DEV EMAIL ==========");
  console.info(`To: ${input.to}`);
  console.info(`Subject: ${input.subject}`);
  console.info(input.text);
  console.info("=====================================\n");
  return { deliveredVia: "console" };
}

export async function sendOtpEmail({
  to,
  name,
  code,
  purpose,
}: {
  to: string;
  name: string;
  code: string;
  purpose: "verify_email" | "reset_password";
}): Promise<SendEmailResult> {
  const isReset = purpose === "reset_password";
  const subject = isReset
    ? "Kode Reset Password Kindy Kamu"
    : "Kode Verifikasi Akun Kindy Kamu";
  const heading = isReset ? "Atur Ulang Password" : "Verifikasi Email Kindy";
  const intro = isReset
    ? `Hai ${name}, masukkan 6 angka di bawah ini untuk mengatur ulang password akun Kindy kamu.`
    : `Hai ${name}, terima kasih sudah bergabung! Masukkan 6 angka di bawah ini untuk mengaktifkan ruang tenang Kindy kamu.`;

  const html = `
    <div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background:#F4F6F8; padding:32px 16px;">
      <div style="max-width:480px; margin:0 auto; background:#F8FAFC; border:1px solid #D6E2EE; border-radius:24px; padding:28px;">
        <p style="font-size:12px; font-weight:700; color:#006BA0; margin:0 0 8px; letter-spacing:0.06em;">KINDY • RUANG TENANG</p>
        <h1 style="font-size:22px; color:#0F2033; margin:0 0 12px;">${heading}</h1>
        <p style="font-size:14px; line-height:1.6; color:#40556B; margin:0 0 20px;">${intro}</p>
        <div style="background:#C6E8F8; border:1px solid #6B8094; border-radius:16px; padding:18px; text-align:center; margin-bottom:20px;">
          <span style="font-family:monospace; font-size:30px; font-weight:700; letter-spacing:0.28em; color:#0F2033;">${code}</span>
        </div>
        <p style="font-size:12px; color:#40556B; margin:0;">Kode ini berlaku selama 10 menit dan maksimal 5 kali percobaan. Kalau bukan kamu yang meminta, abaikan saja email ini ya.</p>
      </div>
    </div>
  `;

  const text = `${heading}\n\n${intro}\n\nKode OTP: ${code}\nBerlaku selama 10 menit (maksimal 5 percobaan).`;

  return sendEmail({ to, subject, html, text });
}
