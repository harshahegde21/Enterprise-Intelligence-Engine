import mongoose from 'mongoose';
import { app } from './app.js';
import { env } from './config/env.js';

const start = async () => {
  await mongoose.connect(env.mongodbUri);
  app.listen(env.port, () => console.info(`[server] listening on http://localhost:${env.port}`));
};

start().catch((error: unknown) => {
  console.error('[server] startup failed', error instanceof Error ? error.message : error);
  process.exit(1);
});
