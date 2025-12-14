import Fastify from "fastify";
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import mongoose from "mongoose";
import { instanceRoutes } from "./routes/instances.js";
import { envConfig } from "./config.js";
import { startRabbitMqPoller } from "./poller.js";

const app = Fastify({ logger: true });

app.register(swagger, {
  swagger: {
    info: { title: "EC2 Poller API", version: "1.0.0" },
  },
});
app.register(swaggerUI, {
  routePrefix: "/docs",
  uiConfig: { docExpansion: "full" },
});

app.register(instanceRoutes);

const start = async () => {
  try {
    const MONGO_URL = envConfig.MONGO_URL;

    await mongoose.connect(MONGO_URL);

    const port = +envConfig.PORT;
    await app.listen({ port: port, host: "0.0.0.0" });

    console.log(`✅ Fastify server running at http://localhost:${port}`);
    console.log(`📘 Swagger UI: http://localhost:${port}/docs`);

    await startRabbitMqPoller();
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
