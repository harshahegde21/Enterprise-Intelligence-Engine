import { Router } from 'express';
import { createAnalysis, deleteAnalysis, getAnalysis, listAnalyses } from '../controllers/analysisController.js';

export const analysisRoutes = Router();
analysisRoutes.post('/', createAnalysis);
analysisRoutes.get('/', listAnalyses);
analysisRoutes.get('/:id', getAnalysis);
analysisRoutes.delete('/:id', deleteAnalysis);
