import express, { Request, Response, Router } from "express";
import amqp from "amqplib";

const app = express();
app.use(express.json());

const router: Router = express.Router();

app.use("/api", router);

const RABBITMQ_URL = "amqp://user:password@localhost:5672";
const EXCHANGE_NAME = "media_generation";
const GENERATE_KEY = "media.generation";
const RESULT_KEY = "media.generation_result";

const generation_queue = "generation_queue";
const result_queue = "result_queue";

let channel2;

async function setupRabbitMQ() {
  const connection = await amqp.connect(RABBITMQ_URL);
  let channel1 = await connection.createChannel();
  channel2 = await connection.createChannel();

  await channel1.assertExchange(EXCHANGE_NAME, "topic", { durable: true });
  await channel2.assertExchange(EXCHANGE_NAME, "topic", { durable: true });

  // Consume responses
  const { queue } = await channel1.assertQueue(result_queue, { durable: true });
  await channel2.assertQueue(generation_queue, {
    durable: true,
    arguments: { "x-queue-type": "quorum" },
  });

  await channel1.bindQueue(queue, EXCHANGE_NAME, RESULT_KEY);

  channel1.consume(queue, (msg) => {
    if (msg) {
      console.log(`✅ Received from NestJS/Python: ${msg.content.toString()}`);
      channel1.ack(msg);
    }
  });

  console.log("📡 RabbitMQ is ready");
}

router.post("/publish", async (req: any, res: any) => {
  const message = req.body;

  console.log("📬 Received message:", message);

  if (!message || typeof message !== "object") {
    return res.status(400).json({ error: "Message must be a JSON object" });
  }

  try {
    const payload = Buffer.from(JSON.stringify(message));
    channel2.publish(EXCHANGE_NAME, GENERATE_KEY, payload, { persistent: true });

    return res.status(200).json({ message: "Published to media.generation" });
  } catch (err) {
    console.error("Failed to publish", err);
    res.status(500).json({ error: "Failed to publish message" });
  }
});

app.listen(3000, async () => {
  await setupRabbitMQ();
  console.log("🚀 Server running at http://localhost:3000");
});
