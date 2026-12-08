# TailSize — Trade Plans · 2026-12-08

Generated 2026-12-08T07:12:53.492Z. One fixed sizing formula and one fixed backtest strategy, applied unchanged to every token below. Plan inputs: portfolio $10,000, risk 1.00% per trade, backtest start equity $10,000.

| Token | Safety | 90d vol | Size (binding cap) | Strategy | Buy & hold | Max DD | Trades | Win rate |
|---|---|---|---|---|---|---|---|---|
| BONK (Bonk) | 79/100 | 96% | $996.65 (volatility rule × haircut) | -6.8% | -40.6% | -9.7% | 1 | 0% |
| JUP (Jupiter) | 66/100 | 110% | $436 (volatility rule × haircut) | -9.5% | -40.5% | -14.6% | 1 | 0% |
| USDC (USDC) | 76/100 | 0% | $2,500 (portfolio cap (25% in one name)) | +0.0% | +0.0% | 0.0% | 0 | — |
| AVA (Ava AI) | 41/100 | 304% | $78.62 (volatility rule × haircut) | -9.4% | -9.2% | -9.4% | 2 | 0% |
| STONK (STONK) | 60/100 | 291% | $164.3 (volatility rule × haircut) | +0.0% | -65.5% | 0.0% | 0 | — |

---
Method: safety score and market facts from the transparent due-diligence checklist (forked engine) over live CoinGecko API data and Solana mainnet RPC facts. Position size = min(volatility rule × checklist haircut, 1% of 24h volume, 25% of portfolio). Backtest = EMA(10/30) trend filter, volatility-targeted entries, trend exit + 15% hard stop, 0.25% fee + 0.30% slippage per side, over the token's real 90d daily closes. A research and risk-planning aid, not investment advice.
Data provided by CoinGecko API and Solana mainnet RPC.