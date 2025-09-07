import jwt from "jsonwebtoken";
import { config } from "../config/env";

// Define payload type
export interface JWTPayload {
  id: string;
  role: string;
}

/**
 * Generate Access Token (short-lived)
 */
export const generateAccessToken = (payload: JWTPayload) => {
  return jwt.sign(payload, config.JWT_ACCESS_SECRET, {
    expiresIn: "15m",
  });
};

/**
 * Generate Refresh Token (long-lived)
 */
export const generateRefreshToken = (payload: JWTPayload) => {
  return jwt.sign(payload, config.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
};

/**
 * Verify Access Token
 */
export const verifyAccessToken = (token: string): JWTPayload => {
  return jwt.verify(token, config.JWT_ACCESS_SECRET) as JWTPayload;
};

/**
 * Verify Refresh Token
 */
export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(token, config.JWT_REFRESH_SECRET) as JWTPayload;
};
