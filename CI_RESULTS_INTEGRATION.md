# 🚀 CI/CD Test Results Integration Setup Guide

This document explains how to use the new webhook-based CI test results pipeline to feed real-time data to your dashboard.

## 📋 What Was Implemented

### 1. **32+ Test Cases for retail-website-two.vercel.app** ✅
   - **Location**: [tests/e2e/retail-website-complete.spec.js](../tests/e2e/retail-website-complete.spec.js)
   - **Coverage**:
     - **Login Flows** (8 tests): Valid logins, invalid credentials, healing for email/password/button selectors
     - **Product Browsing** (6 tests): View list, filter by category, search, view details, healing for selectors
     - **Shopping Cart** (8 tests): Add items, view cart, update quantity, remove items, apply coupons, healing
     - **Checkout Flow** (6 tests): Start checkout, enter shipping, select shipping method, enter payment, healing
     - **Account Management** (4 tests): View profile, order history, logout, healing for navigation

### 2. **Test Credentials & Data** ✅
   - **Location**: [tests/test-data/retail-website-credentials.json](../tests/test-data/retail-website-credentials.json)
   - **Includes**:
     - Customer credentials: `test@demo.com / password123`
     - Admin credentials: `admin@demo.com / admin123`
     - Invalid credentials for testing
     - Shipping and payment test data

### 3. **GitHub Actions Webhook Emission** ✅
   - **CI Workflow**: [.github/workflows/ci.yml](ci.yml)
   - **Nightly Workflow**: [.github/workflows/nightly.yml](nightly.yml)
   - **Webhook Script**: [scripts/emit-webhook.js](../scripts/emit-webhook.js)
   - **Features**:
     - Extracts test metrics (pass/fail/skip counts)
     - Calculates healing statistics
     - Computes performance metrics (total duration, average test time)
     - Generates HMAC-SHA256 signed webhook payload
     - Sends to dashboard webhook endpoint

### 4. **Dashboard Webhook Receiver & APIs** ✅
   - **Location**: [dashboard/server.js](../dashboard/server.js)
   - **New Endpoints**:
     - `POST /api/webhook/github-actions` - Receive test results
     - `GET /api/results/latest` - Most recent run
     - `GET /api/results/trend?days=7` - Pass rate trend
     - `GET /api/results/by-branch/{branch}` - All runs on a branch
     - `GET /api/results/{runId}` - Specific run details
     - `GET /api/results/compare?runId1=X&runId2=Y` - Compare two runs
   - **Data Storage**: In-memory JSON file with automatic cleanup (30+ days)
   - **Features**:
     - HMAC-SHA256 signature validation
     - Real-time SSE broadcast to connected clients
     - Automatic cleanup of data older than 30 days

---

## 🔧 Setup Instructions

### Step 1: Configure GitHub Actions Secrets

1. Go to your GitHub repository settings:
   ```
   https://github.com/{owner}/{repo}/settings/secrets/actions
   ```

2. Add these secrets (one time setup):

   | Secret Name | Value | Description |
   |------------|-------|-------------|
   | `CI_WEBHOOK_URL` | `https://your-dashboard.com/api/webhook/github-actions` | Dashboard webhook endpoint |
   | `CI_WEBHOOK_SECRET` | `your-random-secret-key` | HMAC signing key for CI runs |
   | `NIGHTLY_WEBHOOK_URL` | `https://your-dashboard.com/api/webhook/github-actions` | Can be same as CI or different |
   | `NIGHTLY_WEBHOOK_SECRET` | `your-random-secret-key` | HMAC signing key for nightly runs |
   | `GOOGLE_API_KEY` | Your Google Gemini API key | For AI-powered healing |

3. To generate a random secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

### Step 2: Deploy Dashboard Webhook Receiver

The dashboard server automatically handles webhooks with no additional configuration needed.

**Local Testing:**
```bash
cd e:\Projects\QAi
npm install
node dashboard/server.js
```

Dashboard runs on `http://localhost:4000`

**Environment Variables (Optional):**
```bash
# For webhook signature validation
export WEBHOOK_SECRET=your-secret-key

# For webhook URL (if needed)
export WEBHOOK_URL=http://localhost:4000/api/webhook/github-actions
```

### Step 3: Configure Webhook URLs

The webhook URL should be your dashboard's public endpoint:
- **Local Dev**: `http://localhost:4000/api/webhook/github-actions`
- **Production**: `https://your-dashboard-domain.com/api/webhook/github-actions`

For local testing without exposing your machine:
- Use [ngrok](https://ngrok.com): `ngrok http 4000`
- Use this as your webhook URL: `https://{random}.ngrok.io/api/webhook/github-actions`

---

## 📊 Webhook Payload Structure

When GitHub Actions completes a test run, it sends:

```json
{
  "event": "test-results",
  "timestamp": "2026-04-18T10:30:00.000Z",
  "run_id": "12345678",
  "run_number": 42,
  "commit_sha": "abc123def456",
  "branch": "main",
  "trigger": "push",
  "environment": "ci",
  "summary": {
    "total": 45,
    "passed": 42,
    "failed": 2,
    "skipped": 1,
    "passRate": 0.933
  },
  "healing": {
    "attempts": 8,
    "successful": 7,
    "failed": 1,
    "successRate": 0.875,
    "avgConfidence": 0.87
  },
  "performance": {
    "totalDurationMs": 125000,
    "avgTestDurationMs": 2777
  },
  "testResults": [
    {
      "testName": "1.1 ✅ Baseline: Valid customer login",
      "status": "passed",
      "durationMs": 3200,
      "healing": { "attempted": false }
    },
    {
      "testName": "1.5 🔧 Healing: Email selector broken",
      "status": "passed",
      "durationMs": 3500,
      "healing": {
        "attempted": true,
        "successCount": 1,
        "failedCount": 0,
        "avgConfidence": 0.92
      }
    }
  ]
}
```

---

## 🔄 How It Works

### Execution Flow

```
1. Code Push / Scheduled Trigger
   ↓
2. GitHub Actions Workflow Starts
   ├─ Install dependencies
   ├─ Run lint checks
   ├─ Execute tests in parallel:
   │  ├─ test-data-healing (data-driven scenarios)
   │  ├─ test-login-healing (login form tests)
   │  └─ test-retail (retail flows)
   ├─ Aggregate test results
   └─ EMIT WEBHOOK
      ↓
3. Dashboard Receives Webhook Payload
   ├─ Validate HMAC signature
   ├─ Store in JSON file
   ├─ Cleanup old records (>30 days)
   └─ Broadcast to SSE clients
      ↓
4. Dashboard Frontend Queries APIs
   ├─ GET /api/results/latest → Display current run
   ├─ GET /api/results/trend?days=7 → Show pass rate trend
   ├─ GET /api/results/{runId} → View run details
   └─ SSE /events → Real-time updates
```

---

## 📡 Query API Examples

### Get Latest Test Results
```bash
curl http://localhost:4000/api/results/latest | jq
```

Response:
```json
{
  "run_id": "12345678",
  "run_number": 42,
  "branch": "main",
  "timestamp": "2026-04-18T10:30:00Z",
  "summary": { "total": 45, "passed": 42, "failed": 2 },
  "healing": { "attempts": 8, "successful": 7 }
}
```

### Get Pass Rate Trend (Last 7 Days)
```bash
curl "http://localhost:4000/api/results/trend?days=7" | jq '.trend[] | {timestamp, passRate: .summary.passRate}'
```

### Get All Runs on Main Branch
```bash
curl http://localhost:4000/api/results/by-branch/main | jq '.results | length'
```

### Compare Two Test Runs
```bash
curl "http://localhost:4000/api/results/compare?runId1=run1&runId2=run2" | jq
```

---

## 🎯 Integration with Your Dashboard

### Option 1: React/Vue Component

```javascript
// Fetch latest results
const response = await fetch('http://localhost:4000/api/results/latest');
const result = await response.json();

// Display metrics
console.log(`Pass Rate: ${result.summary.passRate * 100}%`);
console.log(`Healing Success: ${result.healing.successRate * 100}%`);

// Subscribe to real-time updates
const eventSource = new EventSource('http://localhost:4000/events');
eventSource.addEventListener('ci_results', (event) => {
  const data = JSON.parse(event.data);
  console.log('New test results:', data);
  // Update your dashboard UI here
});
```

### Option 2: Direct API Polling

```javascript
setInterval(async () => {
  const response = await fetch('http://localhost:4000/api/results/latest');
  const data = await response.json();
  updateDashboard(data);
}, 5000); // Poll every 5 seconds
```

---

## 🔐 Security

### HMAC Signature Verification

The dashboard automatically validates webhook signatures:

1. **GitHub Actions** signs payload with secret:
   ```
   Signature = sha256-hmac(payload, secret)
   ```

2. **Dashboard** verifies signature:
   ```
   Expected = sha256-hmac(received_payload, WEBHOOK_SECRET)
   Received = X-Hub-Signature-256 header
   Valid = (Expected === Received)
   ```

3. **Environment Variable**:
   ```bash
   export WEBHOOK_SECRET=your-secret-key
   ```

---

## 📈 Data Retention & Cleanup

- **Retention Period**: 30 days minimum
- **Automatic Cleanup**: Runs every 6 hours
- **Storage Location**: `dashboard/data/ci-results.json`
- **File Size**: ~5-10 MB (for 3+ months of runs)

To manually cleanup:
```bash
node -e "
const store = require('./dashboard/server.js').ciResultsStore;
store.cleanup(30);
"
```

---

## 🧪 Testing Locally

### 1. Start Dashboard
```bash
node dashboard/server.js
```

### 2. Emit Test Webhook (Simulated)
```bash
curl -X POST http://localhost:4000/api/webhook/github-actions \
  -H "Content-Type: application/json" \
  -d @ci-webhook-payload.json
```

### 3. Check Stored Results
```bash
curl http://localhost:4000/api/results/latest | jq
```

### 4. View Stored Data File
```bash
cat dashboard/data/ci-results.json | jq
```

---

## 🐛 Troubleshooting

### Webhook Not Received

1. Check webhook URL is correct:
   ```bash
   # Should return 200 OK
   curl -X POST http://your-url/api/webhook/github-actions \
     -H "Content-Type: application/json" \
     -d '{"test": "data"}'
   ```

2. Check GitHub Actions secrets are set:
   - Go to repo settings → Secrets & variables → Actions
   - Verify `CI_WEBHOOK_URL` and `CI_WEBHOOK_SECRET` exist

3. Check workflow logs:
   - Go to Actions tab in GitHub
   - Click failed workflow → view webhook step logs

### Invalid Signature Error

```
Error: Invalid signature
```

**Fix**: Ensure the same secret is used in:
- GitHub Actions secret: `CI_WEBHOOK_SECRET`
- Dashboard environment: `export WEBHOOK_SECRET=...`

### No Test Data Showing

1. Verify tests actually ran:
   ```bash
   ls test-results/
   ```

2. Check webhook payload was created:
   ```bash
   cat ci-webhook-payload.json
   ```

3. Verify JSON file was written:
   ```bash
   ls -la dashboard/data/ci-results.json
   ```

---

## 📝 Next Steps

1. ✅ Update GitHub Actions secrets with your webhook URL
2. ✅ Deploy dashboard (or run locally)
3. ✅ Trigger a test run: `git push` to main/dev branch
4. ✅ Monitor webhook reception in dashboard console
5. ✅ Query `/api/results/latest` to verify data storage
6. ✅ Integrate with your dashboard frontend using the query APIs

---

## 📚 Related Files

- Test Suite: [tests/e2e/retail-website-complete.spec.js](../tests/e2e/retail-website-complete.spec.js)
- Test Data: [tests/test-data/retail-website-credentials.json](../tests/test-data/retail-website-credentials.json)
- Webhook Script: [scripts/emit-webhook.js](../scripts/emit-webhook.js)
- Dashboard Server: [dashboard/server.js](../dashboard/server.js)
- CI Workflow: [.github/workflows/ci.yml](ci.yml)
- Nightly Workflow: [.github/workflows/nightly.yml](nightly.yml)

---

## ✨ Features Summary

| Feature | Status | Details |
|---------|--------|---------|
| 32+ Test Cases | ✅ | Complete retail-website coverage |
| Real Test Accounts | ✅ | Using test@demo.com & admin@demo.com |
| Webhook Receiver | ✅ | POST /api/webhook/github-actions |
| Query APIs | ✅ | Latest, trend, by-branch, compare |
| Data Storage | ✅ | JSON file (30-day retention) |
| Signature Validation | ✅ | HMAC-SHA256 |
| SSE Broadcast | ✅ | Real-time updates to connected clients |
| Auto Cleanup | ✅ | Every 6 hours |
| Self-Healing Metrics | ✅ | Attempts, success rate, confidence scores |

---

**Questions?** Check the GitHub Issues or refer to the individual file comments for detailed implementation notes.
