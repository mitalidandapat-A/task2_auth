import jwt from "jsonwebtoken";
import { config } from "../config/env";

export interface JWTPayload {
  id: string;
  role: string;
}

export const generateAccessToken = (payload: JWTPayload) => {
  return jwt.sign(payload, config.JWT_ACCESS_SECRET, { expiresIn: "15m" });
};

export const generateRefreshToken = (payload: JWTPayload) => {
  return jwt.sign(payload, config.JWT_REFRESH_SECRET, { expiresIn: "7d" });
};

export const verifyAccessToken = (token: string): JWTPayload => {
  return jwt.verify(token, config.JWT_ACCESS_SECRET) as JWTPayload;
};

export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(token, config.JWT_REFRESH_SECRET) as JWTPayload;
};
