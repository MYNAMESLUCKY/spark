import { v4 as uuidv4 } from "uuid";
import { Artifact, ArtifactKind, ArtifactSchema, BuildPlan, GeneratedFile, ValidationResult } from "./types";

export type CreateArtifactInput = {
  projectId: string;
  kind: ArtifactKind;
  plan: BuildPlan;
  files: GeneratedFile[];
  metadata?: Artifact["metadata"];
  validation?: ValidationResult;
};

export interface ConvexArtifactStore {
  createArtifact(input: CreateArtifactInput): Promise<Artifact>;
  listArtifacts(projectId: string): Promise<Artifact[]>;
  getArtifact(projectId: string, artifactId: string): Promise<Artifact | null>;
  getLatestArtifact(projectId: string): Promise<Artifact | null>;
}

export class InMemoryConvexArtifactStore implements ConvexArtifactStore {
  private readonly byProject = new Map<string, Artifact[]>();

  async createArtifact(input: CreateArtifactInput): Promise<Artifact> {
    const existing = this.byProject.get(input.projectId) ?? [];
    const version = existing.length ? existing[existing.length - 1]!.version + 1 : 1;

    const artifact: Artifact = ArtifactSchema.parse({
      artifactId: uuidv4(),
      projectId: input.projectId,
      version,
      kind: input.kind,
      createdAt: Date.now(),
      plan: input.plan,
      files: input.files,
      metadata: input.metadata ?? {},
      validation: input.validation
    });

    this.byProject.set(input.projectId, [...existing, artifact]);
    return artifact;
  }

  async listArtifacts(projectId: string): Promise<Artifact[]> {
    return [...(this.byProject.get(projectId) ?? [])];
  }

  async getArtifact(projectId: string, artifactId: string): Promise<Artifact | null> {
    const artifacts = this.byProject.get(projectId) ?? [];
    return artifacts.find((a) => a.artifactId === artifactId) ?? null;
  }

  async getLatestArtifact(projectId: string): Promise<Artifact | null> {
    const artifacts = this.byProject.get(projectId) ?? [];
    return artifacts.length ? artifacts[artifacts.length - 1]! : null;
  }
}
