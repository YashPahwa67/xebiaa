import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '../frontend/package.json')
);
const esbuild = require('esbuild');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === 'dist') continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else if (/\.tsx?$/.test(ent.name)) files.push(p);
  }
  return files;
}

async function convertFile(file, { format, jsx }) {
  const code = fs.readFileSync(file, 'utf8');
  const loader = file.endsWith('.tsx') ? 'tsx' : 'ts';
  const ext = file.endsWith('.tsx') ? '.jsx' : '.js';
  const result = await esbuild.transform(code, {
    loader,
    format,
    jsx: jsx || undefined,
    target: 'es2022',
  });
  const out = file.replace(/\.tsx?$/, ext);
  fs.writeFileSync(out, result.code);
  fs.unlinkSync(file);
  console.log(`${file} -> ${out}`);
}

async function main() {
  const feSrc = path.join(ROOT, 'frontend/src');
  for (const file of walk(feSrc).filter((f) => !f.endsWith('.d.ts'))) {
    await convertFile(file, { format: 'esm', jsx: 'automatic' });
  }
  const viteConfig = path.join(ROOT, 'frontend/vite.config.ts');
  if (fs.existsSync(viteConfig)) {
    await convertFile(viteConfig, { format: 'esm' });
  }
  for (const typesDir of [path.join(feSrc, 'types')]) {
    if (fs.existsSync(typesDir)) fs.rmSync(typesDir, { recursive: true, force: true });
  }
  const viteEnv = path.join(feSrc, 'vite-env.d.ts');
  if (fs.existsSync(viteEnv)) fs.unlinkSync(viteEnv);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
