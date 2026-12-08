# Trade Plan — Bonk (BONK)

Generated: 2026-12-08T07:11:46.222Z
Solana mint: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`
CoinGecko id: `bonk` · market-cap rank #155
Plan inputs: portfolio $10,000, risk 1.00% per trade.

## Safety context (forked due-diligence checklist)
**Safety 79/100** (raw 79 of 100 scored) — LOWER RISK PROFILE — passes most checks; still verify the flagged items yourself.
Price $0.000001940 (24h -0.2%, 30d -30.2%) · market cap $170,721,901 · 24h volume $20,146,392 · 90d volatility 96% annualised · 90d max drawdown -56.1%

## Position size
**Size: $996.65 (10.0% of portfolio) ≈ 513,737,943 tokens · stop $0.000001745 (−10.0%) · max loss at stop $100 · binding constraint: volatility rule × haircut**

| Step | How | Value |
|---|---|---|
| Daily volatility | annualised 95.8% / √365 | 5.0% |
| Stop distance | 2 × daily volatility, floored at 2%, capped at 60% | 10.0% |
| Risk budget | portfolio $10,000 × 1.00% risk | $100 |
| Raw size (volatility rule) | risk budget / stop distance | $996.65 |
| Checklist haircut | safety ≥ 70 — full size | $996.65 |
| Liquidity cap | 1% of 24h volume $20,146,392 — you should be able to exit inside a day without being the market | $201,464 |
| Portfolio cap | never more than 25% of the portfolio in a single long-tail token | $2,500 |

## Backtest — fixed rules over the last 91 daily closes (2026-09-09 → 2026-12-08)
Strategy: EMA(10/30) trend filter · volatility-targeted entries (target 60% annualised, min 20%) · trend exit + 15% hard stop · costs 0.25% fee + 0.30% slippage per side · start equity $10,000.

| Metric | Strategy | Buy & hold |
|---|---|---|
| Total return | -6.8% | -40.6% |
| Max drawdown | -9.7% | -56.1% |
| End equity | $9,316 | $5,936 |
| Closed trades | 1 (1 buys) | — |
| Win rate | 0% | — |
| Time in market | 15% | 100% |
| Fees paid | $30.3 | — |
| Slippage (modelled) | $36.36 | — |

### Trade log
| Side | Day | Price | Notional | Cost | Exit reason / PnL |
|---|---|---|---|---|---|
| BUY | 2026-10-08 | $0.000003276 | $6,385 | $35.12 | vol-target entry, 64% of equity |
| SELL | 2026-10-17 | $0.000002958 | $5,733 | $31.53 | trend exit (EMA10 < EMA30) · PnL $-683.8 (-10.7%) |

## Notes & caveats
- The backtest is a rules check, not a promise: one fixed strategy, one 90-day window, decisions and fills at the daily close. Past rules performance does not predict future returns.
- Costs are modelled at 0.25% fee + 0.30% slippage per side. Real long-tail execution can be worse, especially in thin pools — the sizer's liquidity cap exists for that reason.
- Largest token accounts include exchange, liquidity-pool and custody wallets; concentration figures are an upper bound, not a count of individual holders.
- A research and risk-planning aid, not investment advice.

## Sources
- CoinGecko coin profile: https://pro-api.coingecko.com/api/v3/coins/bonk?localization=false&tickers=true&market_data=true&community_data=true&developer_data=true&sparkline=false — fetched 2026-12-08T07:11:30.372Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/bonk/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:11:30.891Z
- Solana RPC getAccountInfo (mint): https://api.mainnet-beta.solana.com — fetched 2026-12-08T07:11:31.634Z
- CoinGecko onchain top_holders: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/top_holders — fetched 2026-12-08T07:11:46.084Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/bonk/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:11:30.891Z (disk cache)

Data provided by CoinGecko API and Solana mainnet RPC.