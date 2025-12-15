import { z } from "zod";

export const DependencyPlanSchema = z.object({
  runtime: z.array(z.string()).default([]),
  dev: z.array(z.string()).default([])
});

export const BuildPlanFileSchema = z.object({
  path: z.string().min(1),
  kind: z.enum(["code", "config", "page", "doc", "test"]),
  description: z.string().min(1)
});

export const BuildPlanSchema = z.object({
  planId: z.string().min(1),
  prompt: z.string().min(1),
  createdAt: z.number().int().nonnegative(),
  dependencies: DependencyPlanSchema,
  fileTree: z.array(BuildPlanFileSchema),
  buildCommands: z.array(z.string()).default([]),
  testCommands: z.array(z.string()).default([])
});

export type BuildPlan = z.infer<typeof BuildPlanSchema>;

export const GeneratedFileSchema = z.object({
  path: z.string().min(1),
  content: z.string()
});

export type GeneratedFile = z.infer<typeof GeneratedFileSchema>;

export const ValidationResultSchema = z.object({
  status: z.enum(["passed", "failed", "skipped"]),
  logs: z.string().default(""),
  startedAt: z.number().int().nonnegative().optional(),
  finishedAt: z.number().int().nonnegative().optional()
});

export type ValidationResult = z.infer<typeof ValidationResultSchema>;

export const WebsiteSectionSchema = z.object({
  id: z.string().min(1),
  component: z.string().min(1),
  props: z.record(z.string(), z.unknown()).default({})
});

export const WebsiteSpecSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  sections: z.array(WebsiteSectionSchema).min(1)
});

export type WebsiteSpec = z.infer<typeof WebsiteSpecSchema>;

export const ComponentMetadataSchema = z.object({
  components: z.array(
    z.object({
      id: z.string(),
      component: z.string(),
      props: z.record(z.string(), z.unknown())
    })
  )
});

export type ComponentMetadata = z.infer<typeof ComponentMetadataSchema>;

export const ArtifactKindSchema = z.enum(["code", "website"]);

export type ArtifactKind = z.infer<typeof ArtifactKindSchema>;

export const ArtifactSchema = z.object({
  artifactId: z.string().min(1),
  projectId: z.string().min(1),
  version: z.number().int().positive(),
  kind: ArtifactKindSchema,
  createdAt: z.number().int().nonnegative(),
  plan: BuildPlanSchema,
  files: z.array(GeneratedFileSchema),
  metadata: z
    .object({
      componentMetadata: ComponentMetadataSchema.optional(),
      websiteSpec: WebsiteSpecSchema.optional()
    })
    .default({}),
  validation: ValidationResultSchema.optional()
});

export type Artifact = z.infer<typeof ArtifactSchema>;
