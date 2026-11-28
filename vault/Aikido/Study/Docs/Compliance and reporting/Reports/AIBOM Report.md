---
title: "AIBOM Report"
source: https://help.aikido.dev/compliance-and-reporting/reports/aibom-report
section: Compliance and reporting
fetched: 2026-11-28
generated: ingest_docs
---
# AIBOM Report

The AI bill of materials (AIBOM) report lists the AI models and AI libraries used across your workspace, and where each one is used. Use it to answer which AI providers, models, and packages your organization depends on.

Go to [**Reports** → **AIBOM**](https://app.aikido.dev/reports/aibom?regionRedirect=1).

![AIBOM report table listing models with their location and last used time](https://help.aikido.dev/_assets/996037bb7b10/aibom-report.png)

## How it works

Each row is one component in one location. Aikido combines four sources:

| Source | What it detects | Location shown |
| --- | --- | --- |
| Zen Firewall | AI models your apps call at runtime, with the provider | The Zen app |
| Device Protection | AI models called from your team's devices (e.g. from Cursor) | Device Protection |
| Cloud-Based Models | Models deployed in your connected cloud accounts. Azure OpenAI deployments and Azure Machine Learning serverless endpoints are covered today | The cloud account and asset |
| AI Packages | AI SDKs and frameworks found in your dependencies, including the OpenAI, Anthropic, Google, Mistral, LangChain, and Vercel AI SDK packages, and AWS Bedrock packages such as `@aws-sdk/client-bedrock-runtime` | The repository or container image |

AI Packages come from the same data as [Licenses and SBOM](https://help.aikido.dev/compliance-and-reporting/licenses-and-sbom-overview.md), so a package shows up once a scan of the repository or container image has finished. Packages are matched across npm, PyPI, NuGet, Go, Maven, Packagist, RubyGems, and Cargo.

The table has these columns:

- **Component** - The model or package name, with the provider or ecosystem next to it
- **Location** - Where it was found. Select it to open the app, repository, container image, cloud account, or Device Protection page
- **Last Used** - When Aikido last saw the model in use. Packages have no value, because they are detected in code rather than at runtime

## Filter and search

Use the **Search** bar to find a model, provider, or ecosystem by name. Use the source dropdown to show **Zen Firewall**, **Device Protection**, **Cloud-Based Models**, or **AI Packages** only.

## Download the AIBOM

Click **Download AIBOM** and choose a format:

- **CycloneDX (JSON)** - A CycloneDX 1.6 file (`aikido-aibom.cdx.json`). Models are typed as `machine-learning-model` and packages as `library`, with each location listed as an occurrence
- **CSV** - A flat file (`aikido-aibom.csv`) with the component, version, provider, publisher, ecosystem, location, and last used date

The download contains the rows currently shown, so it respects your search and source filter. Only users who can export data see the button.

## Access and teams

- Device Protection models are only shown to users who can manage Device Protection, and not when a team is selected or the user is restricted to a team.
- For restricted users and team views, Zen apps, cloud accounts, repositories, and container images are limited to what that user or team can access.

## Troubleshooting

**The report is empty.** Models come from Zen Firewall, Device Protection, and cloud inventory. Packages come from scanned repositories and container images. Connect at least one of these.

**A model I expect is missing.** Zen and Device Protection only list models they have seen called. Cloud-Based Models only covers the clouds and services listed above.
