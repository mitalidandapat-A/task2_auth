import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, verifyRefreshToken, JWTPayload } from "../utils/jwt";
import { errorResponse } from "../utils/response";

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
      tokenType?: "access" | "refresh";
    }
  }
}

export const authMiddleware = (tokenType: "access" | "refresh" = "access") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return errorResponse(res, "Unauthorized: Token missing", 401);
    }

    const parts = authHeader.split(" ");
    if (parts.length !== 2 || !parts[1]) {
      return errorResponse(res, "Malformed token", 401);
    }

    const token = parts[1]; 

    try {
      const decoded: JWTPayload =
        tokenType === "access"
          ? verifyAccessToken(token)
          : verifyRefreshToken(token);

      req.user = decoded;
      req.tokenType = tokenType;
      next();
    } catch (err) {
      return errorResponse(res, "Invalid or expired token", 401);
    }
  };
};
