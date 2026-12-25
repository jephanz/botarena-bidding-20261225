// BotArena bidding strategy (deterministic, no randomness, no clock):
// - A bid is only legal when it beats the floor cost 3*size, stays at or
//   under the ceiling, and the order size fits the remaining capacity.
//   Any row failing those checks is an automatic "pass".
// - For legal rows we bid frugally but competitively: start at the
//   cheapest legal bid (3*size + 1) and spend a deterministic fraction
//   of the headroom up to the ceiling. Seat 2 spends more because seat 1
//   wins ties, so seat 2 must clear a rival's likely bid outright.
//   Late orders spend more (fewer chances left in the sweep), orders
//   that nearly fill capacity spend more (capacity would otherwise be
//   wasted), and generous ceilings spend a slightly larger share.
// - We bid on every legal row, which also guarantees at least one bid
//   in any sweep that contains a legal row.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const files = readdirSync(inputDir).filter((f) => f.endsWith(".in")).sort();
if (files.length === 0) throw new Error("no .in file in input dir");
const inputName = files[0];
const raw = readFileSync(join(inputDir, inputName), "utf8").trim().split(/\s+/).map(Number);

const n = raw[0] | 0;
const out = [];
let bids = 0;
let bestFallback = -1; // row index with most headroom, for the must-bid rule
let bestHeadroom = -1;

for (let i = 0; i < n; i++) {
  const [order, size, ceiling, capacity, seat] = raw.slice(1 + i * 5, 1 + i * 5 + 5);
  const floor = 3 * size;
  const cheapest = floor + 1;
  if (size > capacity || cheapest > ceiling) {
    out.push("pass");
    continue;
  }
  const headroom = ceiling - cheapest;
  if (headroom > bestHeadroom) { bestHeadroom = headroom; bestFallback = i; }

  // Fraction of headroom to spend, built from small deterministic terms.
  let frac = 0.30;
  if (seat === 2) frac += 0.18;                    // seat 1 wins ties; seat 2 must outbid
  frac += 0.12 * (order / 30);                     // later orders: less sweep left
  const slack = capacity - size;
  if (slack <= 2) frac += 0.10;                    // capacity nearly full: use it or lose it
  else if (slack >= 12) frac -= 0.05;              // plenty of room: stay frugal
  if (ceiling >= 22) frac += 0.06;                 // rich ceiling: rivals push harder
  else if (ceiling <= 12) frac -= 0.04;            // thin ceiling: protect margin
  if (size >= 4) frac += 0.05;                     // big orders are worth winning
  else if (size === 1) frac -= 0.03;               // tiny orders: keep them cheap
  frac = Math.min(0.75, Math.max(0.10, frac));

  let bid = cheapest + Math.round(headroom * frac);
  // Seat 2 loses ties, so never sit exactly on the cheapest legal bid
  // when there is room to step one unit clear of a matching rival bid.
  if (seat === 2 && headroom >= 3 && bid === cheapest) bid = cheapest + 1;
  bid = Math.min(ceiling, Math.max(cheapest, bid));
  out.push(String(bid));
  bids++;
}

// Must bid at least once per sweep: if somehow every legal row was
// passed (not the case above, but keep the guarantee explicit), bid
// the cheapest legal amount on the row with the most headroom.
if (bids === 0 && bestFallback >= 0) {
  const size = raw[1 + bestFallback * 5 + 1];
  out[bestFallback] = String(3 * size + 1);
}

mkdirSync(outputDir, { recursive: true });
const outName = basename(inputName, ".in") + ".out";
writeFileSync(join(outputDir, outName), out.join("\n") + "\n");
