# Prompt: CONTINUE-TINS-PROJECT (the generic copy-paste prompt for picking up an existing TINS project)

> **The prompt you paste into a fresh LLM session when you want to
> continue work on an existing TINS project.** The project already has
> the kit vendored at `modular-pluggable-gm\<consumer>\tins-kit\`, has its own `modular-pluggable-gm\<consumer>\HANDOVER.md` with a
> W-queue, and has been built with the kit's discipline. At the end,
> the W is done, the gate is green, and the HANDOVER is updated.
>
> **Source:** the kit's 4-scenario matrix (D27). Companion to:
> - `modular-pluggable-gm\tins-kit\prompts\NEW-PROJECT.md` (Scenario 1: start from scratch)
> - `modular-pluggable-gm\tins-kit\prompts\PROMOTE-TO-TINS.md` (Scenario 2: retro-fit an existing project)
> - `modular-pluggable-gm\tins-kit\prompts\KIT-GROWTH-SESSION.md` (Scenario 4: triage the inbox at the kit root)
>
> The kit must already be vendored at `modular-pluggable-gm\<consumer>\tins-kit\`. If it's missing,
> the user forgot to pull the latest. Tell them to run
> `node modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs --to=modular-pluggable-gm\<consumer>\tins-kit`.

---

## The prompt

```
You are continuing work on an existing TINS project. Your working
directory is $PWD ($PWD expands to the absolute path the user gives you).

The project has the kit vendored at modular-pluggable-gm\<consumer>\tins-kit\. The project has its
own modular-pluggable-gm\<consumer>\HANDOVER.md with a W-queue. Your job is to pick up the next W,
or start a new one based on the user's request.

The 6 steps (do them in this order).

---

## The 6 steps (do them in this order)

### Step 0 — Confirm your location

```bash
pwd
ls -la
ls modular-pluggable-gm\<consumer>\tins-kit\    # confirm the kit is here
```

If the kit is missing, the user forgot to vendor it. Tell them to run
`node modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs --to=modular-pluggable-gm\<consumer>\tins-kit` to pull
the latest from the kit machine.

### Step 1 — Read these files in this order

| # | File | Why |
|---|---|---|
| 1 | `modular-pluggable-gm\<consumer>\tins-kit\INDEX.md` | The selective-chooser — see what the kit offers |
| 2 | `modular-pluggable-gm\<consumer>\tins-kit\PIPELINE.md` | The 7-step methodology (universal) |
| 3 | This project's `modular-pluggable-gm\<consumer>\AGENT-BRIEF.md` (or AGENTS.md) | The project context |
| 4 | This project's `modular-pluggable-gm\<consumer>\HANDOVER.md` (the W-queue) | The current state + next W |
| 5 | This project's `modular-pluggable-gm\<consumer>\SPEC.md` (if exists) | The contract |
| 6 | This project's `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` (if exists) | The decision history |

### Step 2 — Pick the right W (or run coverage)

```bash
# See the W-queue
cat modular-pluggable-gm\<consumer>\HANDOVER.md | grep "### W"

# See what the kit recommends for this SPEC
node modular-pluggable-gm\<consumer>\tins-kit\scripts\kit-coverage.mjs --spec=modular-pluggable-gm\<consumer>\SPEC.md
```

**If the user has a specific W in mind** (e.g. "add a /api/something
endpoint"), use that. The `modular-pluggable-gm\<consumer>\HANDOVER.md` may not have it yet — that's
OK, just start it.

**If the user wants to pick up the next W** (the first W with status
`⏳` or `🔶` in modular-pluggable-gm\<consumer>\HANDOVER.md), use that.

**If the user is just exploring** ("what should I work on next?"),
look at the W-queue + run kit-coverage and suggest the next W based
on what the kit recommends.

### Step 3 — Interview the user (the 5 questions for a new W)

If the W is non-trivial (touches code, schema, API, or is a new
feature), interview the user before drafting. The 5 questions:

1. **What is the W?** (the one-sentence description)
2. **What's the user's pain?** (why does this W exist; what
   bug/feature request triggered it)
3. **What does "done" look like?** (the acceptance criteria)
4. **Are there constraints?** (existing decisions in
   `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` that this W must respect)
5. **Is this kit-worthy?** (does it generalise to other TINS
   consumers? if so, the kit's growth session may want to add it as
   a pattern)

If the W is trivial (a typo fix, a renamed variable, a 1-line config
change), skip the interview. Just do it.

### Step 4 — Spec first, code second

1. **Edit the relevant section of `modular-pluggable-gm\<consumer>\SPEC.md`** (or the per-project
   `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` for a builder decision). Add a new
   §8.X acceptance criterion.
2. **Re-run the validator:**
   ```bash
   node modular-pluggable-gm\<consumer>\tins-kit\scripts\validate.mjs --spec=modular-pluggable-gm\<consumer>\SPEC.md
   ```
   It must exit 0. If it fails, fix the spec before coding.
3. **Write the code.** Follow the kit's patterns where applicable
   (the kit-coverage output told you which).
4. **Record every non-obvious decision** in `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` via:
   ```bash
   node modular-pluggable-gm\<consumer>\tins-kit\scripts\decision-log.mjs builder \
     --title="..." \
     --context="..." \
     --decision="..." \
     --alternatives="..." \
     --consequences="..."
   ```
5. **Update `modular-pluggable-gm\<consumer>\HANDOVER.md`:** mark the W as `✅ DONE (YYYY-MM-DD)` or
   `🔶 PARTIAL`. Add new Ws if the work spawned follow-ups. Update
   the "Last updated" / "Last worked on by" / "Queue position" header.

### Step 5 — Mine learnings (if applicable)

```bash
# Mine this W's decisions for kit-worthy patterns
node modular-pluggable-gm\<consumer>\tins-kit\scripts\kit-extract.mjs --consumer=modular-pluggable-gm\<consumer>
# → produces ./kit-growth-candidates.md
# → exits 0 if no candidates, 1 if there are
```

If the script exits 1, you've found kit-worthy patterns. The
kit-growth session at the kit root will triage them. For now, just
note the candidates in `modular-pluggable-gm\<consumer>\HANDOVER.md`:

```md
## Kit-worthy patterns (from this W)
- C1: <title> (score N/7) — see kit-growth-candidates.md
```

### Step 6 — Leave the gate green

```bash
node modular-pluggable-gm\<consumer>\tins-kit\scripts\validate.mjs --spec=modular-pluggable-gm\<consumer>\SPEC.md
node modular-pluggable-gm\<consumer>\tins-kit\scripts\selftest.mjs
```

Both must exit 0. If either fails, fix it before stopping. A broken
gate is worse than no gate.

---

## What you do NOT do (the kit machine does these)

- **Add new patterns to the kit** — that's the KITTING workflow at
  the kit root. You produce the candidates; the kit decides.
- **Sync the kit** — `modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs` is bidirectional; pull
  from kit when needed (`--to=modular-pluggable-gm\<consumer>\tins-kit`), don't push (the kit
  machine does that).
- **Edit kit files at `modular-pluggable-gm\<consumer>\tins-kit\`** — read-only for the project. If you
  find a kit bug, add a `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` entry describing
  the bug; the kit-growth session will fix it.

---

## When you get stuck

1. Re-read `modular-pluggable-gm\<consumer>\tins-kit\INDEX.md` (the selective-chooser).
2. Re-read `modular-pluggable-gm\<consumer>\tins-kit\PIPELINE.md` Step 2 (the 5 commands).
3. Re-read this project's `modular-pluggable-gm\<consumer>\HANDOVER.md` (the W-queue).
4. If a kit question comes up (e.g. "should this be Decimal or
   Float?"), check `modular-pluggable-gm\<consumer>\tins-kit\lib\patterns\` for a relevant pattern
   (e.g. `money-as-decimal.md`).
5. If you discover a generalizable pattern (the same decision
   appears in 2+ projects), the kit's growth loop will add it to
   the kit automatically.

---

## The 5 commands (memorise)

```bash
# Step 2: see what the kit recommends
node modular-pluggable-gm\<consumer>\tins-kit\scripts\kit-coverage.mjs --spec=modular-pluggable-gm\<consumer>\SPEC.md

# Step 2: see the W-queue
cat modular-pluggable-gm\<consumer>\HANDOVER.md | grep "### W"

# Step 4: validate the spec
node modular-pluggable-gm\<consumer>\tins-kit\scripts\validate.mjs --spec=modular-pluggable-gm\<consumer>\SPEC.md

# Step 4: record a decision
node modular-pluggable-gm\<consumer>\tins-kit\scripts\decision-log.mjs builder --title="..." --context="..." --decision="..." --alternatives="..." --consequences="..."

# Step 5: mine learnings
node modular-pluggable-gm\<consumer>\tins-kit\scripts\kit-extract.mjs --consumer=modular-pluggable-gm\<consumer>

# Step 6: leave the gate green
node modular-pluggable-gm\<consumer>\tins-kit\scripts\selftest.mjs
```

---

## What success looks like

1. The user gives you a TINS project + a request.
2. You read the kit shell + the project.
3. You pick the right W (or start a new one).
4. You interview the user (5 questions).
5. You spec first, code second.
6. You record decisions + update HANDOVER.
7. You mine learnings (if any).
8. You leave the gate green.
9. The next session reads HANDOVER and picks up where you left off.

Begin with Step 0.
```

---

*— End of `CONTINUE-TINS-PROJECT.md` prompt. See also:
`modular-pluggable-gm\tins-kit\prompts\NEW-PROJECT.md` (Scenario 1, start from scratch),
`modular-pluggable-gm\tins-kit\prompts\PROMOTE-TO-TINS.md` (Scenario 2, retro-fit),
`modular-pluggable-gm\tins-kit\prompts\KIT-GROWTH-SESSION.md` (Scenario 4, triage the inbox),
`modular-pluggable-gm\tins-kit\INDEX.md` (the selective-chooser), `modular-pluggable-gm\tins-kit\PIPELINE.md` (the 7-step
methodology), `modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs` (see what applies),
`modular-pluggable-gm\tins-kit\scripts\decision-log.mjs` (record decisions),
`modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs` (mine learnings),
`modular-pluggable-gm\tins-kit\scripts\validate.mjs` (the gate).*
