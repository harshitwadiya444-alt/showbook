import axios from "axios";

const sendEmail = async ({ to, subject, body }) => {
  try {
    console.log("📧 Sending email to:", to);

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          name: "ShowTime",
          email: process.env.SENDER_EMAIL,
        },
        to: [
          {
            email: to,
          },
        ],
        subject,
        htmlContent: body,
      },
      {
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": process.env.BREVO_API_KEY,
        },
      }
    );

    console.log("✅ Email sent:", response.data);

    return response.data;
  } catch (error) {
    console.log(
      "❌ EMAIL ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};

export default sendEmail;