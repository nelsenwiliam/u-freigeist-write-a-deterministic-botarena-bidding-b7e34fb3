// BotArena bidding strategy.
//
// How it chooses a bid: cost is 3 points per capacity unit, so a
// bid must clear 3*size and stay at or under the ceiling; when no
// such bid exists (ceiling at or under cost, or the order is bigger
// than the capacity left) it passes. Otherwise it bids cost plus a
// share of the headroom between cost and ceiling. The share grows
// when capacity is plentiful relative to the orders still to come
// (spend it or lose it) and shrinks when capacity is scarce (save
// units for richer orders). Seat 2 shades one point lower, because
// seat 1 wins equal bids, so matching a likely bid loses anyway.
// Everything is a pure function of the moment shown: deterministic.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
const lines = readFileSync(join(inputDir, name), "utf8")
  .split("\n")
  .filter((line) => line.trim().length > 0);

const answers = [];
for (const line of lines.slice(1)) {
  const [order, size, ceiling, capacity, seat] = line
    .trim()
    .split(/\s+/)
    .map(Number);
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) {
    answers.push("pass");
    continue;
  }
  const ordersLeft = Math.max(1, 31 - order);
  const plenty = capacity / (3 * ordersLeft); // ~1 when capacity matches demand
  let share = 0.55 - 0.25 * Math.min(1, plenty);
  if (order >= 26) share -= 0.15; // late: convert leftover capacity
  let bid = cost + Math.max(1, Math.round((ceiling - cost) * share));
  if (seat === 2) bid -= 1;
  bid = Math.max(cost + 1, Math.min(ceiling, bid));
  answers.push(String(bid));
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, name.replace(/\.in$/, ".out")),
  answers.join("\n") + "\n",
  "utf8"
);
