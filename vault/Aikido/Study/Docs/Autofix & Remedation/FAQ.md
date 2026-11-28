---
title: "FAQ"
source: https://help.aikido.dev/autofix-and-remediation/faq
section: Autofix & Remedation
fetched: 2026-11-28
generated: ingest_docs
---
# FAQ

Frequently asked questions about Aikido AutoFix.

## Pages in this section

- [Assigning Default Reviewers for AutoFix PRs](https://help.aikido.dev/autofix-and-remediation/faq/assigning-default-reviewers-for-autofix-prs.md): Aikido doesn't currently support configuring default reviewers for AutoFix pull requests.
- [Version difference in UI vs PR](https://help.aikido.dev/autofix-and-remediation/faq/version-difference-in-ui-vs-pr.md): It is exepected that there can be slights differences in version between the AutoFix UI and AutoFix Pull Request.
- [Node - "peer" field changes](https://help.aikido.dev/autofix-and-remediation/faq/node-peer-field-changes.md): The default settings for the "peer" field in package-lock.json files depend on the version of node & npm you're using.
- [NPM, PNPM, Yarn, Bun - corrupt lockfile](https://help.aikido.dev/autofix-and-remediation/faq/npm-corrupt-lockfile.md): A corrupt lockfile is most commonly caused by a mismatch in node, npm, pnpm, yarn or bun versions between your project and AutoFix.
- [UV - version mismatch](https://help.aikido.dev/autofix-and-remediation/faq/uv-version-mismatch.md): AutoFix uses UV version 0.11.19 when required-version is not set in your pyproject.toml.
- [Composer - plugin-api-version changes](https://help.aikido.dev/autofix-and-remediation/faq/composer-plugin-api-version-changes.md): By default AutoFix is using Composer 2.6, when you're using a different composer version this can lead to unwanted updates of the plugin-api-version field in…
- [Gradle - Jacoco version changes](https://help.aikido.dev/autofix-and-remediation/faq/gradle-jacoco-version-changes.md): TL;DR Make sure to commit gradlew to your repository for AutoFix to use the correct Gradle version.
- [Gradle - unsupported class file](https://help.aikido.dev/autofix-and-remediation/faq/gradle-unsupported-class-file.md): When the Java toolchain version is not defined in the build.gradle, AutoFix might use the wrong Java version resulting in the following error: This error can…
- [Ruby / Bundler version](https://help.aikido.dev/autofix-and-remediation/faq/ruby-bundler-version.md): AutoFix uses the Ruby & Bundler versions defined in the Gemfile.
- [AutoFix Commit Git User](https://help.aikido.dev/autofix-and-remediation/faq/autofix-commit-git-user.md): When AutoFix creates a commit, it uses the following email address: Github: 119856028+aikido-autofix[bot]@users.noreply.github.com Bitbucket Cloud:…
- [Lockfile-only updates](https://help.aikido.dev/autofix-and-remediation/faq/lockfile-only-updates.md): AutoFix makes the smallest changes required to update dependencies.
- [Why does AutoFix close PRs?](https://help.aikido.dev/autofix-and-remediation/faq/why-does-autofix-close-prs.md): We believe that having a pile of open Pull Request with overlapping dependency fixes is not helping you fix your dependency issues.
