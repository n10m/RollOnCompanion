import { Router, Request, Response } from 'express';
import { KNOWLEDGE_ARTICLES } from '../services/knowledgeHubService';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({ articles: KNOWLEDGE_ARTICLES });
});

export default router;
