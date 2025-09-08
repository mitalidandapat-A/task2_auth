import nodemailer from "nodemailer";
import { config } from "../config/env";
// Adjust the path as needed to your config file

// Transporter setup
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.email_user,
    pass: config.email_pass,
  },
});

// HTML template for verification email
export const getVerificationEmailHtml = (verificationLink: string): string => {
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>Email Verification</h2>
      <p>Please verify your email by clicking the button below:</p>
      <a href="${verificationLink}" 
         style="display: inline-block; padding: 10px 20px; 
                background-color: #4CAF50; color: white; 
                text-decoration: none; border-radius: 5px;">
        Verify Email
      </a>
      <p>If the button doesn’t work, copy and paste this link into your browser:</p>
      <p><a href="${verificationLink}">${verificationLink}</a></p>
    </div>
  `;
};

// Reusable function to send email
export const sendEmail = async (
  to: string,
  subject: string,
  text: string,
  html?: string
): Promise<void> => {
  try {
    const mailOptions = {
      from: config.email_from,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: ", info.messageId);
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

export default transporter;