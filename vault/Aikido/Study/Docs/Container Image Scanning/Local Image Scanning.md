---
title: "Local Image Scanning"
source: https://help.aikido.dev/container-image-scanning/local-image-scanning
section: Container Image Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Local Image Scanning

Local image scanning lets you analyze container images on your own machines without sending any code or images to Aikido. It is useful when you want to test builds during development, debug issues in isolated environments, or keep sensitive images fully local.

> **Tip:** For day to day workflows we recommend using a [cloud provider integration](https://help.aikido.dev/container-image-scanning/cloud-provider-registries.md) or the [standalone registries](https://help.aikido.dev/container-image-scanning/standalone-registries.md) since both give faster results and better coverage.

If you are looking for [source code scanning instead, check the code scanning docs](https://help.aikido.dev/code-scanning/local-code-scanning.md).

## General

- [Setting Up Image Scanning with Local Scanner](https://help.aikido.dev/container-image-scanning/local-image-scanning/setting-up-image-scanning-with-local-scanner.md)

- [PR Gating For Container Images Using Local Image Scanner](https://help.aikido.dev/container-image-scanning/local-image-scanning/pr-gating-for-container-images-using-local-image-scanner.md)

- [Release Gating For Container Images Using Local Image Scanner](https://help.aikido.dev/container-image-scanning/local-image-scanning/release-gating-for-container-images-using-local-image-scanner.md)

## CI/CD Integrations

- [Azure DevOps Server Setup for Local Image Scanning](https://help.aikido.dev/container-image-scanning/local-image-scanning/azure-devops-server-setup-for-local-image-scanning.md)

- [BitBucket Pipeline Setup for Local Image Scanning](https://help.aikido.dev/container-image-scanning/local-image-scanning/bitbucket-pipeline-setup-for-local-image-scanning.md)

- [CircleCI Setup for Local Image Scanning](https://help.aikido.dev/container-image-scanning/local-image-scanning/circleci-setup-for-local-image-scanning.md)

- [GitHub Action Setup for Local Image Scanning](https://help.aikido.dev/container-image-scanning/local-image-scanning/github-action-setup-for-local-image-scanning.md)

- [GitLab Setup for Local Image Scanning](https://help.aikido.dev/container-image-scanning/local-image-scanning/gitlab-setup-for-local-image-scanning.md)

- [Jenkins Setup for Local Image Scanning](https://help.aikido.dev/container-image-scanning/local-image-scanning/jenkins-setup-for-local-image-scanning.md)

## Other

- [Compiled artifact scanning with Local Scanner](https://help.aikido.dev/container-image-scanning/local-image-scanning/file-system-scanning-with-local-scanner.md): Scan a directory of binaries or a mounted filesystem with Local Scanner and export a CycloneDX SBOM.

- [Kaniko Image Scanning with Local Scanner](https://help.aikido.dev/container-image-scanning/local-image-scanning/setting-up-kaniko-image-scanning-with-local-scanner.md)
