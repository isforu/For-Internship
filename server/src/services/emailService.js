import nodemailer from 'nodemailer';

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    return null;
  }
  cachedTransporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  });
  return cachedTransporter;
}

export async function sendEmail({ to, subject, text, html }) {
  const transporter = getTransporter();
  if (!transporter) {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[Email Dev Stub] To: ${to} | Subject: ${subject}`);
    }
    return { delivered: false, mode: 'stub' };
  }

  try {
    await transporter.sendMail({
      from: process.env.ADMIN_EMAIL || 'no-reply@interniqo.example',
      to,
      subject,
      text,
      html: html || `<p>${text}</p>`,
    });
    return { delivered: true, mode: 'smtp' };
  } catch (err) {
    console.warn('[Email Error]', err.message);
    return { delivered: false, mode: 'error', error: err.message };
  }
}
