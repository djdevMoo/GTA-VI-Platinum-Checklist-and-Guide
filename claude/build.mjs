#!/usr/bin/env node
// Builds the Claude Project knowledge files and the Skill from the guide itself.
//   node claude/build.mjs
// Reads index.html + BRIEF.md and writes:
//   claude/gta6-platinum/references/guide-data.md   (Skill)
//   claude/gta6-platinum/references/brief.md        (Skill)
//   claude/project/guide-data.md                    (Project knowledge)
//   claude/project/brief.md                         (Project knowledge)
//   claude/gta6-platinum.zip                        (upload this as a Skill)
// Re-run it whenever index.html changes so Claude always has the current guide.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const brief = fs.readFileSync(path.join(root, "BRIEF.md"), "utf8");

// ---- pull the data constants out of the page script --------------------------------
const start = html.indexOf("const PP =");
const end = html.indexOf('const KEY="gta6-plat-v1"');
if (start < 0 || end < 0) throw new Error("Could not find the data block in index.html");
const names = ["L","TIER","CATS","TROPHIES","RULES","CHAPTERS","PHASE2","PHASE3","COMPLETION","SKIPS",
  "MEDITATION","STRANDS","GARAGES","GANGS","VAULTS","SMALLBANKS","RANGES","DRONES","RACES","CARDS",
  "CHALLENGES","LOCS","CONTROLS","PATCHES","CONFLICTS","SOURCES"];
const D = vm.runInNewContext(html.slice(start, end) + `;({${names.join(",")}})`, {});

const stats = [...html.matchAll(/<div class="stat"><b>([^<]+)<\/b><span>([^<]+)<\/span><\/div>/g)].map(m => `${m[1]} ${m[2].replace("*", "")}`);
const foot = (html.match(/<p class="foot">([\s\S]*?)<\/p>/) || [, ""])[1];
const updated = (foot.match(/Updated (.+?)\.(?:\s|$)/) || foot.match(/Compiled ([^,]+),/) || [, "unknown"])[1];
const LIVE = "https://djdevmoo.github.io/GTA-VI-Platinum-Checklist-and-Guide/";
const RAW = "https://raw.githubusercontent.com/djdevMoo/GTA-VI-Platinum-Checklist-and-Guide/main/claude/project/guide-data.md";

// ---- helpers ---------------------------------------------------------------------
const ent = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const md = s => String(s ?? "")
  .replace(/<\/?b[^>]*>/g, "**").replace(/<\/?(i|em)>/g, "*")
  .replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "")
  .replace(/&[a-z#0-9]+;/g, e => ent[e] ?? e)
  .replace(/\*\*\s*\*\*/g, "").trim();
const tierName = t => D.TIER[t][0];
const tby = Object.fromEntries(D.TROPHIES.map(t => [t.id, t]));
const out = [];
const w = (...l) => out.push(...l);
const links = ls => (ls || []).map(l => `[${l[0]}](${l[1]})`).join(" · ");

// ---- document --------------------------------------------------------------------
w(`# GTA VI Platinum Guide: full data`,
  ``,
  `Generated from the guide's \`index.html\` by \`claude/build.mjs\`. Guide version: **${updated}**.`,
  `Live guide: ${LIVE}`,
  `Latest copy of this file: ${RAW}`,
  ``,
  `IDs in \`backticks\` are the keys the guide uses to save progress. They appear in the user's backup code (see the last section).`,
  ``,
  `## Overview`,
  ``,
  `- Platinum: **Vice Got a Price!** (PS5). Earn every other trophy. All single player.`,
  `- ${stats.join(" · ")}`,
  `- Tiers: 1 Platinum, 2 Gold, 6 Silver, 46 Bronze. 28 hidden.`,
  `- Route: Phase 1 story + optional missions (60–80 h) → Phase 2 A Long Road minimum (~100 h) → Phase 3 Strangers & Freaks + leftovers (~10 h).`,
  `- *A Long Road* (100% completion) is required for the platinum, so the 100% checklist is part of the platinum route. Everything else that isn't on the checklist or a trophy can be skipped.`,
  ``,
  `## Golden rules`, ``);
D.RULES.forEach((r, i) => w(`${i + 1}. **${md(r[0])}**: ${md(r[1])}`));

w(``, `## Roadmap by chapter`, ``);
const flag = { miss: " ⚠ *do on time*", j: " *(Jason only)*", l: " *(Lucia only)*" };
D.CHAPTERS.forEach(c => {
  w(`### Chapter ${c.n}: ${md(c.title)} (${md(c.meta)})`, ``,
    `Trophies that pop: ${c.pops.map(id => `${tby[id].name} \`${id}\``).join(", ")}`, ``,
    `Unlocks:`, ...c.unlocks.map(u => `- ${md(u)}`), ``, `Do now:`);
  c.tasks.forEach(([id, main, sub, f]) => w(`- \`${id}\` ${md(main)}${sub ? ` — ${md(sub)}` : ""}${flag[f] || ""}`));
  w(``);
});
w(`### Phase 2: A Long Road (after the credits)`, ``);
D.PHASE2.forEach(([id, main, sub]) => w(`- \`${id}\` ${md(main)}${sub ? ` — ${md(sub)}` : ""}`));
w(``, `### Phase 3: Cleanup`, ``);
D.PHASE3.forEach(([id, main, sub]) => w(`- \`${id}\` ${md(main)}${sub ? ` — ${md(sub)}` : ""}`));

w(``, `## All 55 trophies`, ``,
  `Confidence: *Single source* = only one guide has a detailed method; *Sources differ* = guides disagree (both versions given).`, ``);
let lastCat = "";
D.TROPHIES.forEach(t => {
  if (t.cat !== lastCat) { lastCat = t.cat; w(`### ${t.cat === "plat" ? "Platinum" : D.CATS[t.cat].label}`, ``); }
  const tags = [tierName(t.tier), t.hidden ? "Hidden" : "", t.conf === "single" ? "Single source" : t.conf === "conflict" ? "Sources differ" : ""].filter(Boolean).join(" · ");
  w(`#### ${t.name} \`${t.id}\``,
    `*${md(t.desc)}* — ${tags}`,
    `- When: ${md(t.when)} · Time: ${md(t.est)}`);
  if (t.loc) w(`- Location: ${md(t.loc)}`);
  w(`- How:`, ...t.how.map((h, i) => `  ${i + 1}. ${md(h)}`));
  if (t.warn?.length) w(`- Warnings:`, ...t.warn.map(x => `  - ${md(x)}`));
  if (t.tips?.length) w(`- Tips:`, ...t.tips.map(x => `  - ${md(x)}`));
  if (t.links?.length) w(`- Maps & sources: ${links(t.links)}`);
  w(``);
});

w(`## A Long Road: 100% checklist minimum`, ``,
  `In game: Touchpad › Progress › Stats › 100% Completion (appears after the credits; earlier progress counts). "need/total": you only need the first number. ★ = every one is required.`, ``);
D.COMPLETION.forEach((g, gi) => {
  w(`### ${md(g.group)}`, ``);
  g.items.forEach(([name, cnt, tip, all], ii) => {
    const [need, total] = cnt.split("/");
    w(`- \`hc-${gi}-${ii}\` **${md(name)}**: ${need}${total ? ` of ${total}` : " needed"}${all ? " ★" : ""} — ${md(tip)}`);
  });
  w(``);
});
w(`### Skip it: not needed for the platinum`, ``, ...D.SKIPS.map(s => `- **${md(s[0])}**: ${md(s[1])}`), ``);

w(`## Trackers`, ``,
  `### Meditation spots (Positive Mental Attitude) — 10 spots / 18 meditations`, ``,
  `Spots marked duo count once for Jason (\`-j\`) and once for Lucia (\`-l\`).`, ``);
D.MEDITATION.forEach((m, i) => w(`- ${i + 1}. **${m[0]}** — ${m[1]} ${m[2] === "duo" ? `(\`med-${i}-j\`, \`med-${i}-l\`)` : `(\`med-${i}\`)`}`));
w(``, `### Strangers & Freaks strands that count (need 8 of 10)`, ``);
D.STRANDS.forEach((s, i) => w(`- \`sf-${i}\` **${md(s[0])}** (${md(s[1])}) — ${md(s[2])}`));
w(``, `### Garages (Little Boxes) — all 8, $160,000`, ``);
D.GARAGES.forEach((g, i) => w(`- \`gar-${i}\` ${g[0]} — $${g[1].toLocaleString("en-US")}`));
w(``, `### Gang operations (Pest Control: 1 per group; 100%: all 39)`, ``);
D.GANGS.forEach((g, gi) => w(`- **${g[0]}**: ${g[1].map((o, oi) => `${o} \`gang-${gi}-${oi}\``).join(", ")}`));
w(``, `### Bank jobs (Maximum Withdrawal: 5 vaults; 100%: all 22 jobs)`, ``, `Large vaults:`);
D.VAULTS.forEach((v, i) => w(`- \`vault-${i}\` ${v[0]} — ${v[1]}`));
w(`Small banks (drawer + safe):`);
D.SMALLBANKS.forEach((b, i) => w(`- \`bank-${i}\` ${b[0]} — ${b[1]} County`));
w(``, `### Shooting ranges (The Shootist: 42 golds)`, ``);
D.RANGES.forEach((r, ri) => w(`- **${r[0]}**: ${r[1].map((c, ci) => `${c[0]} ${c[1]} golds \`rng-${ri}-${ci}\``).join(", ")}`));
w(``, `### Top Fun drone races (14 sites; par times for races 1 · 2 · 3)`, ``);
D.DRONES.forEach((d, i) => w(`- \`drone-${i}\` ${d[0]} — ${d[1]}`));
w(``, `### Race venues (Earn Cash, Not Kudos: win 20; 100%: win 30 of 40)`, ``);
D.RACES.forEach((r, i) => w(`- \`race-${i}\` ${r[0]} — ${r[1]}`));
w(``, `### Collectible card sets (trophy: 3; 100%: 15 of 18)`, ``);
D.CARDS.forEach((c, i) => w(`- \`card-${i}\` ${c[0]} — ${c[1]} cards`));
w(``, `### Challenges (One Last Thing: 50; 100%: 70 of 80)`, ``);
Object.entries(D.CHALLENGES).forEach(([cat, arr]) => {
  w(`**${cat}**`, ...arr.map((c, i) => `- \`ch-${cat}-${i}\` ${md(c[0])} — ${md(c[1])}`), ``);
});

const RAWLOC = RAW.replace("guide-data.md", "locations.md");
w(`## Collectible locations`, ``,
  `The exact location of every collectible below is in **locations.md** (latest copy: ${RAWLOC}). Search it by item name, area or county.`, ``,
  ...D.LOCS.map(c => `- **${c.t}** — ${c.sub}; need ${c.need}; ${c.g.reduce((a, g) => a + g[3].length, 0)} listed (${c.g.map(g => g[0]).join(", ")})`), ``,
  `Not listed item by item: No Flusher tags and Kitty Litter Labs (links only), Base Model Vehicles, weapons and animals (WAiNK/binocular discoveries anywhere).`, ``);
w(`## Controls (PS5)`, ``, ...D.CONTROLS.map(c => `- ${c[0]}: ${c[1]}`), ``,
  `## Patches & known issues`, ``, ...D.PATCHES.map(p => `- **${md(p[0])}**: ${md(p[1])}`), ``,
  `## Where sources disagree`, ``, ...D.CONFLICTS.map(c => `- **${md(c[0])}**: ${md(c[1])}`), ``,
  `## Sources`, ``, ...D.SOURCES.map(s => `- [${s[0]}](${s[2]}) — ${s[1]}`), ``,
  `## Reading the user's backup code`, ``,
  `In the guide, Info › Copy backup code gives a Base64 string. Decoded (Base64 → UTF-8) it is JSON like \`{"trust":1,"c1-save":1,"med-1-j":1}\`. Every key present is ticked; anything missing is not done. Key formats:`,
  `- Trophy IDs (e.g. \`paradise-lost\`) — listed next to each trophy above.`,
  `- Roadmap tasks: \`c1-…\` to \`c5-…\`, \`p2-…\`, \`p3-…\`.`,
  `- 100% checklist rows: \`hc-<group>-<row>\`.`,
  `- Trackers: \`med-N(-j|-l)\`, \`sf-N\`, \`gar-N\`, \`gang-G-O\`, \`vault-N\`, \`bank-N\`, \`rng-R-C\`, \`drone-N\`, \`race-N\`, \`card-N\`, \`ch-<Category>-N\`.`,
  `- Collectible locations: \`loc-<category>-<group>-<item>\` — every one is listed in locations.md.`,
  `- The guide also stores \`gta6-plat-v1-theme\` / \`-spoil\` / \`-hide\` separately; those aren't in the code.`, ``);

const guideData = out.join("\n").replace(/\n{3,}/g, "\n\n");

// ---- collectible locations (separate file: it's big) -------------------------------
const lo = [`# GTA VI collectible locations`, ``,
  `Generated from the guide's \`index.html\` by \`claude/build.mjs\`. Guide version: **${updated}**. Locations are condensed from PowerPyx and Push Square; each section links the full guide with maps and screenshots.`,
  `Format: \`id\` **Name** — area, county — where exactly. "need" is the 100% checklist (or trophy) minimum. IDs match the user's backup code.`, ``];
let nLoc = 0;
D.LOCS.forEach(c => {
  lo.push(`## ${c.t} (${c.sub}; need ${c.need})`, ``, md(c.note), ``, `Sources: ${links(c.src)}`, ``);
  c.g.forEach((g, gi) => {
    lo.push(`### ${g[0]} (${g[3].length} listed${g[1] ? `, need ${g[1]}` : ""})${g[2] ? ` — [map](${g[2]})` : ""}`, ``);
    g[3].forEach((it, i) => { nLoc++; lo.push(`- \`loc-${c.k}-${gi}-${i}\` **${it[0]}**${it[1] ? ` — ${it[1]}` : ""}${it[2] ? ` — ${it[2]}` : ""}`); });
    lo.push(``);
  });
});
const locData = lo.join("\n").replace(/\n{3,}/g, "\n\n");

// ---- write files -----------------------------------------------------------------
const skillDir = path.join(here, "gta6-platinum");
const targets = [path.join(skillDir, "references"), path.join(here, "project")];
for (const dir of targets) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "guide-data.md"), guideData);
  fs.writeFileSync(path.join(dir, "locations.md"), locData);
  fs.writeFileSync(path.join(dir, "brief.md"), brief);
}
const zip = path.join(here, "gta6-platinum.zip");
fs.rmSync(zip, { force: true });
// fixed timestamps so the zip only changes when its contents do
const stamp = new Date("2026-01-01T00:00:00Z");
const touch = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) touch(p); fs.utimesSync(p, stamp, stamp); } };
touch(skillDir); fs.utimesSync(skillDir, stamp, stamp);
try {
  execFileSync("zip", ["-X", "-q", "-r", zip, "gta6-platinum"], { cwd: here });
  console.log("Wrote", path.relative(root, zip));
} catch {
  console.log("zip not found: zip the claude/gta6-platinum folder yourself to upload it.");
}
console.log(`guide-data.md: ${guideData.length.toLocaleString()} chars, ${D.TROPHIES.length} trophies, version ${updated}`);
console.log(`locations.md: ${locData.length.toLocaleString()} chars, ${nLoc} locations`);
