---
title: "Setup Checklist for Your First Week"
source: https://help.aikido.dev/getting-started/first-week-setup-checklist
section: Getting started
fetched: 2026-11-28
generated: ingest_docs
---
# Setup Checklist for Your First Week

Your first week with Aikido should answer two questions:

- Is Aikido scanning the code, containers, cloud, and apps that matter most to you?
- Do the right people see findings and fixes without extra effort?

You don't need to configure everything on day one. Connect your core assets, turn on alerts and automated fixes, and expand from there.

> **Note:** Your plan may not include every feature listed here. If a page mentions something you can't see in your workspace, check your plan or ask in the in-app chat.

## Suggested first-week plan

Work through these in the suggested order. Most steps take under an hour.

1. **Connect your repositories and turn on PR gating.** Start with [Connect Your Source Code](https://help.aikido.dev/code-scanning/connect-your-source-code.md) and connect your most active repositories first. Then set up [pull request (PR) gating](https://help.aikido.dev/pr-and-release-gating/aikido-ci-gating-functionality.md), which checks pull requests so new issues are caught before they merge.
2. **Turn on AutoFix.** Follow [Setting up AutoFix](https://help.aikido.dev/autofix-and-remediation/configure.md) so Aikido can open pull requests that fix issues for you, and create your first one manually. Read the [AutoFix Overview](https://help.aikido.dev/autofix-and-remediation/overview-aikido-autofix.md) first to see which issue types are covered.
3. **Connect Slack or Microsoft Teams.** Set up [Slack notifications](https://help.aikido.dev/getting-started/chat-and-alerts/slack-notifications.md) or [Microsoft Teams notifications](https://help.aikido.dev/getting-started/chat-and-alerts/ms-teams-notifications.md), then create an alert for the severity levels and issue types your team needs to hear about.
4. **Add container scanning.** If you ship container images, read the [Container Image Scanning Overview](https://help.aikido.dev/container-image-scanning/container-image-scanning-overview.md) and connect your registry.
5. **Connect your cloud.** Use [Connect Your Cloud](https://help.aikido.dev/cloud-scanning/connect-your-cloud.md) for AWS, Azure, or Google Cloud, so Aikido can check your cloud configuration.
6. **Scan your front end and attack surface.** Run a [Quick Scan](https://help.aikido.dev/dast-surface-monitoring/front-end-scanning/scan-front-end-app-domains-with-aikido.md) on your app's domain. Then turn on [Attack Surface Monitoring](https://help.aikido.dev/dast-surface-monitoring/attack-surface-scanning.md) by adding your domain and selecting **Attack Surface Scan**, so you can see what is exposed to the internet.
7. **Install Device Protection.** Roll out [Device Protection](https://help.aikido.dev/aikido-device-protection/endpoint-protection.md) on developer machines to block malicious packages before they are installed. Start with a few devices, then expand.

## Setup checklist

Tick these off as you go. When every box is checked, your core setup is done.

### Code and pull requests

- [ ]  Connected your Git provider and your [main repositories](https://help.aikido.dev/code-scanning/connect-your-source-code.md)
- [ ]  First scan finished and results appear in the Feed
- [ ]  [PR gating](https://help.aikido.dev/pr-and-release-gating/aikido-ci-gating-functionality.md) is on for at least one repository
- [ ]  [AutoFix](https://help.aikido.dev/autofix-and-remediation/configure.md) is enabled and you have manually created your first AutoFix pull request

### Alerts and access

- [ ]  [Slack](https://help.aikido.dev/getting-started/chat-and-alerts/slack-notifications.md) or [Microsoft Teams](https://help.aikido.dev/getting-started/chat-and-alerts/ms-teams-notifications.md) is connected and a test alert arrived
- [ ]  [Teammates are invited](https://help.aikido.dev/getting-started/automated-user-management/inviting-users-to-aikido.md) with the right [roles](https://help.aikido.dev/getting-started/automated-user-management/setting-roles-and-permissions.md)

### Runtime and infrastructure

- [ ]  [Container registry](https://help.aikido.dev/container-image-scanning/container-image-scanning-overview.md) connected and images scanned
- [ ]  [Cloud account](https://help.aikido.dev/cloud-scanning/connect-your-cloud.md) connected and first scan finished
- [ ]  Front-end [Quick Scan](https://help.aikido.dev/dast-surface-monitoring/front-end-scanning/scan-front-end-app-domains-with-aikido.md) run on your main domain
- [ ]  [Attack Surface Monitoring](https://help.aikido.dev/dast-surface-monitoring/attack-surface-scanning.md) is on

### Developer machines

- [ ]  [Device Protection](https://help.aikido.dev/aikido-device-protection/endpoint-protection.md) installed on a first group of devices

## Check that it is working

After your first week, review these questions with your team.

| Area | Check |
| --- | --- |
| Coverage | Have you connected all of the repositories, images, cloud accounts, and domains you care about? |
| Signal | Are the findings in your Feed relevant, and do you know what to fix first? |
| Speed | Are PR checks catching issues before merge, and are AutoFix pull requests getting reviewed? |
| Visibility | Do the right people see new findings in Slack or Teams without checking the Aikido app? |
| Exposure | Did the Quick Scan or Attack Surface Monitoring show anything you did not know about? |
| Developers | Is Device Protection running on the devices you expected, and is it staying out of the way? |

## Add more after the basics

Once the basics are running, these are the most common additions:

- **Route findings to owners.** Group repositories and cloud resources into teams, then assign the relevant users the **Team-Only** role and add them to those teams so each team only sees what it owns. Default users and admins retain workspace-wide access. See [Managing User Access with Teams](https://help.aikido.dev/getting-started/manage-teams-and-applications/managing-user-access-with-teams.md) and [Setting Roles and Permissions](https://help.aikido.dev/getting-started/automated-user-management/setting-roles-and-permissions.md).
- **Connect your task tracker.** Send findings to Jira, Linear, or another tool through [Task Management Tools](https://help.aikido.dev/getting-started/task-management-systems.md).
- **Cut noise.** Use [Reachability Analysis](https://help.aikido.dev/getting-started/reachability-analysis.md) to focus on vulnerabilities your code can actually reach.
- **Shift left.** Add [IDE plugins](https://help.aikido.dev/ai-and-dev-tools/ide-plugins-overview.md) to your integrated development environment (IDE) so developers see issues while they write code.
- **Go deeper.** Try [Aikido Pentest](https://help.aikido.dev/pentests/aikido-pentest.md) or an [AI Scans](https://help.aikido.dev/ai-scans/ai-code-audit-overview.md) code scan when you want more depth on a critical app.

## Getting help

You can reach the Aikido team in three ways:

- **In-app chat.** Best for fast setup and troubleshooting questions.
- **Slack or Microsoft Teams.** Good for shared communication with your whole team.
- **Documentation.** Use the docs to go deeper on setup, product behavior, and troubleshooting.
