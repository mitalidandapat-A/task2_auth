import nodemailer from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";
import { config } from "../config/env";


const smtpOptions: SMTPTransport.Options = {
  host: config.smtpHost,
  port: Number(config.smtpPort),
  secure: Number(config.smtpPort) === 465, // true for 465, false for other ports
  auth: {
    user: config.email_user,
    pass: config.email_pass,
  },
};

const transporter = nodemailer.createTransport(smtpOptions);

export const sendVerificationEmail = async (to: string, token: string) => {
  // Include token in the link
  const verificationLink = `${config.BASE_URL}${config.API_URL}/admin/verify-email?token=${token}`;

  console.log("Generated token:", token);
  console.log(`Verification link: ${verificationLink}`);

  const htmlContent = `
  <!doctype html>
  <html>
    <body style="font-family: Arial, sans-serif;">
      <h2>Email Verification</h2>
      <p>Thanks for signing up! Please confirm your email.</p>

      <!-- Button -->
      <a href="${verificationLink}" style="display:inline-block; padding:10px 20px; background:#2563eb; color:#fff; border-radius:6px; text-decoration:none;">
        Verify Email
      </a>

      <p style="margin-top:20px; color:#555;">
        If the button doesn’t work, copy and paste this link into your browser:
      </p>
      <code style="display:block; padding:10px; background:#f4f4f7; border:1px solid #ddd; margin-top:10px; word-break:break-all;">
        ${verificationLink}
      </code>

      <p style="margin-top:20px; font-size:12px; color:#777;">
        If you did not create this account, you can ignore this email.
      </p>
    </body>
  </html>
  `;

  await transporter.sendMail({
    from: `"CodeByTechnology" <${config.email_user}>`,
    to,
    subject: "Please verify your email",
    html: htmlContent,
  });

  console.log("Verification email has been sent");
};
