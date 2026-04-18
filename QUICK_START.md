# 🚀 Quick Start: Running Tests & Verifying Setup

## ✅ Implementation Summary

You now have:
1. ✅ **32+ Test Cases** for retail-website-two.vercel.app covering all major user flows
2. ✅ **Real Test Accounts** (test@demo.com, admin@demo.com) 
3. ✅ **GitHub Actions Webhooks** that emit test results after each run
4. ✅ **Dashboard APIs** to query and retrieve all test results
5. ✅ **In-Memory JSON Storage** with 30-day data retention

---

## 🧪 Running Tests Locally

### 1. Configure Environment
```bash
cd e:\Projects\QAi

# Verify .env has Google API key
cat .env  # Should show GOOGLE_API_KEY=AIzaSyC...
```

### 2. Run Retail Website Tests Only
```bash
# Run the new 32+ test cases
npm test -- tests/e2e/retail-website-complete.spec.js

# Run with specific healing mode
HEAL_MODE=adaptive npm test -- tests/e2e/retail-website-complete.spec.js
```

### 3. Run All E2E Tests
```bash
npm test
```

### 4. View Test Results
```bash
# Results written to:
ls test-results/
cat test-results.json | jq

# Healing metrics:
ls test-results/healing-artifacts/
```

---

## 📊 Testing Dashboard Webhook Integration Locally

### Step 1: Start Dashboard Server
```bash
node dashboard/server.js
# Output:
# 🚀  Self-Healing Dashboard Running → http://localhost:4000
# 🔧  Webhook endpoint: POST http://localhost:4000/api/webhook/github-actions
```

### Step 2: Send Test Webhook (Simulated)
```bash
# In another terminal, send sample webhook
curl -X POST http://localhost:4000/api/webhook/github-actions \
  -H "Content-Type: application/json" \
  -d '{
    "event": "test-results",
    "timestamp": "2026-04-18T10:30:00Z",
    "run_id": "test-123",
    "run_number": 1,
    "branch": "main",
    "trigger": "push",
    "environment": "ci",
    "summary": {
      "total": 32,
      "passed": 30,
      "failed": 1,
      "skipped": 1,
      "passRate": 0.9375
    },
    "healing": {
      "attempts": 5,
      "successful": 5,
      "failed": 0,
      "successRate": 1.0,
      "avgConfidence": 0.92
    }
  }'

# Response: {"status":"received","run_id":"test-123"}
```

### Step 3: Query Results APIs
```bash
# Get latest results
curl http://localhost:4000/api/results/latest | jq

# Get trend (last 7 days)
curl "http://localhost:4000/api/results/trend?days=7" | jq

# Get all results
curl http://localhost:4000/api/results | jq '.results | length'
```

---

## 🔗 Real-Time Webhook Testing with ngrok

### 1. Install ngrok
```bash
# Download from https://ngrok.com/download
# Or: npm install -g ngrok
```

### 2. Start ngrok Tunnel
```bash
ngrok http 4000
# Output:
# Forwarding   https://a1b2c3d4e5f6.ngrok.io -> http://localhost:4000
```

### 3. Update GitHub Actions Secrets
```
Repository Settings → Secrets & Variables → Actions

CI_WEBHOOK_URL = https://a1b2c3d4e5f6.ngrok.io/api/webhook/github-actions
CI_WEBHOOK_SECRET = your-random-secret-key
```

### 4. Push Code to Trigger Workflow
```bash
git add .
git commit -m "Test webhook integration"
git push origin main
```

### 5. Monitor Webhook Reception
```bash
# Watch dashboard logs
node dashboard/server.js
# Should see: [Webhook] Received test results from run #1

# Verify stored data
curl http://localhost:4000/api/results/latest | jq
```

---

## 📝 Test Cases at a Glance

### **Section 1: Login Flows** (8 tests)
- ✅ Valid customer login (baseline)
- ✅ Valid admin login (baseline)
- ❌ Invalid password test
- ❌ Non-existent email test
- 🔧 Email selector broken (healing)
- 🔧 Password selector broken (healing)
- 🔧 Login button broken (healing)
- 🔧 Multiple selectors broken (cascading healing)

### **Section 2: Product Browsing** (6 tests)
- ✅ View product list
- ✅ Filter by category
- ✅ Search products
- ✅ View product details
- 🔧 Filter button selector broken
- 🔧 Product click selector broken

### **Section 3: Shopping Cart** (8 tests)
- ✅ Add single product
- ✅ View cart
- ✅ Update quantity
- ✅ Remove item
- ✅ Apply coupon code
- 🔧 Add to cart button broken
- 🔧 Remove button broken
- 🔧 Quantity input broken

### **Section 4: Checkout** (6 tests)
- ✅ Start checkout
- ✅ Enter shipping info
- ✅ Select shipping method
- ✅ Enter payment info
- 🔧 Checkout button broken
- 🔧 Multiple checkout fields broken

### **Section 5: Account Management** (4 tests)
- ✅ View profile
- ✅ View order history
- ✅ Logout
- 🔧 Navigation link broken

---

## 📊 Accessing Test Results

### Via Browser
```
Dashboard Home:  http://localhost:4000
Latest Results:  http://localhost:4000/api/results/latest
Trend (7 days):  http://localhost:4000/api/results/trend?days=7
```

### Via Command Line
```bash
# Latest run summary
curl http://localhost:4000/api/results/latest | jq '.summary'
# {
#   "total": 32,
#   "passed": 30,
#   "failed": 1,
#   "skipped": 1,
#   "passRate": 0.9375
# }

# Healing statistics
curl http://localhost:4000/api/results/latest | jq '.healing'
# {
#   "attempts": 5,
#   "successful": 5,
#   "failed": 0,
#   "successRate": 1.0,
#   "avgConfidence": 0.92
# }

# Pass rate trend
curl "http://localhost:4000/api/results/trend?days=7" | jq '.trend[] | {date: .timestamp, passRate: .summary.passRate}'
```

---

## 🔍 Verifying Self-Healing

### Check Test Output for Healing Events
```bash
npm test -- tests/e2e/retail-website-complete.spec.js 2>&1 | grep -i "heal"
```

### Review Healing Report
```bash
cat test-results/healing-artifacts/*/healing-report.json | jq '.events[] | select(.type | contains("recovery"))'
```

### Check Confidence Scores
```bash
cat test-results/healing-artifacts/*/healing-report.json | jq '.events[] | select(.confidence) | {type, confidence}'
```

---

## 🔐 GitHub Actions Setup (One-Time)

### 1. Create Secrets
```bash
# Generate random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Output: a1b2c3d4e5f6...

# Go to: https://github.com/your-repo/settings/secrets/actions
# Add:
#   CI_WEBHOOK_URL = https://your-dashboard.com/api/webhook/github-actions
#   CI_WEBHOOK_SECRET = a1b2c3d4e5f6...
```

### 2. Verify Secrets Added
```bash
# In GitHub UI: Settings → Secrets → check if CI_WEBHOOK_URL exists
```

### 3. Trigger Workflow
```bash
# Option 1: Push code
git push origin main

# Option 2: Manual trigger in GitHub UI
# Actions tab → CI — Self-Healing Test Suite → Run workflow

# Monitor: Actions tab → check for webhook step
```

---

## 📈 Dashboard Integration Example

### React Component
```jsx
import { useState, useEffect } from 'react';

function TestResultsPanel() {
  const [results, setResults] = useState(null);

  useEffect(() => {
    // Initial fetch
    fetch('http://localhost:4000/api/results/latest')
      .then(r => r.json())
      .then(setResults);

    // Real-time updates
    const events = new EventSource('http://localhost:4000/events');
    events.addEventListener('ci_results', (e) => {
      const data = JSON.parse(e.data);
      fetch(`http://localhost:4000/api/results/${data.run_id}`)
        .then(r => r.json())
        .then(setResults);
    });

    return () => events.close();
  }, []);

  if (!results) return <div>Loading...</div>;

  return (
    <div>
      <h2>Latest Test Results</h2>
      <p>Passed: {results.summary.passed} / {results.summary.total}</p>
      <p>Pass Rate: {(results.summary.passRate * 100).toFixed(1)}%</p>
      <p>Healing Success: {(results.healing.successRate * 100).toFixed(1)}%</p>
    </div>
  );
}
```

---

## ✨ Files Modified/Created

```
✅ tests/e2e/retail-website-complete.spec.js (NEW) - 32+ test cases
✅ tests/test-data/retail-website-credentials.json (NEW) - Test credentials
✅ scripts/emit-webhook.js (NEW) - Webhook emission script
✅ .github/workflows/ci.yml (MODIFIED) - Added webhook emission
✅ .github/workflows/nightly.yml (MODIFIED) - Added webhook emission
✅ dashboard/server.js (MODIFIED) - Added webhook receiver + query APIs
✅ CI_RESULTS_INTEGRATION.md (NEW) - Full setup guide
✅ QUICK_START.md (THIS FILE)
```

---

## 🆘 Troubleshooting Checklist

- [ ] Google API key configured in `.env`
- [ ] Test credentials file exists at `tests/test-data/retail-website-credentials.json`
- [ ] Dashboard server runs without errors: `node dashboard/server.js`
- [ ] Webhook payload sent successfully (HTTP 200)
- [ ] JSON file created at `dashboard/data/ci-results.json`
- [ ] Query APIs return data: `curl http://localhost:4000/api/results/latest`
- [ ] GitHub Actions secrets configured with webhook URL
- [ ] Tests run and complete: `npm test`

---

## 📞 Quick Commands Reference

```bash
# Run tests
npm test -- tests/e2e/retail-website-complete.spec.js

# Start dashboard
node dashboard/server.js

# Test webhook locally
curl -X POST http://localhost:4000/api/webhook/github-actions -H "Content-Type: application/json" -d '{"test":"data"}'

# Get latest results
curl http://localhost:4000/api/results/latest | jq

# Get trend
curl "http://localhost:4000/api/results/trend?days=7" | jq '.trend[0].summary'

# Generate secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Check test results
cat test-results.json | jq '.suites[0].tests[] | {title, status}'

# Check healing reports
ls test-results/healing-artifacts/*/healing-report.json
```

---

**You're all set! 🎉** 

Next step: Push code to GitHub and watch the webhooks fly! Monitor `http://localhost:4000/api/results/latest` to see real-time test data flowing in.
