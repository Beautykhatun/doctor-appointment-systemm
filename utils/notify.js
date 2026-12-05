const nodemailer = require('nodemailer');

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: +process.env.SMTP_PORT || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    })
  : null;

// Sends an email (if SMTP is configured) and always logs it.
// To add SMS, call your provider (Twilio, MSG91...) here with user.phone.
exports.notify = async (user, subject, text) => {
  console.log(`[notify] to ${user.email}: ${subject}`);
  if (!transporter) return;
  try {
    await transporter.sendMail({ from: process.env.MAIL_FROM, to: user.email, subject, text });
  } catch (e) {
    console.error('Email failed:', e.message);
  }
};
