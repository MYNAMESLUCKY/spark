import { EventEmitter } from "events";
import { v4 as uuidv4 } from "uuid";

export type JobKind = "code" | "website";
export type JobStatus = "queued" | "running" | "succeeded" | "failed";

export type JobEvent = {
  ts: number;
  stage: string;
  message: string;
  data?: unknown;
};

export type Job = {
  jobId: string;
  projectId: string;
  kind: JobKind;
  prompt: string;
  status: JobStatus;
  createdAt: number;
  updatedAt: number;
  events: JobEvent[];
  artifactId?: string;
  error?: string;
};

export class JobManager {
  private readonly jobs = new Map<string, Job>();
  private readonly emitter = new EventEmitter();

  createJob(input: { projectId: string; kind: JobKind; prompt: string }): Job {
    const now = Date.now();
    const job: Job = {
      jobId: uuidv4(),
      projectId: input.projectId,
      kind: input.kind,
      prompt: input.prompt,
      status: "queued",
      createdAt: now,
      updatedAt: now,
      events: []
    };
    this.jobs.set(job.jobId, job);
    return job;
  }

  getJob(jobId: string): Job | null {
    return this.jobs.get(jobId) ?? null;
  }

  appendEvent(jobId: string, event: Omit<JobEvent, "ts"> & { ts?: number }): void {
    const job = this.jobs.get(jobId);
    if (!job) return;

    const nextEvent: JobEvent = {
      ts: event.ts ?? Date.now(),
      stage: event.stage,
      message: event.message,
      data: event.data
    };

    job.events.push(nextEvent);
    job.updatedAt = nextEvent.ts;
    this.emitter.emit(this.eventName(jobId), nextEvent);
  }

  setStatus(jobId: string, patch: Partial<Pick<Job, "status" | "artifactId" | "error">>): void {
    const job = this.jobs.get(jobId);
    if (!job) return;
    Object.assign(job, patch);
    job.updatedAt = Date.now();
    this.emitter.emit(this.eventName(jobId), {
      ts: job.updatedAt,
      stage: "status",
      message: `Job ${job.status}`,
      data: patch
    } satisfies JobEvent);
  }

  subscribe(jobId: string, cb: (evt: JobEvent) => void): () => void {
    const name = this.eventName(jobId);
    this.emitter.on(name, cb);
    return () => {
      this.emitter.off(name, cb);
    };
  }

  private eventName(jobId: string): string {
    return `job:${jobId}`;
  }
}
