import { describe, expect, it } from "vitest";
import { generateBuildPlan } from "../src/pipeline/plan";
import { BuildPlanSchema } from "../src/pipeline/types";

describe("build plan serialization", () => {
  it("serializes and parses via schema", () => {
    const plan = generateBuildPlan("Build a simple API", "code");
    const roundTripped = BuildPlanSchema.parse(JSON.parse(JSON.stringify(plan)));

    expect(roundTripped.planId).toBe(plan.planId);
    expect(roundTripped.prompt).toBe(plan.prompt);
    expect(roundTripped.fileTree.length).toBeGreaterThan(0);
  });

  it("includes next.js structure for website plans", () => {
    const plan = generateBuildPlan("Landing page", "website");
    const paths = plan.fileTree.map((f) => f.path);
    expect(paths).toContain("app/page.tsx");
    expect(paths).toContain("components/sections.tsx");
  });
});
