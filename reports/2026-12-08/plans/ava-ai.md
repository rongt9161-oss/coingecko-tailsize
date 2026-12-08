# Trade Plan — Ava AI (AVA)

Generated: 2026-12-08T07:12:35.620Z
Solana mint: `DKu9kykSfbN5LBfFXtNNDPaX35o4Fv6vJ9FKk7pZpump`
CoinGecko id: `ava-ai` · market-cap rank #1142
Plan inputs: portfolio $10,000, risk 1.00% per trade.

## Safety context (forked due-diligence checklist)
**Safety 41/100** (raw 41 of 100 scored) — HIGHER RISK PROFILE — multiple failed checks; treat with caution.
Price $0.008530 (24h -4.5%, 30d 35.5%) · market cap $8,522,668 · 24h volume $6,292,660 · 90d volatility 304% annualised · 90d max drawdown -55.1%

## Position size
**Size: $78.62 (0.8% of portfolio) ≈ 9,218 tokens · stop $0.005817 (−31.8%) · max loss at stop $25 · binding constraint: volatility rule × haircut**

| Step | How | Value |
|---|---|---|
| Daily volatility | annualised 303.7% / √365 | 15.9% |
| Stop distance | 2 × daily volatility, floored at 2%, capped at 60% | 31.8% |
| Risk budget | portfolio $10,000 × 1.00% risk | $100 |
| Raw size (volatility rule) | risk budget / stop distance | $314.5 |
| Checklist haircut | safety < 50 — quarter size | $78.62 |
| Liquidity cap | 1% of 24h volume $6,292,660 — you should be able to exit inside a day without being the market | $62,927 |
| Portfolio cap | never more than 25% of the portfolio in a single long-tail token | $2,500 |

## Backtest — fixed rules over the last 91 daily closes (2026-09-09 → 2026-12-08)
Strategy: EMA(10/30) trend filter · volatility-targeted entries (target 60% annualised, min 20%) · trend exit + 15% hard stop · costs 0.25% fee + 0.30% slippage per side · start equity $10,000.

| Metric | Strategy | Buy & hold |
|---|---|---|
| Total return | -9.4% | -9.2% |
| Max drawdown | -9.4% | -55.1% |
| End equity | $9,060 | $9,075 |
| Closed trades | 2 (3 buys) | — |
| Win rate | 0% | — |
| Time in market | 8% | 100% |
| Fees paid | $22.51 | — |
| Slippage (modelled) | $27.01 | — |

Position still open at window end (entered 2026-12-08 at $0.008501, marked at $0.008501) — not counted in the win rate.

### Trade log
| Side | Day | Price | Notional | Cost | Exit reason / PnL |
|---|---|---|---|---|---|
| BUY | 2026-11-30 | $0.006958 | $3,420 | $18.81 | vol-target entry, 34% of equity |
| SELL | 2026-12-03 | $0.006333 | $3,096 | $17.03 | trend exit (EMA10 < EMA30) · PnL $-341.43 (-10.0%) |
| BUY | 2026-12-06 | $0.01627 | $1,106 | $6.09 | vol-target entry, 11% of equity |
| SELL | 2026-12-07 | $0.007623 | $515.47 | $2.84 | hard stop (−15% from entry) · PnL $-593.86 (-53.7%) |
| BUY | 2026-12-08 | $0.008501 | $864.7 | $4.76 | vol-target entry, 10% of equity |

## Notes & caveats
- The backtest is a rules check, not a promise: one fixed strategy, one 90-day window, decisions and fills at the daily close. Past rules performance does not predict future returns.
- Costs are modelled at 0.25% fee + 0.30% slippage per side. Real long-tail execution can be worse, especially in thin pools — the sizer's liquidity cap exists for that reason.
- Largest token accounts include exchange, liquidity-pool and custody wallets; concentration figures are an upper bound, not a count of individual holders.
- A research and risk-planning aid, not investment advice.

## Sources
- CoinGecko coin profile: https://pro-api.coingecko.com/api/v3/coins/ava-ai?localization=false&tickers=true&market_data=true&community_data=true&developer_data=true&sparkline=false — fetched 2026-12-08T07:12:20.780Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/ava-ai/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:12:21.244Z
- Solana RPC getAccountInfo (mint): https://api.mainnet-beta.solana.com — fetched 2026-12-08T07:12:21.919Z
- CoinGecko onchain top_holders: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DKu9kykSfbN5LBfFXtNNDPaX35o4Fv6vJ9FKk7pZpump/top_holders — fetched 2026-12-08T07:12:35.613Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/ava-ai/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:12:21.244Z (disk cache)

Data provided by CoinGecko API and Solana mainnet RPC.