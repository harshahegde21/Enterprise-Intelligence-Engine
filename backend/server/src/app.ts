import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { analysisRoutes } from './routes/analysisRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '64kb' }));
app.use(morgan('short'));
app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
app.use('/api/analyses', analysisRoutes);
app.use(notFound);
app.use(errorHandler);
