// node scripts/audit-brand-refs.mjs
// Lists every reference to a logo / favicon / icon image that does NOT point at the
// new structure (/public/favicon, /src/assets/logo, /src/assets/icons), plus old files on disk.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const SKIP = new Set(["node_modules", "dist", "release", ".git", "out", "build"]);
const TEXT = /\.(html|jsx?|tsx?|css|scss|json|cjs|mjs|md)$/i;
const IMG = /\.(png|svg|ico|webp|jpe?g|gif)$/i;
const NEW_LOC = /(favicon\/|assets\/logo\/|assets\/icons\/)/;
const REF = /['"`(]([^'"`()\s]*(?:logo|favicon|icon|apple-touch)[^'"`()\s]*\.(?:png|svg|ico|webp|jpe?g|gif))/gi;

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    statSync(p).isDirectory() ? walk(p) : files.push(p);
  }
})(ROOT);

const rel = (p) => relative(ROOT, p).split(sep).join("/");

console.log("\n== Old references in code ==");
let refs = 0;
for (const f of files.filter((f) => TEXT.test(f))) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(REF)) {
      if (NEW_LOC.test(m[1])) continue;
      refs++;
      console.log(`${rel(f)}:${i + 1}  ${m[1]}`);
    }
  });
}
if (!refs) console.log("none");

console.log("\n== Old image files outside the new folders ==");
let old = 0;
for (const f of files.filter((f) => IMG.test(f))) {
  const r = rel(f);
  if (NEW_LOC.test(r) || !/(logo|favicon|icon)/i.test(r)) continue;
  old++;
  console.log(r);
}
if (!old) console.log("none");
