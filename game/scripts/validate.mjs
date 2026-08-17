#!/usr/bin/env node
// validate.mjs — modular-pluggable-gm spec validator
// Zero-dependency Node ESM. Reads a SPEC.md and runs the project's
// structural acceptance checks (SPEC §8.1–§8.6) plus the layered kit
// inventory checks for src/, tests/, examples/, scripts/.
// Modelled on modular-pluggable-gm\tins-kit\scripts\validate.mjs.
//
// Usage:
//   node scripts/validate.mjs --spec <path-to-SPEC.md>
//   node scripts/validate.mjs --help
//
// Exits 0 on pass, 1 on any fail. No --force flag.

import { readFile } from 'node:fs/promises';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { resolve, isAbsolute, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HELP = `validate.mjs — modular-pluggable-gm spec validator

Usage:
  node scripts/validate.mjs --spec <path>    Validate the given SPEC.md
  node scripts/validate.mjs --help           Show this help

Exits 0 if every check passes or warns. Exits 1 if any check fails.

Spec structural checks (modular-pluggable-gm\\game\\SPEC.md §8):
  §8.1a  TINS Specification v1.0 marker present
  §8.1b  At least one ZS: marker present
  §8.1c  All ZS: marker keys are known (COMPLEXITY, PLATFORM, LANGUAGE)
  §8.2a  §0 has at least one of {§0.0, §0.1, §0.2} subsections
  §8.2b  §0.2 has Decision and Resolution columns
  §8.2c  §0.2 has at least 10 decision rows (D5/D16 minimum)
  §8.3a  §0.0 names a concrete cheapest artefact
  §8.4a  §8 has at least 5 numbered criteria
  §8.5a  §9 has at least 1 out-of-scope item
  kit-§0.4  §0.4 interview-reveals-reality table present (≥ 3 rows)

Project layout checks:
  layout-src-core        src/core/ has game.ts + errors.ts
  layout-src-mechanics   src/mechanics/ has coin-flip.ts + d3-die.ts
  layout-src-mimetic     src/mimetic/ has reshuffle-deck.ts + rng.ts
  layout-src-index       src/index.ts barrel exists
  layout-tests           tests/ has at least 4 *.test.ts files
  layout-examples        examples/cli-demo.ts exists
  layout-scripts         scripts/validate.mjs exists
`;

function parseArgs(argv) {
  const out = { spec: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--spec') {
      out.spec = argv[++i];
    } else if (a.startsWith('--spec=')) {
      out.spec = a.slice('--spec='.length);
    } else if (a === '--help' || a === '-h') {
      out.help = true;
    }
  }
  return out;
}

function section(text, header) {
  const lines = text.split('\n');
  const headerIdx = lines.findIndex((line) => line.startsWith(header));
  if (headerIdx === -1) return null;
  const headerLevel = (header.match(/^#+\s/) || [''])[0].trim().length;
  const captured = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/^(#+\s)/);
    if (m && m[1].trim().length <= headerLevel) break;
    captured.push(line);
  }
  return captured.join('\n');
}

const ALLOWED_ZS_KEYS = new Set(['COMPLEXITY', 'PLATFORM', 'LANGUAGE']);

const checks = [];
function check(id, status, message) {
  checks.push({ id, status, message });
}
function fail(id, msg) { check(id, 'fail', msg); }
function pass(id, msg) { check(id, 'pass', msg); }
function warn(id, msg) { check(id, 'warn', msg); }

const args = parseArgs(process.argv);

if (args.help) {
  console.log(HELP);
  process.exit(0);
}

if (!args.spec) {
  console.error('Error: --spec <path> is required.');
  console.error('Run with --help for usage.');
  process.exit(1);
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDir, '..');
const specPath = isAbsolute(args.spec) ? args.spec : resolve(process.cwd(), args.spec);

if (!existsSync(specPath)) {
  console.error(`Error: file not found: ${specPath}`);
  process.exit(1);
}

// ============================================================================
// LAYER 1: SPEC STRUCTURAL CHECKS
// ============================================================================

const raw = await readFile(specPath, 'utf8');
const content = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

// === §8.1 TINS marker validation ===
if (content.includes('<!-- TINS Specification v1.0 -->')) {
  pass('§8.1a', 'TINS Specification v1.0 marker present');
} else {
  fail('§8.1a', 'Missing marker: <!-- TINS Specification v1.0 -->');
}

const zsMatches = content.match(/<!-- ZS:[A-Z]+:[^>]+?-->/g) || [];
if (zsMatches.length > 0) {
  pass('§8.1b', `${zsMatches.length} ZS: marker(s) present`);
  const unknown = [];
  for (const m of zsMatches) {
    const key = m.match(/<!-- ZS:([A-Z]+):/)?.[1];
    if (key && !ALLOWED_ZS_KEYS.has(key)) {
      unknown.push(key);
    }
  }
  if (unknown.length === 0) {
    pass('§8.1c', 'all ZS: keys are known');
  } else {
    fail('§8.1c', `unknown ZS: keys: ${[...new Set(unknown)].join(', ')} (allowed: ${[...ALLOWED_ZS_KEYS].join(', ')})`);
  }
} else {
  fail('§8.1b', 'Missing at least one <!-- ZS:KEY:VALUE --> marker');
}

// === §8.2 §0 structure ===
const s00 = section(content, '### 0.0');
const s01 = section(content, '### 0.1');
const s02 = section(content, '### 0.2');

if (s00 || s01 || s02) {
  pass('§8.2a', '§0 has at least one of {§0.0, §0.1, §0.2}');
} else {
  fail('§8.2a', '§0 has none of §0.0, §0.1, §0.2 — preamble is empty');
}

if (s02) {
  if (/\|[^|\n]*Decision[^|\n]*\|/.test(s02) && /\|[^|\n]*Resolution[^|\n]*\|/.test(s02)) {
    pass('§8.2b', '§0.2 table has Decision and Resolution columns');
  } else {
    fail('§8.2b', '§0.2 table must have both Decision and Resolution columns');
  }

  const lines = s02.split('\n').filter((l) => l.startsWith('|'));
  const dataRows = lines.filter((l) => !/^\|[\s\-:|]+\|$/.test(l));
  const decisionCount = Math.max(0, dataRows.length - 1);
  if (decisionCount >= 10) {
    pass('§8.2c', `§0.2 has ${decisionCount} decision(s) (≥ 10 required)`);
  } else {
    fail('§8.2c', `§0.2 has only ${decisionCount} decision(s); minimum is 10`);
  }
} else {
  fail('§8.2b', '§0.2 not found');
  fail('§8.2c', '§0.2 not found');
}

// === §8.3 §0.0 cheapest version ===
if (s00) {
  const trimmed = s00.trim();
  if (trimmed.length < 50) {
    fail('§8.3a', '§0.0 is too short — must name a concrete cheapest artefact (≥50 chars)');
  } else {
    const tooVague = /^(the cheapest (version|artefact|artifact) that would work( for this project)?[^\n]*\n+)?\s*(a database|an app|a service|a system|software|an application)\s*\.?\s*$/im;
    if (tooVague.test(trimmed)) {
      fail('§8.3a', '§0.0 says "a database" / "an app" / "a service" — must name a concrete artefact');
    } else {
      pass('§8.3a', '§0.0 names a concrete cheapest artefact');
    }
  }
} else {
  fail('§8.3a', '§0.0 not found — every consumer spec must have a cheapest-version line');
}

// === §0.4 interview-reveals-reality ===
const s04 = section(content, '### 0.4');
if (s04 && s04.trim().length > 50) {
  const tableRows = s04.split('\n').filter((l) => l.startsWith('|') && !/^\|[\s\-:|]+\|$/.test(l));
  if (tableRows.length >= 4) {
    pass('kit-§0.4', `§0.4 interview-reveals-reality present (${tableRows.length - 1} row(s))`);
  } else {
    warn('kit-§0.4', `§0.4 present but looks thin (${tableRows.length - 1} data row(s))`);
  }
} else if (s04) {
  warn('kit-§0.4', '§0.4 present but very short');
} else {
  fail('kit-§0.4', '§0.4 not found — every consumer spec must show what the design is reacting to');
}

// === §8.4 §8 acceptance criteria ===
const s8 = section(content, '## 8.');
if (s8) {
  const criteria = s8.match(/\*\*§8\.\d+[a-z]?\*\*/g) || [];
  if (criteria.length >= 5) {
    pass('§8.4a', `§8 has ${criteria.length} numbered criteria`);
  } else {
    fail('§8.4a', `§8 has only ${criteria.length} criteria; minimum is 5`);
  }
} else {
  fail('§8.4a', '§8 not found');
}

// === §8.5 §9 out-of-scope ===
const s9 = section(content, '## 9.');
if (s9) {
  const items = s9.split('\n').filter((l) => /^\s*[-*]\s+/.test(l));
  if (items.length >= 1) {
    pass('§8.5a', `§9 has ${items.length} out-of-scope item(s)`);
  } else {
    fail('§8.5a', '§9 present but no list items');
  }
} else {
  fail('§8.5a', '§9 not found');
}

// ============================================================================
// LAYER 2: PROJECT LAYOUT CHECKS
// ============================================================================

const layoutChecks = [
  { id: 'layout-src-core',      file: join(projectRoot, 'src', 'core', 'game.ts') },
  { id: 'layout-src-core-err',  file: join(projectRoot, 'src', 'core', 'errors.ts') },
  { id: 'layout-src-mech-cf',   file: join(projectRoot, 'src', 'mechanics', 'coin-flip.ts') },
  { id: 'layout-src-mech-d3',   file: join(projectRoot, 'src', 'mechanics', 'd3-die.ts') },
  { id: 'layout-src-mim-rd',    file: join(projectRoot, 'src', 'mimetic', 'reshuffle-deck.ts') },
  { id: 'layout-src-mim-rng',   file: join(projectRoot, 'src', 'mimetic', 'rng.ts') },
  { id: 'layout-src-index',     file: join(projectRoot, 'src', 'index.ts') },
  { id: 'layout-examples-demo', file: join(projectRoot, 'examples', 'cli-demo.ts') },
  { id: 'layout-scripts-val',   file: join(projectRoot, 'scripts', 'validate.mjs') },
];
for (const { id, file } of layoutChecks) {
  if (existsSync(file) && statSync(file).isFile() && readFileSync(file, 'utf8').length > 100) {
    pass(id, `${file.replace(projectRoot + '\\', '')} present and non-empty`);
  } else {
    fail(id, `${file.replace(projectRoot + '\\', '')} missing or empty`);
  }
}

const testsDir = join(projectRoot, 'tests');
if (existsSync(testsDir)) {
  const testFiles = readdirSync(testsDir).filter((f) => f.endsWith('.test.ts'));
  if (testFiles.length >= 4) {
    pass('layout-tests', `${testFiles.length} test files in tests/ (≥ 4 required)`);
  } else {
    fail('layout-tests', `only ${testFiles.length} test files; minimum is 4`);
  }
} else {
  fail('layout-tests', 'tests/ directory missing');
}

// ============================================================================
// OUTPUT
// ============================================================================

const order = [
  '§8.1a', '§8.1b', '§8.1c',
  '§8.2a', '§8.2b', '§8.2c',
  '§8.3a',
  'kit-§0.4',
  '§8.4a',
  '§8.5a',
  'layout-src-core', 'layout-src-core-err',
  'layout-src-mech-cf', 'layout-src-mech-d3',
  'layout-src-mim-rd', 'layout-src-mim-rng',
  'layout-src-index',
  'layout-examples-demo',
  'layout-scripts-val',
  'layout-tests',
];

const sorted = order.map((id) => checks.find((c) => c.id === id)).filter(Boolean);
for (const c of checks) {
  if (!sorted.includes(c)) sorted.push(c);
}

const width = Math.max(...sorted.map((c) => c.id.length));
let hasFail = false;
let passCount = 0;
let warnCount = 0;
let failCount = 0;

console.log('');
console.log(`Validating: ${specPath}`);
console.log('');

for (const c of sorted) {
  const icon = c.status === 'pass' ? '✓' : c.status === 'warn' ? '!' : 'X';
  console.log(`  ${icon} ${c.id.padEnd(width)}  ${c.message || ''}`);
  if (c.status === 'pass') passCount++;
  else if (c.status === 'warn') warnCount++;
  else { failCount++; hasFail = true; }
}

console.log('');
console.log(`  ${passCount} pass, ${warnCount} warn, ${failCount} fail`);
console.log('');

if (hasFail) {
  console.log('  Result: FAIL');
  console.log('');
  process.exit(1);
} else if (warnCount > 0) {
  console.log('  Result: PASS (with warnings)');
  console.log('');
  process.exit(0);
} else {
  console.log('  Result: PASS');
  console.log('');
  process.exit(0);
}
