---
title: "Azure DevOps Artifact Feed - Private Packages"
source: https://help.aikido.dev/autofix-and-remediation/connect-private-packages/azure-devops-artifact-feed-private-packages
section: Autofix & Remedation
fetched: 2026-11-28
generated: ingest_docs
---
# Azure DevOps Artifact Feed - Private Packages

For node project, the connection with an Azure DevOps Artifact Feed can be configured by providing an `.npmrc` file in the Aikido Autofix configuration

1. Go to your account's settings page for the autofixer in Aikido, [here](https://app.aikido.dev/issues/fix/settings?regionRedirect=1).
2. Click on "Connect Registry", an select "NPM"

3. Fill in the `.nmprc` file like described below

4. Click "Connect Registry" to save the configuration.

### Obtaining the .npmrc for Azure DevOps

1. In Azure Devops, navigate to the "Artifacts" page of the project, click on "Connect to Feed" button and select "NPM" from the list
2. You will now land on page describing how to setup the project, select "Other" From the project setup tabs, you should see a page with setup instructions similar to this. Follow the steps and paste the `.npmrc` content into Aikido.

![Azure npm registry setup instructions with authentication and access token configuration steps.](https://help.aikido.dev/_assets/6dde6265c30b/npm-private-packages_96a38411-3187-43bf-84b0-02d5ec4785b8.png)
