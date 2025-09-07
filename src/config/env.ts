import dotenv from "dotenv";
dotenv.config();

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV?: "development" | "production" | "test";
    PORT?: string;
    BASE_URL?: string;
    API_URL?: string;
    JWT_ACCESS_SECRET?: string;
    JWT_REFRESH_SECRET?: string;
    SALT_ROUNDS?: string;
    //SMTP DECLARE FOR NODE MAILER
    smtpHost:string;
    smtpPort:number | string;
    email_user:string;
    email_pass:string;
    email_from:string
  }
}

export const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || "5000",
  BASE_URL: process.env.DATABASE_URL || "",
  API_URL: process.env.API_URL || "/api",
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "",
  SALT_ROUNDS: parseInt(process.env.SALT_ROUNDS || "10", 10),
  //SMTP CONFIGURATION FOR NODE MAILER
   smtpHost:process.env.SMTP_HOST || "smtp.gmail.com",
    smtpPort:process.env.SMTP_PORT || "",
    email_user:process.env.SMTP_USER || "",
    email_pass:process.env.SMTP_PASS || "",
    email_from:process.env.EMAIL_FROM || ""
};
