import express from "express";
import { createApiRouter } from "./routes";
import { InMemoryConvexArtifactStore } from "./pipeline/artifactStore";
import { GenerationService } from "./pipeline/generationService";
import { JobManager } from "./pipeline/jobs";
import { DockerBundleValidator } from "./pipeline/validator";

export function createApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  const artifactStore = new InMemoryConvexArtifactStore();
  const jobManager = new JobManager();
  const validator = new DockerBundleValidator({
    enabled: process.env.ENABLE_DOCKER_VALIDATION === "true",
    network: process.env.DOCKER_VALIDATION_NETWORK === "none" ? "none" : "bridge"
  });

  const generationService = new GenerationService({ artifactStore, jobManager, validator });

  app.get("/healthz", (_req, res) => {
    res.json({ ok: true });
  });

  app.use(
    "/api",
    createApiRouter({
      generationService,
      artifactStore,
      jobManager
    })
  );

  return app;
}
