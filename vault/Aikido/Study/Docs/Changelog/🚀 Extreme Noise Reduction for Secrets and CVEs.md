---
title: "🚀 Extreme Noise Reduction for Secrets and CVEs"
source: https://help.aikido.dev/changelog/q3-2026/new-extreme-noise-reduction-for-secrets-and-cves
section: Changelog
fetched: 2026-11-28
generated: ingest_docs
---
# 🚀 Extreme Noise Reduction for Secrets and CVEs

Aikido’s secrets detection and dependency engine now have LLM agents that use reasoning to identify truly exploitable issues.

- **Secrets AutoTriage** helps determine whether a detected value is likely a real credential and whether it creates actionable risk.
- **CVE Exploitability Analysis** determines whether a CVE is likely exploitable in your codebase and how urgently it should be addressed. From there, it can act on its own: upgrading, downgrading, snoozing, or ignoring findings automatically based on rules you control.

  Each run is logged, so you can see what was analyzed and what actions the agent took.

**Why it matters**

- **Verification on top of detection**: LLM agents assess open-source dependency CVEs and leaked secrets against your codebase to see what is actually exploitable.
- **Smarter prioritization**: findings can be escalated *or* deprioritized based on real-world risk (e.g., live/high-scope secrets, practically exploitable reachable CVEs).
- **Short rationale included**: each outcome includes an explanation so teams can review and override when needed.

**How these fits into Aikido**

- **Secrets AutoTriage**: runs after entropy detection, determining whether a discovered secret is a real, exposed value and the riskiness. Most findings are handled by defined rules, but in ambiguous cases the surrounding code is used to determine what the credential is for, its liveness, and scope.
- **CVE Exploitability Analysis**: adds LLM reasoning based on how your code uses the package, then it can upgrade, deprioritize, or snooze/ignore the CVE automatically based on the codebase-aware findings.

→ [Read more about Secrets AutoTriage](https://help.aikido.dev/aikido-agent/secrets-autotriage.md)

→ [Read more about CVE Exploitability Analysis](https://help.aikido.dev/aikido-agent/cve-exploitability-analysis.md)
