# Superteam Earn submission — Long Tail: Trading & Financial Markets

**Status:** Built + verified locally 2026-12-08. GitHub repo NOT yet
created, Pages NOT enabled, video NOT yet on YouTube — all done by the
main session after review. Latest-submit target: 2026-12-14.
Listing: https://superteam.fun/earn/listing/long-tail-trading-and-financial-markets-with-coingecko-data/
Submit via the human account @courageous-maroon-33.

---

## Project name
TailSize

## Title / one-liner
Position sizing + rules backtesting for long-tail Solana tokens:
derive the size from the token's real volatility and liquidity with
every step shown, then prove one fixed strategy against its actual
90 days of CoinGecko prices — costs included, losses printed.

## Description
Long-tail Solana tokens routinely swing 200–300% a year, sit in pools
a single order can move, and fall 40–90% peak-to-trough inside a
quarter. Traders size those positions by feel anyway — a round number
of dollars, no stop, no idea what a normal day's move does to the
position — and test strategies, if at all, on cherry-picked windows
with no costs.

TailSize does both jobs with fixed, published rules and real data:

1. **Safety context** — the token first runs through a transparent
   due-diligence checklist over live CoinGecko API data and Solana
   mainnet facts (market & liquidity 30, price behaviour 20, holder
   concentration 25, mint & freeze authority 15, community interest
   10), producing the safety score and the measured 90-day volatility
   and liquidity the rest of the plan consumes.
2. **Position size** — one published formula: stop distance = 2 ×
   daily volatility (floored 2%, capped 60%); raw size = risk budget
   ÷ stop distance; a checklist haircut (safety ≥ 70 full, 50–69
   half, < 50 quarter); then hard caps — at most 1% of 24h volume,
   at most 25% of the portfolio. The plan prints every step and names
   the binding cap. Missing volatility or price → the tool refuses
   to size rather than guessing.
3. **Backtest** — one fixed strategy (EMA 10/30 trend filter,
   volatility-targeted entries with a 20% minimum-volatility gate,
   trend exit + 15% hard stop, 0.25% fee + 0.30% slippage per side)
   run over the token's real 90 daily closes, reported next to
   buy-and-hold with max drawdown, win rate, exposure, and a full
   trade log.

From the first real run (2026-12-08), over a falling 90 days: BONK
(safety 79, volatility 96%) sizes to $996.65 on a $10,000 portfolio at
1% risk — the loss at the stop is exactly the $100 budget — and the
rules lost −6.8% against buy-and-hold's −40.6% (max drawdown −9.7%
vs −56.1%). STONK's trend filter never fired, so the strategy kept
$10,000 against a −65.5% hold (−91.5% peak-to-trough). AVA (safety
41, volatility 304%) is cut to a $78.62 quarter-size, and its
backtest prints −9.4% vs −9.2% for holding — slightly worse, and
published anyway. USDC trips the volatility gate and is never
traded. Calibration anchors BONK (79), JUP (66) and USDC (76)
reproduce exactly the safety scores our other Long Tail entries
publish for them.

This is a separate project from our other track entries: the AI
Agents entry writes a single-token research memo, the Analytics
entry ranks the trending universe daily, and the Consumer Apps entry
gives newcomers a one-screen verdict. This one is a trading tool —
the sizer, backtester, price-series module and plan pipeline are new
code built 8 Dec for this track; the due-diligence engine is forked
from our own track-1 project and credited in the README.

Data provided by CoinGecko API and Solana mainnet RPC. A research
and risk-planning aid, not investment advice.

## How it meets the five criteria
1. **Usefulness** — a real problem for a specific user: anyone sizing
   a long-tail Solana position. The demo flow is the use case (token
   → safety → sized plan → rules proof), and the examples include
   genuinely long-tail tokens from the trending universe, not staged
   ones.
2. **CoinGecko data at work** — CoinGecko data drives both halves:
   coin profile + market data and 90-day price history feed the
   safety checklist and the sizer's volatility/liquidity inputs, and
   the same 90-day series is what the backtester runs on — without
   the API there is no size and no backtest.
3. **Execution** — it works end to end: `node src/run.js` builds all
   five plans, `npm start` serves them on http://localhost:8792, and
   `/api/plan` builds a plan live for any mint or CoinGecko id with
   custom portfolio/risk inputs. The README setup was run verbatim
   on a clean checkout of this repo.
4. **Solana integration** — meaningful on-chain use: mint/freeze
   authority and largest accounts are read directly from Solana
   mainnet via JSON-RPC and sit inside the safety score that sets
   the sizer's haircut — on-chain control risk literally shrinks the
   position.
5. **Design and demo** — one plan per token on one page: the size
   with its steps, the backtest with its equity chart and trade log,
   the checklist behind both. The 3-minute story is: size BONK (the
   budget comes out exact) → AVA (sized down, loss printed) → USDC
   (the gates say no trade).

**Track lens — "Are the numbers right, and is the risk handled?"**
The numbers are reproducible: fixed formulas, fixed strategy
constants, a deterministic backtester, every figure sourced with its
endpoint and fetch timestamp, and calibration anchors that match our
other entries to the point. The risk is the product: volatility-based
stops, a safety haircut, liquidity and concentration caps, a
minimum-volatility gate, hard stops in the strategy, and costs
charged on every trade. The run's honest headline is drawdown
control, not profit — win rate 0% on three closed trades, printed.

## Links
- **Live demo:** https://rongt9161-oss.github.io/coingecko-tailsize/
  (TO FILL after Pages is enabled — hosted demo with five pre-run
  example plans; live plans run from the local server.)
- **GitHub repo:** https://github.com/rongt9161-oss/coingecko-tailsize
  (TO FILL after the repo is created and pushed.)
- **Demo video (≤3 min):** (TO FILL after YouTube upload — local file:
  `video/tailsize-demo.mp4`, 114 s, 1280×720, currently captioned
  silent; narration script + TTS chunks in `video/narration-script.md`
  and `video/chunk*.txt`.)
- **Today's plans (in repo):**
  https://github.com/rongt9161-oss/coingecko-tailsize/blob/main/reports/2026-12-08/summary.md
  (TO FILL after push — summary + 5 full plans with trade logs.)

## Tech
Node.js (standard library only, zero dependencies) · CoinGecko API
(coins, market_chart, onchain top holders) · Solana JSON-RPC
(getAccountInfo, getTokenLargestAccounts) · static plan pages + local
server.
