import { EnvSchema, envSchema } from "./schemas.js";
import dotenv from "dotenv";
dotenv.config();

function parseEnvVariables() {
  const env = process.env;
  const parsedEnv = envSchema.safeParse(env);

  if (!parsedEnv.success) {
    console.log(parsedEnv.error.errors);
    throw new Error(parsedEnv.error.errors.map((error) => error.message).join("\n"));
  }

  return parsedEnv.data as EnvSchema;
}

export const envConfig = parseEnvVariables();
