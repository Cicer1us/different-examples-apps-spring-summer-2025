import amqp from "amqplib";
import { envConfig } from "./config.js";
import { mongoPollerService } from "./services/mongo-poller.service.js";
import { servicesInstanceContainer } from "./services/services-instance-container.service.js";

const POLLING_EXCHANGE = "polling_exchange";
const POLLING_QUEUE = "polling_queue";
const RESULT_KEY = "polling_key";

const TASK_QUEUE = envConfig.TASK_QUEUE;

const INTERVAL_MS = envConfig.INTERVAL_MS;
const IDLE_LIMIT = 1;
let idleCount = 0;

async function setupRabbitMQ() {
  const connection = await amqp.connect(envConfig.RABBITMQ_URL);
  const channel = await connection.createChannel();

  await channel.assertExchange(POLLING_EXCHANGE, "x-delayed-message", {
    durable: true,
    arguments: {
      "x-delayed-type": "topic",
    },
  });

  const { queue } = await channel.assertQueue(POLLING_QUEUE, { durable: true });

  await channel.bindQueue(queue, POLLING_EXCHANGE, RESULT_KEY);

  return { connection, channel, queue };
}

async function scheduleNextPoll(ch: amqp.Channel) {
  //purge the queue to ensure no old messages are processed
  await ch.purgeQueue(POLLING_QUEUE);

  console.log("Scheduling next poll in", INTERVAL_MS, "ms");

  const result = ch.publish(POLLING_EXCHANGE, RESULT_KEY, Buffer.from("poll"), {
    headers: { "x-delay": INTERVAL_MS },
    persistent: true,
  });

  if (!result) {
    console.error("Failed to schedule next poll");
  }
}

async function checkQueue(channel: amqp.Channel) {
  const { messageCount } = await channel.checkQueue(TASK_QUEUE);
  const instanceId = await mongoPollerService.getInstanceId();

  if (!instanceId) {
    throw new Error("Instance ID not found in database");
  }

  if (messageCount > 0) {
    idleCount = 0;
    console.log("Startring instance,", messageCount, "tasks in queue");

    const result = await servicesInstanceContainer.startInstanceIfStopped(instanceId);
    if (result) {
      await mongoPollerService.updatePollerConfig({
        enabled: true,
      });
    }
    console.log("Instance started, processing tasks...");
  } else {
    idleCount++;
    console.log("No tasks in queue, checking idle count:", idleCount);

    if (idleCount >= IDLE_LIMIT) {
      console.log("Idle limit reached, stopping instance");

      await servicesInstanceContainer.stopInstanceIfRunning(instanceId);
      await mongoPollerService.updatePollerConfig({
        enabled: false,
      });
      idleCount = 0;
    }
  }

  await scheduleNextPoll(channel);
}

let isShuttingDown = false;

export async function startRabbitMqPoller() {
  let connection: amqp.Connection | null = null;
  let channel: amqp.Channel | null = null;

  async function start() {
    try {
      const { connection, channel } = await setupRabbitMQ();

      channel.on("close", async () => {
        console.warn("⚠️ Channel closed. Attempting to reconnect...");
        if (!isShuttingDown) await retryStart();
      });

      connection.on("close", async () => {
        console.warn("⚠️ Connection closed. Attempting to reconnect...");
        if (!isShuttingDown) await retryStart();
      });

      connection.on("error", (err) => {
        console.error("❌ Connection error:", err.message);
      });

      await scheduleNextPoll(channel);

      await channel.consume(
        POLLING_QUEUE,
        async (msg) => {
          if (msg !== null) {
            console.log("🔄 Poll triggered");
            await checkQueue(channel!);
            channel!.ack(msg);
          }
        },
        { noAck: false }
      );

      console.log("✅ RabbitMQ poller started");
    } catch (error) {
      console.error("❌ Error in RabbitMQ poller:", error);
      await retryStart();
    }
  }

  async function retryStart(delay = 5000) {
    console.log(`🔁 Reconnecting in ${delay / 1000}s...`);
    await new Promise((res) => setTimeout(res, delay));
    await start();
  }

  async function shutdown() {
    isShuttingDown = true;
    console.log("🛑 Shutting down RabbitMQ poller...");

    try {
      await channel?.close();
    } catch (err) {
      console.error("❌ Error during shutdown:", err);
    }

    process.exit(0);
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  await start();
}
