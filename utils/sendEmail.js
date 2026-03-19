const nodemailer = require("nodemailer");

let transporter;

function getTransporter() {
  if (transporter) return transporter;

  const { EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) {
    const err = new Error("Email env vars are required (EMAIL_USER, EMAIL_PASS)");
    err.statusCode = 500;
    throw err;
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS
    }
  });

  return transporter;
}

async function sendEmail({ to, subject, html }) {
  const t = getTransporter();
  const from = process.env.EMAIL_USER;
  return t.sendMail({ from, to, subject, html });
}

module.exports = { sendEmail };

