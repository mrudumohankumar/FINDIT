const nodemailer = require('nodemailer');

let transporter = null;

const createTransporter = () => {
  if (
    process.env.EMAIL_HOST &&
    process.env.EMAIL_PORT &&
    process.env.EMAIL_USER &&
    process.env.EMAIL_PASS
  ) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
};

const sendEmail = async ({ to, subject, text, html }) => {
  createTransporter();
  if (!transporter) {
    console.log(
      `[EMAIL SKIPPED] To: ${to}\nSubject: ${subject}\n${text}\n`,
    );
    return { skipped: true, message: 'Email not configured' };
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'FINDIT <noreply@findit.local>',
      to,
      subject,
      text,
      html,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = { sendEmail };
