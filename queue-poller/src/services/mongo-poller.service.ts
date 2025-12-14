import { PollerConfigModel } from "../models/models.js";
import { z } from "zod";

const createPollerConfigSchema = z.object({
  instance: z.object({
    serviceType: z.enum(["aws", "runpod"]),
    instanceId: z.string(),
  }),
  enabled: z.boolean(),
});
type CreatePollerConfigSchema = z.infer<typeof createPollerConfigSchema>;

async function getInstanceId() {
  const config = await PollerConfigModel.findById("poller-config");

  if (!config || !config.instance || !config.instance.instanceId) {
    throw new Error("EC2 instance ID not found in MongoDB");
  }

  return config.instance.instanceId;
}

async function createPollerConfigIfMissing(dto: CreatePollerConfigSchema) {
  const config = await PollerConfigModel.findById("poller-config");
  if (config) {
    return config;
  }

  const newConfig = await PollerConfigModel.create(
    {
      _id: "poller-config",
      instance: dto.instance,
      enabled: dto.enabled,
    },
    { runValidators: true }
  );

  return newConfig;
}

async function updatePollerConfig(dto: Partial<CreatePollerConfigSchema>) {
  const config = await PollerConfigModel.findById("poller-config");
  if (!config) {
    return false;
  }

  const updateResult = await PollerConfigModel.updateOne(
    { _id: "poller-config" },
    { $set: dto },
    { runValidators: true }
  );

  return updateResult.modifiedCount > 0;
}

async function getPollerConfig() {
  const config = await PollerConfigModel.findById("poller-config");
  if (!config) {
    return null;
  }
  return config;
}

async function deletePollerConfig() {
  const result = await PollerConfigModel.deleteOne({ _id: "poller-config" });
  if (result.deletedCount === 0) {
    return false;
  }
  return true;
}

export const mongoPollerService = {
  getInstanceId,
  createPollerConfigIfMissing,
  updatePollerConfig,
  getPollerConfig,
  deletePollerConfig,
};
