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
const source = readFileSync(catalogPath, "utf8");
const start = source.indexOf("[", source.indexOf("window.VG_GAMES"));
const end = source.lastIndexOf("]") + 1;
const games = JSON.parse(source.slice(start, end));
const now = Date.now();
let stamped = 0;
for (const slug of slugs) {
  const game = games.find(g => g.slug === slug && g.cat !== "vault");
  if (!game) continue;
  // Preserve an explicit release timestamp supplied with this build.
  if (before && !zeroSha && game.updated) {
    const prior = execFileSync("git",["show",before+":games.js"],{encoding:"utf8"});
    const old = JSON.parse(prior.slice(prior.indexOf("[",prior.indexOf("window.VG_GAMES")),prior.lastIndexOf("]")+1)).find(g=>g.slug===slug);
    if (old?.updated !== game.updated) continue;
  }
  game.updated = new Date(now + stamped * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
  stamped++;
}
if (stamped) {
  const list = "[\n" + games.map(g => JSON.stringify(g)).join(",\n") + "\n]";
  writeFileSync(catalogPath,source.slice(0,start)+list+source.slice(end));
}
