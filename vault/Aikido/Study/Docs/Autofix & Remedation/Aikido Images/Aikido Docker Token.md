---
title: "Aikido Docker Token"
source: https://help.aikido.dev/autofix-and-remediation/aikido-images/aikido-docker-token
section: Autofix & Remedation
fetched: 2026-11-28
generated: ingest_docs
---
# Aikido Docker Token

The Aikido Docker token is a read-only token for pulling Aikido Images. It is part of the image path: `docker.aikido.io/<token>/<image>:<tag>`.

By default, Container AutoFix writes the token into the Dockerfile. This means you don't need to configure anything on each developer's machine.

## Keep the token out of a public repository

If your Dockerfile is in a public repository, keep the token out of the repository. Use a build arg instead.

Declare the arg before the first `FROM`, and use it in the image path:

**Dockerfile**
```dockerfile
ARG AIKIDO_TOKEN
FROM docker.aikido.io/${AIKIDO_TOKEN}/golang:1.24-bookworm
```

Aikido passes the `AIKIDO_TOKEN` build arg automatically when it builds your image for Container AutoFix. You don't need to configure it. In your own pipeline, pass the same `AIKIDO_TOKEN` build arg from your CI secret store.

To find your token, go to [**AutoFix** → **Aikido Images**](https://app.aikido.dev/issues/aikido-images?regionRedirect=1) and click an image. The token is the part of the image path between `docker.aikido.io/` and the image name.

## Related

- [AutoFix for Containers: Aikido Images](https://help.aikido.dev/autofix-and-remediation/aikido-images/autofix-for-containers-using-aikido-images.md)

- [Setting up Container AutoFix](https://help.aikido.dev/autofix-and-remediation/configure/setting-up-container-autofix.md)
