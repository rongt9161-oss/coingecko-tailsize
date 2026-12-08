# Trade Plan — USDC (USDC)

Generated: 2026-12-08T07:12:19.216Z
Solana mint: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
CoinGecko id: `usd-coin` · market-cap rank #4
Plan inputs: portfolio $10,000, risk 1.00% per trade.

## Safety context (forked due-diligence checklist)
**Safety 76/100** (raw 76 of 100 scored) — LOWER RISK PROFILE — passes most checks; still verify the flagged items yourself.
Price $0.9997 (24h -0.0%, 30d 0.0%) · market cap $69,350,061,209 · 24h volume $18,197,698,012 · 90d volatility 0% annualised · 90d max drawdown -0.1%

## Position size
**Size: $2,500 (25.0% of portfolio) ≈ 2,501 tokens · stop $0.9797 (−2.0%) · max loss at stop $50 · binding constraint: portfolio cap (25% in one name)**

| Step | How | Value |
|---|---|---|
| Daily volatility | annualised 0.3% / √365 | 0.0% |
| Stop distance | 2 × daily volatility, floored at 2%, capped at 60% | 2.0% |
| Risk budget | portfolio $10,000 × 1.00% risk | $100 |
| Raw size (volatility rule) | risk budget / stop distance | $5,000 |
| Checklist haircut | safety ≥ 70 — full size | $5,000 |
| Liquidity cap | 1% of 24h volume $18,197,698,012 — you should be able to exit inside a day without being the market | $181,976,980 |
| Portfolio cap | never more than 25% of the portfolio in a single long-tail token | $2,500 |

## Backtest — fixed rules over the last 91 daily closes (2026-09-09 → 2026-12-08)
Strategy: EMA(10/30) trend filter · volatility-targeted entries (target 60% annualised, min 20%) · trend exit + 15% hard stop · costs 0.25% fee + 0.30% slippage per side · start equity $10,000.

| Metric | Strategy | Buy & hold |
|---|---|---|
| Total return | +0.0% | +0.0% |
| Max drawdown | 0.0% | -0.1% |
| End equity | $10,000 | $10,000 |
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
- CoinGecko coin profile: https://pro-api.coingecko.com/api/v3/coins/usd-coin?localization=false&tickers=true&market_data=true&community_data=true&developer_data=true&sparkline=false — fetched 2026-12-08T07:12:04.561Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/usd-coin/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:12:04.852Z
- Solana RPC getAccountInfo (mint): https://api.mainnet-beta.solana.com — fetched 2026-12-08T07:12:05.351Z
- CoinGecko onchain top_holders: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/top_holders — fetched 2026-12-08T07:12:19.209Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/usd-coin/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:12:04.852Z (disk cache)

Data provided by CoinGecko API and Solana mainnet RPC.