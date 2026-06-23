#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const METRICS = [
  ['first-contentful-paint', 'FCP'],
  ['largest-contentful-paint', 'LCP'],
  ['total-blocking-time', 'TBT'],
  ['cumulative-layout-shift', 'CLS'],
  ['speed-index', 'Speed Index']
];

const args = parseArgs(process.argv.slice(2));

if (args.help || !args.before || !args.after) {
  printHelp();
  process.exit(args.help ? 0 : 1);
}

const beforeReports = readReports(args.before);
const afterReports = readReports(args.after);

if (beforeReports.length === 0) fail('No valid baseline Lighthouse JSON found.');
if (afterReports.length === 0) fail('No valid current Lighthouse JSON found.');

const markdown = renderComparison(beforeReports, afterReports);

if (args.out) {
  const outputPath = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, markdown);
  console.log(`Wrote ${outputPath}`);
} else {
  process.stdout.write(markdown);
}

function parseArgs(argv) {
  const parsed = { before: '', after: '', out: '', help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      parsed.help = true;
    } else if (arg === '--before') {
      parsed.before = argv[++i] || '';
    } else if (arg === '--after') {
      parsed.after = argv[++i] || '';
    } else if (arg === '--out' || arg === '-o') {
      parsed.out = argv[++i] || '';
    }
  }
  return parsed;
}

function printHelp() {
  console.log(`Usage: node compare-lighthouse-runs.mjs --before <file-or-dir> --after <file-or-dir> [--out diff.md]

Compares Lighthouse/LHCI LHR JSON files by normalized URL.`);
}

function readReports(input) {
  return collectJsonFiles(path.resolve(input))
    .map((file) => {
      try {
        const json = JSON.parse(fs.readFileSync(file, 'utf8'));
        const lhr = json.lhr || json;
        if (!lhr.audits || !lhr.categories) return null;
        return { file, lhr, key: normalizeUrl(lhr.finalDisplayedUrl || lhr.requestedUrl || file) };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function collectJsonFiles(inputPath) {
  if (!fs.existsSync(inputPath)) return [];
  const stat = fs.statSync(inputPath);
  if (stat.isFile()) return inputPath.endsWith('.json') ? [inputPath] : [];
  if (!stat.isDirectory()) return [];
  const found = [];
  const stack = [inputPath];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile() && entry.name.endsWith('.json')) found.push(full);
    }
  }
  return found.sort();
}

function renderComparison(beforeReports, afterReports) {
  const beforeMap = groupByUrl(beforeReports);
  const afterMap = groupByUrl(afterReports);
  const keys = [...new Set([...beforeMap.keys(), ...afterMap.keys()])].sort();

  const lines = [];
  lines.push('# Local PageSpeed Comparison');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');

  lines.push('## Scores');
  lines.push('');
  lines.push('| URL | Category | Before | After | Delta |');
  lines.push('| --- | --- | ---: | ---: | ---: |');
  for (const key of keys) {
    const before = beforeMap.get(key);
    const after = afterMap.get(key);
    for (const category of CATEGORIES) {
      const beforeScore = average(before?.map((report) => categoryScore(report.lhr, category)) || []);
      const afterScore = average(after?.map((report) => categoryScore(report.lhr, category)) || []);
      lines.push(`| ${escapeCell(key)} | ${category} | ${displayScore(beforeScore)} | ${displayScore(afterScore)} | ${displayDelta(delta(afterScore, beforeScore))} |`);
    }
  }
  lines.push('');

  lines.push('## Core Metrics');
  lines.push('');
  lines.push('| URL | Metric | Before | After | Delta | Direction |');
  lines.push('| --- | --- | ---: | ---: | ---: | --- |');
  for (const key of keys) {
    const before = beforeMap.get(key);
    const after = afterMap.get(key);
    for (const [auditId, label] of METRICS) {
      const beforeValue = average(before?.map((report) => metricValue(report.lhr, auditId)) || []);
      const afterValue = average(after?.map((report) => metricValue(report.lhr, auditId)) || []);
      const change = delta(afterValue, beforeValue);
      lines.push(`| ${escapeCell(key)} | ${label} | ${displayMetric(beforeValue, auditId)} | ${displayMetric(afterValue, auditId)} | ${displayMetric(change, auditId, true)} | ${metricDirection(change, auditId)} |`);
    }
  }
  lines.push('');

  lines.push('## Failed Audit Changes');
  lines.push('');
  lines.push('| URL | Fixed | New failures | Still failing |');
  lines.push('| --- | --- | --- | --- |');
  for (const key of keys) {
    const beforeFailed = failedAuditSet(beforeMap.get(key));
    const afterFailed = failedAuditSet(afterMap.get(key));
    const fixed = [...beforeFailed].filter((id) => !afterFailed.has(id));
    const added = [...afterFailed].filter((id) => !beforeFailed.has(id));
    const still = [...afterFailed].filter((id) => beforeFailed.has(id));
    lines.push(`| ${escapeCell(key)} | ${listIds(fixed)} | ${listIds(added)} | ${listIds(still)} |`);
  }
  lines.push('');

  lines.push('## Notes');
  lines.push('');
  lines.push('- Positive score deltas are improvements.');
  lines.push('- Negative metric deltas are usually improvements except CLS, where lower is also better.');
  lines.push('- Compare only reports collected with the same route, form factor, throttling, and build mode.');
  lines.push('');

  return `${lines.join('\n')}\n`;
}

function groupByUrl(reports) {
  const map = new Map();
  for (const report of reports) {
    const list = map.get(report.key) || [];
    list.push(report);
    map.set(report.key, list);
  }
  return map;
}

function normalizeUrl(raw) {
  try {
    const url = new URL(raw);
    url.hash = '';
    return url.toString().replace(/\/$/, '');
  } catch {
    return raw;
  }
}

function categoryScore(lhr, category) {
  const score = lhr.categories?.[category]?.score;
  return typeof score === 'number' ? score * 100 : null;
}

function metricValue(lhr, auditId) {
  const value = lhr.audits?.[auditId]?.numericValue;
  return typeof value === 'number' ? value : null;
}

function failedAuditSet(reports = []) {
  const ids = new Set();
  for (const report of reports) {
    for (const [id, audit] of Object.entries(report.lhr.audits || {})) {
      if (audit.scoreDisplayMode === 'notApplicable' || audit.scoreDisplayMode === 'manual') continue;
      if (typeof audit.score === 'number' && audit.score < 0.9) ids.add(id);
    }
  }
  return ids;
}

function average(values) {
  const numeric = values.filter((value) => typeof value === 'number' && !Number.isNaN(value));
  if (numeric.length === 0) return null;
  return numeric.reduce((sum, value) => sum + value, 0) / numeric.length;
}

function delta(after, before) {
  if (typeof after !== 'number' || typeof before !== 'number') return null;
  return after - before;
}

function displayScore(value) {
  return typeof value === 'number' ? Math.round(value) : '-';
}

function displayDelta(value) {
  if (typeof value !== 'number') return '-';
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}` : String(rounded);
}

function displayMetric(value, auditId, signed = false) {
  if (typeof value !== 'number') return '-';
  const sign = signed && value > 0 ? '+' : '';
  if (auditId === 'cumulative-layout-shift') return `${sign}${value.toFixed(3)}`;
  if (Math.abs(value) >= 1000) return `${sign}${(value / 1000).toFixed(2)} s`;
  return `${sign}${Math.round(value)} ms`;
}

function metricDirection(change) {
  if (typeof change !== 'number' || Math.abs(change) < 0.001) return 'unchanged';
  return change < 0 ? 'improved' : 'regressed';
}

function listIds(ids) {
  if (!ids.length) return '-';
  return ids.map((id) => `\`${id}\``).join(', ');
}

function escapeCell(value) {
  return String(value ?? '-').replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
