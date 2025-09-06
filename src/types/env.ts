import dotenv from "dotenv";
dotenv.config();

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV?: "development" | "production" | "test";
    PORT?: string;
    DATABASE_URL?: string;

    JWT_ACCESS_SECRET?: string;
    JWT_REFRESH_SECRET?: string;
    SALT_ROUNDS?: string;
  }
}

export const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || "5000",
  DATABASE_URL: process.env.DATABASE_URL || "",
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "",
  SALT_ROUNDS: parseInt(process.env.SALT_ROUNDS || "10", 10),
};
