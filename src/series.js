'use strict';
/**
 * Price-series access for the backtester.
 *
 * Fetches a token's 90-day CoinGecko price history and collapses it to
 * one close per UTC day — the same daily-close convention the forked
 * due-diligence engine (src/dd.js) uses for its volatility statistics,
 * so the backtest and the checklist always describe the same series.
 * Responses go through the shared disk cache in src/coingecko.js, so a
 * series fetched here is the same response the memo pipeline used.
 */
const { cgGet } = require('./coingecko');

const iso = (ms) => new Date(ms).toISOString();
const isMint = (s) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s || '');

function dailyCloses(prices) {
  // prices: [[ms, price], ...] -> one close per UTC day (last point of day)
  const byDay = new Map();
  for (const [ms, p] of prices) {
    const d = new Date(ms).toISOString().slice(0, 10);
    byDay.set(d, p);
  }
  return [...byDay.entries()].sort().map(([day, close]) => ({ day, close }));
}

function seriesStats(closes) {
  if (!closes || closes.length < 3) return {};
  const vals = closes.map((c) => c.close);
  const rets = [];
  for (let i = 1; i < vals.length; i++) rets.push(Math.log(vals[i] / vals[i - 1]));
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length - 1);
  const volatility90d = Math.sqrt(variance) * Math.sqrt(365);
  let peak = vals[0], maxDD = 0;
  for (const v of vals) { peak = Math.max(peak, v); maxDD = Math.min(maxDD, v / peak - 1); }
  return { volatility90d, maxDrawdown90d: maxDD, days: vals.length, firstClose: vals[0], lastClose: vals[vals.length - 1] };
}

/**
 * Resolve a mint or CoinGecko id to { id, closes, stats, source }.
 * The coin lookup mirrors dd.js: a mint goes through
 * /coins/solana/contract/{mint}; an id is used directly.
 */
async function fetchSeries(input, { force = false } = {}) {
  let id = input;
  if (isMint(input)) {
    const r = await cgGet(`/coins/solana/contract/${input}`, { force });
    id = r.data.id;
  }
  const r = await cgGet(`/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=90`, { force });
  const closes = dailyCloses(r.data.prices || []);
  return {
    id,
    closes,
    stats: seriesStats(closes),
    source: { label: 'CoinGecko market_chart 90d', url: r.url, fetchedAt: iso(r.fetchedAt), fromCache: !!r.fromCache },
  };
}

module.exports = { fetchSeries, dailyCloses, seriesStats, isMint };
