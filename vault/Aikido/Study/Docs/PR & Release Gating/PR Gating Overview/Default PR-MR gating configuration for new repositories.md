---
title: "Default PR-MR gating configuration for new repositories"
source: https://help.aikido.dev/pr-and-release-gating/aikido-ci-gating-functionality/default-pr-mr-gating-configuration-for-new-repositories
section: PR & Release Gating
fetched: 2026-11-28
generated: ingest_docs
---
# Default PR/MR gating configuration for new repositories

If you frequently add repositories to Aikido, you can set a single default PR/MR gating configuration once, and Aikido will automatically apply it to every newly added repository in the future.

### Prerequisite

Make sure Aikido automatically **activates new repositories**.

If Aikido doesn’t activate the repository, it can’t apply the default configuration.

1. Go to [Repository Settings](https://app.aikido.dev/settings/integrations/repositories?regionRedirect=1).
2. Enable **Automatically activate new repos**.

Need the UI walkthrough? See [Ensuring Aikido Scans New Repositories](https://help.aikido.dev/code-scanning/miscellaneous/ensuring-aikido-scans-new-repositories.md).

### Steps

#### Step 1

**Go to the configuration page**

Open [Repositories](https://app.aikido.dev/repositories?regionRedirect=1) → [Pull/Merge Requests](https://app.aikido.dev/repositories/prs?regionRedirect=1) → `Manage PR/MR Checks`.

In the top-right, open `Actions` and select `Set Default for New Repos`.

#### Step 2

**Turn on auto-apply for new repositories**

Enable **Automatically activate scan configuration for new repos**.

This makes Aikido apply your default PR/MR gating settings to new repositories.

#### Step 3

**Choose the default settings**

Set the configuration you want Aikido to apply by default.

This includes:

- Which scans run on PRs/MRs
- The failure threshold or **Always Pass**
- When comments are added

#### Step 4

**Save your settings**

Click **Save Settings**.

Going forward repositories that are added will have this new configuration applied.

Existing repositories will not be affected by this change.
