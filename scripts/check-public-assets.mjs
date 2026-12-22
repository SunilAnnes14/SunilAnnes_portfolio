import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const publicDir = join(process.cwd(), "public");
const maxBytes = 5 * 1024 * 1024;
const bad = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    const size = statSync(full).size;
    const rel = full.slice(publicDir.length + 1).replaceAll("\\", "/");
    if (entry.name.toLowerCase().endsWith(".pdf")) bad.push(`${rel}: PDF files are not allowed in public/`);
    if (size > maxBytes) bad.push(`${rel}: ${size} bytes exceeds 5 MB limit`);
  }
}

if (existsSync(publicDir)) {
  walk(publicDir);
}

if (bad.length > 0) {
  console.error("public/ asset check failed:");
  for (const line of bad) console.error(`- ${line}`);
  process.exit(1);
}

console.log("public/ asset check passed");
