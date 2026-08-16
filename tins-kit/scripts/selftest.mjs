#!/usr/bin/env node
// selftest.mjs — tins-kit validator's self-test
// Proves the validator fails on known defects. Uses Node's built-in test runner
// (node --test). Zero dependencies.
//
// Usage: node scripts/selftest.mjs
//        node --test scripts/selftest.mjs   (verbose)

import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const pExecFile = promisify(execFile);

const VALIDATOR = resolve(process.cwd(), 'scripts/validate.mjs');

async function validateInDir(content) {
  const dir = await mkdtemp(join(tmpdir(), 'tins-selftest-'));
  const specPath = join(dir, 'SPEC.md');
  await writeFile(specPath, content);
  let code = 0;
  try {
    await pExecFile('node', [VALIDATOR, '--spec', specPath], { cwd: process.cwd() });
  } catch (err) {
    code = err.code || 1;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
  return { code, dir };
}

// A spec that satisfies every check. Used as the "pass" baseline.
const VALID_SPEC = `<!-- TINS Specification v1.0 -->
<!-- ZS:COMPLEXITY:MEDIUM -->
<!-- ZS:PLATFORM:WEB -->
<!-- ZS:LANGUAGE:TYPESCRIPT -->

# Test Project — Canonical Specification (v1)

> One-paragraph summary.

---

## 0. Preamble

### 0.0 Cheapest version that would work

The cheapest version that would work: a single Google Sheet with three view filters, no
custom code. The expensive version below buys multi-user concurrency, an append-only audit
log, and an offline-capable PWA.

### 0.1 What this document is

This is the canonical specification for Test Project.

### 0.2 Locked design decisions

| # | Decision | Resolution |
|---|---|---|
| D1 | Stack | Vite + React |
| D2 | Schema | Postgres |
| D3 | Auth | Supabase Auth |
| D4 | Roles | admin, user |
| D5 | Money | numeric(10,2) |
| D6 | Deployment | Netlify |
| D7 | Validation | zod |
| D8 | Observability | console |
| D9 | Lifecycle | single mode |
| D10 | Demo mode | seed data |

### 0.3 Implementation baseline

Not built.

### 0.4 What changed from the original brief

| Original brief | Actual requirement | What changed |
|---|---|---|
| "A todo app" | A multi-user inventory app with offline support | Schema grew from 1 to 5 tables |
| "Mobile only" | Web first, mobile responsive | PWA added, no native build |
| "Free hosting" | Supabase + Netlify free tier | Backend choice constrained by free tier limits |

### 0.5 (no §0.5, just to test)

## 1. Description

A test project.

## 2. Functionality

### 2.1 Module 1

Does X.

## 3. Universal behaviour rules

1. Rule one.
2. Rule two.

## 4. Technical implementation

### 4.1 Architecture

Vite + React.

### 4.2 Data structures

#### 4.2.1 \`items\`

| Column | Type | Null? | Default | Meaning |
|---|---|---|---|---|
| id | uuid | NOT NULL | — | PK |

### 4.3 Algorithms

#### 4.3.1 Fetch

1. Validate id.
2. Query DB.

### 4.4 Dependencies

None beyond framework.

## 5. Style guide

System font.

## 6. Accessibility

WCAG 2.1 AA.

## 7. Error handling

| Failure | Behaviour |
|---|---|
| Network down | Show offline banner |

## 8. Acceptance criteria

### 8.1 Baseline

- **§8.1a** The app loads on a 2021 Android phone in under 3 seconds.
- **§8.1b** All routes return 200 on a fresh install.
- **§8.1c** The audit log is append-only.
- **§8.1d** Money is never stored as float.
- **§8.1e** A worker cannot record a sale.

## 9. Out of scope

- POS.
- GST invoicing.

---

*End of test spec.*
`;

// === Tests ===

test('passes on a valid spec', async () => {
  const { code } = await validateInDir(VALID_SPEC);
  assert.equal(code, 0, `validator should exit 0 on a valid spec, got ${code}`);
});

test('§8.1a — fails when TINS marker is missing', async () => {
  const bad = VALID_SPEC.replace('<!-- TINS Specification v1.0 -->', '');
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail without TINS marker');
});

test('§8.1b — fails when all ZS: markers are missing', async () => {
  const bad = VALID_SPEC.replace(/<!-- ZS:[^>]+-->/g, '');
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail without ZS markers');
});

test('§8.1c — fails on an unknown ZS: key', async () => {
  const bad = VALID_SPEC.replace(
    '<!-- ZS:COMPLEXITY:MEDIUM -->',
    '<!-- ZS:UNKNOWNKEY:foo -->',
  );
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail on unknown ZS key');
});

test('§8.2b/c — fails when §0.2 is missing', async () => {
  const bad = VALID_SPEC.replace(/### 0\.2[\s\S]*?(?=\n### )/m, '');
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail without §0.2');
});

test('§8.2b — fails when §0.2 has no Decision column', async () => {
  const bad = VALID_SPEC.replace(
    '| # | Decision | Resolution |',
    '| # | Choice | Verdict |',
  );
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail when §0.2 lacks Decision column');
});

test('§8.2c — fails when §0.2 has zero decision rows', async () => {
  // Keep the header but drop the data rows. The cleanest way is to keep the
  // "| # | Decision | Resolution |" line and the "|---|---|" separator, then
  // strip every "| D<N> |" line.
  const lines = VALID_SPEC.split('\n');
  const out = [];
  let inS02 = false;
  let headerPassed = false;
  for (const line of lines) {
    if (line.startsWith('### 0.2 ')) { inS02 = true; out.push(line); continue; }
    if (inS02 && /^### 0\.3 /.test(line)) { inS02 = false; }
    if (inS02 && !headerPassed) {
      out.push(line);
      if (/^\|---/.test(line)) headerPassed = true;
      continue;
    }
    if (inS02 && headerPassed) {
      // Drop data rows (lines starting with | D)
      if (/^\| D\d+ /.test(line)) continue;
      out.push(line);
      continue;
    }
    out.push(line);
  }
  const bad = out.join('\n');
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail when §0.2 has no decision rows');
});

test('§8.3a — fails when §0.0 is too short', async () => {
  const bad = VALID_SPEC.replace(
    /### 0\.0 Cheapest version that would work\n[\s\S]*?(?=\n### 0\.1)/,
    '### 0.0 Cheapest version that would work\n\nTBD.\n',
  );
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail when §0.0 is too short');
});

test('§8.3a — fails when §0.0 is too vague ("a database")', async () => {
  const bad = VALID_SPEC.replace(
    /### 0\.0 Cheapest version that would work\n[\s\S]*?(?=\n### 0\.1)/,
    '### 0.0 Cheapest version that would work\n\nThe cheapest version that would work: a database.\n',
  );
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail when §0.0 says "a database"');
});

test('kit-§0.4 — fails when §0.4 interview-reveals-reality is missing', async () => {
  const bad = VALID_SPEC.replace(/### 0\.4[\s\S]*?(?=\n### )/m, '');
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail without §0.4');
});

test('§8.4a — fails when §8 has fewer than 5 criteria', async () => {
  const bad = VALID_SPEC.replace(/- \*\*§8\.1e\*\*[^\n]*\n/, '');
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail when §8 has <5 criteria');
});

test('§8.5a — fails when §9 has no out-of-scope items', async () => {
  const bad = VALID_SPEC.replace(
    /## 9\. Out of scope\n[\s\S]*?(?=\n---)/,
    '## 9. Out of scope\n\nTBD.\n',
  );
  const { code } = await validateInDir(bad);
  assert.notEqual(code, 0, 'validator should fail when §9 has no items');
});

test('validates the kit\'s own SPEC.md', async () => {
  // Sanity check: the kit's meta-spec must pass.
  const kitSpec = resolve(process.cwd(), 'SPEC.md');
  const { readFile } = await import('node:fs/promises');
  const content = await readFile(kitSpec, 'utf8');
  const { code } = await validateInDir(content);
  assert.equal(code, 0, `kit's own SPEC.md must pass the validator; got exit ${code}`);
});

test('rejects empty file', async () => {
  const { code } = await validateInDir('');
  assert.notEqual(code, 0, 'validator should fail on empty file');
});

test('rejects --help with no error', async () => {
  // --help exits 0 and prints help
  const { stdout } = await pExecFile('node', [VALIDATOR, '--help']);
  assert.match(stdout, /Usage:/);
});
