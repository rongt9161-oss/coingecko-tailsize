# Trade Plan — STONK (STONK)

Generated: 2026-12-08T07:12:52.290Z
Solana mint: `6GmAFSYs4gk3FDao5FzzySQpPZaWsa4rUJHacpMpUNgx`
CoinGecko id: `stonk-3` · market-cap rank #428
Plan inputs: portfolio $10,000, risk 1.00% per trade.

## Safety context (forked due-diligence checklist)
**Safety 60/100** (raw 60 of 100 scored) — MIXED PROFILE — material risks flagged below; deeper manual review warranted.
Price $0.05232 (24h 7.9%, 30d -28.2%) · market cap $39,719,084 · 24h volume $4,985,727 · 90d volatility 291% annualised · 90d max drawdown -91.5%

## Position size
**Size: $164.3 (1.6% of portfolio) ≈ 3,140 tokens · stop $0.03640 (−30.4%) · max loss at stop $50 · binding constraint: volatility rule × haircut**

| Step | How | Value |
|---|---|---|
| Daily volatility | annualised 290.7% / √365 | 15.2% |
| Stop distance | 2 × daily volatility, floored at 2%, capped at 60% | 30.4% |
| Risk budget | portfolio $10,000 × 1.00% risk | $100 |
| Raw size (volatility rule) | risk budget / stop distance | $328.6 |
| Checklist haircut | safety 50–69 — half size | $164.3 |
| Liquidity cap | 1% of 24h volume $4,985,727 — you should be able to exit inside a day without being the market | $49,857 |
| Portfolio cap | never more than 25% of the portfolio in a single long-tail token | $2,500 |

## Backtest — fixed rules over the last 91 daily closes (2026-09-09 → 2026-12-08)
Strategy: EMA(10/30) trend filter · volatility-targeted entries (target 60% annualised, min 20%) · trend exit + 15% hard stop · costs 0.25% fee + 0.30% slippage per side · start equity $10,000.

| Metric | Strategy | Buy & hold |
|---|---|---|
| Total return | +0.0% | -65.5% |
| Max drawdown | 0.0% | -91.5% |
| End equity | $10,000 | $3,447 |
| Closed trades | 0 (0 buys) | — |
| Win rate | n/a | — |
| Time in market | 0% | 100% |
| Fees paid | $0.00 | — |
| Slippage (modelled) | $0.00 | — |

## Notes & caveats
- The backtest is a rules check, not a promise: one fixed strategy, one 90-day window, decisions and fills at the daily close. Past rules performance does not predict future returns.
- Costs are modelled at 0.25% fee + 0.30% slippage per side. Real long-tail execution can be worse, especially in thin pools — the sizer's liquidity cap exists for that reason.
- Largest token accounts include exchange, liquidity-pool and custody wallets; concentration figures are an upper bound, not a count of individual holders.
- A research and risk-planning aid, not investment advice.

## Sources
- CoinGecko coin profile: https://pro-api.coingecko.com/api/v3/coins/stonk-3?localization=false&tickers=true&market_data=true&community_data=true&developer_data=true&sparkline=false — fetched 2026-12-08T07:12:37.063Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/stonk-3/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:12:37.477Z
- Solana RPC getAccountInfo (mint): https://api.mainnet-beta.solana.com — fetched 2026-12-08T07:12:38.136Z
- CoinGecko onchain top_holders: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/6GmAFSYs4gk3FDao5FzzySQpPZaWsa4rUJHacpMpUNgx/top_holders — fetched 2026-12-08T07:12:52.283Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/stonk-3/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:12:37.477Z (disk cache)

Data provided by CoinGecko API and Solana mainnet RPC.