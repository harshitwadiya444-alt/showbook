import nodemailer from "nodemailer";

console.log("SMTP_USER =", process.env.SMTP_USER);
console.log("SMTP_PASS =", process.env.SMTP_PASS ? "Loaded" : "Missing");

const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 465,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// SMTP connection test
transporter.verify((error, success) => {
  if (error) {
    console.log("❌ SMTP ERROR:", error);
  } else {
    console.log("✅ SMTP READY");
  }
});

const sendEmail = async ({ to, subject, body }) => {
  try {
    console.log("📧 Sending email to:", to);

    const response = await transporter.sendMail({
      from: process.env.SENDER_EMAIL,
      to,
      subject,
      html: body,
    });

    console.log("✅ Email sent:", response.messageId);

    return response;
  } catch (error) {
    console.log("❌ EMAIL ERROR:", error);
    throw error;
  }
};

export default sendEmail;