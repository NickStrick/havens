---
title: "-54 - Device Protection for Linux and VM Scanning for Google Cloud"
source: https://help.aikido.dev/changelog/q3-2026/54-device-protection-for-linux-and-vm-scanning-for-google-cloud
section: Changelog
fetched: 2026-11-28
generated: ingest_docs
---
# #54 - Device Protection for Linux and VM Scanning for Google Cloud

### Features

- [Device Protection for Linux](https://help.aikido.dev/aikido-device-protection/deploying-aikido-endpoint/device-protection-mdm-guides/linux/install-device-protection-for-linux.md) - block malware at install time on Linux desktops and servers, now in beta. Ships as `.deb` and `.rpm`
- [GCP VM Scanning](https://help.aikido.dev/virtual-machine-scanning/gcp-virtual-machine-scanning-configuration.md) - Google Cloud VMs are now live for everyone. Agentless set-up, no SSH keys or agents. AWS, Azure and GCP all covered.

### **Aikido Intel - Malware & Vulnerability Database**

Our research team has discovered over [#371 new vulnerabilities](https://intel.aikido.dev) over the last two weeks!

[We burned 11.7bn tokens for you, just to find the best cyber AI model](https://www.aikido.dev/blog/ai-model-benchmarks-aug-21-2026). We gave 10 models 32 fresh CVEs to rediscover, three passes each, and open weights just beat the public frontier.

But Aikido still does it better: [we put Code Security Audit head to head with Claude Security on Mythos](https://www.aikido.dev/blog/aikido-finds-more-vulnerabilities-claude-security-mythos). 68 of 89 vulns found vs 60, at $75 vs $157. The harness beats the model.

### Improvements

- General - [Request to ignore issue on PR/MR with admin approval](https://help.aikido.dev/getting-started/core-functionalities/approval-inbox-for-ignored-issues.md)
- General - [Ignore license issues by path](https://help.aikido.dev/getting-started/core-functionalities/ignore-issues-to-remove-issues-from-main-feed.md)
- CVE Exploitability - [Support for containers](https://help.aikido.dev/aikido-agent/cve-exploitability-analysis.md)
- Reports - [OSCAL FedRAMP DAST report](https://help.aikido.dev/compliance-and-reporting/reports/oscal-fedramp-dast-report.md)
- Package Health - Support for [Nuget](https://intel.aikido.dev/packages?ecosystem=nuget) and [Jetbrains](https://intel.aikido.dev/packages?ecosystem=jetbrains)
- Zen Firewall - Agent releases for [Dotnet](https://github.com/AikidoSec/firewall-dotnet/releases), [Java](https://github.com/AikidoSec/firewall-java/releases), [PHP](https://github.com/AikidoSec/firewall-php/releases), [Ruby](https://github.com/AikidoSec/firewall-ruby/releases), [Golang](https://github.com/AikidoSec/firewall-go/releases) and [Node](https://github.com/AikidoSec/firewall-node/releases)
- IDE - New release for [VSCode](https://marketplace.visualstudio.com/items?itemName=AikidoSecurity.aikido)
- API - [Bulk update Github PR configuration](https://apidocs.aikido.dev/reference/saveprchecksconfigurationforallrepos)
- API - [Request a hardened container image](https://apidocs.aikido.dev/reference/requestcontainerimage)
- API - [List full repository code quality findings](https://apidocs.aikido.dev/reference/listcodequalityfullrepofindings)
