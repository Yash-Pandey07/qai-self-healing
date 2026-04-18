# GitHub Actions Secrets - Add these to your GitHub repository settings
# https://github.com/{owner}/{repo}/settings/secrets/actions

# CI Workflow (runs on push to main/dev branches)
CI_WEBHOOK_URL=https://your-dashboard-domain.com/api/webhook/github-actions
CI_WEBHOOK_SECRET=your-secret-key-here

# Nightly Workflow (runs daily at 01:00 UTC)
NIGHTLY_WEBHOOK_URL=https://your-dashboard-domain.com/api/webhook/github-actions
NIGHTLY_WEBHOOK_SECRET=your-secret-key-here

# Note: Both workflows can use the same webhook URL and secret, or separate ones for monitoring
# The webhook secret is used for HMAC-SHA256 signature verification to ensure security
