'use strict';
/**
 * Local server for TailSize (Node stdlib only).
 *   npm start  →  http://localhost:8792
 * Serves the latest generated plans (docs/), the run JSON at
 * /api/latest, and live single-token plans at
 * /api/plan?mint=… | ?id=… [&portfolio=10000] [&risk=0.01]
 */
require('./env');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { buildPlan } = require('./plan');

const PORT = Number(process.env.PORT || 8792);
const DOCS = path.join(__dirname, '..', 'docs');
const LATEST = path.join(__dirname, '..', 'data', 'latest.json');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === '/api/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true }));
    }
    if (url.pathname === '/api/latest') {
      if (!fs.existsSync(LATEST)) throw new Error('no run generated yet — run: node src/run.js');
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(fs.readFileSync(LATEST, 'utf8'));
    }
    if (url.pathname === '/api/plan') {
      const input = url.searchParams.get('mint') || url.searchParams.get('id');
      if (!input) throw new Error('pass ?mint=<address> or ?id=<coingecko-id>');
      const portfolioUsd = Number(url.searchParams.get('portfolio') || 10000);
      const riskPct = Number(url.searchParams.get('risk') || 0.01);
      const plan = await buildPlan(input, { portfolioUsd, riskPct });
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(plan, null, 2));
    }
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
    const fp = path.join(DOCS, rel);
    if (!fp.startsWith(DOCS) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('not found');
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(fp)] || 'application/octet-stream' });
    return res.end(fs.readFileSync(fp));
  } catch (e) {
    res.writeHead(500, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: e.message }));
  }
});

server.listen(PORT, () => console.log(`TailSize server on http://localhost:${PORT}`));
