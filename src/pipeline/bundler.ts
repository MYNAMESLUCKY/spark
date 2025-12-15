import archiver from "archiver";
import path from "path";
import { PassThrough } from "stream";
import { finished } from "stream/promises";
import { Artifact } from "./types";

const DEFAULT_PRIVATE_PATH_PATTERNS = [
  /^\.env(\..*)?$/,
  /^node_modules\//,
  /^\.next\//,
  /^dist\//,
  /^coverage\//
];

function isSafeRelativePath(p: string): boolean {
  if (!p || p.startsWith("/") || p.includes("\\")) return false;
  const normalized = path.posix.normalize(p);
  if (normalized.startsWith("../") || normalized === "..") return false;
  return normalized === p;
}

export function filterExportableFiles(files: Artifact["files"]): Artifact["files"] {
  return files.filter((f) => {
    if (!isSafeRelativePath(f.path)) return false;
    return !DEFAULT_PRIVATE_PATH_PATTERNS.some((re) => re.test(f.path));
  });
}

export async function createArtifactZipStream(artifact: Artifact): Promise<{
  stream: PassThrough;
  finalize: () => Promise<void>;
}> {
  const out = new PassThrough();
  const archive = archiver("zip", { zlib: { level: 9 } });

  archive.on("warning", (err) => {
    if ((err as any).code !== "ENOENT") {
      out.emit("error", err);
    }
  });

  archive.on("error", (err) => {
    out.emit("error", err);
  });

  archive.pipe(out);

  for (const file of filterExportableFiles(artifact.files)) {
    archive.append(file.content, { name: file.path });
  }

  return {
    stream: out,
    finalize: async () => {
      archive.finalize();
      await finished(out);
    }
  };
}

export async function createArtifactZipBuffer(artifact: Artifact): Promise<Buffer> {
  const { stream, finalize } = await createArtifactZipStream(artifact);
  const chunks: Buffer[] = [];

  stream.on("data", (c) => {
    chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
  });

  await finalize();
  return Buffer.concat(chunks);
}
