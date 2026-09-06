import { Schema, model, type InferSchemaType } from 'mongoose';

const analysisSchema = new Schema({
  companyName: { type: String, required: true, trim: true },
  companyServices: { type: String, required: true },
  companyDescription: { type: String, default: '' },
  targetUrl: { type: String, required: true },
  scrapedInformation: { type: Schema.Types.Mixed, required: true },
  result: { type: Schema.Types.Mixed, required: true }
}, { timestamps: true });

export type AnalysisDocument = InferSchemaType<typeof analysisSchema>;
export const Analysis = model('Analysis', analysisSchema);
