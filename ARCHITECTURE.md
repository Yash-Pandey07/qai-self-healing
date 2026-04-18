# 🏗️ Architecture Guide — Self-Healing Playwright Framework

This document explains **what this project is, how it works, and why it's built this way** — written so that a QA engineer, developer, or Product Owner can all understand it without needing to read the code.

---

## Table of Contents

1. [What Problem Does This Solve?](#1-what-problem-does-this-solve)
2. [The Big Picture](#2-the-big-picture)
3. [Test Suite — What We Test and Why Some Tests Are Broken](#3-test-suite)
4. [Self-Healing — Step by Step](#4-self-healing--step-by-step)
5. [File-by-File Guide](#5-file-by-file-guide)
6. [AI Provider Setup](#6-ai-provider-setup)
7. [How Healed Selectors Get Written Back to Code](#7-how-healed-selectors-get-written-back)
8. [CI / Dashboard Export](#8-ci--dashboard-export)
9. [Running the Tests](#9-running-the-tests)
10. [Confidence & Safety](#10-confidence--safety)

---

## 1. What Problem Does This Solve?

Traditional test automation breaks when developers change the UI. A button gets a new CSS class, an input loses its `id`, a page restructures — and suddenly 20 tests fail, not because the feature is broken, but because the test script is pointing at the wrong element.

**This framework solves that.** When a selector fails, an AI agent reads the live page, finds the correct element, and continues the test. The failure is logged, the healing is recorded, and the test passes.

---

## 2. The Big Picture

```
Your Test Script
      │
      ▼
 TestOrchestrator          ← Wraps every Playwright click/fill action
      │
      │  selector fails?
      ▼
 PolicyEngine              ← "Should we try to heal this? Is confidence high enough?"
      │
      │  yes → heal
      ▼
 SelectorRecoveryAgent     ← Takes a DOM snapshot, asks AI "what element matches?"
      │
      ▼
 AI Client                 ← MockProvider / Google Gemini / OpenAI / Groq
      │
      ▼
 SelectorMemoryStore       ← Caches the healed selector so next run is instant
      │
      ▼
 Test continues with healed selector → PASSES
      │
      ▼
 HealingReportWriter       ← Saves healing-report.json + screenshots
      │
      ▼
 GitHub Actions CI         ← Runs on every git push
      │
      ▼
 emit-webhook.js           ← Bundles all results into one JSON payload
      │
      ▼
 External Dashboard        ← Receives webhook, displays pass/fail/healing data
```

---

## 3. Test Suite

**File:** `tests/e2e/retail-website-complete.spec.js`  
**Target site:** `https://retail-website-two.vercel.app`  
**Total tests:** 32

### Why are some tests intentionally broken?

The `🔧 Healing` tests use **fake, outdated selectors** on purpose — like `[data-testid="email-input-v99-broken"]`. These selectors don't exist on the page. This forces the self-healing mechanism to activate so we can observe and demonstrate it working.

This is equivalent to simulating what happens in real life when a developer renames a component.

### Test Breakdown

| # | Section | ✅ Correct Tests | 🔧 Broken Tests (healed by AI) |
|---|---------|-----------------|-------------------------------|
| 1 | Login Flows | 4 | 4 |
| 2 | Product Browsing | 4 | 2 |
| 3 | Shopping Cart | 5 | 3 |
| 4 | Checkout Process | 4 | 2 |
| 5 | Account Management | 3 | 1 |
| | **Total** | **20** | **12** |

### The 3 Headline Healing Tests

These best demonstrate the self-healing capability end-to-end:

| Test | Broken Selector Used | What AI Heals It To |
|------|---------------------|---------------------|
| `1.5` Login: email selector broken | `[data-testid="email-input-v99-broken"]` | `input[type="email"]` |
| `3.6` Cart: add to cart button broken | `[data-testid="add-cart-btn-v99-old"]` | `button:has-text("Add to Cart")` |
| `4.5` Checkout: checkout button broken | `[data-testid="checkout-btn-v99"]` | `button:has-text("Checkout")` |

### All Other Broken Selectors (also healed)

| Test | Broken Selector | Healed To |
|------|----------------|-----------|
| `1.6` Login: password broken | `[name="pwd-field-old-version"]` | `input[type="password"]` |
| `1.7` Login: button broken | `[data-testid="submit-btn-deprecated"]` | `button:has-text("Sign in")` |
| `1.8` Login: all 3 broken | `[id="email-v2-old"]`, `[class="password-input-old"]`, `[aria-label="submit-old"]` | email, password, sign-in |
| `2.5` Products: filter broken | `[data-testid="filter-btn-v99-deprecated"]` | `button:has-text("Electronics")` |
| `2.6` Products: card click broken | `[id="prod-item-old-version"]` | `[data-testid="product-card"]:first-child` |
| `3.7` Cart: remove button broken | `[id="remove-btn-deprecated"]` | `button:has-text("Remove")` |
| `3.8` Cart: quantity broken | `[name="qty-field-old"]` | `input[type="number"][data-testid="quantity-input"]` |
| `4.6` Checkout: multiple broken | `[id="addr-field-old"]`, `[class="city-input-deprecated"]` | `input[name="address"]`, `input[name="city"]` |
| `5.4` Account: nav link broken | `[href="/account-v99-old"]` | `a:has-text("Account")` |

---

## 4. Self-Healing — Step by Step

Here is exactly what happens when a healing test runs:

```
1. Test calls: orchestrator.fill('[data-testid="email-input-v99-broken"]', 'test@demo.com')

2. Playwright tries to find [data-testid="email-input-v99-broken"] on the page
   → Element not found → throws error

3. TestOrchestrator catches the error
   → Checks: have we seen this before? (SelectorMemoryStore)
   → No memory → escalate to AI

4. PolicyEngine checks: are we allowed to heal?
   → HEAL_MODE=adaptive → yes, proceed

5. SelectorRecoveryAgent activates:
   → Takes a DOM snapshot of the current page
   → Takes an accessibility tree snapshot
   → Sends both to the AI with the question:
     "The selector [data-testid='email-input-v99-broken'] failed.
      The description says 'Email input field'.
      Here is the live DOM. What selector should I use instead?"

6. MockProvider (or real AI) responds:
   → recommendedSelector: "input[type='email']"
   → confidence: 0.98
   → rationale: "Email input matched by type attribute"

7. PolicyEngine checks confidence (0.98 > threshold 0.75) → approved

8. TestOrchestrator retries the action with the healed selector:
   → orchestrator.fill('input[type="email"]', 'test@demo.com')
   → SUCCESS

9. Healed selector saved to selector-memory.json for future runs

10. HealingReportWriter logs:
    → healing-report.json with full event details
    → before_heal.png screenshot
    → after_heal.png screenshot

11. Test continues and PASSES
```

---

## 5. File-by-File Guide

### Tests

```
tests/e2e/retail-website-complete.spec.js
```
The **main test file**. Contains all 32 tests for the retail website. This is the only file that runs by default. The other spec files in this folder are preserved for reference but are not included in the default test run.

```
tests/test-data/retail-website-credentials.json
```
Login credentials and test data (email, passwords, shipping addresses, card numbers) used by the tests. Edit this file if the test account credentials change.

---

### Source Code (`src/`)

```
src/core/test-orchestrator.js
```
**The heart of the framework.** Every `click()` and `fill()` in your test goes through here. It wraps Playwright actions and catches failures to route them to the healing agents. Think of it as the "traffic controller."

```
src/core/policy-engine.js
```
**The safety gate.** Before any heal is applied, the policy engine checks: Is the confidence score high enough? Are we in strict or adaptive mode? This prevents low-quality AI guesses from being applied.

```
src/agents/ai-client.js
```
**The AI connector.** Supports four providers:
- `mock` — offline, hardcoded responses (default, no API key needed)
- `google` — Google Gemini via Google AI Studio
- `groq` — Llama models via Groq (free)
- `openai` — GPT models

```
src/agents/selector-recovery-agent.js
```
**The selector healer.** When a selector fails, this agent gathers DOM context and asks the AI client what the correct selector should be.

```
src/agents/flow-recovery-agent.js
```
**The flow healer.** For more complex failures where the whole test flow is stuck (e.g. unexpected modal, wrong page), this agent plans a recovery path.

```
src/memory/selector-memory-store.js
```
**The learning store.** Saves every successful heal. On the next run, if the same broken selector appears, it uses the cached fix instantly without calling the AI — making repeated runs faster.

```
src/memory/flow-memory-store.js
```
Same concept as selector memory, but for flow recovery plans.

```
src/telemetry/event-bus.js
```
**Internal message system.** All components publish events here (e.g. "healing invoked", "selector healed", "step failed"). Report writers subscribe to these events.

```
src/telemetry/healing-report-writer.js
```
**The reporter.** Listens to the event bus and writes `healing-report.json`, `healing-report.md`, and screenshots for every test run.

```
src/tools/dom-snapshot-tool.js
```
Captures a simplified, safe version of the page's HTML to send to the AI. Redacts sensitive fields (passwords, tokens) before sending.

```
src/tools/accessibility-tree-tool.js
```
Captures the page's accessibility tree (how screen readers see the page). This gives the AI a semantic view of elements — often more reliable than raw HTML.

```
src/tools/sync-to-source.js
```
**The script updater.** Run with `npm run sync-heals`. Reads `selector-memory.json` and replaces broken selectors in your `.spec.js` files with the AI-healed versions. This is a manual step — a human reviews and commits.

---

### Configuration (`config/`)

```
config/framework.config.js
```
All runtime settings — AI provider, models, timeouts, file paths, safety rules. Values can be overridden with environment variables.

```
config/policy.config.js
```
Confidence thresholds and healing rules. Controls when the policy engine approves or rejects a healing suggestion.

---

### Dashboard & CI (`dashboard/`, `scripts/`, `.github/`)

```
dashboard/server.js
```
A local Node.js server (port 4000) that serves a real-time dashboard showing healing events, git stats, and CI results. Run with `npm run dashboard`.

```
scripts/emit-webhook.js
```
Run by GitHub Actions after every test run. Reads the Playwright JSON report and healing artifacts, bundles everything into a webhook payload, and POSTs it to the external dashboard URL.

```
.github/workflows/ci.yml
```
The CI pipeline. Runs on every `git push`. Three jobs: install → run tests → send webhook.

---

### Other Files

```
scratch/
```
Experimental scripts for testing AI providers directly. Not part of the test suite — safe to ignore.

```
test-results/
```
Generated at runtime. Contains healing artifacts, selector memory, and screenshots. Not committed to git.

---

## 6. AI Provider Setup

The default is **Mock** — works with no setup, no API keys, no internet needed.

To use a real AI provider, set in `.env`:

```env
# Google Gemini (free tier available at aistudio.google.com)
AI_PROVIDER=google
GOOGLE_API_KEY=AIza...
AI_SELECTOR_MODEL=gemini-2.0-flash-lite

# Groq (free at console.groq.com)
AI_PROVIDER=groq
GROQ_API_KEY=gsk_...
AI_SELECTOR_MODEL=llama-3.3-70b-versatile

# OpenAI
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
AI_SELECTOR_MODEL=gpt-4o-mini
```

When using Mock provider, the healing responses for all broken selectors in `retail-website-complete.spec.js` are hardcoded in `src/agents/ai-client.js` under `MockProvider`.

---

## 7. How Healed Selectors Get Written Back

Self-healing is **runtime-only by default** — it fixes the test in memory during that run so it passes, but the `.spec.js` file is not changed automatically.

The workflow to permanently update your test code:

```
Step 1: Run tests
npx playwright test tests/e2e/retail-website-complete.spec.js
  → Broken selectors are healed at runtime
  → Healed selectors saved to test-results/selector-memory.json

Step 2: Apply heals to source files
npm run sync-heals
  → Reads selector-memory.json
  → Finds broken selectors in .spec.js files
  → Replaces them with the AI-healed versions
  → Prints a summary of what changed

Step 3: Review changes
git diff
  → Shows every selector that was updated
  → QA engineer reviews each change

Step 4: Commit if approved
git add tests/
git commit -m "chore: apply AI-healed selectors from run #42"
```

**Why is this manual?** The AI is very accurate but not infallible. A human review step ensures no incorrect fixes slip into the codebase. The AI suggests, the human approves.

---

## 8. CI / Dashboard Export

### CI Pipeline

The pipeline in `.github/workflows/ci.yml` runs three jobs:

```
push to GitHub
      │
      ▼
Job 1: setup
  - Install Node.js dependencies
  - Install Playwright + Chromium browser

      │
      ▼
Job 2: test-retail-complete
  - Run retail-website-complete.spec.js (AI_PROVIDER=mock)
  - Upload test-results/ as GitHub artifact

      │
      ▼
Job 3: webhook
  - Download test artifacts
  - Run scripts/emit-webhook.js
  - POST JSON payload to CI_WEBHOOK_URL
  - Write GitHub Actions summary table
```

### Webhook Payload

The external dashboard receives this JSON on every run:

```json
{
  "event": "test-results",
  "timestamp": "2026-04-18T10:00:00.000Z",
  "run_id": "12345678",
  "run_number": 42,
  "commit_sha": "abc123def",
  "branch": "main",
  "trigger": "push",
  "environment": "ci",
  "summary": {
    "total": 32,
    "passed": 32,
    "failed": 0,
    "skipped": 0,
    "passRate": 1.0
  },
  "healing": {
    "attempts": 12,
    "successful": 12,
    "failed": 0,
    "successRate": "1.00",
    "avgConfidence": 0.97
  },
  "performance": {
    "totalDurationMs": 180000,
    "avgTestDurationMs": 5625
  },
  "testResults": [
    {
      "testName": "1.1 ✅ Baseline: Valid customer login",
      "fullTitle": "🛍️ Retail Website Complete Test Suite > Section 1: Login Flows > 1.1 ✅ Baseline: Valid customer login",
      "status": "passed",
      "durationMs": 4200,
      "error": null
    },
    {
      "testName": "1.5 🔧 Healing: Email selector broken",
      "fullTitle": "...",
      "status": "passed",
      "durationMs": 8500,
      "error": null
    }
  ]
}
```

### GitHub Secrets to Configure

In your GitHub repo: **Settings → Secrets and variables → Actions**

| Secret | Value |
|--------|-------|
| `CI_WEBHOOK_URL` | Your dashboard's public URL, e.g. `https://your-dashboard.com/api/webhook/github-actions` |
| `CI_WEBHOOK_SECRET` | Any random string used to verify the request signature |

### Request Signature Verification

Every webhook request includes the header:
```
X-Hub-Signature-256: sha256=<hmac-sha256-signature>
```
Your dashboard verifies this using the shared `CI_WEBHOOK_SECRET` to confirm the request is genuine.

---

## 9. Running the Tests

### Run everything

```bash
npx playwright test tests/e2e/retail-website-complete.spec.js --headed
```

### Run only healing tests (fastest way to see self-healing work)

```bash
npx playwright test tests/e2e/retail-website-complete.spec.js --headed --grep "Healing"
```

### npm shortcuts

```bash
npm run test:retail:complete:headed      # all 32 tests, browser visible
npm run test:retail:healing:headed       # only healing tests, browser visible
npm run test:retail:healing              # only healing tests, headless
```

### What you'll see in the terminal

```
[AIClient] Using Mock Provider (Offline Mode)

✓  1.1 ✅ Baseline: Valid customer login (4.2s)
✓  1.2 ✅ Baseline: Valid admin login (3.8s)
✓  1.3 ❌ Invalid credentials: Wrong password (3.1s)
✓  1.4 ❌ Invalid credentials: Non-existent email (2.9s)

[MockProvider] Intercepting request for reliable healing demo...
✓  1.5 🔧 Healing: Email selector broken (6.5s)    ← healed!

[MockProvider] Intercepting request for reliable healing demo...
✓  1.6 🔧 Healing: Password selector broken (7.1s) ← healed!
...

32 passed (18 min)
```

Healing tests take slightly longer than baseline tests because they include the extra AI call step.

### What you'll see in the browser (headed mode)

For baseline tests: normal login, navigation, clicking, form filling.

For healing tests: the browser pauses briefly (selector not found → AI responds → healed selector tried → continues), then resumes normally.

---

## 10. Confidence & Safety

Every AI healing suggestion includes a confidence score between 0 and 1.

| Confidence | Meaning | Action |
|------------|---------|--------|
| ≥ 0.90 | Very high — near certain match | Always applied |
| 0.75–0.89 | High — very likely correct | Applied in adaptive mode |
| 0.50–0.74 | Medium — probably correct | Rejected in strict mode |
| < 0.50 | Low — uncertain | Never applied, test fails |

The **Policy Engine** (`src/core/policy-engine.js`) enforces these thresholds. It's the safety layer that prevents low-quality AI guesses from being applied silently.

In **strict mode** (`HEAL_MODE=strict`): only confidence ≥ 0.75 heals are applied. Used in CI.  
In **adaptive mode** (`HEAL_MODE=adaptive`): allows 0.50–0.74 heals too. Used locally.

All mock responses in this project return confidence 0.94–0.98, so all healing tests pass in both modes.
