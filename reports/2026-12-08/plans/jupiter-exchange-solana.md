# Trade Plan — Jupiter (JUP)

Generated: 2026-12-08T07:12:03.023Z
Solana mint: `JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN`
CoinGecko id: `jupiter-exchange-solana` · market-cap rank #81
Plan inputs: portfolio $10,000, risk 1.00% per trade.

## Safety context (forked due-diligence checklist)
**Safety 66/100** (raw 66 of 100 scored) — MIXED PROFILE — material risks flagged below; deeper manual review warranted.
Price $0.2014 (24h -5.0%, 30d -16.0%) · market cap $668,588,816 · 24h volume $38,158,838 · 90d volatility 110% annualised · 90d max drawdown -49.5%

## Position size
**Size: $436 (4.4% of portfolio) ≈ 2,165 tokens · stop $0.1783 (−11.5%) · max loss at stop $50 · binding constraint: volatility rule × haircut**

| Step | How | Value |
|---|---|---|
| Daily volatility | annualised 109.5% / √365 | 5.7% |
| Stop distance | 2 × daily volatility, floored at 2%, capped at 60% | 11.5% |
| Risk budget | portfolio $10,000 × 1.00% risk | $100 |
| Raw size (volatility rule) | risk budget / stop distance | $871.99 |
| Checklist haircut | safety 50–69 — half size | $436 |
| Liquidity cap | 1% of 24h volume $38,158,838 — you should be able to exit inside a day without being the market | $381,588 |
| Portfolio cap | never more than 25% of the portfolio in a single long-tail token | $2,500 |

## Backtest — fixed rules over the last 91 daily closes (2026-09-09 → 2026-12-08)
Strategy: EMA(10/30) trend filter · volatility-targeted entries (target 60% annualised, min 20%) · trend exit + 15% hard stop · costs 0.25% fee + 0.30% slippage per side · start equity $10,000.

| Metric | Strategy | Buy & hold |
|---|---|---|
| Total return | -9.5% | -40.5% |
| Max drawdown | -14.6% | -49.5% |
| End equity | $9,050 | $5,949 |
| Closed trades | 1 (1 buys) | — |
| Win rate | 0% | — |
| Time in market | 26% | 100% |
| Fees paid | $26.93 | — |
| Slippage (modelled) | $32.31 | — |

### Trade log
| Side | Day | Price | Notional | Cost | Exit reason / PnL |
|---|---|---|---|---|---|
| BUY | 2026-10-08 | $0.3381 | $5,847 | $32.16 | vol-target entry, 58% of equity |
| SELL | 2026-10-24 | $0.2863 | $4,924 | $27.08 | hard stop (−15% from entry) · PnL $-950.08 (-16.3%) |

## Notes & caveats
- The backtest is a rules check, not a promise: one fixed strategy, one 90-day window, decisions and fills at the daily close. Past rules performance does not predict future returns.
- Costs are modelled at 0.25% fee + 0.30% slippage per side. Real long-tail execution can be worse, especially in thin pools — the sizer's liquidity cap exists for that reason.
- Largest token accounts include exchange, liquidity-pool and custody wallets; concentration figures are an upper bound, not a count of individual holders.
- A research and risk-planning aid, not investment advice.

## Sources
- CoinGecko coin profile: https://pro-api.coingecko.com/api/v3/coins/jupiter-exchange-solana?localization=false&tickers=true&market_data=true&community_data=true&developer_data=true&sparkline=false — fetched 2026-12-08T07:11:47.782Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/jupiter-exchange-solana/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:11:48.272Z
- Solana RPC getAccountInfo (mint): https://api.mainnet-beta.solana.com — fetched 2026-12-08T07:11:49.053Z
- CoinGecko onchain top_holders: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN/top_holders — fetched 2026-12-08T07:12:03.016Z
- CoinGecko market_chart 90d: https://pro-api.coingecko.com/api/v3/coins/jupiter-exchange-solana/market_chart?vs_currency=usd&days=90 — fetched 2026-12-08T07:11:48.272Z (disk cache)

Data provided by CoinGecko API and Solana mainnet RPC.