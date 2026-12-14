# PriceYourMake Automated Live-Site QA Setup

This package runs unattended live-site QA against `https://priceyourmake.com` via GitHub Actions and Playwright, testing desktop (`1440px`) and phone (`360px`, `390px`, `430px`) viewports in both light and dark mode, verifying every agreed fix, exercising calculator interactions, and writing a ready-to-run **Muse AI prompt** into `QA_REPORT.md` and a rolling GitHub Issue.

## 3-Step Setup

1. **Drop the files into your GitHub repository root** (keeping the `.github/workflows/live-site-qa.yml`, `qa/run-qa.mjs`, and `package.json` paths intact).
   - If your repo already has a `package.json`, add `"playwright": "^1.50.0"` to `devDependencies` and the `"qa"` / `"qa:full"` scripts instead of overwriting it.
2. **Enable workflow write permissions** in GitHub:
   - Go to **Settings → Actions → General → Workflow permissions** and select **Read and write permissions**.
3. **Run your first check & connect Muse AI**:
   - Open the **Actions** tab → **Live Site QA (PriceYourMake)** → **Run workflow** (check `full_site` if you want to crawl all 20+ pages).
   - Point Muse AI at `QA_REPORT.md` in your repo (or the `[Live QA] PriceYourMake Automated QA Report` GitHub Issue). Every push to `main` (and every 6 hours on schedule) automatically re-verifies the live site and updates or closes the issue.

## Local Run (Optional)

```bash
npm install
npx playwright install chromium
npm run qa        # Homepage + 5 core calculators
npm run qa:full   # Includes all remaining calculators & hub pages
```
