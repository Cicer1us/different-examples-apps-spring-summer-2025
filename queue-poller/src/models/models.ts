import mongoose, { Schema, Document } from "mongoose";

export interface IPollerConfig extends Document {
  _id: string;
  enabled: boolean;
  instance: {
    serviceType: string;
    instanceId: string;
  };
}

const schema = new Schema<IPollerConfig>({
  _id: { type: String, default: "poller-config" },
  instance: {
    serviceType: { type: String, required: true, enum: ["aws", "runpod"] },
    instanceId: { type: String, required: true },
  },
  enabled: { type: Boolean, default: true },
});

export const PollerConfigModel = mongoose.model<IPollerConfig>("PollerConfig", schema);
