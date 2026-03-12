import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createError } from './error';

interface JwtPayload {
  id: string;
  email: string;
}

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      throw createError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw createError('Server configuration error', 500, 'CONFIG_ERROR');
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch (err) {
    if ((err as { code?: string }).code === 'UNAUTHORIZED' || (err as { code?: string }).code === 'CONFIG_ERROR') {
      next(err);
    } else {
      next(createError('Unauthorized', 401, 'UNAUTHORIZED'));
    }
  }
};
