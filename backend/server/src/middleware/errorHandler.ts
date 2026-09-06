import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

export const notFound: RequestHandler = (_req, _res, next) => next(new AppError(404, 'NOT_FOUND', 'The requested endpoint was not found.'));

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) return res.status(400).json({ success: false, message: 'Request validation failed.', errorCode: 'VALIDATION_ERROR', details: error.flatten() });
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ success: false, message: 'The request body is not valid JSON.', errorCode: 'INVALID_JSON' });
  if (error instanceof Error && error.name === 'ValidationError') return res.status(400).json({ success: false, message: 'The analysis could not be saved because its data is invalid.', errorCode: 'DATABASE_VALIDATION_ERROR' });
  if (error instanceof AppError) return res.status(error.statusCode).json({ success: false, message: error.message, errorCode: error.errorCode });
  console.error('[server-error]', error instanceof Error ? error.message : 'Unknown error');
  return res.status(500).json({ success: false, message: 'An unexpected server error occurred.', errorCode: 'INTERNAL_ERROR' });
};
