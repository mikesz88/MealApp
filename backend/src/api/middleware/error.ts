import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
}

export const createError = (
  message: string,
  statusCode: number,
  code: string,
  details?: unknown,
): AppError => {
  const error = new Error(message) as AppError;
  error.statusCode = statusCode;
  error.code = code;
  error.details = details;
  return error;
};

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const statusCode = err.statusCode ?? 500;
  const isDev = process.env.NODE_ENV === 'development';

  console.error(`[${new Date().toISOString()}] ${err.code ?? 'ERROR'}: ${err.message}`);

  const body: Record<string, unknown> = {
    error: err.message,
    code: err.code ?? 'INTERNAL_ERROR',
  };
  if (err.details) {
    body.details = err.details;
  }
  if (isDev) {
    body.stack = err.stack;
  }
  res.status(statusCode).json(body);
};
