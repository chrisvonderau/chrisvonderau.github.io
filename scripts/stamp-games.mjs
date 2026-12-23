#!/usr/bin/env node
/*
 * stamp-games.mjs — bump the "updated" timestamp in games.js for every game
 * whose <slug>/index.html changed in the push being processed.
 *
 * Run by .github/workflows/stamp-games.yml. Reads BEFORE_SHA / AFTER_SHA
 * from the environment (the push range); falls back to HEAD~1..HEAD.
 *
 * Changed games are stamped in diff order, one minute apart, so the last
 * game in the diff ends up newest. Only the "updated" field changes —
 * versions in href (?v=) stay whatever the game build itself carries.
 * If no catalog entry matches a changed folder, it is reported and skipped.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const before = process.env.BEFORE_SHA;
const after = process.env.AFTER_SHA || "HEAD";
const zeroSha = /^0+$/.test(before || "");

let diffRange;
if (before && !zeroSha) {
  diffRange = [before, after];
} else {
  // First push of a branch or unknown range: compare against the parent.
  diffRange = ["HEAD~1", "HEAD"];
}

let changedFiles = [];
try {
  const out = execFileSync("git", ["diff", "--name-only", ...diffRange], {
    encoding: "utf8",
  });
  changedFiles = out.split("\n").map((s) => s.trim()).filter(Boolean);
} catch (err) {
  console.error(`git diff ${diffRange.join(" ")} failed: ${err.message}`);
  process.exit(1);
}

const slugs = [];
for (const file of changedFiles) {
  const m = file.match(/^([^/]+)\/index\.html$/);
  if (m && !slugs.includes(m[1])) slugs.push(m[1]);
}

if (slugs.length === 0) {
  console.log("No game index.html files changed — nothing to stamp.");
  process.exit(0);
}

const catalogPath = "games.js";
const lines = readFileSync(catalogPath, "utf8").split("\n");
const now = Date.now();
let stamped = 0;

slugs.forEach((slug, i) => {
  const stamp = new Date(now + i * 60_000).toISOString().replace(/\.\d{3}Z$/, "Z");
  const needle = `"slug":"${slug}"`;
  const idx = lines.findIndex((line) => line.includes(needle));
  if (idx === -1) {
    console.log(`No games.js entry for "${slug}" — skipped.`);
    return;
  }
  const updatedLine = lines[idx].replace(
    /"updated":"[^"]*"/,
    `"updated":"${stamp}"`
  );
  if (updatedLine === lines[idx]) {
    console.log(`Entry for "${slug}" has no "updated" field — skipped.`);
    return;
  }
  lines[idx] = updatedLine;
  stamped += 1;
  console.log(`Stamped ${slug} -> ${stamp}`);
});

if (stamped > 0) {
  writeFileSync(catalogPath, lines.join("\n"));
  console.log(`games.js updated (${stamped} game(s) stamped).`);
} else {
  console.log("No catalog entries stamped.");
}
