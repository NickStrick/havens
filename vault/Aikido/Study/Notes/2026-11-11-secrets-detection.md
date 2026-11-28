---
date: 2026-11-11
topic: Secrets detection in Aikido, from finding a key to proving it is dead
author: Mirelle Tidecall (Scholar)
sources:
  - https://help.aikido.dev/code-scanning/scanning-practices/live-secret-detection
  - https://help.aikido.dev/aikido-agent/secrets-autotriage
  - https://help.aikido.dev/code-scanning/scanning-practices/denoise-via-secret-keyword-filter
  - https://help.aikido.dev/code-scanning/scanning-practices/ignoring-secrets-via-code-comments
  - https://help.aikido.dev/ai-and-dev-tools/aikido-secrets-pre-commit-hook
  - https://help.aikido.dev/getting-started/core-functionalities/resolving-malware-and-leaked-secret-issues
---
# Secrets detection: finding a key, and proving it is dead

## Warm-up (answer out loud before reading on)
1. A developer pushed an API key, noticed, and deleted the line in the next commit. Is the risk gone?
2. A scanner finds 40 strings that look like keys. How would you decide which 3 matter?
3. Where in a developer's day would you rather catch a secret: in the IDE, at commit, or in the PR? Why?

## Where your notes already land well
Your interview notes nail the two ideas that matter most:
- "Secrets show up in the history of your source code." Correct. The docs say a secret can stay in Git history forever, even after you remove it from the latest commit.
- "Good secrets detection tests if the keys found are valid." Correct. That is Aikido's Live Secret Detection, below.
- "Detect on commits or new pull requests, or IDE." Correct. The docs name the same three points: IDE, pre-commit and PR gating.

> [!warning] Check these against the docs
> - **"Don't have English words in them."** I could not find this rule in the docs. They describe filtering test files, mock data, placeholders and example values. Keep the idea in plain words ("it filters out placeholders and examples") rather than naming a specific heuristic.
> - **Secrets AutoTriage is plan-gated and off by default.** It is only on Pro and Advanced plans, and a workspace admin has to switch it on. Don't promise it on a Free or Basic demo.

## 1. The concept in plain words
A secret is anything that grants access: an API key, a token, a password. Once it is committed, it lives in Git history even if someone deletes the line later. Aikido finds these strings, throws out the fake ones, checks whether the real ones still work, and ranks them by how much damage they could do. The fix is never "delete the line". The fix is to rotate the key so the leaked copy stops working.

## 2. The technical detail

### Stage 1: Detect
Aikido scans code with a modified version of **Gitleaks**, an open-source secrets scanner. That is why the code comment to mark a line as safe is `gitleaks:allow`. Source: [Ignoring secrets via code comments](https://help.aikido.dev/code-scanning/scanning-practices/ignoring-secrets-via-code-comments).

### Stage 2: Filter the noise
Before a finding reaches the feed, Aikido drops matches that only look like secrets:
- test files, mock data and example configurations
- placeholder and example values that share a real key's format
- lines with a workspace **Secret Keyword Filter** match (plain string match, at least 5 characters, case-sensitive, skips the whole line)
- lines marked `gitleaks:allow`, and paths excluded in an `.aikido` file

Sources: [Secrets AutoTriage](https://help.aikido.dev/aikido-agent/secrets-autotriage), [Denoise via Secret Keyword Filter](https://help.aikido.dev/code-scanning/scanning-practices/denoise-via-secret-keyword-filter).

> [!tip]- Why the keyword filter needs care
> It skips the entire line. A broad keyword like `token` or `secret` could hide a real key on the same line. Good keywords are specific: `EXAMPLE_SENDGRID_KEY`, `dummyStripeSecret`.

### Stage 3: Verify it is live
**Live Secret Detection** sends the secret to a secure endpoint to check whether it still works. Then it checks the permissions:
- expired or rotated: severity goes down
- read-only scope: lower priority
- write or delete scope: severity goes up, act now

A customer may see Aikido IP addresses in their logs from these checks. The docs list them, so you can answer that question on a call. Source: [Live Secret Detection](https://help.aikido.dev/code-scanning/scanning-practices/live-secret-detection).

### Stage 4: AutoTriage (Pro and Advanced)
**Secrets AutoTriage** is not a scanner. It sits after the scan, uses the rules and validity checks above, and for ambiguous cases reads the surrounding code to decide "real secret or placeholder". Every verdict is logged as Upgraded, Downgraded, Auto-ignored or Neutral in the Secrets Triage History. Source: [Secrets AutoTriage](https://help.aikido.dev/aikido-agent/secrets-autotriage).

### Stage 5: Catch it earlier
Three places to stop a secret before production: the **IDE plugin**, the **pre-commit hook** (blocks the commit locally, one click from the IDE's Expansion Packs) and **PR gating**. Source: [Secrets Pre-Commit Hook](https://help.aikido.dev/ai-and-dev-tools/aikido-secrets-pre-commit-hook).

### Stage 6: Resolve it the right way
Leaked secrets are closed by hand with **Mark as solved**, because rotation happens in an outside system Aikido can't fully verify. Before marking solved:
1. Revoke or rotate the secret.
2. Confirm the old one no longer works.
3. Check nothing still depends on it.

"Solved" does not mean the secret left Git history. It means the leaked copy is dead. Source: [Resolving Malware and Leaked Secret Issues](https://help.aikido.dev/getting-started/core-functionalities/resolving-malware-and-leaked-secret-issues).

## 3. In a demo (60 seconds)
1. Open the feed and filter to secrets. Point at one finding marked active with write scope. Say: "This key still works and can write. That's why it's at the top."
2. Show a downgraded one. Say: "Same format, but it's been rotated. Aikido checked it live, so it's not stealing your attention."
3. Open the finding and show the commit. Say: "Deleting the line doesn't fix this. It's in history forever. Rotate it, then mark it solved."
4. Close with prevention: "Your devs can get the pre-commit hook in one click from the IDE, so this never reaches the repo again."

## 4. Analogy for a non-technical buyer
A leaked key is a house key left under the doormat in a photo you posted online. Taking the photo down doesn't help. Anyone could have copied the key. You change the lock. Aikido finds the photos, tells you which keys still open a door and which doors matter most, and helps you stop posting new photos.

## 5. Quiz
Take it in the Ellora inbox. Your answers are graded there and saved to Log/Answers/.

```form
title: Quiz
fields:
  - id: q1
    type: choice
    label: A developer deletes a leaked API key in the next commit. What actually removes the risk?
    options: [Deleting the line, Rotating or revoking the key, Marking the issue as solved, Adding gitleaks:allow]
    answer: Rotating or revoking the key
    explain: The key stays in Git history. Only rotation makes the leaked copy useless.
  - id: q2
    type: choice
    label: Which open-source scanner does Aikido's secrets detection build on?
    options: [Semgrep, Gitleaks, TruffleHog, Trivy]
    answer: Gitleaks
    explain: Aikido uses a modified Gitleaks, which is why the ignore comment is gitleaks:allow.
  - id: q3
    type: choice
    label: Live Secret Detection finds an active key with write and delete scope. What happens to its severity?
    options: [It goes down, It stays the same, It goes up, The finding is auto-ignored]
    answer: It goes up
    explain: Active secrets with write or delete scope are upgraded for immediate action.
  - id: q4
    type: multi
    label: Which statements about Secrets AutoTriage are true? Pick two.
    options: [It is a new scanner, It is off by default and needs a workspace admin, It is only on Pro and Advanced plans, It removes secrets from Git history]
    answer: [It is off by default and needs a workspace admin, It is only on Pro and Advanced plans]
    explain: AutoTriage sits after the scan. It filters and ranks findings; it never rewrites history.
  - id: q5
    type: choice
    label: A customer wants to silence the same fake key used in 30 repositories. What fits best?
    options: [A gitleaks:allow comment on every line, A workspace Secret Keyword Filter with a specific keyword, Ignoring each issue in the UI, Turning off secrets scanning]
    answer: A workspace Secret Keyword Filter with a specific keyword
    explain: The keyword filter is for repeated, workspace-wide false positives. Comments suit a single line.
  - id: q6
    type: choice
    label: "Review from 2026-11-08 (SAST): what is SAST AutoTriage?"
    options: [A faster SAST engine, A step after the scan that judges exploitability and severity, An AI model that finds new vulnerabilities, A CI gate]
    answer: A step after the scan that judges exploitability and severity
    explain: AutoTriage is not a scanner. Detection comes from rules and engines; triage comes after.
  - id: q7
    type: text
    label: "Review from 2026-11-08 (SAST): in one or two words, what question does Aikido's SAST ask that a traditional scanner often doesn't?"
    answer: [reachability, can an attacker reach it, is it reachable, reachable, exploitability]
    explain: Whether an attacker can actually reach the flagged code.
```
