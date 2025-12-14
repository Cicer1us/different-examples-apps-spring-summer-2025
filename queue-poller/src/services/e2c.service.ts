import { envConfig } from "../config.js";
import {
  EC2Client,
  StartInstancesCommand,
  DescribeInstancesCommand,
  StopInstancesCommand,
} from "@aws-sdk/client-ec2";

function buildGetAwsEC2Instance() {
  let ec2Client: EC2Client | null = null;

  return function () {
    if (ec2Client) {
      return ec2Client;
    }

    ec2Client = new EC2Client({
      region: envConfig.AWS_REGION,
      credentials: {
        accessKeyId: envConfig.AWS_ACCESS_KEY,
        secretAccessKey: envConfig.AWS_SECRET_KEY,
      },
    });

    return ec2Client;
  };
}

const ec2Client = buildGetAwsEC2Instance()();

async function isInstanceRunning(instanceId: string): Promise<boolean> {
  const { Reservations } = await ec2Client.send(
    new DescribeInstancesCommand({ InstanceIds: [instanceId] })
  );
  const state = Reservations?.[0]?.Instances?.[0]?.State?.Name;
  return state === "running";
}

async function startInstanceIfStopped(instanceId: string): Promise<string | boolean> {
  const isRunning = await isInstanceRunning(instanceId);
  if (isRunning) {
    console.log("Instance already running.");
    return instanceId;
  }

  const result = await ec2Client.send(new StartInstancesCommand({ InstanceIds: [instanceId] }));
  return result.StartingInstances?.[0]?.InstanceId || false;
}

async function stopInstanceIfRunning(instanceId: string) {
  const isRunning = await isInstanceRunning(instanceId);
  if (isRunning) {
    console.log("Stopping EC2 instance...");
    await ec2Client.send(new StopInstancesCommand({ InstanceIds: [instanceId] }));
  } else {
    console.log("Instance already stopped.");
  }
}

export const e2cService = {
  isInstanceRunning,
  startInstanceIfStopped,
  stopInstanceIfRunning,
};
