'use strict';
/**
 * Rules backtester — the "prove it" half of TailSize.
 *
 * One fixed, published strategy, run over a token's real 90 days of
 * CoinGecko daily closes. No parameter search, no per-token tuning —
 * the same constants for every token, printed here and in the README:
 *
 *   Trend filter   EMA(10) vs EMA(30) on daily closes.
 *   Entry          flat + EMA10 > EMA30 at a close, and the trailing
 *                  20d annualised volatility is at least 20% (below
 *                  that a trend system has no edge — e.g. a pegged
 *                  stablecoin — so the strategy stays in cash).
 *   Position size  volatility-targeted: fraction of equity =
 *                  min(1, 60% / current annualised volatility).
 *   Exits          EMA10 < EMA30 at a close (trend exit), or price
 *                  15% below the entry price (hard stop), whichever
 *                  comes first.
 *   Costs          0.25% fee + 0.30% slippage per side, charged on
 *                  every buy and sell and reported separately. Long
 *                  only, no leverage, decisions at the close, filled
 *                  at that same close (stated simplification).
 *
 * The function is pure and deterministic: same closes in, same result
 * out. It reports the strategy next to buy-and-hold over the same
 * trading window, and it does not hide losing results — a strategy
 * that loses to holding is reported as losing.
 */

const PARAMS = {
  startEquity: 10000,
  emaFast: 10,
  emaSlow: 30,
  volWindow: 20,
  targetVol: 0.60,
  minVol: 0.20,
  stopLoss: 0.15,
  feeRate: 0.0025,
  slippageRate: 0.0030,
};

function emaSeries(vals, period) {
  const out = new Array(vals.length).fill(null);
  if (vals.length < period) return out;
  const k = 2 / (period + 1);
  let ema = 0;
  for (let i = 0; i < period; i++) ema += vals[i];
  ema /= period;
  out[period - 1] = ema;
  for (let i = period; i < vals.length; i++) {
    ema = vals[i] * k + ema * (1 - k);
    out[i] = ema;
  }
  return out;
}

function rollingVol(closes, window) {
  const out = new Array(closes.length).fill(null);
  const rets = [];
  for (let i = 1; i < closes.length; i++) rets.push(Math.log(closes[i].close / closes[i - 1].close));
  for (let i = window; i < closes.length; i++) {
    const slice = rets.slice(i - window, i);
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / (slice.length - 1);
    out[i] = Math.sqrt(variance) * Math.sqrt(365);
  }
  return out;
}

function maxDrawdown(curve) {
  let peak = -Infinity, mdd = 0;
  for (const v of curve) {
    peak = Math.max(peak, v);
    if (peak > 0) mdd = Math.min(mdd, v / peak - 1);
  }
  return mdd;
}

function runBacktest(closes, opts = {}) {
  const P = { ...PARAMS, ...opts };
  const costRate = P.feeRate + P.slippageRate;
  const need = P.emaSlow + P.volWindow + 2;
  if (!closes || closes.length < need) {
    return { error: `only ${closes ? closes.length : 0} daily closes — need at least ${need} for EMA(${P.emaSlow}) + ${P.volWindow}d volatility`, params: P };
  }
  const vals = closes.map((c) => c.close);
  const emaFast = emaSeries(vals, P.emaFast);
  const emaSlow = emaSeries(vals, P.emaSlow);
  const vol = rollingVol(closes, P.volWindow);
  const startIdx = P.emaSlow - 1;

  let cash = P.startEquity;
  let tokens = 0;
  let entry = null; // {day, price, spend}
  const trades = [];
  const curve = [];
  let feesPaid = 0, slippagePaid = 0, exposureDays = 0;

  const sell = (i, reason) => {
    const price = vals[i];
    const proceeds = tokens * price;
    const fee = proceeds * P.feeRate;
    const slip = proceeds * P.slippageRate;
    feesPaid += fee; slippagePaid += slip;
    cash += proceeds - fee - slip;
    const pnl = (proceeds - fee - slip) - entry.spend;
    trades.push({
      side: 'sell', day: closes[i].day, price, tokens, notional: proceeds,
      cost: fee + slip, reason, pnl, returnPct: entry.spend ? pnl / entry.spend : null,
    });
    tokens = 0; entry = null;
  };

  for (let i = 0; i < vals.length; i++) {
    let exitedToday = false;
    if (i >= startIdx) {
      if (tokens > 0) {
        if (vals[i] <= entry.price * (1 - P.stopLoss)) { sell(i, 'hard stop (−15% from entry)'); exitedToday = true; }
        else if (emaFast[i] < emaSlow[i]) { sell(i, 'trend exit (EMA10 < EMA30)'); exitedToday = true; }
      }
      if (!exitedToday && tokens === 0 && emaFast[i] != null && emaSlow[i] != null && vol[i] != null) {
        if (emaFast[i] > emaSlow[i] && vol[i] >= P.minVol) {
          const fraction = Math.min(1, P.targetVol / vol[i]);
          const spend = cash * fraction;
          const fee = spend * P.feeRate;
          const slip = spend * P.slippageRate;
          feesPaid += fee; slippagePaid += slip;
          tokens = (spend - fee - slip) / vals[i];
          entry = { day: closes[i].day, price: vals[i], spend };
          trades.push({ side: 'buy', day: closes[i].day, price: vals[i], tokens, notional: spend, cost: fee + slip, volAtEntry: vol[i], fraction });
          cash -= spend;
        }
      }
    }
    if (tokens > 0) exposureDays++;
    curve.push({ day: closes[i].day, equity: cash + tokens * vals[i], hold: P.startEquity * (vals[i] / vals[startIdx]) });
  }

  const endEquity = curve[curve.length - 1].equity;
  const closed = trades.filter((t) => t.side === 'sell');
  const wins = closed.filter((t) => t.pnl > 0).length;
  const tradingDays = vals.length - startIdx;

  return {
    params: P,
    window: { from: closes[startIdx].day, to: closes[closes.length - 1].day, days: tradingDays, closesTotal: vals.length },
    metrics: {
      startEquity: P.startEquity,
      endEquity,
      totalReturn: endEquity / P.startEquity - 1,
      buyHoldReturn: vals[vals.length - 1] / vals[startIdx] - 1,
      maxDrawdown: maxDrawdown(curve.map((c) => c.equity)),
      buyHoldMaxDrawdown: maxDrawdown(curve.map((c) => c.hold)),
      trades: closed.length,
      buys: trades.filter((t) => t.side === 'buy').length,
      wins,
      winRate: closed.length ? wins / closed.length : null,
      exposurePct: tradingDays ? exposureDays / tradingDays : null,
      feesPaid,
      slippagePaid,
      openAtEnd: tokens > 0 ? { day: entry.day, price: entry.price, markedPrice: vals[vals.length - 1] } : null,
    },
    trades,
    curve,
  };
}

module.exports = { runBacktest, PARAMS, emaSeries, rollingVol, maxDrawdown };
