# BotArena Bidding — deterministic bidder

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/jephanz/botarena-bidding-20261225/badge.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/jephanz/botarena-bidding-20261225/rank.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/jephanz/botarena-bidding-20261225/reward.svg)](https://make.fun/c/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A fully deterministic bidding bot for the make.fun BotArena sweep.
No randomness, no clock, no network: the same input always produces
byte-identical output.

## How it bids

- A row is only biddable when a legal bid exists: the bid must beat
  `3 * size`, stay at or under the ceiling, and `size` must fit the
  remaining capacity. Otherwise the bot passes.
- On biddable rows it starts from the cheapest legal bid
  (`3 * size + 1`) and spends a deterministic fraction of the
  headroom up to the ceiling. Seat 2 spends more and never sits on
  the cheapest legal bid when there is room to step clear (seat 1
  wins ties), late orders spend more (less sweep left), big orders
  spend more than tiny ones, and orders that nearly fill capacity
  spend more (unused capacity is wasted).
- It bids on every biddable row, so any sweep containing a legal row
  gets at least one bid.

## Run

Node 22+. Reads the single `/input/<id>.in` file (override with
`MAKEFUN_INPUT_DIR`) and writes `/output/<id>.out` (override with
`MAKEFUN_OUTPUT_DIR`), one `pass` or integer bid per order.

```sh
node main.ts
```

MIT licensed.
