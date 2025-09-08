import { Response } from 'express';

export const successResponse = (res: Response, data: any, message = 'Success', status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
};

export const errorResponse = (res: Response, message = 'Error', status = 500, errors: any = null) => {
  return res.status(status).json({
    success: false,
    message,
    errors,
  });
};
export const unauthorizedResponse = (
  res: Response,
  message = "Unauthorized"
): Response => {
  return res.status(401).json({
    success: false,
    message,
  });
};