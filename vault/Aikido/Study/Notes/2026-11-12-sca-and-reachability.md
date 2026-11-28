---
date: 2026-11-12
topic: SCA and reachability, from "you have 400 CVEs" to "these 6 matter"
author: Mirelle Tidecall (Scholar)
sources:
  - https://help.aikido.dev/getting-started/reachability-analysis/introduction-to-reachability-analysis
  - https://help.aikido.dev/getting-started/reachability-analysis/reachability-engine-to-remove-false-positives
  - https://help.aikido.dev/code-scanning/scanning-practices/external-vulnerability-databases-used-in-our-sca-engine
  - https://help.aikido.dev/code-scanning/miscellaneous/use-epss-values-to-further-reduce-noise
  - https://help.aikido.dev/aikido-agent/cve-exploitability-analysis
  - https://help.aikido.dev/code-scanning/scanning-practices/scanning-dev-dependencies-for-cves
  - https://help.aikido.dev/autofix-and-remediation/scope/autofix-for-open-source-dependencies
---
# SCA and reachability: from "you have 400 CVEs" to "these 6 matter"

## Warm-up (answer out loud before reading on)
1. Your app uses a library that uses a library that has a CVE. Are you affected?
2. A CVE is rated High. Your only use of that package is in your test suite. How urgent is it?
3. What is the difference between "a CVE exists" and "a CVE is being exploited"?

## Where your notes already land well
- "Scans dependencies and transitive dependencies, like Russian dolls but with public code." Good picture. Keep it for buyer calls.
- "Feed: ignored, shows ignored based on reachability analysis." Correct. Findings with no path to the vulnerable code are downgraded or removed, and you can see why.
- "Spring framework, breaking changes, use Aikido library instead." Correct in spirit. AutoFix lists **Aikido Libraries** drop-in replacements as a third fix option next to upgrades.

> [!warning] Check these against the docs
> - **"Eliminates 85% of false-positive noise"** (your Snyk/Wiz objection answer). I could not find that number in the docs. They say "significant" or "substantial" noise reduction. Get the real figure from internal material or drop it.
> - **AutoFix "minimum non-breaking version bump".** Close, but the docs are more careful: AutoFix targets the minimum version that fixes the issue and prefers minor and patch bumps. It only proposes a major bump when no minor or patch fix exists. So "non-breaking" is the goal, not a promise.
> - **"Under 2 minutes later, Aikido posts a comment on the PR."** I could not find that timing in the docs either.

## 1. The concept in plain words
SCA (software composition analysis) lists every open-source package your code depends on, including the packages those packages pull in, and checks each one against vulnerability databases. A plain SCA tool stops there and hands you hundreds of CVEs. Aikido then asks: does your code ever actually call the vulnerable part? If not, the finding is downgraded or removed. That second question is reachability.

## 2. The technical detail

### Stage 1: Find the known vulnerabilities
Aikido's SCA engine pulls from **Aikido Intel** (its own feed, often before public disclosure), the **NVD**, the **GitHub Advisory Database**, and the Ubuntu, Debian, Alpine and Amazon Linux security feeds. Source: [External Vulnerability Databases](https://help.aikido.dev/code-scanning/scanning-practices/external-vulnerability-databases-used-in-our-sca-engine).

### Stage 2: Reachability, the graph
Aikido builds a lightweight graph of your project: functions, modules, imports and data flow. Each CVE is anchored to the vulnerable symbol (the specific function or class). Then it asks: **is there a path from a real entry point (an HTTP handler, a CLI command, a job) to that symbol?** No path means downgrade or remove. A clear path keeps the finding, and a developer can see the call path. Source: [Introduction to Reachability Analysis](https://help.aikido.dev/getting-started/reachability-analysis/introduction-to-reachability-analysis).

Three levels work together:
- **Dependency-level** (SCA): does the project ever call the vulnerable symbol?
- **Function-level** (SAST): can untrusted input reach a dangerous sink?
- **Contextual**: does this code run in production at all, or only in dev and build tools?

> [!tip]- Three examples straight from the docs
> - **Unused function.** CVE-2020-7774 only affects `setLocale`. Your code never calls `setLocale`, so you're not affected. Aikido downgrades it and keeps watching in case you start using it.
> - **Tooling only.** `minimatch` is vulnerable but only pulled in by `eslint` and `mocha`. They don't ship to production, so the issue is downgraded.
> - **Dead path.** `path-parse` has a CVE and is required by `pug`, but your app no longer uses `pug`. The CVE can be discarded.
>
> Source: [Reachability Analysis Examples](https://help.aikido.dev/getting-started/reachability-analysis/reachability-engine-to-remove-false-positives)

**The honest limit (say this, it builds trust):** the engine is conservative. It only marks code unreachable when it is confident. Reflection, dynamic imports and odd build steps can hide paths, and then Aikido keeps the finding rather than risk a false sense of security.

### Stage 3: Dev dependencies
By default Aikido does **not** report CVEs in dev-only dependencies, because they don't ship to production. It **always** scans them for malware. Dev dependency CVE scanning can be turned on per repo (JavaScript, Java, Python) for compliance or frameworks like SvelteKit. Source: [Scanning Dev Dependencies for CVEs](https://help.aikido.dev/code-scanning/scanning-practices/scanning-dev-dependencies-for-cves).

### Stage 4: Exploit intelligence, KEV and EPSS
- **CISA KEV** (always on): a CVE confirmed as actively exploited gets **+5** severity points.
- **Public proof-of-concept on GitHub** (always on): **+1** point.
- **EPSS** (off by default): the predicted chance of exploitation in the next 30 days. Admins can auto-ignore CVEs under 1% or downgrade low scores.
- EPSS never overrides KEV or a public PoC.

Source: [Exploit Intelligence with KEV and EPSS](https://help.aikido.dev/code-scanning/miscellaneous/use-epss-values-to-further-reduce-noise).

### Stage 5: CVE Exploitability Analysis (Aikido Agent)
On top of reachability, the Agent reads how a package is actually used in your code, or how a container runs, and decides whether the CVE is exploitable. It can downgrade, upgrade, snooze or ignore, each set to **Fully Automated** or **Human Approval**. It runs nightly, costs **1 Aikido credit per CVE**, has a daily spend limit (default 100), and needs an admin to switch it on. Source: [CVE Exploitability Analysis](https://help.aikido.dev/aikido-agent/cve-exploitability-analysis).

### Stage 6: Fix it, AutoFix
AutoFix opens a PR that upgrades to the **minimum version that fixes the issue**, preferring minor and patch bumps. Two strategies: **update the direct dependency** (default, the package manager resolves the sub-dependency) or **pin the vulnerable sub-dependency**. A third option is an Aikido Libraries drop-in replacement. Source: [AutoFix for Open Source Dependencies](https://help.aikido.dev/autofix-and-remediation/scope/autofix-for-open-source-dependencies).

## 3. In a demo (60 seconds)
1. Open the feed filtered to open-source dependencies. Say: "A traditional SCA tool would show you every one of these as a fire."
2. Open an ignored or downgraded finding. Show the reason. Say: "Your code never calls the vulnerable function. Aikido checked, so your developers don't have to."
3. Open a finding that stayed. Show the call path. Say: "This one is real. Here's exactly how a request reaches it."
4. Point at a KEV badge if there is one. Say: "And this is being exploited in the wild right now, so it jumps the queue."
5. Click AutoFix. Say: "Smallest safe upgrade, opened as a PR, so your tests run before anyone merges."

## 4. Analogy for a non-technical buyer
Your building has 400 doors, and the locksmith's list says 40 of their lock models have a known flaw. A plain scanner hands you the list of 40. Aikido walks the building and finds that 34 of those doors open onto a wall. Six lead to the street. Fix those six first, and the locksmith tells you which ones burglars are already trying.

## 5. Quiz
Take it in the Ellora inbox. Your answers are graded there and saved to Log/Answers/.

```form
title: Quiz
fields:
  - id: q1
    type: choice
    label: Aikido's reachability analysis asks one key question. Which?
    options: [Is the package popular, Is there a path from a real entry point to the vulnerable code, Is the CVE rated High or Critical, Is the package older than a year]
    answer: Is there a path from a real entry point to the vulnerable code
    explain: No path means the finding is downgraded or removed. A clear path keeps it.
  - id: q2
    type: choice
    label: A vulnerable package is only pulled in by your linter and test runner. What does Aikido do?
    options: [Raises it to Critical, Downgrades it because it doesn't ship to production, Deletes the package, Opens an AutoFix PR right away]
    answer: Downgrades it because it doesn't ship to production
    explain: The docs' minimatch example. Tooling-only usage isn't treated as production risk.
  - id: q3
    type: choice
    label: A CVE is on the CISA KEV catalog. What happens to its Aikido severity?
    options: [Plus 5 points, Plus 1 point, It is auto-ignored, Nothing unless EPSS is enabled]
    answer: Plus 5 points
    explain: KEV means confirmed active exploitation. It is always on and adds 5 points.
  - id: q4
    type: multi
    label: Which statements about CVE Exploitability Analysis are true? Pick two.
    options: [It costs 1 Aikido credit per CVE, It replaces reachability analysis, Each action can be Fully Automated or need Human Approval, It runs only when a developer opens a PR]
    answer: [It costs 1 Aikido credit per CVE, Each action can be Fully Automated or need Human Approval]
    explain: It complements reachability, runs nightly or on demand, and is credit-based.
  - id: q5
    type: choice
    label: The engine can't tell whether dynamic code calls a vulnerable function. What does it do?
    options: [Marks it unreachable to cut noise, Keeps the finding to avoid a false sense of security, Asks the developer by email, Skips the whole repository]
    answer: Keeps the finding to avoid a false sense of security
    explain: Reachability is a conservative under-approximation. When unsure, it keeps the finding.
  - id: q6
    type: choice
    label: "Review from 2026-11-11 (secrets): a leaked key was deleted in the next commit. What removes the risk?"
    options: [Deleting the line, Rotating or revoking the key, Marking the issue solved, A gitleaks:allow comment]
    answer: Rotating or revoking the key
    explain: The key stays in Git history. Only rotation kills the leaked copy.
  - id: q7
    type: choice
    label: "Review from 2026-11-08 (SAST): where does AI come in for SAST findings?"
    options: [It replaces the rule engine, At triage after detection, Only in the IDE, Nowhere]
    answer: At triage after detection
    explain: AutoTriage sits downstream of the scan and judges exploitability.
```
