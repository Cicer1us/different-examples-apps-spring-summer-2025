import { z } from "zod";

export const envSchema = z.object({
  PORT: z.string(),
  MONGO_URL: z.string(),
  RABBITMQ_URL: z.string(),
  TASK_QUEUE: z.string(),

  WORKING_INSTANCE_SERVICE: z.enum(["runpod", "aws"]),

  INTERVAL_MS: z.string().transform((val) => parseInt(val, 10)),

  AWS_ACCESS_KEY: z.string(),
  AWS_SECRET_KEY: z.string(),
  AWS_REGION: z.string(),

  RUNPOD_API_KEY: z.string(),
});

export type EnvSchema = z.infer<typeof envSchema>;
