import { ConvexArtifactStore } from "./artifactStore";
import { runCodeAgent, runWebsiteAgent } from "./agents/langchainAgent";
import { Job, JobKind, JobManager } from "./jobs";
import { generateBuildPlan } from "./plan";
import { Artifact, BuildPlan, GeneratedFile, WebsiteSpec } from "./types";
import { buildNextJsProject } from "./websiteBuilder";
import { BundleValidator } from "./validator";

export class GenerationService {
  constructor(
    private readonly deps: {
      artifactStore: ConvexArtifactStore;
      jobManager: JobManager;
      validator: BundleValidator;
    }
  ) {}

  startGeneration(input: { projectId: string; kind: JobKind; prompt: string }): Job {
    const job = this.deps.jobManager.createJob(input);
    setImmediate(() => {
      this.runJob(job).catch((err) => {
        this.failJob(job.jobId, err);
      });
    });
    return job;
  }

  private async runJob(job: Job): Promise<void> {
    this.deps.jobManager.setStatus(job.jobId, { status: "running" });

    const plan = generateBuildPlan(job.prompt, job.kind);
    this.deps.jobManager.appendEvent(job.jobId, {
      stage: "planning",
      message: "Build plan created",
      data: plan
    });

    const { files, websiteSpec, metadata } = await this.generateArtifacts({
      kind: job.kind,
      prompt: job.prompt,
      plan
    });

    this.deps.jobManager.appendEvent(job.jobId, {
      stage: "generation",
      message: `Generated ${files.length} files`
    });

    this.deps.jobManager.appendEvent(job.jobId, {
      stage: "validation",
      message: "Validating bundle in Docker"
    });

    const validation = await this.deps.validator.validateFiles(files);

    this.deps.jobManager.appendEvent(job.jobId, {
      stage: "validation",
      message: `Validation ${validation.status}`
    });

    const artifact = await this.deps.artifactStore.createArtifact({
      projectId: job.projectId,
      kind: job.kind,
      plan,
      files,
      metadata: {
        ...metadata,
        websiteSpec
      },
      validation
    });

    this.deps.jobManager.appendEvent(job.jobId, {
      stage: "storage",
      message: `Stored artifact v${artifact.version}`,
      data: { artifactId: artifact.artifactId, version: artifact.version }
    });

    this.deps.jobManager.setStatus(job.jobId, { status: "succeeded", artifactId: artifact.artifactId });
  }

  private async generateArtifacts(input: {
    kind: JobKind;
    prompt: string;
    plan: BuildPlan;
  }): Promise<{ files: GeneratedFile[]; websiteSpec?: WebsiteSpec; metadata: Artifact["metadata"] }> {
    if (input.kind === "website") {
      const websiteSpec = await runWebsiteAgent({ prompt: input.prompt, plan: input.plan });
      const built = buildNextJsProject({ spec: websiteSpec });
      return {
        files: built.files,
        websiteSpec,
        metadata: { componentMetadata: built.componentMetadata }
      };
    }

    const files = await runCodeAgent({ prompt: input.prompt, plan: input.plan });
    return { files, metadata: {} };
  }

  private failJob(jobId: string, err: unknown): void {
    const message = err instanceof Error ? err.message : String(err);
    this.deps.jobManager.appendEvent(jobId, {
      stage: "error",
      message
    });
    this.deps.jobManager.setStatus(jobId, { status: "failed", error: message });
  }
}
