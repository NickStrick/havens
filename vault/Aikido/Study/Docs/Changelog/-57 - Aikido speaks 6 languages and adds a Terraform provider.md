---
title: "-57 - Aikido speaks 6 languages and adds a Terraform provider"
source: https://help.aikido.dev/changelog/q4-2026/57-aikido-speaks-5-languages-and-adds-a-terraform-provider
section: Changelog
fetched: 2026-11-28
generated: ingest_docs
---
# #57 - Aikido speaks 6 languages and adds a Terraform provider

### Features

- [Aikido, now in 6 languages](https://help.aikido.dev/getting-started/setting-up-your-account/change-language.md) - Spanish, Portuguese, Japanese, French, Turkish and German are live across the platform, so every team can work with security in their own language.
- [Terraform Provider](https://help.aikido.dev/miscellaneous-integrations/aikido-terraform-provider.md) - Manage repositories, AutoFix, PR checks, teams, and permissions as code, and roll out Aikido at scale without clicking through the UI.

### **Aikido Intel - Malware & Vulnerability Database**

Our research team has discovered over [#274 new vulnerabilities](https://intel.aikido.dev) over the last two weeks!

We introduced [Aikido Altar](https://www.aikido.dev/blog/aikido-altar-open-weight-ai-sovereign-security), our first open-weight security model, which powers air-gapped, on-prem pentesting with Aikido Machine so your code never leaves your infrastructure.

We also joined [OpenJS's Security Stewardship Program](https://www.aikido.dev/blog/aikido-openjs-ssp-node-security) as an inaugural partner, funding bug bounties and maintainer support for Node.js.

### Improvements

- General - [Automated monthly credit top-ups](https://help.aikido.dev/miscellaneous-info/wallet-and-credits.md#automatic-top-ups)
- Code Quality
  - [Code-coverage now available on GitLab, BitBucket, Azure DevOps and custom integrations](https://help.aikido.dev/code-quality/code-coverage.md)
  - [Auto-close resolved code quality tickets](https://help.aikido.dev/code-quality/code-coverage/pr-gating-on-code-coverage.md)
- Pentest - [Retest with additional context](https://help.aikido.dev/pentests/coverage-and-findings/retest-pentest-findings.md)
- Device Protection - Add archived device status
- Zen Firewall - Agent releases for [Dotnet](https://github.com/AikidoSec/firewall-dotnet/releases), [Python](https://github.com/AikidoSec/firewall-python/releases), [PHP](https://github.com/AikidoSec/firewall-php/releases), [Golang](https://github.com/AikidoSec/firewall-go/releases) and [Node](https://github.com/AikidoSec/firewall-node/releases)
- IDE - New releases for [VSCode](https://marketplace.visualstudio.com/items?itemName=AikidoSecurity.aikido) and [Jetbrains](https://plugins.jetbrains.com/plugin/24993-aikido-security/versions/stable)
  - VSCode - [Secrets scanning now uses BetterLeaks](https://help.aikido.dev/ai-and-dev-tools/ide-plugins-overview/features/real-time-code-scanning-in-ide.md)
  - Jetbrains - [Multi project scanning support added](https://plugins.jetbrains.com/plugin/24993-aikido-security)
- MCP - New releases
  - [Added Devin MCP integration](https://help.aikido.dev/ai-and-dev-tools/aikido-mcp/devin-mcp.md)
  - [Ignore, unignore, snooze and unsnooze tools added](https://help.aikido.dev/ai-and-dev-tools/aikido-mcp/using-aikido-mcp.md#available-tools)
- [Aikido Intel](https://intel.aikido.dev/) - Now included in PR reviews
- API - [Get PR check detail](https://apidocs.aikido.dev/reference/getciscandetail)
- API - [Get Package health](https://apidocs.aikido.dev/reference/getpackagehealthbulk)
- API - [Remove a device from device protection](https://apidocs.aikido.dev/reference/removeendpointprotectiondevice)
- API - [Map teams to projects](https://apidocs.aikido.dev/reference/mapteamstoproject)
- API - [Get](https://apidocs.aikido.dev/reference/getcontainerautofixsettings) or [update](https://apidocs.aikido.dev/reference/updatecontainerautofixsettings) container AutoFix settings
- API - [List Zen user ips](https://apidocs.aikido.dev/reference/listzenusers)
- API - [Get EOL base data](https://apidocs.aikido.dev/reference/listeolruntimes)
