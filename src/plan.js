'use strict';
/**
 * Trade-plan pipeline — TailSize's single-token entry point.
 *
 * Given a Solana mint address (or a CoinGecko coin id) plus the
 * trader's constraints, gather everything from the forked engine and
 * the new modules, and produce one plan object (JSON + Markdown):
 *
 *   1. Safety context — the forked due-diligence memo (src/dd.js):
 *      the transparent checklist score, volatility, liquidity and
 *      holder/mint facts. This is the "is this thing safe to touch,
 *      and how wild is it" input.
 *   2. Position size — src/sizer.js: fixed published formula, every
 *      step and every cap shown, binding cap named.
 *   3. Backtest — src/backtest.js: one fixed rules strategy over the
 *      token's real 90d CoinGecko closes, costs included, reported
 *      next to buy-and-hold whether it wins or loses.
 *
 * Every figure carries its source endpoint and fetch timestamp (from
 * the memo's source list, plus the series fetch).
 */
const { runDueDiligence } = require('./dd');
const { fetchSeries } = require('./series');
const { sizePosition } = require('./sizer');
const { runBacktest } = require('./backtest');

const iso = (ms) => new Date(ms).toISOString();

async function buildPlan(input, { portfolioUsd = 10000, riskPct = 0.01, force = false } = {}) {
  const memo = await runDueDiligence(input, { force });
  const series = await fetchSeries(memo.subject.id, { force });

  // Prefer the memo's volatility (same series, same convention); fall
  // back to the series stats if the memo's chart call failed.
  const facts = {
    priceUsd: memo.facts.priceUsd,
    volatility90d: memo.facts.volatility90d ?? series.stats.volatility90d ?? null,
    maxDrawdown90d: memo.facts.maxDrawdown90d ?? series.stats.maxDrawdown90d ?? null,
    volume24hUsd: memo.facts.volume24hUsd,
    marketCapUsd: memo.facts.marketCapUsd,
  };
  const scoredOutOf = memo.scoreOutOf != null && memo.scoreOutOf > 0 ? memo.scoreOutOf : 100;
  const safetyPct = Math.round((memo.score / scoredOutOf) * 100);

  const sizer = sizePosition({ facts, safetyPct, portfolioUsd, riskPct });
  const backtest = runBacktest(series.closes);

  const plan = {
    kind: 'trade-plan',
    generatedAt: iso(Date.now()),
    subject: memo.subject,
    params: { portfolioUsd, riskPct },
    safety: {
      score: memo.score,
      scoreOutOf: memo.scoreOutOf,
      safetyPct,
      verdict: memo.verdict,
      breakdown: memo.scoreBreakdown,
      weights: memo.scoreWeights,
    },
    facts: {
      ...facts,
      change24hPct: memo.facts.change24hPct,
      change30dPct: memo.facts.change30dPct,
      athChangePct: memo.facts.athChangePct,
      marketCapRank: memo.facts.marketCapRank,
    },
    holderShares: memo.holderShares,
    mintInfo: memo.mintInfo,
    checks: memo.checks,
    sizer,
    backtest: backtest.error ? { error: backtest.error, params: backtest.params } : backtest,
    series: { days: series.closes.length, from: series.closes[0] && series.closes[0].day, to: series.closes[series.closes.length - 1] && series.closes[series.closes.length - 1].day },
    sources: [...memo.sources, series.source],
    notes: [
      'The backtest is a rules check, not a promise: one fixed strategy, one 90-day window, decisions and fills at the daily close. Past rules performance does not predict future returns.',
      'Costs are modelled at 0.25% fee + 0.30% slippage per side. Real long-tail execution can be worse, especially in thin pools — the sizer\'s liquidity cap exists for that reason.',
      'Largest token accounts include exchange, liquidity-pool and custody wallets; concentration figures are an upper bound, not a count of individual holders.',
      'A research and risk-planning aid, not investment advice.',
    ],
  };
  plan.markdown = toMarkdown(plan);
  return plan;
}

function fmtUsd(v, digits) {
  if (v == null) return 'n/a';
  if (Math.abs(v) >= 1000) return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (Math.abs(v) >= 1) return '$' + v.toLocaleString('en-US', { maximumFractionDigits: digits ?? 2 });
  return '$' + v.toPrecision(3);
}
function fmtPct(v, digits = 1) { return v == null ? 'n/a' : `${(v * 100).toFixed(digits)}%`; }
function fmtSignedPct(v, digits = 1) { return v == null ? 'n/a' : `${v >= 0 ? '+' : ''}${(v * 100).toFixed(digits)}%`; }
function fmtPrice(v) {
  if (v == null) return 'n/a';
  if (v >= 1) return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 4 });
  return '$' + v.toPrecision(4);
}

function toMarkdown(p) {
  const f = p.facts;
  const L = [];
  L.push(`# Trade Plan — ${p.subject.name} (${p.subject.symbol})`);
  L.push('');
  L.push(`Generated: ${p.generatedAt}`);
  if (p.subject.mint) L.push(`Solana mint: \`${p.subject.mint}\``);
  L.push(`CoinGecko id: \`${p.subject.id}\`${f.marketCapRank ? ` · market-cap rank #${f.marketCapRank}` : ''}`);
  L.push(`Plan inputs: portfolio ${fmtUsd(p.params.portfolioUsd, 0)}, risk ${(p.params.riskPct * 100).toFixed(2)}% per trade.`);
  L.push('');
  L.push(`## Safety context (forked due-diligence checklist)`);
  L.push(`**Safety ${p.safety.safetyPct}/100** (raw ${p.safety.score} of ${p.safety.scoreOutOf} scored) — ${p.safety.verdict}`);
  L.push(`Price ${fmtPrice(f.priceUsd)} (24h ${f.change24hPct == null ? 'n/a' : f.change24hPct.toFixed(1) + '%'}, 30d ${f.change30dPct == null ? 'n/a' : f.change30dPct.toFixed(1) + '%'}) · market cap ${fmtUsd(f.marketCapUsd, 0)} · 24h volume ${fmtUsd(f.volume24hUsd, 0)} · 90d volatility ${f.volatility90d != null ? (f.volatility90d * 100).toFixed(0) + '% annualised' : 'n/a'} · 90d max drawdown ${f.maxDrawdown90d != null ? (f.maxDrawdown90d * 100).toFixed(1) + '%' : 'n/a'}`);
  L.push('');
  L.push(`## Position size`);
  if (p.sizer.error) {
    L.push(`**Not sized: ${p.sizer.error}.**`);
  } else {
    const r = p.sizer.result;
    L.push(`**Size: ${fmtUsd(r.sizeUsd)} (${(r.sizeShareOfPortfolio * 100).toFixed(1)}% of portfolio) ≈ ${r.tokens.toLocaleString('en-US', { maximumFractionDigits: r.tokens < 10 ? 4 : 0 })} tokens · stop ${fmtPrice(r.stopPrice)} (−${(r.stopFrac * 100).toFixed(1)}%) · max loss at stop ${fmtUsd(r.maxLossAtStop)} · binding constraint: ${p.sizer.bindingCap}**`);
    L.push('');
    L.push(`| Step | How | Value |`);
    L.push(`|---|---|---|`);
    for (const s of p.sizer.steps) {
      L.push(`| ${s.label} | ${s.detail} | ${s.value == null ? 'n/a' : s.format === 'pct' ? fmtPct(s.value) : fmtUsd(s.value)} |`);
    }
  }
  L.push('');
  L.push(`## Backtest — fixed rules over the last ${p.series.days} daily closes (${p.series.from} → ${p.series.to})`);
  if (p.backtest.error) {
    L.push(`**Not run: ${p.backtest.error}.**`);
  } else {
    const m = p.backtest.metrics;
    L.push(`Strategy: EMA(10/30) trend filter · volatility-targeted entries (target 60% annualised, min 20%) · trend exit + 15% hard stop · costs 0.25% fee + 0.30% slippage per side · start equity ${fmtUsd(m.startEquity, 0)}.`);
    L.push('');
    L.push(`| Metric | Strategy | Buy & hold |`);
    L.push(`|---|---|---|`);
    L.push(`| Total return | ${fmtSignedPct(m.totalReturn)} | ${fmtSignedPct(m.buyHoldReturn)} |`);
    L.push(`| Max drawdown | ${(m.maxDrawdown * 100).toFixed(1)}% | ${(m.buyHoldMaxDrawdown * 100).toFixed(1)}% |`);
    L.push(`| End equity | ${fmtUsd(m.endEquity)} | ${fmtUsd(m.startEquity * (1 + m.buyHoldReturn))} |`);
    L.push(`| Closed trades | ${m.trades} (${m.buys} buys) | — |`);
    L.push(`| Win rate | ${m.winRate == null ? 'n/a' : (m.winRate * 100).toFixed(0) + '%'} | — |`);
    L.push(`| Time in market | ${m.exposurePct == null ? 'n/a' : (m.exposurePct * 100).toFixed(0) + '%'} | 100% |`);
    L.push(`| Fees paid | ${fmtUsd(m.feesPaid)} | — |`);
    L.push(`| Slippage (modelled) | ${fmtUsd(m.slippagePaid)} | — |`);
    if (m.openAtEnd) L.push(`\nPosition still open at window end (entered ${m.openAtEnd.day} at ${fmtPrice(m.openAtEnd.price)}, marked at ${fmtPrice(m.openAtEnd.markedPrice)}) — not counted in the win rate.`);
    if (p.backtest.trades.length) {
      L.push('');
      L.push(`### Trade log`);
      L.push(`| Side | Day | Price | Notional | Cost | Exit reason / PnL |`);
      L.push(`|---|---|---|---|---|---|`);
      for (const t of p.backtest.trades) {
        L.push(`| ${t.side.toUpperCase()} | ${t.day} | ${fmtPrice(t.price)} | ${fmtUsd(t.notional)} | ${fmtUsd(t.cost)} | ${t.side === 'sell' ? `${t.reason} · PnL ${fmtUsd(t.pnl)} (${fmtSignedPct(t.returnPct)})` : `vol-target entry, ${(t.fraction * 100).toFixed(0)}% of equity`} |`);
      }
    }
  }
  L.push('');
  L.push(`## Notes & caveats`);
  for (const n of p.notes) L.push(`- ${n}`);
  L.push('');
  L.push(`## Sources`);
  for (const s of p.sources) L.push(`- ${s.label}: ${s.url} — fetched ${s.fetchedAt}${s.fromCache ? ' (disk cache)' : ''}`);
  L.push('');
  L.push(`Data provided by CoinGecko API and Solana mainnet RPC.`);
  return L.join('\n');
}

module.exports = { buildPlan, fmtUsd, fmtPct, fmtSignedPct, fmtPrice };
