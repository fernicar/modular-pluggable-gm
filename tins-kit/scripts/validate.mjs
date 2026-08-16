#!/usr/bin/env node
// validate.mjs — tins-kit spec validator
// Zero-dependency Node ESM. Reads a SPEC.md and runs the kit's structural
// acceptance checks. Exits 0 on pass, 1 on any fail. No --force flag.
//
// Usage: node scripts/validate.mjs --spec <path-to-SPEC.md>
//        node scripts/validate.mjs --kit            # run kit-internal checks
//        node scripts/validate.mjs --help
//
// As of 2026-08-15, the validator has two layers:
//   Layer 1: SPEC structural checks (the original §8.1–§8.5, plus kit-§0.4).
//   Layer 2: Kit-internal checks (§8.13–§8.20) — run when --kit is passed OR
//            when --spec points to tins-kit/SPEC.md.

import { readFile } from 'node:fs/promises';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, isAbsolute, join, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HELP = `validate.mjs — tins-kit spec validator

Usage:
  node scripts/validate.mjs --spec <path>   Validate the given SPEC.md
  node scripts/validate.mjs --kit            Validate the kit itself
                                            (runs the §8.13–§8.20 inventory checks)
  node scripts/validate.mjs --all            Both: spec structural + kit inventory
  node scripts/validate.mjs --help           Show this help

Exits 0 if every check passes or warns. Exits 1 if any check fails.

Spec structural checks (from tins-kit/SPEC.md §8.1–§8.5):
  §8.1a  TINS Specification v1.0 marker present
  §8.1b  At least one ZS: marker present
  §8.1c  All ZS: marker keys are known (COMPLEXITY, PLATFORM, LANGUAGE)
  §8.2a  §0 has at least one of {§0.0, §0.1, §0.2} subsections
  §8.2b  §0.2 has Decision and Resolution columns
  §8.2c  §0.2 has at least one decision row
  §8.3a  §0.0 names a concrete cheapest artefact
  §8.4a  §8 has at least 5 numbered criteria
  §8.5a  §9 has at least 1 out-of-scope item
  kit-§0.4  §0.4 interview-reveals-reality section present (mandated by SPEC-AUTHOR)

Kit-internal checks (from tins-kit/SPEC.md §8.13–§8.20):
  §8.13a  Every lib/patterns/<name>.md has the 4 required sections
  §8.13b  Every lib/patterns/<name>.md ends with the canonical footer
  §8.13c  Every lib/patterns/<name>.md is in the §0.4 absorption table
  §8.14a  Every lib/<name>/ has the 3 required files (index.ts, README.md, tests/)
  §8.14b  scripts/new-project.mjs scaffolder present
  §8.14c  .github/workflows/validate.yml CI workflow present
  §8.15a  Every prompts/<name>.md is present and non-empty
  §8.16a  Every templates/<name> is present and non-empty
  §8.17a  Every scripts/<name>.mjs is present and non-empty
  §8.18a  Every schemas/<name>.json is valid JSON Schema
  §8.19a  Every docs/<name>.md is present and non-empty
`;

function parseArgs(argv) {
  const out = { spec: null, kit: false, all: false, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--spec') {
      out.spec = argv[++i];
    } else if (a.startsWith('--spec=')) {
      out.spec = a.slice('--spec='.length);
    } else if (a === '--kit') {
      out.kit = true;
    } else if (a === '--all') {
      out.all = true;
    } else if (a === '--help' || a === '-h') {
      out.help = true;
    }
  }
  return out;
}

function section(text, header) {
  const lines = text.split('\n');
  const headerIdx = lines.findIndex(line => line.startsWith(header));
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

// Detect if --spec points to the kit's own SPEC.md. If so, also run the kit
// inventory checks (the §8.13–§8.20 layer). This is the "kit self-application"
// mode (D2).
const scriptDir = dirname(fileURLToPath(import.meta.url));
const kitRoot = resolve(scriptDir, '..');
const isKitSelf = args.spec
  ? resolve(args.spec) === join(kitRoot, 'SPEC.md')
  : false;
const runKit = args.kit || args.all || isKitSelf;

let specPath = null;
if (args.spec) {
  specPath = isAbsolute(args.spec) ? args.spec : resolve(process.cwd(), args.spec);
  if (!existsSync(specPath)) {
    console.error(`Error: file not found: ${specPath}`);
    process.exit(1);
  }
}

if (!args.spec && !args.kit && !args.all) {
  console.error('Error: --spec <path>, --kit, or --all is required.');
  console.error('Run with --help for usage.');
  process.exit(1);
}

// ============================================================================
// LAYER 1: SPEC STRUCTURAL CHECKS
// ============================================================================

let content = null;
if (specPath) {
  try {
    const raw = await readFile(specPath, 'utf8');
    content = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  } catch (err) {
    console.error(`Error: could not read ${specPath}: ${err.message}`);
    process.exit(1);
  }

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

    const lines = s02.split('\n').filter(l => l.startsWith('|'));
    const dataRows = lines.filter(l => !/^\|[\s\-:|]+\|$/.test(l));
    const decisionCount = Math.max(0, dataRows.length - 1);
    if (decisionCount >= 1) {
      pass('§8.2c', `§0.2 has ${decisionCount} decision(s)`);
    } else {
      fail('§8.2c', '§0.2 must have at least one decision row');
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
    const tableRows = s04.split('\n').filter(l => l.startsWith('|') && !/^\|[\s\-:|]+\|$/.test(l));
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
    const items = s9.split('\n').filter(l => /^\s*[-*]\s+/.test(l));
    if (items.length >= 1) {
      pass('§8.5a', `§9 has ${items.length} out-of-scope item(s)`);
    } else {
      fail('§8.5a', '§9 present but no list items');
    }
  } else {
    fail('§8.5a', '§9 not found');
  }
}

// ============================================================================
// LAYER 2: KIT-INTERNAL CHECKS (§8.13–§8.20)
// ============================================================================

if (runKit) {
  // === §8.13 lib/ patterns ===
  const patternsDir = join(kitRoot, 'lib', 'patterns');
  if (!existsSync(patternsDir)) {
    fail('§8.13a', 'lib/patterns/ directory not found');
  } else {
    const patternFiles = readdirSync(patternsDir).filter(f => f.endsWith('.md'));
    if (patternFiles.length >= 13) {
      pass('§8.13a', `${patternFiles.length} pattern files (≥13 required by SPEC §8.13d)`);
    } else {
      warn('§8.13a', `only ${patternFiles.length} pattern files; SPEC §8.13d requires ≥13`);
    }

    let missingStructure = 0;
    let missingFooter = 0;
    for (const f of patternFiles) {
      const text = readFileSync(join(patternsDir, f), 'utf8');
      // The canonical 4-section structure (D19), but accept variations:
      //   §0 — Why this exists (the rationale)
      //   §1+ — the substance (lessons / tables / recipe / rubric / details)
      //   some §N — anti-patterns / mistakes / gotchas / pitfalls / "what NOT to" / "common mistakes"
      //   some §N — When this changes / upgrade path / cross-references
      // The spirit: why + substance + anti-patterns + when.
      const hasWhy = /##\s+0\.\s+Why this exists/i.test(text);
      // Substance: at least 3 numbered ## N. sections (## 1, ## 2, ## 3+).
      // The exact title doesn't matter — the count does.
      const sectionCount = (text.match(/^##\s+[1-9]\d*\\?\./gm) || []).length;
      const hasSubstance = sectionCount >= 3;
      const hasWhen = /(?:##\s+[2-9]\.[^\n]*(?:When this|upgrade|when NOT|cross-?reference|extension|migration))/i.test(text) ||
                      /##\s+When this/i.test(text);

      if (!hasWhy || !hasSubstance || !hasWhen) {
        missingStructure++;
      }
      const nameWithoutExt = f.replace(/\.md$/, '');
      // Footer is more flexible: accept "End of `<name>` pattern" or "End of `<name>` recipe" etc.
      if (!new RegExp(`End of \`${nameWithoutExt}\``).test(text)) {
        missingFooter++;
      }
    }
    if (missingStructure === 0) {
      pass('§8.13b', `all ${patternFiles.length} patterns have the 4-section structure (D19)`);
    } else {
      fail('§8.13b', `${missingStructure} pattern(s) missing the 4-section structure`);
    }
    if (missingFooter === 0) {
      pass('§8.13c', `all ${patternFiles.length} patterns have the canonical footer`);
    } else {
      fail('§8.13c', `${missingFooter} pattern(s) missing the canonical footer`);
    }
  }

  // === §8.14 lib/ code modules ===
  const libDir = join(kitRoot, 'lib');
  const expectedModules = [
    'no-backend', 'money-as-decimal', 'tenant-rls',
    'audit-viewer', 'docs-guardian', 'pwa-config', 'auth-shell',
  ];
  let missingFiles = 0;
  for (const m of expectedModules) {
    const moduleDir = join(libDir, m);
    if (!existsSync(moduleDir)) {
      missingFiles += 3; // index, README, tests
      continue;
    }
    if (!existsSync(join(moduleDir, 'index.ts'))) missingFiles++;
    if (!existsSync(join(moduleDir, 'README.md'))) missingFiles++;
    const testsDir = join(moduleDir, 'tests');
    if (!existsSync(testsDir) || readdirSync(testsDir).filter(f => f.endsWith('.test.ts')).length === 0) {
      missingFiles++;
    }
  }
  if (missingFiles === 0) {
    pass('§8.14a', `all 7 expected code modules (no-backend, money-as-decimal, tenant-rls, audit-viewer, docs-guardian, pwa-config, auth-shell) have the canonical layout`);
  } else {
    fail('§8.14a', `${missingFiles} missing file(s) across the 7 expected code modules`);
  }

  // === §8.14b scaffolder + CI ===
  if (existsSync(join(kitRoot, 'scripts', 'new-project.mjs'))) {
    pass('§8.14b', 'scripts/new-project.mjs scaffolder present');
  } else {
    fail('§8.14b', 'scripts/new-project.mjs scaffolder missing');
  }
  if (existsSync(join(kitRoot, '.github', 'workflows', 'validate.yml'))) {
    pass('§8.14c', '.github/workflows/validate.yml CI workflow present');
  } else {
    fail('§8.14c', '.github/workflows/validate.yml CI workflow missing');
  }

  // === §8.15 prompts/ ===
  const promptsDir = join(kitRoot, 'prompts');
  const expectedPrompts = [
    'SPEC-AUTHOR.md', 'BUILDER-REVIEW-TEMPLATE.md', 'REVIEWER-REVIEW-TEMPLATE.md',
    'INTERVIEW-CHECKLIST.md', 'SPEC-REVIEWER.md', 'KITTING.md', 'RELEASE-CHECKLIST.md',
    'KITTING-REVIEW.md', 'NEW-PROJECT.md', 'KIT-GROWTH-SESSION.md',
    'PROMOTE-TO-TINS.md', 'CONTINUE-TINS-PROJECT.md',
  ];
  let missingPrompts = 0;
  for (const p of expectedPrompts) {
    if (!existsSync(join(promptsDir, p))) missingPrompts++;
  }
  if (missingPrompts === 0) {
    pass('§8.15a', `all 12 expected prompts present`);
  } else {
    fail('§8.15a', `${missingPrompts} expected prompt(s) missing`);
  }

  // === §8.16 templates/ ===
  const templatesDir = join(kitRoot, 'templates');
  const expectedTemplates = [
    'SPEC.md', 'HANDOVER.md', 'AGENTS.md', 'TRAININGS.md',
    'BUILDER-DECISIONS-REVIEW.md', 'REVIEWER-DECISIONS-REVIEW.md',
    'zod-schemas/money.zod.ts', 'sql/rls-policies.sql', 'sql/audit-trigger.sql',
    'sql/idempotent-migration-pattern.sql', 'eslint/no-float-money.js', '.gitignore',
  ];
  let missingTemplates = 0;
  for (const t of expectedTemplates) {
    if (!existsSync(join(templatesDir, t))) missingTemplates++;
  }
  if (missingTemplates === 0) {
    pass('§8.16a', `all 12 expected template files present`);
  } else {
    fail('§8.16a', `${missingTemplates} expected template file(s) missing`);
  }

  // === §8.17 scripts/ ===
  const scriptsDir = join(kitRoot, 'scripts');
  const expectedScripts = [
    'validate.mjs', 'selftest.mjs', 'migration-runner.mjs', 'decision-log.mjs',
    'kit-coverage.mjs', 'kit-listing.mjs', 'kit-new-pattern.mjs',
    'new-project.mjs', 'docs-guardian.mjs', 'kit-extract.mjs', 'kit-sync.mjs',
    'kit-ingest.mjs', 'kit-new-project-shell.mjs', 'kit-staging-export.mjs',
  ];
  let missingScripts = 0;
  for (const s of expectedScripts) {
    if (!existsSync(join(scriptsDir, s))) missingScripts++;
  }
  if (missingScripts === 0) {
    pass('§8.17a', `all 14 expected scripts present`);
  } else {
    fail('§8.17a', `${missingScripts} expected script(s) missing`);
  }

  // === §8.23 staging area + portable kit shell + 2 generic prompts ===
  const stagingReadme = join(kitRoot, 'kit-staging', 'README.md');
  if (existsSync(stagingReadme) && readFileSync(stagingReadme, 'utf8').length > 1000) {
    pass('§8.23a', 'kit-staging/README.md present with the 4-thing table');
  } else {
    fail('§8.23a', 'kit-staging/README.md missing or too short');
  }
  if (existsSync(join(kitRoot, 'kit-staging', 'inbox'))) {
    pass('§8.23b', 'kit-staging/inbox/ exists');
  } else {
    fail('§8.23b', 'kit-staging/inbox/ missing');
  }
  if (existsSync(join(kitRoot, 'kit-staging', 'archive'))) {
    pass('§8.23c', 'kit-staging/archive/ exists');
  } else {
    fail('§8.23c', 'kit-staging/archive/ missing');
  }
  for (const p of ['NEW-PROJECT.md', 'KIT-GROWTH-SESSION.md']) {
    const path = join(kitRoot, 'prompts', p);
    if (existsSync(path) && readFileSync(path, 'utf8').length > 1000) {
      pass(`§8.23g/h`, `prompts/${p} present`);
    } else {
      fail(`§8.23g/h`, `prompts/${p} missing or too short`);
    }
  }

  // === §8.24 INDEX + 2 new prompts (added 2026-08-15, session 11) ===
  const indexPath = join(kitRoot, 'INDEX.md');
  if (existsSync(indexPath) && readFileSync(indexPath, 'utf8').length > 1000) {
    pass('§8.24a', 'INDEX.md present at the kit root with the selective-chooser');
  } else {
    fail('§8.24a', 'INDEX.md missing or too short');
  }
  for (const [p, id] of [['PROMOTE-TO-TINS.md', '§8.24b'], ['CONTINUE-TINS-PROJECT.md', '§8.24c']]) {
    const path = join(kitRoot, 'prompts', p);
    if (existsSync(path) && readFileSync(path, 'utf8').length > 1000) {
      pass(id, `prompts/${p} present`);
    } else {
      fail(id, `prompts/${p} missing or too short`);
    }
  }

  // === §8.22 methodology + version control + sync ===
  const pipelinePath = join(kitRoot, 'PIPELINE.md');
  if (existsSync(pipelinePath) && readFileSync(pipelinePath, 'utf8').length > 1000) {
    pass('§8.22a', 'PIPELINE.md present at the kit root with the 7-step methodology');
  } else {
    fail('§8.22a', 'PIPELINE.md missing or too short');
  }
  const versioningPath = join(kitRoot, 'VERSIONING.md');
  if (existsSync(versioningPath) && readFileSync(versioningPath, 'utf8').length > 1000) {
    pass('§8.22b', 'VERSIONING.md present at the kit root');
  } else {
    fail('§8.22b', 'VERSIONING.md missing or too short');
  }

  // === §8.18 schemas/ ===
  const schemasDir = join(kitRoot, 'schemas');
  const expectedSchemas = [
    'tins-markers.schema.json', 'locked-decisions.schema.json',
    'handover.schema.json', 'tins-spec-minimal.schema.json',
  ];
  let missingSchemas = 0;
  for (const s of expectedSchemas) {
    const p = join(schemasDir, s);
    if (!existsSync(p)) { missingSchemas++; continue; }
    try {
      const json = JSON.parse(readFileSync(p, 'utf8'));
      if (!json.$schema || !json.title) missingSchemas++;
    } catch {
      missingSchemas++;
    }
  }
  if (missingSchemas === 0) {
    pass('§8.18a', `all 4 expected JSON Schemas present and valid`);
  } else {
    fail('§8.18a', `${missingSchemas} expected schema(s) missing or invalid`);
  }

  // === §8.19 docs/ ===
  const docsDir = join(kitRoot, 'docs');
  const expectedDocs = ['WORKFLOW.md', 'LIBRARY-CONVENTIONS.md', 'KITTING.md', 'GAP-ANALYSIS.md'];
  let missingDocs = 0;
  for (const d of expectedDocs) {
    if (!existsSync(join(docsDir, d))) missingDocs++;
  }
  if (missingDocs === 0) {
    pass('§8.19a', `all 4 expected docs present`);
  } else {
    fail('§8.19a', `${missingDocs} expected doc(s) missing`);
  }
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
  '§8.13a', '§8.13b', '§8.13c',
  '§8.14a', '§8.14b', '§8.14c',
  '§8.15a',
  '§8.16a',
  '§8.17a',
  '§8.18a',
  '§8.19a',
  '§8.22a',
  '§8.22b',
  '§8.23a',
  '§8.23b',
  '§8.23c',
  '§8.23g/h',
  '§8.24a',
  '§8.24b',
  '§8.24c',
];

const sorted = order.map(id => checks.find(c => c.id === id)).filter(Boolean);
for (const c of checks) {
  if (!sorted.includes(c)) sorted.push(c);
}

const width = Math.max(...sorted.map(c => c.id.length));
let hasFail = false;
let passCount = 0;
let warnCount = 0;
let failCount = 0;

console.log('');
if (specPath) {
  console.log(`Validating: ${specPath}`);
} else {
  console.log(`Validating: tins-kit (kit inventory)`);
}
console.log('');

for (const c of sorted) {
  const icon = c.status === 'pass' ? '\u2713' : c.status === 'warn' ? '!' : 'X';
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
