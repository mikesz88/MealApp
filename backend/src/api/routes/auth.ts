import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../../db/prisma';
import { createError } from '../middleware/error';
import { requireAuth } from '../middleware/auth';

export const authRouter = Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const signToken = (id: string, email: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw createError('Server configuration error', 500, 'CONFIG_ERROR');
  }
  return jwt.sign({ id, email }, secret, {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as string & { __brand: 'StringValue' },
  } as jwt.SignOptions);
};

authRouter.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('name').trim().notEmpty().withMessage('Name is required'),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400, 'VALIDATION_ERROR', errors.array());
      }

      const { email, password, name } = req.body;

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw createError('Email already in use', 400, 'EMAIL_IN_USE');
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: { email, password: hashedPassword, name },
      });
      await prisma.userPreferences.create({
        data: { userId: user.id },
      });

      const token = signToken(user.id, user.email);
      res.cookie('token', token, COOKIE_OPTIONS);
      res.status(201).json({
        user: { id: user.id, email: user.email, name: user.name },
      });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400, 'VALIDATION_ERROR', errors.array());
      }

      const { email, password } = req.body;

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        throw createError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw createError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
      }

      const token = signToken(user.id, user.email);
      res.cookie('token', token, COOKIE_OPTIONS);
      res.json({
        user: { id: user.id, email: user.email, name: user.name },
      });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post('/logout', (_req: Request, res: Response): void => {
  res.clearCookie('token', COOKIE_OPTIONS);
  res.json({ message: 'Logged out' });
});

authRouter.get(
  '/me',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
          dietaryRestrictions: true,
        },
      });

      if (!user) {
        throw createError('User not found', 404, 'NOT_FOUND');
      }

      res.json({ user });
    } catch (err) {
      next(err);
    }
  },
);
