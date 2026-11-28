---
title: "Link Containers to Code Repositories via Kubernetes Annotations"
source: https://help.aikido.dev/container-image-scanning/configuration/link-containers-to-code-repositories-via-kubernetes-annotations
section: Container Image Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Link Containers to Code Repositories via Kubernetes Annotations

Linking containers to code repositories keeps related vulnerabilities in one place. This is useful when you manage many repositories and images.

Aikido can link containers automatically by reading a specific annotation on your Kubernetes workloads.

#### Standard annotation

Add the `aikido.dev/repository` annotation to the workload's top-level `metadata.annotations`. Set the value to your own repository's URL.

For a Deployment, it looks like this:

**deployment.yaml**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-app
  annotations:
    aikido.dev/repository: https://github.com/AikidoSec/demo-app-1
spec:
  replicas: 1
  selector:
    matchLabels:
      app: demo-app
  template:
    metadata:
      labels:
        app: demo-app
    spec:
      containers:
        - name: demo-app
          image: demo-app:latest
```

#### Custom annotation

If your organization already has its own convention (for example, `repo-url`), Aikido can map that key to the standard one for you, so you don't need to change your workload manifests.

> **Note:** To use a custom annotation key, reach out to Aikido support to have it mapped for your account.

#### How it works

- Aikido reads the annotation off the Kubernetes workload (standard key, or your mapped custom key).
- Aikido uses this annotation to automatically link the container to the matching code repository.
- If the container is already linked to a repository, this won't override it.
