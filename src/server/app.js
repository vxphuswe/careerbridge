import { Router } from './http.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import planRoutes from './routes/plan.js';
import assessmentRoutes from './routes/assessment.js';
import quizRoutes from './routes/quiz.js';
import aiRoutes from './routes/ai.js';
import { aiMode, aiModel } from './ai.js';
import { catalogTranslations } from './catalog.js';
import { googleClientId } from './google.js';
import { TOPICS } from './content/lessons.js';
import { todayOf } from './state.js';

const VERSION = '6.0.0';
const translations = catalogTranslations();

export const api = Router();
// The student's own calendar date (header x-local-date), used for "today", the roadmap and the streak.
api.use((req, _res, next) => { req.today = todayOf(req); return next(); });
api.get('/api/health', (_req, res) => res.json({ ok: true, service: 'CareerBridge API', version: VERSION, aiMode: aiMode() }));
// Public metadata: AI mode, Google client id and the English → Vietnamese catalogue used to translate server text.
api.get('/api/meta', (_req, res) => res.json({ version: VERSION, aiMode: aiMode(), model: aiMode() === 'live' ? aiModel() : null, googleClientId: googleClientId() || null, translations }));
api.get('/api/lessons', (_req, res) => res.json({ topics: TOPICS }));
api.mount('/api/auth', authRoutes);
api.mount('/api/profile', profileRoutes);
api.mount('/api/plan', planRoutes);
api.mount('/api/assessment', assessmentRoutes);
api.mount('/api/quiz', quizRoutes);
api.mount('/api/ai', aiRoutes);
