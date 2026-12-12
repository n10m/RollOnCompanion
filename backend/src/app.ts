import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { apiRateLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import productRoutes from './routes/product.routes';
import matcherRoutes from './routes/matcher.routes';
import routineRoutes from './routes/routine.routes';
import discoveryRoutes from './routes/discovery.routes';
import comparisonRoutes from './routes/comparison.routes';
import knowledgeRoutes from './routes/knowledge.routes';
import adminRoutes from './routes/admin.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'rollon-companion-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/matcher', matcherRoutes);
  app.use('/api/routines', routineRoutes);
  app.use('/api/discovery', discoveryRoutes);
  app.use('/api/compare', comparisonRoutes);
  app.use('/api/knowledge', knowledgeRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(errorHandler);

  return app;
}
