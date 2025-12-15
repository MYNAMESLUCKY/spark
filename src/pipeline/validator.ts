import { spawn } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { GeneratedFile, ValidationResult, ValidationResultSchema } from "./types";

export interface BundleValidator {
  validateFiles(files: GeneratedFile[]): Promise<ValidationResult>;
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function writeFilesToDir(dir: string, files: GeneratedFile[]): Promise<void> {
  for (const file of files) {
    const abs = path.join(dir, file.path);
    const normalized = path.normalize(abs);
    if (!normalized.startsWith(path.normalize(dir + path.sep))) {
      throw new Error(`Unsafe path: ${file.path}`);
    }
    await fs.mkdir(path.dirname(normalized), { recursive: true });
    await fs.writeFile(normalized, file.content, "utf8");
  }
}

async function hasDocker(): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const child = spawn("docker", ["version"], { stdio: "ignore" });
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
  });
}

function runProcess(cmd: string, args: string[], opts: { cwd?: string } = {}): Promise<{ code: number | null; output: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (d) => (output += d.toString("utf8")));
    child.stderr.on("data", (d) => (output += d.toString("utf8")));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, output }));
  });
}

export class DockerBundleValidator implements BundleValidator {
  constructor(
    private readonly options: {
      enabled: boolean;
      image?: string;
      network?: "bridge" | "none";
    }
  ) {}

  async validateFiles(files: GeneratedFile[]): Promise<ValidationResult> {
    if (!this.options.enabled) {
      return ValidationResultSchema.parse({ status: "skipped", logs: "Docker validation disabled" });
    }

    if (!(await hasDocker())) {
      return ValidationResultSchema.parse({ status: "skipped", logs: "Docker not available" });
    }

    const startedAt = Date.now();
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "gen-bundle-"));

    try {
      await writeFilesToDir(tmp, files);

      const image = this.options.image ?? "node:20-bullseye";
      const network = this.options.network ?? "bridge";

      const installCmd = (await fileExists(path.join(tmp, "package-lock.json"))) ? "npm ci" : "npm install";

      const bashCmd = [
        "set -euo pipefail",
        installCmd,
        "if node -e \"const p=require('./package.json'); process.exit(p.scripts?.lint?0:1)\"; then npm run lint; fi",
        "if node -e \"const p=require('./package.json'); process.exit(p.scripts?.test?0:1)\"; then npm test; fi"
      ].join(" && ");

      const args = [
        "run",
        "--rm",
        "--cpus=1",
        "--memory=1024m",
        "--pids-limit=256",
        "--cap-drop=ALL",
        "--security-opt=no-new-privileges",
        `--network=${network}`,
        "-v",
        `${tmp}:/workspace`,
        "-w",
        "/workspace",
        image,
        "bash",
        "-lc",
        bashCmd
      ];

      const { code, output } = await runProcess("docker", args);
      const finishedAt = Date.now();

      return ValidationResultSchema.parse({
        status: code === 0 ? "passed" : "failed",
        logs: output,
        startedAt,
        finishedAt
      });
    } finally {
      await fs.rm(tmp, { recursive: true, force: true });
    }
  }
}
