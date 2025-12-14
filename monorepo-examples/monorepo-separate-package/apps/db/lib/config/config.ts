import dotenv from 'dotenv';
import path from 'path';
import process from 'process';
import { z } from 'zod';
import fs from 'fs';

const configSchema = z.object({
  DB_HOST: z.string(),
  DB_PORT: z.string().transform(Number),
  USERNAME: z.string(),
  PASSWORD: z.string(),
  DATABASE: z.string(),
});

export function configuration() {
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
    host: result.data.DB_HOST,
    port: result.data.DB_PORT,
    username: result.data.USERNAME,
    password: result.data.PASSWORD,
    database: result.data.DATABASE,
  };
}
