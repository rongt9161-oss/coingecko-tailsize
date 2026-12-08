'use strict';
/**
 * Position sizer — the risk-first half of TailSize.
 *
 * Given a token's measured risk (from the forked due-diligence engine:
 * 90d annualised volatility, 24h volume, market cap, safety score) and
 * the trader's own constraints (portfolio size, % of portfolio they are
 * willing to lose on one idea), derive a position size and SHOW EVERY
 * STEP. The formula is fixed and published here and in the README:
 *
 *   dailyVol    = annualisedVol / sqrt(365)
 *   stopFrac    = clamp(2 x dailyVol, 2%, 60%)   // a 2-sigma daily stop
 *   riskBudget  = portfolio x riskPct            // $ lost if the stop hits
 *   rawSize     = riskBudget / stopFrac
 *   haircut     = x1.00 if safety >= 70, x0.50 if 50-69, x0.25 if < 50
 *   size        = min(rawSize x haircut,
 *                     1% of 24h volume,          // exit-liquidity cap
 *                     25% of portfolio)          // single-name cap
 *
 * Every cap is reported, and the output names which one bound. If the
 * volatility or the price is missing the sizer refuses to guess and
 * returns an error instead of a number.
 */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const PARAMS = {
  stopSigmas: 2,
  stopFloor: 0.02,
  stopCap: 0.60,
  liquidityCapShare: 0.01, // position may not exceed 1% of 24h volume
  portfolioCapShare: 0.25, // nor 25% of the portfolio in one long-tail name
  haircutBands: [
    { minSafety: 70, factor: 1.0, label: 'safety ≥ 70 — full size' },
    { minSafety: 50, factor: 0.5, label: 'safety 50–69 — half size' },
    { minSafety: 0, factor: 0.25, label: 'safety < 50 — quarter size' },
  ],
};

function haircutFor(safetyPct) {
  if (safetyPct == null) return { factor: 0.25, label: 'no safety score — quarter size (most cautious band)' };
  return PARAMS.haircutBands.find((b) => safetyPct >= b.minSafety);
}

function sizePosition({ facts, safetyPct, portfolioUsd, riskPct }) {
  const steps = [];
  const price = facts.priceUsd;
  const vol = facts.volatility90d;
  if (price == null || !(price > 0)) return { error: 'no current price from CoinGecko — cannot size', steps };
  if (vol == null) return { error: 'no 90d volatility (price history unavailable) — cannot size', steps };

  const dailyVol = vol / Math.sqrt(365);
  steps.push({ label: 'Daily volatility', detail: `annualised ${(vol * 100).toFixed(1)}% / √365`, value: dailyVol, format: 'pct' });

  const stopFrac = clamp(PARAMS.stopSigmas * dailyVol, PARAMS.stopFloor, PARAMS.stopCap);
  steps.push({ label: 'Stop distance', detail: `${PARAMS.stopSigmas} × daily volatility, floored at 2%, capped at 60%`, value: stopFrac, format: 'pct' });

  const riskBudget = portfolioUsd * riskPct;
  steps.push({ label: 'Risk budget', detail: `portfolio $${portfolioUsd.toLocaleString('en-US')} × ${(riskPct * 100).toFixed(2)}% risk`, value: riskBudget, format: 'usd' });

  const rawSize = riskBudget / stopFrac;
  steps.push({ label: 'Raw size (volatility rule)', detail: 'risk budget / stop distance', value: rawSize, format: 'usd' });

  const haircut = haircutFor(safetyPct);
  const haircutSize = rawSize * haircut.factor;
  steps.push({ label: 'Checklist haircut', detail: haircut.label, value: haircutSize, format: 'usd' });

  const caps = [{ name: 'volatility rule × haircut', value: haircutSize }];
  if (facts.volume24hUsd != null) {
    const liquidityCap = PARAMS.liquidityCapShare * facts.volume24hUsd;
    caps.push({ name: 'liquidity cap (1% of 24h volume)', value: liquidityCap });
    steps.push({ label: 'Liquidity cap', detail: `1% of 24h volume $${Math.round(facts.volume24hUsd).toLocaleString('en-US')} — you should be able to exit inside a day without being the market`, value: liquidityCap, format: 'usd' });
  } else {
    steps.push({ label: 'Liquidity cap', detail: '24h volume not reported by CoinGecko — cap skipped, treat the size as an upper bound', value: null, format: 'usd' });
  }
  const portfolioCap = PARAMS.portfolioCapShare * portfolioUsd;
  caps.push({ name: 'portfolio cap (25% in one name)', value: portfolioCap });
  steps.push({ label: 'Portfolio cap', detail: 'never more than 25% of the portfolio in a single long-tail token', value: portfolioCap, format: 'usd' });

  const binding = caps.reduce((a, b) => (b.value < a.value ? b : a));
  const sizeUsd = binding.value;
  const tokens = sizeUsd / price;
  const stopPrice = price * (1 - stopFrac);
  const maxLossAtStop = sizeUsd * stopFrac;

  return {
    params: { portfolioUsd, riskPct },
    inputs: {
      priceUsd: price,
      volatility90d: vol,
      volume24hUsd: facts.volume24hUsd ?? null,
      marketCapUsd: facts.marketCapUsd ?? null,
      safetyPct: safetyPct ?? null,
    },
    steps,
    caps,
    bindingCap: binding.name,
    haircut,
    result: {
      sizeUsd,
      tokens,
      stopPrice,
      stopFrac,
      maxLossAtStop,
      sizeShareOfPortfolio: sizeUsd / portfolioUsd,
      sizeShareOfVolume24h: facts.volume24hUsd ? sizeUsd / facts.volume24hUsd : null,
    },
  };
}

module.exports = { sizePosition, PARAMS };
