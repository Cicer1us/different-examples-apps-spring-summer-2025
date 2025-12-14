import { baseCreateKyRequest, baseGetKyRequest } from "../../api.js";
import { envConfig } from "../../config.js";
import { FindByIdRunPodSchemaResponse } from "./schemas.js";

const runpodConfigApi = {
  url: "https://rest.runpod.io/v1",

  byId: function (id: string) {
    return `${this.url}/pods/${id}`;
  },
  start: function (id: string) {
    return `${this.url}/pods/${id}/start`;
  },
  stop: function (id: string) {
    return `${this.url}/pods/${id}/stop`;
  },
};

async function isInstanceRunning(instanceId: string): Promise<boolean> {
  const apiKey = envConfig.RUNPOD_API_KEY;

  try {
    const res = await baseGetKyRequest({
      endpointUrl: runpodConfigApi.byId(instanceId),
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (res.status !== 200) {
      console.error("Failed to fetch RunPod instance status");
      return false;
    }

    const byIdResponse = (await res.json()) as FindByIdRunPodSchemaResponse;

    if (byIdResponse.desiredStatus !== "RUNNING") {
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error checking RunPod instance status:", error);

    return false;
  }
}

async function startInstanceIfStopped(id: string) {
  const isRunning = await isInstanceRunning(id);
  if (isRunning) {
    console.log("RunPod instance already running.");
    return id;
  }

  const apiKey = envConfig.RUNPOD_API_KEY;

  try {
    const res = await baseCreateKyRequest({
      endpointUrl: runpodConfigApi.start(id),
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (res.status !== 200) {
      console.error("Failed to start RunPod instance");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error starting RunPod instance:", error);
    return false;
  }
}

async function stopInstanceIfRunning(id: string) {
  const isRunning = await isInstanceRunning(id);
  if (!isRunning) {
    console.log("RunPod instance already stopped.");
    return;
  }

  const apiKey = envConfig.RUNPOD_API_KEY;

  try {
    const res = await baseCreateKyRequest({
      endpointUrl: runpodConfigApi.stop(id),
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (res.status !== 200) {
      console.error("Failed to stop RunPod instance");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error stopping RunPod instance:", error);
    return false;
  }
}

export const runpodService = {
  isInstanceRunning,
  startInstanceIfStopped,
  stopInstanceIfRunning,
};
