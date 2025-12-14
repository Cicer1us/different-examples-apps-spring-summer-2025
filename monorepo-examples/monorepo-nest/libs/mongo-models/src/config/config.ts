import dotenv from 'dotenv';
import path from 'path';
import process from 'process';
import { z } from 'zod';
import fs from 'fs';

const configSchema = z.object({
  MONGO_URL: z.string(),
});

export default function configuration() {
  const pathOfEnv = path.resolve(process.cwd(), '.env');

  if (!fs.existsSync(pathOfEnv)) {
    throw new Error('No .env file found');
  }

  dotenv.config({ path: pathOfEnv });

  const result = configSchema.safeParse(process.env);

  if (!result.success) {
    console.error(JSON.stringify(result));

    throw new Error('Config validation error');
  }

  return {
    MONGO_URL: result.data.MONGO_URL,
  };
}
