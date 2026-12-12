import dotenv from 'dotenv';
import path from 'path';

// Load root .env if present, then backend .env
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

if (isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error('JWT_SECRET must be set to a strong secret (32+ chars) in production.');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-rollon-companion-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};
