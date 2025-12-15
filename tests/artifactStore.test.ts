import { describe, expect, it } from "vitest";
import { InMemoryConvexArtifactStore } from "../src/pipeline/artifactStore";
import { generateBuildPlan } from "../src/pipeline/plan";

describe("artifact storage", () => {
  it("stores artifacts per project with version history", async () => {
    const store = new InMemoryConvexArtifactStore();
    const projectId = "proj_1";

    const plan1 = generateBuildPlan("First", "code");
    const a1 = await store.createArtifact({
      projectId,
      kind: "code",
      plan: plan1,
      files: [{ path: "README.md", content: "one" }]
    });

    const plan2 = generateBuildPlan("Second", "code");
    const a2 = await store.createArtifact({
      projectId,
      kind: "code",
      plan: plan2,
      files: [{ path: "README.md", content: "two" }]
    });

    expect(a1.version).toBe(1);
    expect(a2.version).toBe(2);

    const listed = await store.listArtifacts(projectId);
    expect(listed).toHaveLength(2);

    const latest = await store.getLatestArtifact(projectId);
    expect(latest?.artifactId).toBe(a2.artifactId);

    const fetched = await store.getArtifact(projectId, a1.artifactId);
    expect(fetched?.files[0]?.content).toBe("one");
  });

  it("isolates version sequences by project", async () => {
    const store = new InMemoryConvexArtifactStore();
    const a1 = await store.createArtifact({
      projectId: "p1",
      kind: "website",
      plan: generateBuildPlan("x", "website"),
      files: [{ path: "a", content: "1" }]
    });
    const a2 = await store.createArtifact({
      projectId: "p2",
      kind: "website",
      plan: generateBuildPlan("y", "website"),
      files: [{ path: "b", content: "2" }]
    });

    expect(a1.version).toBe(1);
    expect(a2.version).toBe(1);
  });
});
