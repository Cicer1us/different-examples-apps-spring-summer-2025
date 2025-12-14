import { mongoPollerService } from "../services/mongo-poller.service.js";
import { servicesInstanceContainer } from "../services/services-instance-container.service.js";
import { FastifyInstance } from "fastify";

const createBodySchema = {
  schema: {
    body: {
      type: "object",
      required: ["instance", "enabled"],
      properties: {
        instance: {
          type: "object",
          required: ["serviceType", "instanceId"],
          properties: {
            serviceType: { type: "string", enum: ["aws", "runpod"] },
            instanceId: { type: "string" },
          },
        },
        enabled: { type: "boolean" },
      },
    },
  },
};

const pollerUpdateBodySchema = {
  schema: {
    body: createBodySchema.schema.body,
  },
};

export async function instanceRoutes(fastify: FastifyInstance) {
  fastify.post("/instances", createBodySchema, async (req, reply) => {
    const config = mongoPollerService.createPollerConfigIfMissing(req.body);
    reply.code(201).send(config);
  });

  fastify.get("/instances", async (req, reply) => {
    const config = await mongoPollerService.getPollerConfig();
    if (!config) return reply.code(404).send({ message: "Not found" });
    reply.send(config);
  });

  fastify.patch("/instances/", pollerUpdateBodySchema, async (req, reply) => {
    const updated = await mongoPollerService.updatePollerConfig(req.body);

    if (!updated) return reply.code(404).send({ message: "Not found" });

    reply.send({ message: "Poller config updated successfully" });
  });

  fastify.delete("/instances", async (req, reply) => {
    const deleted = await mongoPollerService.deletePollerConfig();
    if (!deleted) return reply.code(404).send({ message: "Not found" });
    reply.code(204).send();
  });

  fastify.post("/instances/start", async (req, reply) => {
    const config = await mongoPollerService.getPollerConfig();

    if (!config) return reply.code(404).send({ message: "Instance config not found" });

    const result = await servicesInstanceContainer.startInstanceIfStopped(
      config.instance.instanceId
    );

    if (!result) {
      return reply.code(401).send({ message: "Failed to start instance" });
    }

    await mongoPollerService.updatePollerConfig({ enabled: true });

    reply.send({ message: result });
  });

  fastify.post("/instances/stop", async (req, reply) => {
    const config = await mongoPollerService.getPollerConfig();

    if (!config) return reply.code(404).send({ message: "Instance config not found" });

    const result = await servicesInstanceContainer.stopInstanceIfRunning(
      config.instance.instanceId
    );

    if (!result) {
      return reply.code(401).send({ message: "Failed to stop instance" });
    }

    await mongoPollerService.updatePollerConfig({ enabled: false });

    reply.send({ message: result });
  });
}
