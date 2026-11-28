---
title: "Code Quality Overview"
source: https://help.aikido.dev/code-quality/code-quality-overview
section: Code Quality
fetched: 2026-11-28
generated: ingest_docs
---
# Code Quality Overview

- [Set Up PR Checks](https://help.aikido.dev/code-quality/code-quality-setup.md): Quality checks on new code: scan changed lines on every pull request.
- [Repository Scans](https://help.aikido.dev/code-quality/repository-scans.md): Quality checks on existing code: full-repo scores, findings, and hotspots.
- [Code Coverage](https://help.aikido.dev/code-quality/code-coverage.md): Upload coverage reports from CI, track coverage per repository and file, and fail pull requests below a threshold.
- [Add Custom Code Rules](https://help.aikido.dev/code-quality/add-custom-code-rules.md): Define team-specific checks beyond the defaults.
- [Add Extra Code Context](https://help.aikido.dev/code-quality/add-extra-code-context.md): Give Aikido background on your codebase and conventions.
- [Ignore Specific Lines](https://help.aikido.dev/code-quality/ignoring-specific-lines.md): Suppress findings on lines you've reviewed and accepted.

## What is Code Quality?

Code Quality helps you maintain high standards across the **new code** you ship and the **existing code** already in your repos.

It is the quality counterpart to [SAST](https://help.aikido.dev/code-scanning/scanning-practices/sast-by-aikido-supported-languages-and-security-focus.md): checks on new code as you add it, once you enable them. It does not replace [Deep Review](https://help.aikido.dev/deep-review/how-deep-review-works.md). Deep Review covers **both security and quality**, with context beyond the changed lines.

Aikido applies AI-powered checks against your team's enabled rules. Findings include plain-language explanations and fix guidance, so developers can act on them without being security experts.

[Video](https://vimeo.com/1216962299/632be548dc)

## How it works

Code Quality splits across these modes:

| Mode | What it covers |
| --- | --- |
| [**PR checks**](https://help.aikido.dev/code-quality/code-quality-setup.md) | **New code:** lines added or changed in a pull request |
| [**Repository scans**](https://help.aikido.dev/code-quality/repository-scans.md) | **Existing code:** the full codebase as it stands today |
| [**Code Coverage**](https://help.aikido.dev/code-quality/code-coverage.md) | **Test coverage:** reports uploaded from CI, with optional [PR gating](https://help.aikido.dev/code-quality/code-coverage/pr-gating-on-code-coverage.md) on a minimum percentage |

Use either quality mode on its own, or both together. PR checks stop quality from getting worse; repository scans show you what's already there and where to focus cleanup. Add [Code Coverage](https://help.aikido.dev/code-quality/code-coverage.md) to see how much of that code your tests actually exercise, and [fail pull requests](https://help.aikido.dev/code-quality/code-coverage/pr-gating-on-code-coverage.md) that fall short of a coverage threshold.

### PR checks for new code

On every pull request, Aikido scans only the lines you changed and leaves inline comments (or fails the gate, if you configure it that way). This catches regressions before they merge and keeps new contributions aligned with your standards.

See [Set Up PR Checks](https://help.aikido.dev/code-quality/code-quality-setup.md) for the full setup flow.

### Repository scans for existing code

A full-codebase scan scores each repository across four quality categories, lists every open finding in code that's already merged, and highlights hotspots where high churn meets low quality.

See [Repository Scans](https://help.aikido.dev/code-quality/repository-scans.md) for setup, pricing, and how to read results.

## Use cases

- **Guard new code at review time:** PR checks on changed lines, with optional gate failures
- **Understand existing code health:** Category scores across the full codebase per repository
- **Prioritize legacy cleanup:** Scatter plot hotspots where frequently changed files carry the most debt
- **Enforce team standards:** Custom rules and code context tailored to your conventions
- **Cover both layers:** PR checks on every merge; repository scans with incremental rescans during your yearly subscription
- **Track test coverage:** Upload coverage from CI, see it per repository, file, and line, and fail pull requests below a threshold

## Supported languages

Code Quality supports a wide and growing set of languages and frameworks. Click below for the full list.

> **Note:** Don't see your language listed? Reach out in intercom. We can look at adding it.

### Supported languages

- ABAP (SAP)
- angular
- Ansible
- Apex (Salesforce)
- C/C++
- C#
- Clojure
- COBOL
- ColdFusion
- Dart
- Delphi
- Docker
- Elixir
- Erlang
- go
- Groovy
- Haskell
- Java
- JS
- JSON
- Julia
- Kotlin
- Kubernetes / Helm charts
- Lua
- MySQL
- OCaml
- OpenEdge
- Pascal
- perl
- PHP
- PL/SQL
- PowerShell
- PY
- R
- react
- Ruby
- Rust
- Scala
- shell
- Solidity
- SQL
- svelte
- Swift/Objective-C
- Terraform
- TS
- Visual Basic
- vue
- YAML
- Zig

For ignoring findings via `.aikido` configuration files in your repository, see [Ignore via Code with Aikido Files](https://help.aikido.dev/code-scanning/scanning-practices/ignore-via-code-with-aikido-files.md).
