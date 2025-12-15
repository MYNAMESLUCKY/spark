import { v4 as uuidv4 } from "uuid";
import { BuildPlan, BuildPlanSchema } from "./types";

export type PlanKind = "code" | "website";

export function generateBuildPlan(prompt: string, kind: PlanKind): BuildPlan {
  const now = Date.now();
  const planId = uuidv4();

  const base = {
    planId,
    prompt,
    createdAt: now,
    dependencies: {
      runtime: [] as string[],
      dev: [] as string[]
    },
    fileTree: [] as BuildPlan["fileTree"],
    buildCommands: [] as string[],
    testCommands: [] as string[]
  };

  if (kind === "website") {
    base.dependencies.runtime.push("next", "react", "react-dom");
    base.dependencies.dev.push("typescript", "eslint");
    base.fileTree.push(
      {
        path: "package.json",
        kind: "config",
        description: "Next.js package manifest"
      },
      {
        path: "app/layout.tsx",
        kind: "page",
        description: "Root layout"
      },
      {
        path: "app/page.tsx",
        kind: "page",
        description: "Home page composed of generated sections"
      },
      {
        path: "components/sections.tsx",
        kind: "code",
        description: "Generated section components"
      },
      {
        path: "generated/component-metadata.json",
        kind: "config",
        description: "Component metadata for the builder/UI"
      }
    );
    base.buildCommands.push("npm run build");
    base.testCommands.push("npm test", "npm run lint");
  } else {
    base.dependencies.runtime.push("express");
    base.dependencies.dev.push("typescript", "vitest");
    base.fileTree.push(
      {
        path: "package.json",
        kind: "config",
        description: "Node/TypeScript package manifest"
      },
      {
        path: "src/index.ts",
        kind: "code",
        description: "Entrypoint"
      },
      {
        path: "README.md",
        kind: "doc",
        description: "Usage and overview"
      },
      {
        path: "tests/basic.test.ts",
        kind: "test",
        description: "Basic tests"
      }
    );
    base.buildCommands.push("npm run build");
    base.testCommands.push("npm test", "npm run lint");
  }

  return BuildPlanSchema.parse(base);
}
