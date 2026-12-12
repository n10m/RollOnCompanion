import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  AUTH_COOKIE_NAME,
  authenticate,
  signAuthToken,
} from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimit';
import { env } from '../config/env';
import { sanitizeText } from '../utils/sanitize';
import { AppError } from '../middleware/errorHandler';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Za-z]/, 'Password must include at least one letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

function setAuthCookie(res: Response, token: string) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

router.post(
  '/register',
  authRateLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = registerSchema.parse(req.body);
      const email = parsed.email.toLowerCase();
      const fullName = sanitizeText(parsed.fullName);

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw new AppError('An account with this email already exists.', 409);
      }

      const passwordHash = await bcrypt.hash(parsed.password, 12);

      const user = await prisma.user.create({
        data: {
          email,
          fullName,
          passwordHash,
          role: UserRole.CUSTOMER,
          profile: { create: {} },
        },
        select: { id: true, email: true, fullName: true, role: true, createdAt: true },
      });

      const token = signAuthToken(user);
      setAuthCookie(res, token);

      res.status(201).json({
        user,
        token,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  authRateLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = loginSchema.parse(req.body);
      const email = parsed.email.toLowerCase();

      const userRecord = await prisma.user.findUnique({
        where: { email },
      });

      if (!userRecord) {
        throw new AppError('Invalid email or password.', 401);
      }

      const validPassword = await bcrypt.compare(parsed.password, userRecord.passwordHash);
      if (!validPassword) {
        throw new AppError('Invalid email or password.', 401);
      }

      const user = {
        id: userRecord.id,
        email: userRecord.email,
        fullName: userRecord.fullName,
        role: userRecord.role,
      };

      const token = signAuthToken(user);
      setAuthCookie(res, token);

      res.json({
        user,
        token,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
  });
  res.json({ message: 'Signed out successfully.' });
});

router.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
        profile: true,
        assessment: { select: { id: true, updatedAt: true } },
      },
    });

    if (!user) {
      throw new AppError('User account not found.', 404);
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
