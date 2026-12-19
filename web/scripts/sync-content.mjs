import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backendExportDir = path.resolve(
  process.env.BACKEND_EXPORT_DIR ?? path.join(frontendRoot, '..', '..', 'vozrazhayu-backend', 'export'),
);
const exportedActsDir = path.join(backendExportDir, 'acts');
const contentActsDir = path.join(frontendRoot, 'src', 'content', 'acts');
await mkdir(contentActsDir, { recursive: true });
const exportedIndex = JSON.parse(await readFile(path.join(backendExportDir, 'index.json'), 'utf8'));
const exportedRating = JSON.parse(await readFile(path.join(backendExportDir, 'rating.json'), 'utf8'));

if (!Array.isArray(exportedIndex)) {
  throw new Error('Backend export index must be a JSON array.');
}
if (exportedRating.demo !== false || !Array.isArray(exportedRating.agencies)) {
  throw new Error('Backend rating export must contain real agency data with demo=false.');
}

const acts = new Map();
for (const entry of exportedIndex) {
  if (typeof entry.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) {
    throw new Error(`Invalid act slug in backend export: ${entry.slug}`);
  }
  if (acts.has(entry.slug)) {
    throw new Error(`Duplicate act slug in backend export: ${entry.slug}`);
  }

  const sourcePath = path.join(exportedActsDir, `${entry.slug}.json`);
  const contents = await readFile(sourcePath, 'utf8');
  const act = JSON.parse(contents);
  if (act.slug !== entry.slug) {
    throw new Error(`Act slug does not match export index: ${entry.slug}`);
  }
  acts.set(entry.slug, contents);
}

const existingActFiles = await readdir(contentActsDir, { withFileTypes: true });
for (const file of existingActFiles) {
  if (file.isFile() && file.name.endsWith('.json') && !acts.has(path.basename(file.name, '.json'))) {
    await rm(path.join(contentActsDir, file.name));
  }
}
for (const [slug, contents] of acts) {
  await writeFile(path.join(contentActsDir, `${slug}.json`), contents, 'utf8');
}
await writeFile(path.join(frontendRoot, 'src', 'data', 'rating.json'), `${JSON.stringify(exportedRating, null, 2)}\n`);
await Promise.all([
  rm(path.join(frontendRoot, '.astro', 'data-store.json'), { force: true }),
  rm(path.join(frontendRoot, 'node_modules', '.astro', 'data-store.json'), { force: true }),
]);

console.log(`Synced ${acts.size} published act(s) and ${exportedRating.agencies.length} agency row(s).`);
