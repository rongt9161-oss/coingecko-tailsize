'use strict';
/**
 * TailSize — batch runner.
 *
 *   node src/run.js [--force]
 *
 * Builds a trade plan (src/plan.js) for the fixed example set — the
 * calibration anchors BONK / JUP / USDC (the same anchors our other
 * Long Tail entries publish, so the safety scores can be cross-checked
 * across tracks) plus two genuinely long-tail tokens (AVA, STONK) —
 * with the default plan inputs (portfolio $10,000, risk 1% per trade),
 * and writes the day's outputs via src/report.js:
 *   reports/<date>/summary.md, summary.json, plans/*.md
 *   docs/index.html + docs/tokens/*.html  (hosted demo)
 *   data/latest.json                      (for the local server)
 *
 * Tokens that fail are recorded as failures with the error, never
 * silently dropped and never given invented numbers.
 */
require('./env');
const path = require('path');
const { buildPlan } = require('./plan');
const { writeReports } = require('./report');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = path.join(__dirname, '..');

const EXAMPLES = [
  { input: 'bonk', label: 'BONK (anchor)' },
  { input: 'jupiter-exchange-solana', label: 'JUP (anchor)' },
  { input: 'usd-coin', label: 'USDC (anchor)' },
  { input: 'ava-ai', label: 'AVA (long tail)' },
  { input: 'stonk-3', label: 'STONK (long tail)' },
];

async function main() {
  const force = process.argv.includes('--force');
  const plans = [];
  const failures = [];
  for (const ex of EXAMPLES) {
    try {
      const plan = await buildPlan(ex.input, { force });
      plans.push(plan);
      const bt = plan.backtest;
      console.log(`  planned ${plan.subject.symbol}: safety ${plan.safety.safetyPct}, size ${plan.sizer.error ? 'n/a' : '$' + Math.round(plan.sizer.result.sizeUsd)}, strategy ${bt.error ? 'n/a' : (bt.metrics.totalReturn * 100).toFixed(1) + '%'} vs hold ${bt.error ? 'n/a' : (bt.metrics.buyHoldReturn * 100).toFixed(1) + '%'}`);
    } catch (e) {
      failures.push({ label: ex.label, error: e.message.slice(0, 200) });
      console.log(`  failed ${ex.label}: ${e.message.slice(0, 120)}`);
    }
    await sleep(1200);
  }
  const now = new Date();
  const run = {
    kind: 'tailsize-run',
    date: now.toISOString().slice(0, 10),
    generatedAt: now.toISOString(),
    plans,
    failures,
  };
  const { reportDir } = writeReports(run, ROOT);
  console.log(`\nRun: ${plans.length} plans, ${failures.length} failures. Outputs under ${reportDir} and docs/`);
}

if (require.main === module) {
  main().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
}

module.exports = { EXAMPLES };
