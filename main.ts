// Deterministic BotArena bidding: bid cost + 75% of surplus, seat 2 one point lower.
//
// Short note on how it chooses a bid. A duel is 30 orders, size 1-5,
// ceiling 8-28, 24 capacity to start, cost 3 per unit, lowest valid bid
// wins and seat 1 takes ties. Capacity is the scarce resource: expected
// demand is about 90 units against 24, so early capacity spent on a thin
// order is capacity denied to a rich one later. The strategy therefore
// prices every order by surplus per capacity unit, (ceiling - 3*size)/size,
// and passes while that figure is under a pickiness threshold of
// 4.5 * (remaining orders - capacity/3) / remaining orders. Early, with 30
// orders left and full capacity, only orders worth more than about 3.3
// points of surplus per unit are worth bidding on; as orders run out or
// capacity proves plentiful the threshold falls to zero, so leftover
// capacity is never wasted at the end.
//
// When it bids, it bids cost plus 75% of the surplus, adding 6 points of
// that fraction per point of surplus-per-unit above 3: capacity is scarce
// enough that the orders worth taking are worth taking at a rich margin,
// and a bid near the ceiling still wins every order the opponent passes
// on or has no capacity left for. Seat 2 bids one point lower than seat 1
// would, because seat 1 wins ties: the same number that wins from seat 1
// only ties and loses from seat 2. The bid is always clamped into
// (cost, ceiling], and it passes whenever no valid bid exists: size above
// capacity left, or ceiling at or below cost. No randomness, no clock:
// the same moments always produce the same answers. The constants came
// from simulating seat-swapped duels against reference-like, aggressive
// cost+1 and mid-shading opponents; cheap shading won more orders but
// filled scarce capacity at thin margins and scored far worse on profit
// difference than 75% with the threshold above.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const COST_PER_UNIT = 3;
const BASE_SHARE = 0.75; // fraction of surplus bid above cost
const RICH_SHADE = 0.06; // share added per surplus-per-unit point above 3
const PICKINESS = 4.5; // early surplus-per-unit bar, scaled by scarcity

function decide(
  order: number,
  size: number,
  ceiling: number,
  capacity: number,
  seat: number,
): string {
  const cost = COST_PER_UNIT * size;
  const surplus = ceiling - cost;
  if (size > capacity || surplus <= 0) return "pass";

  const perUnit = surplus / size;
  const remaining = Math.max(1, 31 - order); // orders left, this one included
  const threshold =
    PICKINESS * Math.max(0, (remaining - capacity / 3) / remaining);
  if (perUnit < threshold) return "pass";

  let share = BASE_SHARE + RICH_SHADE * (perUnit - 3);
  share = Math.max(0.08, Math.min(0.9, share));
  let bid = cost + Math.max(1, Math.round(share * surplus));
  if (seat === 2) bid -= 1; // seat 1 wins ties, so seat 2 must undercut
  bid = Math.max(cost + 1, Math.min(ceiling, bid));
  return String(bid);
}

const name = readdirSync("/input")[0];
const text = readFileSync("/input/" + name, "utf8");
const lines = text.split("\n").filter((line) => line.trim() !== "");
const count = lines.length > 0 ? Number(lines[0]) : 0;

const answers: string[] = [];
for (let i = 0; i < count; i++) {
  const parts = (lines[i + 1] ?? "").trim().split(/\s+/).map(Number);
  const [order, size, ceiling, capacity, seat] = parts;
  answers.push(decide(order, size, ceiling, capacity, seat));
}

writeFileSync(
  "/output/" + name.replace(/\.in$/, ".out"),
  answers.length > 0 ? answers.join("\n") + "\n" : "",
);
