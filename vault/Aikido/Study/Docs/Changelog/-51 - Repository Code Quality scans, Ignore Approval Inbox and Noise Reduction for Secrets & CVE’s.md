---
title: "-51 - Repository Code Quality scans, Ignore Approval Inbox and Noise Reduction for Secrets & CVE’s"
source: https://help.aikido.dev/changelog/q3-2026/51-repository-code-quality-scans-ignore-approval-inbox-and-noise-reduction-for-secrets-and-cves
section: Changelog
fetched: 2026-11-28
generated: ingest_docs
---
# #51 - Repository Code Quality scans, Ignore Approval Inbox and Noise Reduction for Secrets & CVE’s

### Features

- [Code Quality Repository Scan (**early access**)](https://help.aikido.dev/code-quality/repository-scans.md) - Scan your whole codebase for quality issues, not just new PRs, monitor trends and spot the hotspots worth refactoring first
- [Approval Inbox for Ignores](https://help.aikido.dev/getting-started/core-functionalities/approval-inbox-for-ignored-issues.md) - Route every ignore request through one inbox for admin sign-off, so nothing leaves your feed without a decision.
- [Noise Reduction for Secrets & CVE’s](https://help.aikido.dev/changelog/q3-2026/new-extreme-noise-reduction-for-secrets-and-cves.md) - New AI layer on top of your rules checks each secret and CVE against your code to flag what's truly exploitable and quiet what isn't

### **Aikido Intel - Malware & Vulnerability Database**

Our research team has discovered over [#245 new vulnerabilities](https://intel.aikido.dev) over the last two weeks! Watch the live feed → [intel.aikido.dev](http://intel.aikido.dev)

### Improvements

- General - [New Dashboard for all users](https://app.aikido.dev/dashboard?regionRedirect=1)
- Source Code - [Azure DevOps Self-Managed Server](https://help.aikido.dev/code-scanning/connect-your-source-code/connect-azure-devops-self-managed-server.md) support
- Integrations - Added ticket support for [Github Server](https://help.aikido.dev/getting-started/task-management-systems/all-supported-task-trackers/github-issues.md) and [Azure DevOps](https://help.aikido.dev/getting-started/task-management-systems/all-supported-task-trackers/azure-devops-boards.md)
- Cloud
  - [Added Render cloud misconfiguration scanning](https://help.aikido.dev/cloud-scanning/connect-your-cloud/connect-render-account.md#log-into-your-render-account)
  - [K8s namespaces added to container labels](https://help.aikido.dev/getting-started/manage-teams-and-applications/add-labels-to-resources.md#automatic-labels-from-workloads)
  - [Terraform module for GCP project/organization onboarding](https://help.aikido.dev/cloud-scanning/connect-your-cloud/gcp/connect-google-cloud-organization.md#cloud-purpose-determination)
- Device Protection
  - [Disable protection for up to 1 hour](https://help.aikido.dev/aikido-device-protection/deploying-aikido-endpoint/connecting-and-managing-devices.md#pausing-protection-on-a-device)
  - [Added PHP composer support](https://help.aikido.dev/aikido-device-protection/miscellaneous-aikido-endpoint/supported-ecosystems.md)
- Registry Proxy - [Support for Google Cloud Artifact](https://help.aikido.dev/miscellaneous-integrations/private-registries/gcp-artifact-registry.md)
- Zen Firewall - Agent releases for [Java](https://github.com/AikidoSec/firewall-java/releases), [Python](https://github.com/AikidoSec/firewall-python/releases), [Ruby](https://github.com/AikidoSec/firewall-ruby/releases), [Golang](https://github.com/AikidoSec/firewall-go/releases) and [Node](https://github.com/AikidoSec/firewall-node/releases)
  - Node - [Support for ElysiaJS](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/elysiajs.md)
- IDE - New releases for [VSCode](https://marketplace.visualstudio.com/items?itemName=AikidoSecurity.aikido), and [Jetbrains](https://plugins.jetbrains.com/plugin/24993-aikido-security/versions/stable)
  - [Added Jetbrains CLion](https://help.aikido.dev/ai-and-dev-tools/ide-plugins-overview/jetbrains-ide-plugins.md)
- API - [List snooze and ignored issues from PR](https://apidocs.aikido.dev/reference/listciscanissueactions)
- API - [Get Device Protection SBOM](https://apidocs.aikido.dev/reference/listendpointprotectioninstalledpackages)
- API - [Get SLA settings](https://apidocs.aikido.dev/reference/getslasettings)
- API - [List AutoFix history](https://apidocs.aikido.dev/reference/listautofixhistory)
- API - [GDPR report](https://apidocs.aikido.dev/reference/getgdprcomplianceoverview)
- API - [Get](https://apidocs.aikido.dev/reference/getcontainerrepo), [Add](https://apidocs.aikido.dev/reference/addcontainerlabel), [Update](https://apidocs.aikido.dev/reference/updatecontainerlabel), [Remove](https://apidocs.aikido.dev/reference/removecontainerlabel) Container label
- API - [List repository PR configuration](https://apidocs.aikido.dev/reference/listprchecksconfigurations)
