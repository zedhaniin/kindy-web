import nodemailer from "nodemailer";
import type { OtpPurpose } from "./otp";

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

function getPurposeCopy(purpose: OtpPurpose) {
  if (purpose === "reset_password") {
    return {
      subject: "Kode Reset Password Kindy Kamu",
      heading: "Reset Password Akun Kindy",
      intro:
        "Tenang, nggak apa-apa kalau lupa password. Masukkan 6 angka ini untuk bikin password baru:",
    };
  }
  if (purpose === "login_otp") {
    return {
      subject: "Kode Masuk Cepat Kindy",
      heading: "Kode Masuk Kindy",
      intro: "Pakai 6 angka berikut buat langsung masuk ke ruang amanmu:",
    };
  }
  return {
    subject: "Verifikasi Akun Kindy Kamu ✨",
    heading: "Hai! Selamat Datang di Kindy",
    intro:
      "Tinggal satu langkah kecil lagi biar ruang amanmu aktif. Masukkan 6 angka verifikasi ini ya:",
  };
}

export async function sendOtpEmail(params: {
  to: string;
  name: string;
  code: string;
  purpose: OtpPurpose;
}): Promise<{ delivered: boolean; devFallback: boolean }> {
  const copy = getPurposeCopy(params.purpose);

  if (!isSmtpConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `\n[Kindy Dev OTP] To: ${params.to} | Purpose: ${params.purpose} | Code: ${params.code}\n`
      );
      return { delivered: false, devFallback: true };
    }
    throw new Error("Konfigurasi SMTP belum diisi untuk mengirim email OTP.");
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
    },
  });

  const html = `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; background:#fafbfd; padding:32px; color:#1e2030;">
      <div style="max-width:480px; margin:0 auto; border:2px solid #1e2030; border-radius:24px; padding:28px; box-shadow:5px 6px 0px rgba(30,32,48,0.14); background:#ffffff;">
        <div style="display:inline-block; background:#FFE853; border:2px solid #1e2030; border-radius:12px; padding:6px 12px; font-weight:800; font-size:12px; margin-bottom:16px;">
          KINDY • TEMAN ONLINEMU
        </div>
        <h1 style="margin:0 0 10px; font-size:22px; font-weight:900;">${copy.heading}</h1>
        <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#334155;">
          Hai ${params.name}, ${copy.intro}
        </p>
        <div style="margin:20px 0; padding:18px; text-align:center; background:#EFF6FF; border:2px solid #1e2030; border-radius:18px; box-shadow:4px 4px 0px rgba(37,99,235,0.25);">
          <span style="font-family:monospace; font-size:32px; font-weight:900; letter-spacing:10px; color:#1e2030;">
            ${params.code}
          </span>
        </div>
        <p style="margin:0; font-size:12px; color:#64748b;">
          Kode berlaku selama 10 menit. Kalau kamu nggak merasa meminta kode ini, abaikan saja email ini ya.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: params.to,
    subject: copy.subject,
    text: `Hai ${params.name}, kode OTP Kindy kamu adalah: ${params.code} (berlaku 10 menit).`,
    html,
  });

  return { delivered: true, devFallback: false };
}

export async function sendGentleReminderEmail(params: {
  to: string;
  name: string;
  title: string;
  description?: string | null;
  dueLabel: string;
}): Promise<{ delivered: boolean }> {
  if (!isSmtpConfigured()) {
    return { delivered: false };
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
    },
  });

  const html = `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; background:#fafbfd; padding:32px; color:#1e2030;">
      <div style="max-width:480px; margin:0 auto; border:2px solid #1e2030; border-radius:24px; padding:28px; box-shadow:5px 6px 0px rgba(30,32,48,0.14); background:#ffffff;">
        <div style="display:inline-block; background:#38EBA7; border:2px solid #1e2030; border-radius:12px; padding:6px 12px; font-weight:800; font-size:12px; margin-bottom:16px;">
          KINDY • PENGINGAT LEMBUT
        </div>
        <h1 style="margin:0 0 8px; font-size:22px; font-weight:900;">Hai ${params.name}, pengingat kecil buatmu 🌱</h1>
        <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#334155;">
          Pelan-pelan aja ya! Ini jadwal yang sempat kamu titipin ke Kindy:
        </p>
        <div style="margin:16px 0; padding:18px; background:#FFE853; border:2px solid #1e2030; border-radius:18px; box-shadow:4px 4px 0px rgba(30,32,48,0.15);">
          <div style="font-size:18px; font-weight:900; color:#1e2030;">${params.title}</div>
          ${params.description ? `<p style="margin:8px 0 0; font-size:13px; font-weight:600;">${params.description}</p>` : ""}
          <div style="margin-top:10px; font-family:monospace; font-size:12px; font-weight:800;">🕒 ${params.dueLabel}</div>
        </div>
        <p style="margin:0; font-size:12px; color:#64748b;">
          Nggak perlu terburu-buru—lakukan sesuai ritmemu ya!
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: params.to,
    subject: `Pengingat lembut Kindy: ${params.title}`,
    text: `Hai ${params.name}, pengingat kecil dari Kindy: "${params.title}" pada ${params.dueLabel}. Pelan-pelan aja ya!`,
    html,
  });

  return { delivered: true };
}
