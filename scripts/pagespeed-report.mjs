#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const SCORE_CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const METRIC_AUDITS = [
  'first-contentful-paint',
  'largest-contentful-paint',
  'total-blocking-time',
  'cumulative-layout-shift',
  'speed-index',
  'interactive'
];

const IMPORTANT_AUDITS = new Set([
  'largest-contentful-paint',
  'largest-contentful-paint-element',
  'lcp-lazy-loaded',
  'render-blocking-resources',
  'unused-javascript',
  'unused-css-rules',
  'total-blocking-time',
  'mainthread-work-breakdown',
  'bootup-time',
  'dom-size',
  'uses-responsive-images',
  'uses-optimized-images',
  'modern-image-formats',
  'properly-size-images',
  'font-display',
  'uses-rel-preconnect',
  'uses-text-compression',
  'uses-long-cache-ttl',
  'server-response-time',
  'color-contrast',
  'image-alt',
  'button-name',
  'link-name',
  'label',
  'heading-order',
  'html-has-lang',
  'errors-in-console',
  'is-on-https',
  'csp-xss',
  'deprecations',
  'document-title',
  'meta-description',
  'crawlable-anchors',
  'canonical'
]);

const args = parseArgs(process.argv.slice(2));

if (args.help || args.inputs.length === 0) {
  printHelp();
  process.exit(args.help ? 0 : 1);
}

const files = args.inputs.flatMap((input) => collectJsonFiles(path.resolve(input)));
if (files.length === 0) {
  fail('No Lighthouse JSON files found.');
}

const reports = files.map(readLhr).filter(Boolean);
if (reports.length === 0) {
  fail('No valid Lighthouse Result JSON files found.');
}

const markdown = renderReport(reports, files);

if (args.out) {
  const outputPath = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, markdown);
  console.log(`Wrote ${outputPath}`);
} else {
  process.stdout.write(markdown);
}

function parseArgs(argv) {
  const parsed = { inputs: [], out: '', help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      parsed.help = true;
    } else if (arg === '--out' || arg === '-o') {
      parsed.out = argv[++i] || '';
    } else {
      parsed.inputs.push(arg);
    }
  }
  return parsed;
}

function printHelp() {
  console.log(`Usage: node pagespeed-report.mjs <file-or-directory...> [--out report.md]

Converts Lighthouse/LHCI LHR JSON files into a concise Markdown audit report.`);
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
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        found.push(full);
      }
    }
  }
  return found.sort();
}

function readLhr(file) {
  try {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    const lhr = json.lhr || json;
    if (!lhr.audits || !lhr.categories) return null;
    return { file, lhr };
  } catch {
    return null;
  }
}

function renderReport(reports) {
  const lines = [];
  lines.push('# Local PageSpeed Audit');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');

  lines.push('## Scores');
  lines.push('');
  lines.push('| URL | Source | Performance | Accessibility | Best Practices | SEO |');
  lines.push('| --- | --- | ---: | ---: | ---: | ---: |');
  for (const report of reports) {
    const { lhr, file } = report;
    lines.push(`| ${escapeCell(lhr.finalDisplayedUrl || lhr.requestedUrl || 'unknown')} | ${escapeCell(path.relative(process.cwd(), file))} | ${score(lhr, 'performance')} | ${score(lhr, 'accessibility')} | ${score(lhr, 'best-practices')} | ${score(lhr, 'seo')} |`);
  }
  lines.push('');

  lines.push('## Core Metrics');
  lines.push('');
  lines.push('| URL | FCP | LCP | TBT | CLS | Speed Index | TTI |');
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const { lhr } of reports) {
    lines.push(`| ${escapeCell(lhr.finalDisplayedUrl || lhr.requestedUrl || 'unknown')} | ${metric(lhr, 'first-contentful-paint')} | ${metric(lhr, 'largest-contentful-paint')} | ${metric(lhr, 'total-blocking-time')} | ${metric(lhr, 'cumulative-layout-shift')} | ${metric(lhr, 'speed-index')} | ${metric(lhr, 'interactive')} |`);
  }
  lines.push('');

  lines.push('## Priority Issues');
  lines.push('');
  lines.push('| Priority | URL | Category | Audit id | Issue | Evidence | Recommended action | Status |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');

  const issues = reports.flatMap(({ lhr }) => collectIssues(lhr));
  if (issues.length === 0) {
    lines.push('| - | - | - | - | No failing high-signal audits found. | - | - | passed |');
  } else {
    for (const issue of issues) {
      lines.push(`| ${issue.priority} | ${escapeCell(issue.url)} | ${issue.category} | \`${issue.id}\` | ${escapeCell(issue.title)} | ${escapeCell(issue.evidence)} | ${escapeCell(issue.action)} | ${issue.status} |`);
    }
  }
  lines.push('');

  lines.push('## LCP Notes');
  lines.push('');
  for (const { lhr } of reports) {
    const lcpElement = lhr.audits['largest-contentful-paint-element'];
    const details = findFirstNode(lcpElement?.details);
    lines.push(`- ${lhr.finalDisplayedUrl || lhr.requestedUrl || 'unknown'}: ${details || 'No LCP element details found.'}`);
  }
  lines.push('');

  lines.push('## DOM Size Notes');
  lines.push('');
  for (const { lhr } of reports) {
    const domSize = lhr.audits['dom-size'];
    const details = formatDomSizeDetails(domSize);
    lines.push(`- ${lhr.finalDisplayedUrl || lhr.requestedUrl || 'unknown'}: ${details || 'No DOM size details found.'}`);
  }
  lines.push('');

  lines.push('## Next Actions');
  lines.push('');
  const top = issues.slice(0, 5);
  if (top.length === 0) {
    lines.push('1. Keep this report as the current baseline and rerun with the same settings after relevant changes.');
  } else {
    top.forEach((issue, index) => {
      lines.push(`${index + 1}. Address \`${issue.id}\` on ${issue.url}: ${issue.action}.`);
    });
  }
  lines.push('');

  return `${lines.join('\n')}\n`;
}

function score(lhr, category) {
  const value = lhr.categories?.[category]?.score;
  return typeof value === 'number' ? Math.round(value * 100) : '-';
}

function metric(lhr, auditId) {
  const audit = lhr.audits?.[auditId];
  return audit?.displayValue || formatNumeric(audit?.numericValue) || '-';
}

function collectIssues(lhr) {
  const url = lhr.finalDisplayedUrl || lhr.requestedUrl || 'unknown';
  const issues = [];
  for (const [id, audit] of Object.entries(lhr.audits || {})) {
    if (!isFailing(audit)) continue;
    if (!IMPORTANT_AUDITS.has(id) && !hasMeaningfulSavings(audit)) continue;
    issues.push({
      id,
      url,
      category: categoryForAudit(lhr, id),
      priority: priorityForAudit(id, audit),
      title: audit.title || id,
      evidence: evidenceForAudit(id, audit),
      action: actionForAudit(id),
      status: statusForAudit(id)
    });
  }
  return issues.sort((a, b) => priorityWeight(a.priority) - priorityWeight(b.priority));
}

function isFailing(audit) {
  if (!audit) return false;
  if (audit.scoreDisplayMode === 'notApplicable' || audit.scoreDisplayMode === 'manual') return false;
  if (audit.score === null) return hasMeaningfulSavings(audit);
  return typeof audit.score === 'number' && audit.score < 0.9;
}

function hasMeaningfulSavings(audit) {
  const details = audit.details;
  if (!details) return false;
  if (typeof details.overallSavingsMs === 'number' && details.overallSavingsMs >= 50) return true;
  if (typeof details.overallSavingsBytes === 'number' && details.overallSavingsBytes >= 10240) return true;
  return false;
}

function categoryForAudit(lhr, auditId) {
  for (const [categoryId, category] of Object.entries(lhr.categories || {})) {
    const refs = category.auditRefs || [];
    if (refs.some((ref) => ref.id === auditId)) return categoryId;
  }
  return 'diagnostic';
}

function priorityForAudit(id, audit) {
  if (['errors-in-console', 'largest-contentful-paint', 'largest-contentful-paint-element', 'lcp-lazy-loaded'].includes(id)) {
    return 'P0';
  }
  if (id === 'color-contrast') {
    return 'P3';
  }
  if (['render-blocking-resources', 'unused-javascript', 'total-blocking-time', 'dom-size', 'button-name', 'link-name', 'label'].includes(id)) {
    return 'P1';
  }
  if (hasMeaningfulSavings(audit)) return 'P1';
  return 'P2';
}

function priorityWeight(priority) {
  return { P0: 0, P1: 1, P2: 2, P3: 3 }[priority] ?? 9;
}

function evidenceForAudit(id, audit) {
  if (id === 'dom-size') {
    return formatDomSizeDetails(audit) || genericEvidenceForAudit(audit);
  }
  return genericEvidenceForAudit(audit);
}

function genericEvidenceForAudit(audit) {
  const parts = [];
  if (audit.displayValue) parts.push(audit.displayValue);
  if (typeof audit.numericValue === 'number') parts.push(`value=${formatNumeric(audit.numericValue)}`);
  if (audit.details?.overallSavingsMs) parts.push(`saves ${Math.round(audit.details.overallSavingsMs)} ms`);
  if (audit.details?.overallSavingsBytes) parts.push(`saves ${formatBytes(audit.details.overallSavingsBytes)}`);
  const node = findFirstNode(audit.details);
  if (node) parts.push(node);
  const url = findFirstUrl(audit.details);
  if (url) parts.push(url);
  return parts.join('; ') || audit.description || '-';
}

function formatDomSizeDetails(audit) {
  const items = audit?.details?.items;
  if (!Array.isArray(items) || items.length === 0) return '';

  const wanted = [
    'Total DOM Elements',
    'Maximum DOM Depth',
    'Maximum Child Elements'
  ];
  const found = [];

  for (const label of wanted) {
    const item = items.find((entry) => String(entry?.statistic || '').toLowerCase() === label.toLowerCase());
    if (!item) continue;
    const value = formatDomValue(item.value);
    const node = formatDomNode(item.node);
    found.push(`${label}: ${value || '-'}${node ? ` (${node})` : ''}`);
  }

  return found.join('; ');
}

function formatDomValue(value) {
  if (typeof value === 'number') return formatNumeric(value);
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    if (typeof value.value === 'number') return formatNumeric(value.value);
    if (typeof value.value === 'string') return value.value;
  }
  return '';
}

function formatDomNode(node) {
  if (!node || typeof node !== 'object') return '';
  return node.selector || node.snippet || node.nodeLabel || '';
}

function findFirstNode(details) {
  if (!details) return '';
  const stack = [details];
  while (stack.length > 0) {
    const item = stack.shift();
    if (!item || typeof item !== 'object') continue;
    if (item.type === 'node') return item.selector || item.snippet || item.nodeLabel || '';
    for (const value of Object.values(item)) {
      if (Array.isArray(value)) stack.push(...value);
      else if (value && typeof value === 'object') stack.push(value);
    }
  }
  return '';
}

function findFirstUrl(details) {
  if (!details) return '';
  const stack = [details];
  while (stack.length > 0) {
    const item = stack.shift();
    if (!item || typeof item !== 'object') continue;
    for (const [key, value] of Object.entries(item)) {
      if ((key === 'url' || key === 'sourceURL') && typeof value === 'string') return value;
      if (Array.isArray(value)) stack.push(...value);
      else if (value && typeof value === 'object') stack.push(value);
    }
  }
  return '';
}

function actionForAudit(id) {
  const actions = {
    'largest-contentful-paint': 'Diagnose the LCP request chain, render delay, server response, and main-thread contention',
    'largest-contentful-paint-element': 'Optimize the reported LCP element and make it discoverable early',
    'lcp-lazy-loaded': 'Do not lazy-load the first-viewport LCP image',
    'render-blocking-resources': 'Reduce, inline, split, or defer render-blocking resources',
    'unused-javascript': 'Reduce unused bytes while preserving behavior and cost boundaries',
    'unused-css-rules': 'Remove dead CSS or load route-scoped CSS',
    'total-blocking-time': 'Reduce blocking work without collapsing behavior, timing, frequency, or cost boundaries',
    'dom-size': 'Split into Total DOM Elements, Maximum DOM Depth, and Maximum Child Elements; reduce only representative or performance-relevant DOM bloat',
    'uses-responsive-images': 'Serve images closer to rendered dimensions with srcset/sizes',
    'uses-optimized-images': 'Compress images and tune quality',
    'modern-image-formats': 'Use WebP or AVIF where compatible',
    'properly-size-images': 'Resize oversized images and use responsive candidates',
    'font-display': 'Use font-display swap or an equivalent font loading strategy',
    'color-contrast': 'Do not modify fixed business/brand colors by default; ask for explicit approval before changing colors',
    'image-alt': 'Add meaningful alt text or empty alt for decorative images',
    'button-name': 'Repair the accessible name while preserving existing semantic boundaries',
    'link-name': 'Repair readable link meaning while preserving existing semantic boundaries',
    label: 'Repair the form-control label while preserving existing semantic boundaries',
    'errors-in-console': 'Fix runtime errors and failed resources',
    'csp-xss': 'Add or tighten Content Security Policy'
  };
  return actions[id] || 'Inspect the Lighthouse audit details and apply the smallest evidence-backed change';
}

function statusForAudit(id) {
  if (id === 'color-contrast') {
    return 'not meaningful due to fixed business color system';
  }
  return 'actionable';
}

function formatNumeric(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '';
  if (value >= 100) return Math.round(value).toLocaleString();
  return value.toFixed(3).replace(/\.?0+$/, '');
}

function formatBytes(value) {
  if (value > 1024 * 1024) return `${(value / 1024 / 1024).toFixed(1)} MiB`;
  if (value > 1024) return `${Math.round(value / 1024)} KiB`;
  return `${Math.round(value)} B`;
}

function escapeCell(value) {
  return String(value ?? '-').replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
