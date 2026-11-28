---
title: "-52 - DSPM, Aikido Libraries and Repository Code Quality scans"
source: https://help.aikido.dev/changelog/q3-2026/52-dspm-aikido-libraries-and-repository-code-quality-scans
section: Changelog
fetched: 2026-11-28
generated: ingest_docs
---
# #52 - DSPM, Aikido Libraries and Repository Code Quality scans

### Features

- [Data Exposure Audit (DSPM)](https://help.aikido.dev/ai-code-analysis/what-is-dspm) - Track how sensitive data flows and where it gets exposed, read entirely from your code. No database connections, no data access to grant, just point it at your repo and fix the exposures at the source.
- [Aikido Libraries](https://help.aikido.dev/autofix-and-remediation/aikido-libraries-overview.md) - Fix open-source CVEs on the exact version you already run. No major-version bumps, no breaking changes, no refactor to schedule, only a PR you merge.
- [Code Quality Repository Scans](https://help.aikido.dev/code-quality/repository-scans.md) - Find code quality issues that already exist in your repositories. Use them to find and prioritize technical debt, then keep track of your results as your code evolves.

### **Aikido Intel - Malware & Vulnerability Database**

Our research team has discovered over [#298 new vulnerabilities](https://intel.aikido.dev) over the last two weeks!

We dug into [wp2shell](https://wp2shell.com/), the unauthenticated RCE in WordPress core, [read the story here](https://www.aikido.dev/blog/unauthenticated-rce-in-wordpress-wp2shell). Our Attack Surface scan detects it against your exposed assets automatically, so set it up to catch any unpatched WordPress in your estate

### Improvements

- General - [Aikido Inbox](https://help.aikido.dev/getting-started/core-functionalities/approval-inbox-for-ignored-issues.md): Admins can review ignore and snooze requests from their team
- Cloud - [Noise Reduction for Container Images](https://help.aikido.dev/container-image-scanning/cloud-provider-registries/only-scan-running-container-images.md)
- General - [Bitbucket server support for PR Checks](https://help.aikido.dev/pr-and-release-gating/bitbucket-pr-gating/bitbucket-ci-pr-gating-via-aikido-dashboard-with-a-workspace-access-token.md)
- Cloud - [K8s registry option for public image scanning](https://help.aikido.dev/container-image-scanning/container-image-scanning-overview.md)
- Pentest - Reduced [pricing](https://help.aikido.dev/pentests/pentest-pricing.md#pricing-guide) for tiny apps
- Code Quality - [PR/MR Gating by Severity](https://help.aikido.dev/code-quality/code-quality-setup.md)
- Code Quality - [Auto Resolve findings on GitHub](https://help.aikido.dev/code-quality/code-quality-overview.md)
- Code Quality - New rule: "Keep the diff minimal"
- Device Protection - [Support for Jetbrains](https://help.aikido.dev/aikido-device-protection/endpoint-protection.md)
- Zen Firewall - Agent releases for [PHP](https://github.com/AikidoSec/firewall-php/releases), [Ruby](https://github.com/AikidoSec/firewall-ruby/releases), [Golang](https://github.com/AikidoSec/firewall-go/releases) and [Node](https://github.com/AikidoSec/firewall-node/releases)
- IDE - New releases for [VSCode](https://marketplace.visualstudio.com/items?itemName=AikidoSecurity.aikido), [Jetbrains](https://plugins.jetbrains.com/plugin/24993-aikido-security/versions/stable), and [Visual Studio](https://marketplace.visualstudio.com/items?itemName=AikidoSecurity.aikido-visualstudio)
- Intel - [Health score for Maven ecosystem](https://intel.aikido.dev/packages?ecosystem=maven)
- Settings - [Bulk assignment of clouds to teams](https://help.aikido.dev/getting-started/manage-teams-and-applications/assigning-resources-to-teams.md#bulk-assignment)
