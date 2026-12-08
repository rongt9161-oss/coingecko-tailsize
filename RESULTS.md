# RESULTS — TailSize (Trading & Financial Markets track)

Build + verification log. All figures below are from the real run on
this VM on 2026-12-08; nothing is estimated or invented.

## What was built
- New project at `~/workspace/coingecko-track2/trading/` (GitHub repo
  to be created by the main session: `coingecko-tailsize`).
- Forked from the track-1 engine via the Analytics project:
  `src/score.js`, `src/dd.js`, `src/coingecko.js`, `src/solana.js`,
  `src/env.js` (unchanged).
- New code: `src/series.js` (90d daily closes), `src/sizer.js`
  (position sizing, fixed published formula), `src/backtest.js`
  (fixed-rules backtester), `src/plan.js` (trade-plan pipeline +
  Markdown), `src/run.js` (batch runner over the example set),
  `src/report.js` (summary + overview/plan HTML), `src/server.js`
  (port 8792: `/`, `/api/latest`, `/api/plan`, `/api/health`),
  `src/cli.js`.

## Real run — 2026-12-08 (generated 07:12:53 UTC)
Command: `node src/run.js` · Example set: BONK / JUP / USDC
(calibration anchors) + AVA / STONK (long tail) · **5 plans,
0 failures.** Plan inputs: portfolio $10,000, risk 1% per trade;
backtest start equity $10,000 over 91 daily closes
(2026-09-09 → 2026-12-08).

| Token | Safety | 90d vol | Size | Binding constraint | Max loss at stop | Strategy | Buy & hold | Strat. max DD | Hold max DD | Trades (buys) | Win rate | Exposure | Fees + slippage |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BONK | 79 | 96% | $996.65 | volatility rule | $100.00 | −6.8% | −40.6% | −9.7% | −56.1% | 1 (1) | 0% | 15% | $30.30 + $36.36 |
| JUP | 66 | 110% | $436.00 | volatility rule × ½ haircut | $50.00 | −9.5% | −40.5% | −14.6% | −49.5% | 1 (1) | 0% | 26% | $26.93 + $32.31 |
| USDC | 76 | ~0% | $2,500.00 | portfolio cap (25%) | $50.00 | +0.0% | +0.0% | 0.0% | −0.1% | 0 (0) | — | 0% | $0 |
| AVA | 41 | 304% | $78.62 | volatility rule × ¼ haircut | $25.00 | −9.4% | −9.2% | −9.4% | −55.1% | 2 (3, 1 still open) | 0% | 8% | $22.51 + $27.01 |
| STONK | 60 | 291% | $164.30 | volatility rule × ½ haircut | $50.00 | +0.0% | −65.5% | 0.0% | −91.5% | 0 (0) | — | 0% | $0 |

Reading of the run (honest): a falling 90 days for the whole set. The
strategy's contribution was defensive — BONK/JUP losses cut from ~−40%
to single digits by low exposure; STONK's trend filter never fired, so
it kept $10,000 against a −65.5% hold; AVA whipsawed and the strategy
did slightly worse than holding (−9.4% vs −9.2%), printed as-is; USDC
tripped the 20% minimum-volatility gate and correctly never traded.
Win rate 0% across the 3 closed trades — the claim is drawdown
control, not profit.

### Calibration check (engine consistency with tracks 1–3)
- BONK safety **79**, JUP **66**, USDC **76** — exactly the scores the
  track-1 agent published (2026-12-03) and the Analytics + Consumer
  entries reproduced. Same engine, same anchors, same numbers, fourth
  track in a row.

### Unit verification (before the real run)
- Sizer on synthetic facts: at haircut ×1.00 the loss at the stop
  equals the risk budget exactly ($100.00); stablecoin profile →
  portfolio cap binds ($2,500); thin-token profile → haircut binds;
  missing volatility → refusal error, no number invented.
- Backtester on a synthetic uptrend→crash series: entered in the
  trend, hard-stopped on the reversal, deterministic across repeated
  runs (identical metrics), explicit error on a too-short series
  (< 52 closes).
- Server smoke test passed: `/api/health` → `{"ok":true}`, `/` serves
  the overview, `/api/plan?id=usd-coin&portfolio=5000&risk=0.02`
  returned a live plan (size $1,250 = the 25% portfolio cap at the
  custom inputs — the caps respond to the parameters as documented).
- **Clean-checkout verification passed**: the project was copied
  without `.env` or cache, set up exactly per the README
  (`cp .env.example .env`, key added), and `node src/run.js`
  reproduced all 5 plans with 0 failures and the same anchor scores
  (79 / 66 / 76); `npm start` served the overview and token pages
  (HTTP 200). Minor hold-return differences vs the first run
  (−40.9% vs −40.6% on BONK) are the live price moving between
  fetches; every strategy figure reproduced exactly.

### Outputs verified on disk
- `reports/2026-12-08/summary.md`, `reports/2026-12-08/summary.json`,
  `reports/2026-12-08/plans/*.md` (5 full plans with trade logs)
- `docs/index.html` + `docs/tokens/*.html` (5 plan pages with SVG
  equity charts)
- `data/latest.json`
- `assets/screenshots/` — 4 screenshots (overview, BONK plan, AVA
  plan, USDC plan), visually verified after capture.
- `video/tailsize-demo.mp4` — **114.0 s**, 1280×720, silent with
  burned-in captions; frames spot-checked. Build note: ffmpeg's
  drawtext in this environment drops a caption entirely if the text
  contains a `%` character (even escaped `%%`), so captions 2–3 were
  reworded to avoid `%` — the percentages remain visible in the page
  content itself. Narration script + per-segment TTS chunks are in
  `video/narration-script.md` and `video/chunk*.txt`, timed to the
  segments for the main session's voiced re-record.

## Repo / demo status
- **GitHub repo NOT created, nothing pushed, Pages NOT enabled, video
  NOT on YouTube, Earn NOT filed** — by design: the main session does
  those steps after review (same flow as the Consumer track).
  Expected URLs once done:
  - Repo: https://github.com/rongt9161-oss/coingecko-tailsize
  - Demo: https://rongt9161-oss.github.io/coingecko-tailsize/
- The `.env` in this directory is a copy of the track-1 project's
  (mode 600, gitignored); it is not tracked anywhere and the key is
  never printed in any output or document.

## Still needed before filing on Earn (main session)
1. Create the GitHub repo `coingecko-tailsize`, push, enable Pages
   (`main`, `/docs`), verify the hosted demo loads.
2. Record narration from `video/chunk*.txt` (BreezeBlue voice
   voc_rc894j8q2auu, as for the other tracks), rebuild the video with
   audio, upload to YouTube as unlisted.
3. Fill the video/repo/demo links into SUBMISSION.md.
4. File on the Trading listing via the human account
   (@courageous-maroon-33) using SUBMISSION.md — by 2026-12-14
   (latest-submit target; hard deadline 2026-12-16 07:59 CST).
5. Re-confirm Superteam Earn full terms at submit time.
