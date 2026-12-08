# Demo narration — TailSize (Trading & Financial Markets track)
# Plain spoken English. All figures are from the real 2026-12-08 run in RESULTS.md.
# Recorded in 5 chunks so each can be timed to its slide. Total: ~308 words.
# Voice: BreezeBlue voc_rc894j8q2auu (same voice as the Analytics and Consumer track videos).

## Chunk 1 — overview (static top)
This is TailSize, a position sizing and backtesting tool for long-tail Solana tokens, built for the CoinGecko Long Tail hackathon, Trading and Financial Markets track. For every token it answers two questions with real CoinGecko data: how much should you risk on it, and would one fixed set of trading rules have survived its last ninety days? Every number is shown with its working.

## Chunk 2 — BONK plan (slow scroll)
Take BONK. Its safety score is seventy-nine, and its ninety-day volatility is ninety-six percent a year. The sizer works backwards from a hundred-dollar risk budget: a two-sigma daily stop is ten percent, so the position is nine hundred and ninety-seven dollars, and the loss at the stop is exactly the hundred dollars you budgeted. Backtested, the rules lost six point eight percent while simply holding lost forty point six.

## Chunk 3 — AVA plan (slow scroll)
Now a genuinely long-tail token: AVA, volatility over three hundred percent, safety forty-one. The checklist haircut cuts the size to a quarter — seventy-nine dollars on a ten-thousand-dollar portfolio. And the backtest prints a result most tools would hide: the rules lost nine point four percent, fractionally worse than holding. The numbers are the numbers.

## Chunk 4 — USDC plan (slow scroll)
USDC shows the risk gates working. Its volatility is near zero, so the trend strategy never trades — zero trades, zero return, while the sizer's portfolio cap binds at two thousand five hundred dollars. The calibration anchors match our other entries exactly: BONK seventy-nine, JUP sixty-six, USDC seventy-six.

## Chunk 5 — overview (static top)
Everything is one fixed formula and one fixed strategy: stop distance from volatility, hard caps from liquidity and portfolio share, entries from a trend filter sized to a volatility target, exits on a trend break or a fifteen percent stop, with fees and slippage charged on every trade. TailSize: size the trade, prove the rules, before you trade. A research aid, not investment advice.
