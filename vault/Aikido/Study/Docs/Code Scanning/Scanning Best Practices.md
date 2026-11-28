---
title: "Scanning Best Practices"
source: https://help.aikido.dev/code-scanning/scanning-practices
section: Code Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Scanning Best Practices

This section covers how Aikido's static application security testing (SAST), software composition analysis (SCA), and secret detection work under the hood, and how to configure them for your setup.

For automatic SAST noise reduction powered by [Aikido Agent](https://help.aikido.dev/aikido-agent/aikido-agent.md), see [SAST AutoTriage](https://help.aikido.dev/aikido-agent/sast-autotriage.md).

## SAST and custom rules

- [SAST/IaC: Supported Languages and Security Focus](https://help.aikido.dev/code-scanning/scanning-practices/sast-by-aikido-supported-languages-and-security-focus.md)

- [Multi-File / Cross-File Vulnerability Tracing](https://help.aikido.dev/code-scanning/scanning-practices/multifile-vulnerability-tracing.md)

- [Access Control Checks](https://help.aikido.dev/code-scanning/scanning-practices/enhancing-security-with-access-control-checks.md)

- [Custom Rules Overview](https://help.aikido.dev/code-scanning/scanning-practices/custom-rules.md)

- [Add Custom SAST & IaC Rules](https://help.aikido.dev/code-scanning/scanning-practices/add-custom-sast-iac-rules.md)

- [Custom Code Context for SAST Rules](https://help.aikido.dev/code-scanning/scanning-practices/custom-code-context-for-sast-rules.md)

- [Excluding SAST Findings Using Comments](https://help.aikido.dev/code-scanning/scanning-practices/excluding-sast-findings-using-comments.md)

## Secret detection

- [Live Secret Detection](https://help.aikido.dev/code-scanning/scanning-practices/live-secret-detection.md)

- [Denoise via Secret Keyword Filter](https://help.aikido.dev/code-scanning/scanning-practices/denoise-via-secret-keyword-filter.md)

- [Ignoring Secrets via Code Comments](https://help.aikido.dev/code-scanning/scanning-practices/ignoring-secrets-via-code-comments.md)

## Dependency scanning (SCA)

- [Support for Dependency Scanning by Language (SCA)](https://help.aikido.dev/code-scanning/scanning-practices/support-for-dependency-scanning-by-language.md)

- [External Vulnerability Databases Used in Our SCA Engine](https://help.aikido.dev/code-scanning/scanning-practices/external-vulnerability-databases-used-in-our-sca-engine.md)

- [Scanning Dev Dependencies for CVEs](https://help.aikido.dev/code-scanning/scanning-practices/scanning-dev-dependencies-for-cves.md)

- [Custom CVE Vulnerabilities](https://help.aikido.dev/code-scanning/scanning-practices/custom-vulnerabilities.md): Define vulnerabilities for internal or private packages that are not in public CVE databases.

- [Exploit Intelligence with KEV and EPSS](https://help.aikido.dev/code-scanning/miscellaneous/use-epss-values-to-further-reduce-noise.md): Learn how Aikido uses EPSS and the CISA KEV catalog to prioritize dependency CVEs, and how to configure optional EPSS-based noise reduction.

- [Malware Detection in Open-Source Dependencies and Containers](https://help.aikido.dev/code-scanning/scanning-practices/malware-detection-in-open-source-dependencies.md)

- [Vulnerability Scanning on Private Packages - Maven](https://help.aikido.dev/code-scanning/scanning-practices/vulnerability-scanning-on-private-packages-maven.md)

- [C/C++ Lockfile-Less Scanning](https://help.aikido.dev/code-scanning/scanning-practices/c-c-lockfile-less-scanning.md)

- [Dependency Scanning for Bazel](https://help.aikido.dev/code-scanning/scanning-practices/dependency-scanning-for-bazel.md)

- [Scala: Dependency Management and Scanning for build.sbt](https://help.aikido.dev/code-scanning/scanning-practices/scala-dependency-management-and-scanning-for-buildsbt.md)

- [Java/Scala/Kotlin Projects Using Gradle: Security Scanning Best Practices](https://help.aikido.dev/code-scanning/scanning-practices/java-scala-kotlin-projects-using-gradle-security-scanning-best-practices.md)

- [NET Projects: Security Scanning Best Practices](https://help.aikido.dev/code-scanning/scanning-practices/net-projects-security-scanning-best-practices.md)

- [Python Projects: Security Scanning Best Practices](https://help.aikido.dev/code-scanning/scanning-practices/python-projects-security-scanning-best-practices.md)

## Branches and repositories

- [Scanned Branches in Aikido](https://help.aikido.dev/code-scanning/miscellaneous/scanned-branches-in-aikido.md)

- [Support for Multi-Branch Scanning](https://help.aikido.dev/code-scanning/miscellaneous/support-for-multi-branch-scanning.md)

- [Support for Specific Branch Scanning](https://help.aikido.dev/code-scanning/miscellaneous/support-for-specific-branch-scanning.md)

- [Ensuring Aikido Scans New Repositories](https://help.aikido.dev/code-scanning/miscellaneous/ensuring-aikido-scans-new-repositories.md)

- [Split Your Monorepo Per Path](https://help.aikido.dev/code-scanning/miscellaneous/split-your-monorepo-per-path.md)

## Other

- [Configure scanning with .aikido files](https://help.aikido.dev/code-scanning/scanning-practices/ignore-via-code-with-aikido-files.md)
