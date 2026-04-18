# 🤖 Self-Healing Playwright Framework

An AI-powered E2E test automation framework that automatically **repairs broken selectors at runtime** — no manual test maintenance needed when the UI changes.

> **Active test target:** `retail-website-two.vercel.app`  
> **AI Provider:** Mock (offline, no API key required) — switchable to Google Gemini, OpenAI, or Groq  
> **CI:** GitHub Actions → webhook → external dashboard

---

## How It Works in One Sentence

When a CSS selector fails during a test, the AI reads the live page DOM and finds the correct element automatically — the test continues and passes instead of failing.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full technical and plain-language breakdown.

---

## Quick Start

### 1. Install

```bash
npm install
npx playwright install chromium
```

### 2. Run the main test suite

```bash
# Headless (fast)
npx playwright test tests/e2e/retail-website-complete.spec.js

# Headed — watch the browser
npx playwright test tests/e2e/retail-website-complete.spec.js --headed

# Only healing tests (3–5 min, proves self-healing works)
npx playwright test tests/e2e/retail-website-complete.spec.js --headed --grep "Healing"
```

### 3. npm shortcuts

```bash
npm run test:retail:complete:headed    # all 32 tests, headed
npm run test:retail:healing:headed     # only healing tests, headed
npm run test:retail:healing            # only healing tests, headless
```

> **Note:** `npm test` (no arguments) also runs only `retail-website-complete.spec.js` — other spec files in `tests/e2e/` are preserved but not included in the default run. Run them explicitly if needed: `npx playwright test tests/e2e/login.spec.js`

---

## Environment / AI Provider

The default provider is **Mock** — works offline with zero API keys. The mock has hardcoded healing responses for all intentionally broken selectors in the test suite.

To switch to a real AI provider, set these in your `.env` file:

```env
# --- Google Gemini (free tier via Google AI Studio) ---
AI_PROVIDER=google
GOOGLE_API_KEY=your-key-here
AI_SELECTOR_MODEL=gemini-2.0-flash-lite

# --- Groq (free, no billing required) ---
AI_PROVIDER=groq
GROQ_API_KEY=your-key-here
AI_SELECTOR_MODEL=llama-3.3-70b-versatile

# --- OpenAI ---
AI_PROVIDER=openai
OPENAI_API_KEY=your-key-here
AI_SELECTOR_MODEL=gpt-4o-mini
```

---

## Test Suite Breakdown

File: `tests/e2e/retail-website-complete.spec.js` — **32 tests total**

| Section | Correct Tests (✅) | Broken Tests (🔧) | Total |
|---------|-------------------|-------------------|-------|
| 1 – Login | 4 | 4 | 8 |
| 2 – Product Browsing | 4 | 2 | 6 |
| 3 – Shopping Cart | 5 | 3 | 8 |
| 4 – Checkout | 4 | 2 | 6 |
| 5 – Account | 3 | 1 | 4 |
| **Total** | **20** | **12** | **32** |

**Correct tests (✅ Baseline)** — use real, working selectors. These validate that the website functionality works normally.

**Broken tests (🔧 Healing)** — use intentionally wrong/outdated selectors (e.g. `[data-testid="email-input-v99-broken"]`). These are designed to fail so the self-healing AI kicks in and fixes them at runtime. The test still passes after healing.

The **3 most important healing tests** that demonstrate the core capability:
- `1.5` — Login: broken email input selector
- `3.6` — Cart: broken "Add to Cart" button selector  
- `4.5` — Checkout: broken checkout button selector

---

## After Running — Sync Healed Selectors Back to Source

Self-healing fixes selectors **at runtime only** by default. The `.spec.js` file is not changed automatically. To permanently write the AI's fixes into your test files:

```bash
# Step 1: Run tests (healing events are saved to selector-memory.json)
npx playwright test tests/e2e/retail-website-complete.spec.js

# Step 2: Apply healed selectors back to .spec.js files
npm run sync-heals

# Step 3: Review what changed
git diff

# Step 4: Commit if happy
git add tests/
git commit -m "chore: apply AI-healed selectors"
```

This is a **manual QA step** — a human reviews the changes before committing. The AI suggests, the human approves.

---

## Healing Artifacts

Every healing event writes artifacts to `test-results/healing-artifacts/<testId>/`:

| File | What it contains |
|------|-----------------|
| `healing-report.json` | Full event log — original selector, healed selector, confidence score, AI reasoning |
| `healing-report.md` | Human-readable summary of the healing |
| `before_heal.png` | Screenshot at the moment of failure |
| `after_heal.png` | Screenshot after successful recovery |

Selector memory (learning across runs): `test-results/selector-memory.json`

---

## CI / Dashboard Integration

CI runs automatically on every `git push` to `main`, `dev`, or `feature/*` branches.

**CI flow:**
1. GitHub Actions runs `retail-website-complete.spec.js` with mock provider
2. Collects pass/fail counts, healing metrics, per-test results
3. POSTs a JSON webhook to your dashboard (`CI_WEBHOOK_URL` GitHub secret)
4. Dashboard stores and displays the results

**GitHub Secrets required:**
- `CI_WEBHOOK_URL` — your dashboard's public endpoint (e.g. `https://your-dashboard.com/api/webhook/github-actions`)
- `CI_WEBHOOK_SECRET` — HMAC secret for request verification

See [ARCHITECTURE.md](./ARCHITECTURE.md#ci--dashboard-export) for the full webhook payload format.

---

## Execution Modes

| Mode | When to use | Behaviour |
|------|-------------|-----------|
| `adaptive` (default) | Local dev, nightly | Heals with medium + high confidence selectors |
| `strict` | CI, main branch | Only applies high-confidence heals |

```bash
# Override mode
cross-env HEAL_MODE=strict npx playwright test ...
```

---

## Project Structure

```
QAi/
├── tests/e2e/
│   └── retail-website-complete.spec.js   ← Main test suite (run this)
├── src/
│   ├── core/          ← Test orchestrator + policy engine
│   ├── agents/        ← AI healing agents + mock provider
│   ├── tools/         ← DOM snapshot, accessibility tree, screenshot tools
│   ├── memory/        ← Selector memory (learning store)
│   └── telemetry/     ← Event bus + report writer
├── config/            ← Framework config, policy config
├── dashboard/         ← Local dashboard server (port 4000)
├── scripts/           ← emit-webhook.js (CI → dashboard)
├── .github/workflows/ ← CI pipeline
├── README.md          ← You are here
└── ARCHITECTURE.md    ← Deep dive for QA, Dev, and PO
```
