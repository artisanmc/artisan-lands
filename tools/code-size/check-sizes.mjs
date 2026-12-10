#!/usr/bin/env node
// Size limits of the code, checked in CI: `node tools/code-size/check-sizes.mjs`.
//
// Two limits, both in code-size.json next to this script:
//   - a source file has at most `maxFileLines` lines;
//   - a folder holds at most `maxFolderFiles` source files directly (sub-folders not counted).
// Test files, generated files and vendored code are left out (`exclude`, regular expressions
// on the path).
//
// What is over a limit today is listed in code-size.json with its current size (`files`,
// `folders`). The list only shrinks:
//   - a listed file or folder that grows past its recorded size fails;
//   - a file or folder over a limit that is not listed fails;
//   - a listed entry that is back under the limit fails until it is removed from the list.
// A listed entry may shrink without touching the list.
//
// `--update` rewrites the list from the current code. Use it to remove or lower entries.
// A number that goes up in the diff is a file that grew: split the file instead.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const configPath = join(here, "code-size.json");
const config = JSON.parse(readFileSync(configPath, "utf8"));
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: here, encoding: "utf8" }).trim();

const SOURCE = /\.(kt|java|ts|tsx|mjs)$/;
const excluded = config.exclude.map((pattern) => new RegExp(pattern));
const isCounted = (path) => SOURCE.test(path) && !excluded.some((re) => re.test(path));

const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
  .split("\0")
  .filter((path) => path && isCounted(path));

const fileLines = {};
const folderFiles = {};
for (const path of tracked) {
  let text;
  try {
    text = readFileSync(join(root, path), "utf8");
  } catch {
    continue; // deleted in the working tree, not committed yet
  }
  const lines = text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
  if (lines > config.maxFileLines) fileLines[path] = lines;
  const folder = dirname(path);
  folderFiles[folder] = (folderFiles[folder] ?? 0) + 1;
}
for (const folder of Object.keys(folderFiles)) {
  if (folderFiles[folder] <= config.maxFolderFiles) delete folderFiles[folder];
}

const sorted = (record) => Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

if (process.argv.includes("--update")) {
  const next = { ...config, files: sorted(fileLines), folders: sorted(folderFiles) };
  writeFileSync(configPath, `${JSON.stringify(next, null, 2)}\n`);
  console.log(
    `code-size.json: ${Object.keys(fileLines).length} files, ${Object.keys(folderFiles).length} folders over the limits`,
  );
  process.exit(0);
}

const problems = [];
const stale = [];
function compare(current, listed, limit, unit) {
  for (const [path, size] of Object.entries(current)) {
    const known = listed[path];
    if (known === undefined) problems.push(`${path}: ${size} ${unit}, the limit is ${limit}`);
    else if (size > known) problems.push(`${path}: grew from ${known} to ${size} ${unit} (limit ${limit})`);
  }
  for (const path of Object.keys(listed)) {
    if (current[path] === undefined) stale.push(path);
  }
}
compare(fileLines, config.files ?? {}, config.maxFileLines, "lines");
compare(folderFiles, config.folders ?? {}, config.maxFolderFiles, "source files");

if (problems.length === 0 && stale.length === 0) {
  console.log(
    `Code size OK (${Object.keys(config.files ?? {}).length} files and ${Object.keys(config.folders ?? {}).length} folders still over the limits).`,
  );
  process.exit(0);
}
if (problems.length > 0) {
  console.error("Over a size limit (see tools/code-size/check-sizes.mjs). Split the file or the folder:");
  for (const line of problems) console.error(`  + ${line}`);
}
if (stale.length > 0) {
  console.error("Back under the limit, remove from code-size.json (or run with --update):");
  for (const path of stale) console.error(`  - ${path}`);
}
process.exit(1);
