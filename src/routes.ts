import express from "express";
import { createArtifactZipStream } from "./pipeline/bundler";
import { ConvexArtifactStore } from "./pipeline/artifactStore";
import { GenerationService } from "./pipeline/generationService";
import { JobManager } from "./pipeline/jobs";

export function createApiRouter(deps: {
  generationService: GenerationService;
  artifactStore: ConvexArtifactStore;
  jobManager: JobManager;
}): express.Router {
  const router = express.Router();

  router.post("/projects/:projectId/generations/code", async (req, res) => {
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt : "";
    if (!prompt.trim()) {
      res.status(400).json({ error: "prompt is required" });
      return;
    }

    const job = deps.generationService.startGeneration({
      projectId: req.params.projectId,
      kind: "code",
      prompt
    });

    res.status(202).json({ jobId: job.jobId });
  });

  router.post("/projects/:projectId/generations/website", async (req, res) => {
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt : "";
    if (!prompt.trim()) {
      res.status(400).json({ error: "prompt is required" });
      return;
    }

    const job = deps.generationService.startGeneration({
      projectId: req.params.projectId,
      kind: "website",
      prompt
    });

    res.status(202).json({ jobId: job.jobId });
  });

  router.get("/jobs/:jobId", async (req, res) => {
    const job = deps.jobManager.getJob(req.params.jobId);
    if (!job) {
      res.status(404).json({ error: "job not found" });
      return;
    }
    res.json(job);
  });

  router.get("/jobs/:jobId/events", async (req, res) => {
    const job = deps.jobManager.getJob(req.params.jobId);
    if (!job) {
      res.status(404).json({ error: "job not found" });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    for (const evt of job.events) {
      res.write(`data: ${JSON.stringify(evt)}\n\n`);
    }

    const unsubscribe = deps.jobManager.subscribe(job.jobId, (evt) => {
      res.write(`data: ${JSON.stringify(evt)}\n\n`);
    });

    const ping = setInterval(() => {
      res.write(`event: ping\ndata: {}\n\n`);
    }, 15000);

    req.on("close", () => {
      clearInterval(ping);
      unsubscribe();
      res.end();
    });
  });

  router.get("/projects/:projectId/artifacts", async (req, res) => {
    const artifacts = await deps.artifactStore.listArtifacts(req.params.projectId);
    res.json(
      artifacts.map((a) => ({
        artifactId: a.artifactId,
        version: a.version,
        kind: a.kind,
        createdAt: a.createdAt,
        planId: a.plan.planId,
        fileCount: a.files.length,
        validation: a.validation
      }))
    );
  });

  router.get("/projects/:projectId/artifacts/latest", async (req, res) => {
    const artifact = await deps.artifactStore.getLatestArtifact(req.params.projectId);
    if (!artifact) {
      res.status(404).json({ error: "no artifacts" });
      return;
    }
    res.json(artifact);
  });

  router.get("/projects/:projectId/artifacts/latest/bundle.zip", async (req, res) => {
    const artifact = await deps.artifactStore.getLatestArtifact(req.params.projectId);
    if (!artifact) {
      res.status(404).json({ error: "no artifacts" });
      return;
    }

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename=project-${artifact.projectId}-v${artifact.version}.zip`);

    const { stream, finalize } = await createArtifactZipStream(artifact);
    stream.pipe(res);
    await finalize();
  });

  router.get("/projects/:projectId/artifacts/:artifactId/bundle.zip", async (req, res) => {
    const artifact = await deps.artifactStore.getArtifact(req.params.projectId, req.params.artifactId);
    if (!artifact) {
      res.status(404).json({ error: "artifact not found" });
      return;
    }

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename=project-${artifact.projectId}-v${artifact.version}.zip`);

    const { stream, finalize } = await createArtifactZipStream(artifact);
    stream.pipe(res);
    await finalize();
  });

  return router;
}
