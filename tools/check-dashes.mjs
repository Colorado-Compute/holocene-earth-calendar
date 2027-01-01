import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const ROOT = process.cwd();
const IGNORE_DIRS = new Set([".git", "node_modules", "LICENSES"]);
const CHECK_EXTS = new Set([".md", ".mjs", ".js", ".ts", ".html", ".css", ".yml", ".yaml", ".json", ".toml", ".txt", ".ics"]);
const IGNORE_FILES = new Set(["LICENSE"]);

const EM_DASH = "\u2014";
const SPACED_EN_DASH = " \u2013 ";

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, out);
    } else if (!IGNORE_FILES.has(entry) && CHECK_EXTS.has(extname(entry))) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(ROOT);
const violations = [];

for (const file of files) {
  const rel = relative(ROOT, file);
  const content = readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes(EM_DASH)) {
      violations.push(`${rel}:${i + 1} contains literal em dash`);
    }
    if (line.includes(SPACED_EN_DASH)) {
      violations.push(`${rel}:${i + 1} contains spaced en dash`);
    }
  }
}

if (violations.length > 0) {
  console.error("Dash check failed:");
  for (const v of violations) console.error(`  ${v}`);
  process.exit(1);
}

console.log(`Dash check passed (${files.length} files scanned, 0 em dashes, 0 spaced en dashes).`);
