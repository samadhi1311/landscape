#!/usr/bin/env node
/** Fails if Service Worker / Web Worker APIs appear under packages (PRD 7.0). */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const PACKAGES = join(ROOT, "packages");

const PATTERNS = [
  { name: "ServiceWorker", re: /\bServiceWorker\b/ },
  { name: "new Worker(", re: /\bnew\s+Worker\s*\(/ },
  { name: "navigator.serviceWorker", re: /navigator\.serviceWorker\b/ },
];

function listSrcFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile()) continue;
    if (!/\.tsx?$/.test(entry.name)) continue;
    const parent = entry.parentPath ?? entry.path;
    out.push(join(parent, entry.name));
  }
  return out;
}

function scanFile(file) {
  const hits = [];
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    for (const { name, re } of PATTERNS) {
      if (re.test(line)) {
        hits.push({ file, line: i + 1, name, text: line.trim() });
      }
    }
  }
  return hits;
}

const packages = existsSync(PACKAGES)
  ? readdirSync(PACKAGES, { withFileTypes: true }).filter((e) => e.isDirectory())
  : [];

const allHits = [];
for (const pkg of packages) {
  const src = join(PACKAGES, pkg.name, "src");
  if (!existsSync(src)) continue;
  for (const file of listSrcFiles(src)) {
    allHits.push(...scanFile(file));
  }
}

if (allHits.length > 0) {
  console.error("Architecture guard failed — worker APIs are forbidden in packages/*/src (PRD §7.0):\n");
  for (const hit of allHits) {
    console.error(`  ${relative(ROOT, hit.file)}:${hit.line}  [${hit.name}]  ${hit.text}`);
  }
  process.exit(1);
}

console.log("Architecture guard passed — no ServiceWorker / Worker / navigator.serviceWorker in packages/*/src");
