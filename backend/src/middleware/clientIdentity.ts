import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { AUTH_COOKIE_NAME, extractToken } from './auth';

export const GUEST_SESSION_COOKIE = 'rc_session';

declare global {
  namespace Express {
    interface Request {
      clientScope?: {
        userId?: string;
        sessionToken?: string;
      };
    }
  }
}

/**
 * Resolves either an authenticated User ID or an HttpOnly guest session token
 * so customers can persist troubleshooting, care guides, and improvements in PostgreSQL
 * with or without logging in.
 */
export async function resolveClientIdentity(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authToken = extractToken(req);
    if (authToken) {
      try {
        const decoded = jwt.verify(authToken, env.jwtSecret) as { sub?: string };
        if (decoded.sub) {
          const user = await prisma.user.findUnique({
            where: { id: decoded.sub },
            select: { id: true, email: true, fullName: true, role: true },
          });
          if (user) {
            req.user = user;
            req.clientScope = { userId: user.id };
            next();
            return;
          }
        }
      } catch {
        // Invalid auth cookie/header falls back cleanly to guest session
      }
    }

    let sessionToken = req.cookies?.[GUEST_SESSION_COOKIE];
    if (typeof sessionToken !== 'string' || sessionToken.length < 16) {
      sessionToken = crypto.randomUUID();
      res.cookie(GUEST_SESSION_COOKIE, sessionToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.nodeEnv === 'production',
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: '/',
      });
    }

    req.clientScope = { sessionToken };
    next();
  } catch (err) {
    next(err);
  }
}

export function buildScopeWhere(req: Request) {
  if (req.clientScope?.userId) {
    return { userId: req.clientScope.userId };
  }
  return { sessionToken: req.clientScope?.sessionToken ?? '__none__' };
}
