---
title: "Registry Proxy"
source: https://help.aikido.dev/miscellaneous-integrations/private-registries
section: Integrations & Workflows
fetched: 2026-11-28
generated: ingest_docs
---
# Registry Proxy

The registry proxy keeps your supply chain safe by blocking malware, enforcing minimum package age, and offering patched versions of vulnerable packages.

Instead of pulling packages directly from the public registry, your private registry routes requests through Aikido's proxy.

```mermaid
flowchart LR
    dev["Developer"]
    priv["Private Registry\ne.g. Artifactory"]
    aikido["Aikido\nRegistry Proxy"]
    pub["Public Registry"]
    blocked["Blocked"]

    dev -->|"install"| priv
    priv --> aikido
    aikido -->|"safe"| pub
    aikido -->|"malware / too new"| blocked

    style blocked fill:#fdecea,stroke:#e53935,color:#b71c1c
    style aikido fill:#e8f5e9,stroke:#43a047
```

Aikido inspects each package before it reaches your environment: blocking known malicious packages and rejecting packages that are too new to be trusted. You can find the proxy URL in the [Aikido UI](https://app.aikido.dev/issues/aikido-libraries/setup-instructions?regionRedirect=1).

> **Note:** Currently npm, PyPI, Maven, Go and NuGet packages are supported

### Blocking malware

The registry proxy blocks packages that contain malware so the malware doesn't reach your development environment, pipelines or production environment.

Packages are blocked based on the Aikido Intel malware feed at [https://intel.aikido.dev/malware](https://intel.aikido.dev/malware).

### Minimum package age

Package versions pushed in the last 48 hours are not available through the Registry Proxy. This gives our malware team time to inspect the new package versions for malware.

The minimum package age can be **configured per ecosystem** (eg. npm, pypi) in the Aikido UI. Go to [Devices > Settings](https://app.aikido.dev/endpoint-protection/settings?regionRedirect=1) and click on the ecosystem to configure the minimum package age. When configured the Registry Proxy uses the devices minimum package age instead of the 48 hours default.

### Patched libraries

[Aikido Libraries](https://help.aikido.dev/autofix-and-remediation/aikido-libraries-overview.md) alllow you to avoid breaking changes by staying on the same version of the library. Aikido produces patched libraries for old version of the libraries mitigating known critical and high vulnerabilities.

A list of Aikido Libraries can be found in the Aikido UI under [AutoFix > Libraries](https://app.aikido.dev/issues/aikido-libraries?regionRedirect=1). Use AutoFix to create PRs to update to the Aikido Libraries.

## Supported Registries

- [JFrog Artifactory](https://help.aikido.dev/miscellaneous-integrations/private-registries/jfrog-artifactory.md)

- [Azure DevOps Artifacts](https://help.aikido.dev/miscellaneous-integrations/private-registries/azure-devops-artifacts.md)

- [Sonatype Nexus Repository](https://help.aikido.dev/miscellaneous-integrations/private-registries/nexus-repository.md)

- [Google Cloud Artifact Registry](https://help.aikido.dev/miscellaneous-integrations/private-registries/gcp-artifact-registry.md)

- [Cloudsmith](https://help.aikido.dev/miscellaneous-integrations/private-registries/cloudsmith.md)

## On-Premise Registry Proxy

- [On-Prem Registry Proxy](https://help.aikido.dev/miscellaneous-integrations/private-registries/on-premise-transparent-proxy.md)
