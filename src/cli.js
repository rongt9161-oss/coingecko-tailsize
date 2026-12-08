'use strict';
/** CLI: node src/cli.js <solana-mint | coingecko-id> [portfolioUsd] [riskPct] — one trade plan. */
require('./env');
const { buildPlan } = require('./plan');

(async () => {
  const input = process.argv[2];
  if (!input) { console.error('usage: node src/cli.js <mint|id> [portfolioUsd] [riskPct]'); process.exit(2); }
  const portfolioUsd = process.argv[3] ? Number(process.argv[3]) : 10000;
  const riskPct = process.argv[4] ? Number(process.argv[4]) : 0.01;
  const plan = await buildPlan(input, { portfolioUsd, riskPct });
  console.log(plan.markdown);
})().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
