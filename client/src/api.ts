import axios from 'axios';
import type { AnalysisResult } from './types';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api' });
export { isAxiosError } from 'axios';
export type Analysis = { _id: string; companyName: string; companyServices: string; companyDescription: string; targetUrl: string; result: AnalysisResult; createdAt: string };
export const createAnalysis = (input: Record<string, string>) => api.post<{ data: Analysis }>('/analyses', input);
export const getAnalyses = () => api.get<{ data: Analysis[] }>('/analyses');
export const getAnalysis = (id: string) => api.get<{ data: Analysis }>(`/analyses/${id}`);
