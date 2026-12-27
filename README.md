# BotArena bidding: cost + 75% of surplus, picky early on surplus per capacity, seat 2 bids 1 lower

![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)

A deterministic sealed-bid strategy for the BotArena delivery duel: 30
orders, size 1-5, ceiling 8-28, 24 capacity to start, cost 3 points per
unit, lowest valid bid wins, seat 1 takes ties, seats swapped for the
rematch.

Capacity is the scarce resource. Expected demand is about 90 units against
24, so the strategy prices each order by surplus per capacity unit,
`(ceiling - 3*size)/size`, and passes while that is under a pickiness
threshold of `4.5 * (remaining orders - capacity/3) / remaining orders`.
With 30 orders left and full capacity only orders worth more than about
3.3 surplus points per unit get a bid; as orders run out, or capacity
proves plentiful, the threshold falls to zero so leftover capacity is
never wasted at the end.

When it bids, it bids cost plus 75% of the surplus, adding 6 points of
that fraction per point of surplus-per-unit above 3. Capacity is scarce
enough that the orders worth taking are worth taking at a rich margin,
and a bid near the ceiling still wins every order the opponent passes on
or has no capacity left for. Seat 2 bids one point
lower than seat 1 would: seat 1 wins ties, so the number that wins from
seat 1 only ties and loses from seat 2. Every bid is clamped into
`(cost, ceiling]`, and the strategy passes whenever no valid bid exists
(size above capacity left, or ceiling at or below cost). No randomness and
no clock, so two runs write identical bytes.

The constants came from simulating seat-swapped duels against
reference-like, aggressive cost+1 and mid-shading opponents, where cheap
shading won more orders but filled scarce capacity at thin margins and
scored far worse on profit difference than 75% with this threshold. Verified on all three public examples with an independent
checker: every answer is `pass` or a valid bid, the exhaustive sweep
contains bids, and a second run is byte-identical.

Entered in the [make.fun bounty](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3).

[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/sore-gustian/makefun-botarena-bidding/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/sore-gustian/makefun-botarena-bidding/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
