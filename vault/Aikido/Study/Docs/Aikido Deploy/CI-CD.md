---
title: "CI-CD"
source: https://help.aikido.dev/aikido-deploy/ci-cd
section: Aikido Deploy
fetched: 2026-11-28
generated: ingest_docs
---
# CI/CD

Aikido Deploy currently support GitHub Actions and CircleCI.

## GitHub Actions

Just select GitHub Actions as your CI/CD in the [global Aikido Deploy settings](https://app.aikido.dev/deploy/settings?regionRedirect=1), no additional configuration is required. The GitHub Action results are pulled through the Aikido Deploy GitHub App.

Select GitHub actions as the CI/CD system for the repository during [the repository setup](https://app.aikido.dev/deploy/repositories?regionRedirect=1).

## CircleCI

Enable CircleCI in the [global Aikido Deploy settings](https://app.aikido.dev/deploy/settings?regionRedirect=1). A Peronsal API Token is required for Aikido Deploy to connect to CircleCI. The PAT can be set up here: [https://app.circleci.com/settings/user/tokens](https://app.circleci.com/settings/user/tokens).

Afer connecting Aikido Deploy to CircleCI through the PAT, no additional configuration is required. Aikido Deploy will use the name of the repository to locate the pipelines for that repo.

Select CircleCI as the CI/CD system for the repository during [the repository setup](https://app.aikido.dev/deploy/repositories?regionRedirect=1).
