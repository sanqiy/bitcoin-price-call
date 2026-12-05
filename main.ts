// Bitcoin Price Call: One Number, One Case — make.fun entry (program/v1, Node 22+).
// A tiny Node program that writes one short BTC/USD forecast for
// 21:00 WIB (14:00 UTC) on 5 December 2026 — one number plus its
// reasoning — to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR /
// $MAKEFUN_OUTPUT). Gate, per the kit's RULES.txt: UTF-8 text, 1 to
// 280 characters, not only whitespace.
//
// Market facts used (checked 2026-12-05 ~09:40 CST): BTC ~$44,600,
// down ~15% in 24h after an intraday flush to $42,000 (from ~$53,600),
// and below its ~$52,900 realized price. The call: a relief bounce
// toward $47,000 by 14:00 UTC, invalidated by a break back below $42,000.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The forecast. The number is definite — $47,000 at 21:00 WIB — and
// the reasoning names the driver (the $42,000 flush clearing leveraged
// longs, buyers stepping in) and the cap (the broken $52,900 realized
// price), plus the level that would prove it wrong.
const FORECAST =
  "BTC $47,000 at 21:00 WIB: the $42,000 flush cleared leveraged longs " +
  "and buyers stepped in \u2014 a relief bounce toward $47k, capped by " +
  "the broken $52,900 realized price. Wrong if BTC breaks back below " +
  "$42,000.";

const GATE = { minChars: 1, maxChars: 280 } as const;
const DEFAULT_OUTPUT = "/output/entry.txt";

// Every gate problem in `text`, or an empty list when it passes.
// Characters are counted as code points, so an astral-plane character
// counts once, the way the gate measures the file.
function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text];
  if (chars.length < GATE.minChars) problems.push("entry is empty");
  if (chars.length > GATE.maxChars) {
    problems.push(
      `entry is ${chars.length} characters, over the ${GATE.maxChars} limit`,
    );
  }
  if (text.trim().length === 0) problems.push("entry is only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("entry must be a single line");
  }
  // No control characters: the file is meant to be read by a judge.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) {
    problems.push("entry contains control characters");
  }
  return problems;
}

// Where the entry goes. MAKEFUN_OUTPUT_DIR names the directory holding
// entry.txt and wins; MAKEFUN_OUTPUT names the file itself when it
// ends in .txt, otherwise the directory holding entry.txt. Without
// either, the grader's /output/entry.txt is used.
function outputPath(): string {
  const dirOverride = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirOverride) return resolve(join(dirOverride, "entry.txt"));
  const override = process.env.MAKEFUN_OUTPUT;
  if (!override) return DEFAULT_OUTPUT;
  return override.endsWith(".txt")
    ? resolve(override)
    : resolve(join(override, "entry.txt"));
}

function main(): void {
  const problems = gateProblems(FORECAST);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  const path = outputPath();
  mkdirSync(dirname(path), { recursive: true });
  // Exactly the forecast: UTF-8, no trailing newline.
  writeFileSync(path, FORECAST, "utf8");
  // Read it back and confirm the bytes on disk are the forecast, so a
  // silent encoding or newline change fails here, not at grading.
  // Compare bytes, not just the decoded string, so a UTF-8 encoding
  // difference (e.g. a normalised dash) is caught too.
  const onDisk = readFileSync(path);
  const expected = Buffer.from(FORECAST, "utf8");
  if (!onDisk.equals(expected)) {
    console.error("gate failed: written file does not match the entry forecast");
    process.exit(1);
  }
  const roundTripped = gateProblems(onDisk.toString("utf8"));
  if (roundTripped.length > 0) {
    for (const problem of roundTripped) {
      console.error(`gate failed: ${problem}`);
    }
    process.exit(1);
  }
  console.log(`wrote ${path} (${[...FORECAST].length} chars)`);
}

main();
