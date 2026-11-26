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

function main(): void {
  // Start from a clean output directory so stale files never leak in.
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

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
