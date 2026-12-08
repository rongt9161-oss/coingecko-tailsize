'use strict';
/**
 * Report rendering for TailSize.
 *
 * From one batch run, produce:
 *  - reports/<date>/summary.md     the day's plans in one shareable file
 *  - reports/<date>/plans/*.md     per-token plan (from src/plan.js)
 *  - reports/<date>/summary.json   machine-readable run
 *  - docs/index.html               static overview page (GitHub Pages demo)
 *  - docs/tokens/<id>.html         per-token detail page: sizer steps,
 *                                  backtest metrics + equity chart,
 *                                  trade log, checklist, sources
 *
 * All figures come from the plans produced by src/plan.js; this module
 * only formats. CoinGecko attribution is printed on every output.
 */
const fs = require('fs');
const path = require('path');
const { fmtUsd, fmtPct, fmtSignedPct, fmtPrice } = require('./plan');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugOf = (plan) => plan.subject.id.replace(/[^a-z0-9-]/gi, '-');

function summaryMarkdown(run) {
  const L = [];
  L.push(`# TailSize — Trade Plans · ${run.date}`);
  L.push('');
  L.push(`Generated ${run.generatedAt}. One fixed sizing formula and one fixed backtest strategy, applied unchanged to every token below. Plan inputs: portfolio $10,000, risk 1.00% per trade, backtest start equity $10,000.`);
  L.push('');
  L.push(`| Token | Safety | 90d vol | Size (binding cap) | Strategy | Buy & hold | Max DD | Trades | Win rate |`);
  L.push(`|---|---|---|---|---|---|---|---|---|`);
  for (const p of run.plans) {
    const bt = p.backtest;
    L.push(`| ${p.subject.symbol} (${p.subject.name}) | ${p.safety.safetyPct}/100 | ${p.facts.volatility90d != null ? (p.facts.volatility90d * 100).toFixed(0) + '%' : 'n/a'} | ${p.sizer.error ? 'not sized' : `${fmtUsd(p.sizer.result.sizeUsd)} (${p.sizer.bindingCap})`} | ${bt.error ? 'not run' : fmtSignedPct(bt.metrics.totalReturn)} | ${bt.error ? '—' : fmtSignedPct(bt.metrics.buyHoldReturn)} | ${bt.error ? '—' : (bt.metrics.maxDrawdown * 100).toFixed(1) + '%'} | ${bt.error ? '—' : bt.metrics.trades} | ${bt.error || bt.metrics.winRate == null ? '—' : (bt.metrics.winRate * 100).toFixed(0) + '%'} |`);
  }
  if (run.failures.length) {
    L.push('');
    L.push(`Failed this run (${run.failures.length}), recorded with the error, no invented numbers:`);
    for (const f of run.failures) L.push(`- ${f.label} — ${f.error}`);
  }
  L.push('');
  L.push(`---`);
  L.push(`Method: safety score and market facts from the transparent due-diligence checklist (forked engine) over live CoinGecko API data and Solana mainnet RPC facts. Position size = min(volatility rule × checklist haircut, 1% of 24h volume, 25% of portfolio). Backtest = EMA(10/30) trend filter, volatility-targeted entries, trend exit + 15% hard stop, 0.25% fee + 0.30% slippage per side, over the token's real 90d daily closes. A research and risk-planning aid, not investment advice.`);
  L.push(`Data provided by CoinGecko API and Solana mainnet RPC.`);
  return L.join('\n');
}

const CSS = `
  :root { --bg:#0b1020; --card:#141a2e; --line:#26304f; --txt:#e8ecf6; --dim:#9aa7c7; --ok:#3ecf8e; --warn:#f5b544; --fail:#f45d6a; --blue:#6ea8fe; }
  * { box-sizing:border-box; } body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--txt); }
  main { max-width:1020px; margin:0 auto; padding:28px 20px 48px; } a { color:var(--blue); }
  h1 { font-size:26px; margin:0 0 6px; } h2 { font-size:19px; margin:26px 0 8px; }
  .sub { color:var(--dim); font-size:14px; line-height:1.55; }
  table { width:100%; border-collapse:collapse; margin-top:12px; font-size:14px; }
  th, td { padding:8px 10px; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; }
  th { color:var(--dim); font-weight:600; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px 18px; margin-top:16px; line-height:1.65; }
  .big { font-size:20px; font-weight:800; }
  .pos { color:var(--ok); } .neg { color:var(--fail); } .mid { color:var(--warn); }
  .foot { color:var(--dim); font-size:12.5px; margin-top:26px; line-height:1.6; }
  .tag { font-size:11px; border:1px solid var(--line); border-radius:20px; padding:1px 8px; color:var(--dim); }
`;

function chartSvg(curve, width = 960, height = 260) {
  if (!curve || curve.length < 2) return '';
  const all = curve.flatMap((c) => [c.equity, c.hold]);
  const min = Math.min(...all) * 0.98;
  const max = Math.max(...all) * 1.02;
  const x = (i) => (i / (curve.length - 1)) * (width - 8) + 4;
  const y = (v) => height - 8 - ((v - min) / (max - min)) * (height - 16);
  const line = (key, color) => `<polyline fill="none" stroke="${color}" stroke-width="2" points="${curve.map((c, i) => `${x(i).toFixed(1)},${y(c[key]).toFixed(1)}`).join(' ')}"/>`;
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Equity curve: strategy vs buy and hold" style="background:#0e1428;border:1px solid var(--line);border-radius:10px">${line('hold', '#5c6a8c')}${line('equity', '#6ea8fe')}</svg>
<p class="sub"><span style="color:var(--blue)">—</span> strategy equity &nbsp; <span style="color:#5c6a8c">—</span> buy &amp; hold, both starting at $10,000 on ${esc(curve[0].day)}. Costs included in the strategy line only.</p>`;
}

function retClass(v) { return v == null ? '' : v >= 0 ? 'pos' : 'neg'; }

function indexHtml(run) {
  const trs = run.plans.map((p) => {
    const bt = p.backtest;
    return `<tr>
    <td><a href="tokens/${slugOf(p)}.html"><b>${esc(p.subject.symbol)}</b></a> <span class="tag">${esc(p.subject.name)}</span><br><span style="color:var(--dim);font-size:12.5px">${fmtPrice(p.facts.priceUsd)} · mcap ${fmtUsd(p.facts.marketCapUsd, 0)}</span></td>
    <td>${p.safety.safetyPct}/100</td>
    <td>${p.facts.volatility90d != null ? (p.facts.volatility90d * 100).toFixed(0) + '%' : 'n/a'}</td>
    <td>${p.sizer.error ? '<span class="mid">not sized</span>' : `<b>${fmtUsd(p.sizer.result.sizeUsd)}</b><br><span style="color:var(--dim);font-size:12.5px">${esc(p.sizer.bindingCap)}</span>`}</td>
    <td>${bt.error ? '<span class="mid">not run</span>' : `<span class="${retClass(bt.metrics.totalReturn)}"><b>${fmtSignedPct(bt.metrics.totalReturn)}</b></span>`}</td>
    <td>${bt.error ? '—' : `<span class="${retClass(bt.metrics.buyHoldReturn)}">${fmtSignedPct(bt.metrics.buyHoldReturn)}</span>`}</td>
    <td>${bt.error ? '—' : (bt.metrics.maxDrawdown * 100).toFixed(1) + '%'}</td>
    <td>${bt.error ? '—' : bt.metrics.trades}</td>
    <td>${bt.error || bt.metrics.winRate == null ? '—' : (bt.metrics.winRate * 100).toFixed(0) + '%'}</td>
  </tr>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TailSize — position sizing &amp; backtesting for long-tail Solana tokens · ${esc(run.date)}</title><style>${CSS}</style></head>
<body><main>
<h1>📐 TailSize</h1>
<p class="sub">Position sizing + rules backtesting for long-tail Solana tokens — ${esc(run.date)} (generated ${esc(run.generatedAt)}).<br>
For every token: a safety score from a transparent checklist, a position size derived from its real volatility and liquidity with every step shown, and one fixed trading strategy backtested over its real 90 days of CoinGecko prices — costs included, losses shown, nothing tuned per token. Click a token for the full plan.</p>
<table><thead><tr><th>Token</th><th>Safety</th><th>90d vol</th><th>Size — $10k @ 1% risk</th><th>Strategy</th><th>Buy &amp; hold</th><th>Max DD</th><th>Trades</th><th>Win rate</th></tr></thead>
<tbody>${trs}</tbody></table>
${run.failures.length ? `<p class="sub">Failed this run (${run.failures.length}): ${run.failures.map((f) => esc(f.label)).join('; ')} — errors recorded in the run summary in the repo, no numbers invented.</p>` : ''}
<div class="card"><b>How the size is derived (fixed formula, no discretion):</b> stop distance = 2 × daily volatility (daily = annualised / √365), floored at 2% and capped at 60%. Raw size = (portfolio × risk%) / stop distance. Then a checklist haircut (safety ≥ 70 full, 50–69 half, &lt; 50 quarter), then two hard caps: at most 1% of the token's 24h volume, at most 25% of the portfolio. The smallest number wins and the plan names it.<br><br>
<b>How the backtest works (fixed rules, no tuning):</b> EMA(10/30) trend filter on daily closes; enter only when trailing 20d annualised volatility ≥ 20%, sized to a 60% volatility target; exit on trend break or a 15% hard stop; 0.25% fee + 0.30% slippage per side. The strategy is a risk check, not a promise — on some tokens it loses to simply holding, and this page prints that too.</div>
<p class="foot">Safety scores come from the same transparent checklist as our due-diligence engine (market &amp; liquidity 30, price behaviour 20, holder concentration 25, mint &amp; freeze safety 15, community interest 10) over CoinGecko data and Solana on-chain facts. Largest token accounts include exchange, LP and custody wallets, so concentration is an upper bound. A research and risk-planning aid, not investment advice.<br>
Data provided by <a href="https://www.coingecko.com">CoinGecko</a> API and Solana mainnet RPC. Built for the CoinGecko Long Tail hackathon (Trading &amp; Financial Markets track).</p>
</main></body></html>`;
}

function tokenHtml(p) {
  const f = p.facts;
  const s = p.sizer;
  const bt = p.backtest;
  const steps = s.error ? '' : s.steps.map((st) => `<tr><td>${esc(st.label)}</td><td>${esc(st.detail)}</td><td>${st.value == null ? 'n/a' : st.format === 'pct' ? fmtPct(st.value) : fmtUsd(st.value)}</td></tr>`).join('\n');
  const checks = p.checks.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(c.section)}</td><td class="${c.status === 'fail' ? 'neg' : c.status === 'warn' ? 'mid' : c.status === 'pass' ? 'pos' : ''}">${esc(c.status.toUpperCase())}</td><td>${esc(c.detail)}</td></tr>`).join('\n');
  const sources = p.sources.map((x) => `<li>${esc(x.label)}: ${esc(x.url)} — fetched ${esc(x.fetchedAt)}${x.fromCache ? ' (disk cache)' : ''}</li>`).join('\n');
  const tradeRows = !bt.error && bt.trades.length ? bt.trades.map((t) => `<tr><td>${t.side.toUpperCase()}</td><td>${esc(t.day)}</td><td>${fmtPrice(t.price)}</td><td>${fmtUsd(t.notional)}</td><td>${fmtUsd(t.cost)}</td><td>${t.side === 'sell' ? `${esc(t.reason)} · PnL <span class="${retClass(t.pnl)}">${fmtUsd(t.pnl)}</span> (${fmtSignedPct(t.returnPct)})` : `vol-target entry, ${(t.fraction * 100).toFixed(0)}% of equity`}</td></tr>`).join('\n') : '';
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.subject.symbol)} — TailSize trade plan</title><style>${CSS}</style></head>
<body><main>
<p><a href="../index.html">← back to all plans</a></p>
<h1>${esc(p.subject.name)} (${esc(p.subject.symbol)})</h1>
<p class="sub">Safety <b>${p.safety.safetyPct}/100</b> — ${esc(p.safety.verdict)}<br>
Price: ${fmtPrice(f.priceUsd)} (24h ${f.change24hPct == null ? 'n/a' : f.change24hPct.toFixed(1) + '%'}, 30d ${f.change30dPct == null ? 'n/a' : f.change30dPct.toFixed(1) + '%'}) · Market cap: ${fmtUsd(f.marketCapUsd, 0)} · 24h volume: ${fmtUsd(f.volume24hUsd, 0)}<br>
90d volatility: ${f.volatility90d != null ? (f.volatility90d * 100).toFixed(0) + '% annualised' : 'n/a'} · 90d max drawdown: ${f.maxDrawdown90d != null ? (f.maxDrawdown90d * 100).toFixed(1) + '%' : 'n/a'}${p.holderShares && p.holderShares.top10Share != null ? ` · Top-10 accounts hold ${fmtPct(p.holderShares.top10Share)} of supply` : ''}</p>

<h2>Position size — portfolio $10,000, risk 1.00%</h2>
${s.error ? `<div class="card"><b>Not sized:</b> ${esc(s.error)}. The tool refuses to invent a size without the inputs the formula needs.</div>` : `
<div class="card"><span class="big">${fmtUsd(s.result.sizeUsd)}</span> (${(s.result.sizeShareOfPortfolio * 100).toFixed(1)}% of portfolio) ≈ ${s.result.tokens.toLocaleString('en-US', { maximumFractionDigits: s.result.tokens < 10 ? 4 : 0 })} tokens<br>
Stop ${fmtPrice(s.result.stopPrice)} (−${(s.result.stopFrac * 100).toFixed(1)}%) · max loss at stop ${fmtUsd(s.result.maxLossAtStop)} · binding constraint: <b>${esc(s.bindingCap)}</b></div>
<table><thead><tr><th>Step</th><th>How</th><th>Value</th></tr></thead><tbody>${steps}</tbody></table>`}

<h2>Backtest — fixed rules, ${p.series.days} daily closes (${esc(p.series.from)} → ${esc(p.series.to)})</h2>
${bt.error ? `<div class="card"><b>Not run:</b> ${esc(bt.error)}.</div>` : `
<table><thead><tr><th>Metric</th><th>Strategy</th><th>Buy &amp; hold</th></tr></thead><tbody>
<tr><td>Total return</td><td class="${retClass(bt.metrics.totalReturn)}"><b>${fmtSignedPct(bt.metrics.totalReturn)}</b></td><td class="${retClass(bt.metrics.buyHoldReturn)}">${fmtSignedPct(bt.metrics.buyHoldReturn)}</td></tr>
<tr><td>Max drawdown</td><td>${(bt.metrics.maxDrawdown * 100).toFixed(1)}%</td><td>${(bt.metrics.buyHoldMaxDrawdown * 100).toFixed(1)}%</td></tr>
<tr><td>End equity (start $10,000)</td><td>${fmtUsd(bt.metrics.endEquity)}</td><td>${fmtUsd(bt.metrics.startEquity * (1 + bt.metrics.buyHoldReturn))}</td></tr>
<tr><td>Closed trades</td><td>${bt.metrics.trades} (${bt.metrics.buys} buys)</td><td>—</td></tr>
<tr><td>Win rate</td><td>${bt.metrics.winRate == null ? 'n/a' : (bt.metrics.winRate * 100).toFixed(0) + '%'}</td><td>—</td></tr>
<tr><td>Time in market</td><td>${bt.metrics.exposurePct == null ? 'n/a' : (bt.metrics.exposurePct * 100).toFixed(0) + '%'}</td><td>100%</td></tr>
<tr><td>Fees paid</td><td>${fmtUsd(bt.metrics.feesPaid)}</td><td>—</td></tr>
<tr><td>Slippage (modelled)</td><td>${fmtUsd(bt.metrics.slippagePaid)}</td><td>—</td></tr>
</tbody></table>
${bt.metrics.openAtEnd ? `<p class="sub">Position still open at window end (entered ${esc(bt.metrics.openAtEnd.day)} at ${fmtPrice(bt.metrics.openAtEnd.price)}, marked at ${fmtPrice(bt.metrics.openAtEnd.markedPrice)}) — not counted in the win rate.</p>` : ''}
${chartSvg(bt.curve)}
${tradeRows ? `<h2>Trade log</h2><table><thead><tr><th>Side</th><th>Day</th><th>Price</th><th>Notional</th><th>Cost</th><th>Detail</th></tr></thead><tbody>${tradeRows}</tbody></table>` : '<p class="sub">No trades in this window — the rules never fired (see the volatility gate and trend filter in the method note).</p>'}`}

<h2>Safety checklist (forked due-diligence engine)</h2>
<table><thead><tr><th>Check</th><th>Section</th><th>Status</th><th>Detail</th></tr></thead><tbody>${checks}</tbody></table>
<div class="card"><b>Sources</b><ul>${sources}</ul></div>
<p class="foot">The backtest is a rules check, not a promise: one fixed strategy, one 90-day window, decisions and fills at the daily close. Costs modelled at 0.25% fee + 0.30% slippage per side; real long-tail execution can be worse. Data provided by <a href="https://www.coingecko.com">CoinGecko</a> API and Solana mainnet RPC. A research and risk-planning aid, not investment advice.</p>
</main></body></html>`;
}

function writeReports(run, rootDir) {
  const reportDir = path.join(rootDir, 'reports', run.date);
  const planDir = path.join(reportDir, 'plans');
  const docsDir = path.join(rootDir, 'docs');
  const tokenDir = path.join(docsDir, 'tokens');
  fs.mkdirSync(planDir, { recursive: true });
  fs.mkdirSync(tokenDir, { recursive: true });
  fs.writeFileSync(path.join(reportDir, 'summary.md'), summaryMarkdown(run));
  fs.writeFileSync(path.join(reportDir, 'summary.json'), JSON.stringify(run, null, 2));
  for (const p of run.plans) {
    fs.writeFileSync(path.join(planDir, `${slugOf(p)}.md`), p.markdown);
    fs.writeFileSync(path.join(tokenDir, `${slugOf(p)}.html`), tokenHtml(p));
  }
  fs.writeFileSync(path.join(docsDir, 'index.html'), indexHtml(run));
  fs.mkdirSync(path.join(rootDir, 'data'), { recursive: true });
  fs.writeFileSync(path.join(rootDir, 'data', 'latest.json'), JSON.stringify(run, null, 2));
  return { reportDir, docsDir };
}

module.exports = { writeReports, summaryMarkdown, indexHtml, tokenHtml, slugOf };
