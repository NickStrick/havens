---
title: "CI Scan History Overview"
source: https://help.aikido.dev/pr-and-release-gating/aikido-ci-gating-functionality/ci-scan-history-overview
section: PR & Release Gating
fetched: 2026-11-28
generated: ingest_docs
---
# CI Scan History Overview

The CI Scan History feature in Aikido provides a detailed overview of all past CI scans, offering insights into their status, newly introduced issues, and resolved issues. This is important to keep an overview of all executed scans and allow you to quickly check the diff page from previous executed scans.

### How to check your CI Scan History

**Step 1.** Go to the CI section on the [Integrations page](https://app.aikido.dev/settings/integrations?regionRedirect=1) and enter the [GitHub](https://app.aikido.dev/settings/integrations/github/checks?regionRedirect=1)/[Azure](https://app.aikido.dev/settings/integrations/azure-devops/checks?regionRedirect=1) CI dashboard **OR** - if you are running your CI via code - go to the [CI Settings Page](https://app.aikido.dev/settings/integrations/continuous-integration?regionRedirect=1).

**Step 2.** Click on "CI Scan History" located at the top right of the page.

![GitHub CI dashboard showing repository count and a button for CI scan history.](https://help.aikido.dev/_assets/dbc63b18bc8f/ucarecdn-65a20f5b-7a38-455b-b76c-6b4b34b37c04.png)

**Step 3.** Review the overview page to see all previous CI scans, including their status, newly introduced issues, and resolved issues.

![CI scan history table showing pull requests, issue counts, scan dates, and gate statuses.](https://help.aikido.dev/_assets/04c466d2b44d/ucarecdn-8753a53f-765d-4154-a02d-67cdd9eaaa12.png)

**Step 4.** Click one of the PRs to get a full overview of the executed scan.

![CI check failed: 2 secrets exposed, 1 vulnerability solved in code review.](https://help.aikido.dev/_assets/267fbbd8dcd1/ucarecdn-85f48f63-1982-45f4-90ce-d74c5b1d88d1.png)

### Filter by scan date

You can filter the CI scan history to a specific date by adding a `scan_date` query parameter to the URL:

```
https://app.aikido.dev/settings/integrations/ci/checks/scans?scan_date=2026-05-10
```

Use the `YYYY-MM-DD` format. This is handy when you need to pull up scans from a particular day during an audit or compliance review, such as when you need to show what ran on a specific release date or during a past incident.
