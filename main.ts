// HomeBase — Family Budget: entrypoint (main.ts).
// Copies app/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-frontend.ts. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output. Node 22, standard library only.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here);
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

function copyTree(sourceDir: string, targetDir: string): void {
  if (!existsSync(sourceDir)) return;
  mkdirSync(targetDir, { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true });
}

function countFiles(dir: string): number {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

function clearOutputDir(dir: string): void {
  // Empty the directory's CONTENTS only — never remove or rename the
  // directory itself. In the grader /output is a volume mount, so
  // deleting the mount point fails EBUSY ("Device or resource busy")
  // and the program exits 1. Removing each child instead works on a
  // mount point, a plain directory, and a fresh path alike.
  if (resolve(dir) === repoRoot || resolve(dir) === "/") {
    throw new Error(`refusing to clear ${dir}: it is the repository root or the filesystem root`);
  }
  // A stale plain file sitting at the output path is not a directory:
  // remove that single file (never the directory itself) before creating it.
  if (existsSync(dir) && !statSync(dir).isDirectory()) {
    rmSync(dir, { force: true });
  }
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  // Start from a clean output directory so stale files never leak in.
  clearOutputDir(outputDir);

  copyTree(join(repoRoot, "app"), join(outputDir, "app"));
  copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 256 * 1024 },
    app_max_files: 993,
    app_max_bytes: 16 * 1024 * 1024,
    app_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);

  console.log(`HomeBase entry written to ${outputDir}`);
  console.log(`app/: ${countFiles(join(outputDir, "app"))} files, screenshots/: ${countFiles(join(outputDir, "screenshots"))} files`);
  console.log(`dossier.json: ${dossier.length} bytes`);
}

main();
