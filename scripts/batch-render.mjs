#!/usr/bin/env node
/**
 * Batch-renders personalized paper-collage videos from a JSON manifest.
 * Usage: node scripts/batch-render.mjs batch-example.json
 */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const manifestPath = process.argv[2] ?? 'batch-example.json';
if (!fs.existsSync(manifestPath)) {
  console.error(`Manifest not found: ${manifestPath}`);
  process.exit(1);
}

const jobs = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
if (!Array.isArray(jobs) || jobs.length === 0) {
  console.error('Manifest must be a non-empty JSON array of render jobs.');
  process.exit(1);
}

fs.mkdirSync('out/batch', {recursive: true});

for (const [index, job] of jobs.entries()) {
  const {composition, out, props = {}, extraArgs = []} = job;
  const outPath = out ?? path.join('out', 'batch', `${composition}-${index + 1}.mp4`);
  const tmpProps = path.join('out', 'batch', `_props_${index}.json`);
  fs.writeFileSync(tmpProps, JSON.stringify(props, null, 2));

  console.log(`\n[${index + 1}/${jobs.length}] Rendering ${composition} -> ${outPath}`);
  const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const res = spawnSync(
    cmd,
    ['remotion', 'render', 'src/index.ts', composition, outPath, `--props=${tmpProps}`, ...extraArgs],
    {stdio: 'inherit'},
  );
  fs.rmSync(tmpProps, {force: true});

  if (res.status !== 0) {
    console.error(`Failed on job #${index + 1} (${composition})`);
    process.exit(res.status ?? 1);
  }
}

console.log('\nBatch render complete!');
