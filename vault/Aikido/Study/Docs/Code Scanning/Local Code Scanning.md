---
title: "Local Code Scanning"
source: https://help.aikido.dev/code-scanning/local-code-scanning
section: Code Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Local Code Scanning

Local code scanning lets you analyze your source code directly on your own machines without sending any code to Aikido. It is useful when you want to test changes during development, work in isolated environments, or keep sensitive repositories fully local.

> **Tip:** For most workflows we still recommend using the [standard Aikido integrations](https://help.aikido.dev/code-scanning/connect-your-source-code.md) as they give faster results and better coverage.

Before you start, make sure you have an Aikido account/workspace that supports local scanning. Follow [Account Creation for Local Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/account-creation-for-local-scanning-on-aikido.md).

To send Aikido a zip of a repository instead, follow [Upload a Repository as a Zip](https://help.aikido.dev/code-scanning/connect-your-source-code/upload-a-repository-as-a-zip.md). That upload sends the archive to Aikido, and Aikido stores it. Local scanning keeps the code on your machines.

If you are looking to scan container images instead, check the [container image scanning docs](https://help.aikido.dev/container-image-scanning/local-image-scanning.md).

## General

- [Account Creation for Local Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/account-creation-for-local-scanning-on-aikido.md)

- [PR Gating for Code Using Local Scanner](https://help.aikido.dev/code-scanning/local-code-scanning/pr-gating-for-code-using-local-scanner.md)

- [Release Gating for Code Using Local Scanner](https://help.aikido.dev/code-scanning/local-code-scanning/release-gating-for-code-using-local-scanner.md)

- [Performing Nightly Scans Using Local Scanner](https://help.aikido.dev/code-scanning/local-code-scanning/performing-nightly-scans-using-the-aikido-local-scanner.md)

- [CLI Options for local code scanning](https://help.aikido.dev/code-scanning/local-code-scanning/cli-options-for-local-scanner.md)

## CI/CD Integrations

- [Azure DevOps Server Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/azure-devops-server-setup-for-local-code-scanning.md)

- [Bitbucket Pipeline Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/bitbucket-pipeline-setup-for-local-code-scanning.md)

- [Bamboo Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/bamboo-setup-for-local-code-scanning.md)

- [CircleCI Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/circleci-setup-for-local-code-scanning.md)

- [GitHub Action Setup for Local On-Prem Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/github-action-setup-for-local-code-scanning.md)

- [GitLab Self Managed Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/gitlab-self-managed-setup-for-local-code-scanning.md)

- [Jenkins Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/jenkins-setup-for-local-code-scanning.md)

- [TeamCity Pipeline Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/teamcity-pipeline-setup-for-local-code-scanning.md)

## Operating Systems

- [Linux Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/linux-setup-for-local-code-scanning.md)

- [Mac Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/mac-setup-for-local-code-scanning.md)

- [Windows Setup for Local Code Scanning](https://help.aikido.dev/code-scanning/local-code-scanning/windows-setup-for-local-code-scanning.md)

## Other

- [Local Scanning in Existing SCM-Integrated Workspaces](https://help.aikido.dev/code-scanning/local-code-scanning/local-scanning-in-existing-scm-integrated-workspaces.md)
