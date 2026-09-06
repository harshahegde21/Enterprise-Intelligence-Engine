import type { RequestHandler } from 'express';
import mongoose from 'mongoose';
import { analysisRequestSchema } from '../validators/analysis.js';
import { AnalysisService } from '../services/analysis/AnalysisService.js';
import { AppError } from '../utils/AppError.js';

const service = new AnalysisService();

export const createAnalysis: RequestHandler = async (req, res, next) => {
  try {
    const input = analysisRequestSchema.parse(req.body);
    console.info('[analysis] started', input.targetUrl);
    const analysis = await service.create(input);
    console.info('[analysis] saved', analysis.id);
    res.status(201).json({ success: true, data: analysis });
  } catch (error) { next(error); }
};

export const listAnalyses: RequestHandler = async (_req, res, next) => {
  try { res.json({ success: true, data: await service.list() }); } catch (error) { next(error); }
};

const validId = (id: string) => { if (!mongoose.isValidObjectId(id)) throw new AppError(400, 'INVALID_ID', 'The analysis id is invalid.'); };

export const getAnalysis: RequestHandler = async (req, res, next) => {
  try { const id = String(req.params.id); validId(id); const result = await service.get(id); if (!result) throw new AppError(404, 'ANALYSIS_NOT_FOUND', 'Analysis not found.'); res.json({ success: true, data: result }); } catch (error) { next(error); }
};

export const deleteAnalysis: RequestHandler = async (req, res, next) => {
  try { const id = String(req.params.id); validId(id); const result = await service.remove(id); if (!result) throw new AppError(404, 'ANALYSIS_NOT_FOUND', 'Analysis not found.'); res.json({ success: true, data: { id } }); } catch (error) { next(error); }
};
