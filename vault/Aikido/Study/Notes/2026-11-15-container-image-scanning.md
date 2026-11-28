---
date: 2026-11-15
topic: Container image scanning, from "1,200 CVEs in this image" to "upgrade one base image"
author: Mirelle Tidecall (Scholar)
sources:
  - https://help.aikido.dev/container-image-scanning/container-image-scanning-overview
  - https://help.aikido.dev/container-image-scanning/cloud-provider-registries/aikido-scanner-for-aws-ecr
  - https://help.aikido.dev/container-image-scanning/cloud-provider-registries/only-scan-running-container-images
  - https://help.aikido.dev/container-image-scanning/container-reachability-analysis
  - https://help.aikido.dev/container-image-scanning/configuration/link-repository-to-container
  - https://help.aikido.dev/container-image-scanning/configuration/detecting-outdated-runtimes-using-aikido
  - https://help.aikido.dev/autofix-and-remediation/scope/ai-autofix-for-containers
  - https://help.aikido.dev/autofix-and-remediation/aikido-images
  - https://help.aikido.dev/getting-started/core-functionalities/what-does-no-fix-mean
---
# Container image scanning: from "1,200 CVEs" to "upgrade one base image"

## Warm-up (answer out loud before reading on)
1. Your code has zero SCA findings. Your container image built from it has hundreds of CVEs. Where did they come from?
2. An image hasn't been pushed in 100 days. Can it still pick up new vulnerabilities?
3. Who on the team can actually fix a CVE in `debian:bookworm`'s glib package?

## Where your notes already land well
- "Container Security: base OS package scanning vs application layer lockfiles." Good split. A container image bundles your app code, OS packages, language runtimes and web servers. SCA reads your lockfiles; container scanning sees everything else baked into the image too.
- "Protect: running K8s/Docker workloads." Aikido does connect images to where they run. See Container Reachability Analysis below.

> [!warning] Check these against the docs
> - **"Container Registry Webhooks: image:push events from ECR, Docker Hub, GCR."** I could not find push webhooks in the docs. What the docs do say: the Aikido Scanner rescans images **daily**, even images that weren't pushed recently. Cloud provider scanners like AWS Inspector scan once at push. Say "daily rescans", not "on push".
> - **Kubernetes in-cluster scanning is real, but it uses an agent.** Images in a cluster can be scanned without connecting the registry, through the Helm-installed Aikido agent with the SBOM collector turned on. Same caveat as the CSPM lesson: don't call it agentless.

## 1. The concept in plain words
A container image is a sealed box with your app plus everything it needs to run: an operating system, a language runtime, a web server, libraries. Most of the vulnerabilities in that box aren't in your code. They're in the operating system and tools you inherited from the base image. Aikido scans the box, groups the findings, tells you which ones come from the base image, and proposes one Dockerfile change that removes most of them.

## 2. The technical detail

### Stage 1: Four kinds of risk in an image
1. **Known CVEs** in OS packages and other components.
2. **Outdated or end-of-life runtimes**, such as Python, Node.js, PHP, Apache and Nginx. Statuses: Outdated, Almost Out-of-Date (within 30 days), Up-to-Date, Not Found. Severity rises as the end-of-life date nears and passes.
3. **Software composition and licensing**, through an SBOM. Images scanned by Aikido's own scanner can export a raw SBOM that shows where each component sits in the filesystem.
4. **Malware** in application packages inside the image (npm, PyPI, Maven, NuGet, Go, Cargo, RubyGems, Packagist).

Source: [Container Image Scanning Overview](https://help.aikido.dev/container-image-scanning/container-image-scanning-overview).

### Stage 2: Where image data comes from
- **Cloud registries** (ECR, ACR, GCP Artifact Registry): use the cloud's scanner or the **Aikido Scanner**. The Aikido Scanner adds license and EOL runtime checks, tag targeting, faster results and **daily rescans** of old images. It's included in paid plans, while AWS Inspector charges per push. Source: [Aikido Scanner for AWS ECR](https://help.aikido.dev/container-image-scanning/cloud-provider-registries/aikido-scanner-for-aws-ecr).
- **Standalone registries** (Docker Hub, GHCR, GitLab, Harbor, Artifactory, Nexus, Quay and any OCI registry): read-only pull access only. Aikido never pushes or deletes images.
- **Local image scanner** for images that never leave CI. It can act as a **release gate** (fail on any open issue at or above a severity) or a **PR gate** (fail only on new issues compared with the base commit).

### Stage 3: Cut the noise
- **Scan only running images.** Images Aikido can't find running in a connected cloud or cluster are deactivated. They keep their history but stop creating issues, and they come back if they run again. Source: [Only Scan Running Container Images](https://help.aikido.dev/container-image-scanning/cloud-provider-registries/only-scan-running-container-images).
- **Tag filters and scan scope.** By default Aikido scans the last image pushed. You can limit scanning to tags like `production-*`, or include or exclude images by name pattern.
- **"No fix" collapsing.** Hundreds of CVEs with no available fix, often from an end-of-life base image, are grouped into one actionable issue, usually "upgrade the base image". Source: [What does "no fix" mean](https://help.aikido.dev/getting-started/core-functionalities/what-does-no-fix-mean).
- **Container reachability.** Aikido traces how the internet reaches each deployed image, for example Internet → AWS Load Balancer → Kubernetes Ingress → Service → Deployment. Source: [Container Reachability Analysis](https://help.aikido.dev/container-image-scanning/container-reachability-analysis).

### Stage 4: Link images to code
A finding is only useful if it reaches the team that can fix it. Link each image to its repository: manually, by Smart Suggestions, by the ECR repository tag `aik:repository`, by a Docker label (`aikido.repository` or `org.opencontainers.image.source`), or by the Kubernetes annotation `aikido.dev/repository`. Once linked, container issues show in that repo, and **Container AutoFix** unlocks because Aikido can find the Dockerfile. Source: [Manually Link Repository to Container](https://help.aikido.dev/container-image-scanning/configuration/link-repository-to-container).

### Stage 5: Fix
- **Container AutoFix** proposes **3 to 5 Dockerfile variants**, each with a different base image (patch, minor or major). For each, it shows which vulnerabilities would be fixed and whether any new ones appear. It rebuilds the image to check. It can take up to 5 minutes. Source: [AutoFix for Containers](https://help.aikido.dev/autofix-and-remediation/scope/ai-autofix-for-containers).
- **Aikido Images** are drop-in, zero-CVE base images with Critical and High CVEs patched. There are 2,000+ of them, including end-of-life bases. The docs' example: CVE-2025-4373 is fixed by Debian in Trixie but not in Bookworm, and the Aikido `debian:bookworm` image carries the patched glib2.0. No breaking upgrade needed. It's a paid feature. Source: [Aikido Images](https://help.aikido.dev/autofix-and-remediation/aikido-images).

## 3. In a demo (60 seconds)
1. Open a container in the feed with a big CVE count. Say: "Most of these aren't in your code. They came with the base image."
2. Show the grouped "no fix" issue. Say: "Hundreds of unfixable CVEs become one task: upgrade the base image."
3. Open the reachability diagram. Say: "This image runs behind this load balancer. That's how an attacker would reach it."
4. Click **AutoFix**. Show the variants. Say: "Pick the safest jump. Each option shows what it fixes and what it might introduce."
5. Point to the Aikido Image option. Say: "And if you can't upgrade the OS yet, this drop-in image patches the Critical and High CVEs on the version you already run."

## 4. Analogy for a non-technical buyer
Your app ships in a moving truck. You packed your own boxes carefully, but the truck came with furniture from the last owner, and some of it is broken. Aikido inspects the whole truck, not just your boxes. Then it tells you to swap the truck instead of repairing 300 pieces of old furniture, or it gives you the same truck model already repaired.

## 5. Quiz
Take it in the Ellora inbox. Your answers are graded there and saved to Log/Answers/.

```form
title: Quiz
fields:
  - id: q1
    type: choice
    label: Why use the Aikido Scanner instead of AWS Inspector for ECR images?
    options: [It scans only at push time, It rescans daily and adds license and EOL runtime checks, It needs an agent on every node, It costs extra per push]
    answer: It rescans daily and adds license and EOL runtime checks
    explain: Inspector scans once at push. Aikido rescans old images daily and is included in paid plans.
  - id: q2
    type: choice
    label: An image has 400 CVEs with no fix because its base image is end of life. What does Aikido show?
    options: [400 separate Critical issues, One grouped issue that points to upgrading the base image, Nothing because no fix exists, A pentest finding]
    answer: One grouped issue that points to upgrading the base image
    explain: No-fix CVEs collapse into one actionable task instead of hundreds of unfixable alerts.
  - id: q3
    type: choice
    label: What unlocks Container AutoFix for an image?
    options: [Linking the image to its code repository, Turning on Blocking Mode, Exporting an SBOM, Connecting Slack]
    answer: Linking the image to its code repository
    explain: Once linked, Aikido can find the Dockerfile and open a fix PR there.
  - id: q4
    type: multi
    label: Which statements about Aikido Images are true? Pick two.
    options: [They are drop-in base images with Critical and High CVEs patched, They exist for end-of-life base images too, They are free on every plan, They require a major OS upgrade]
    answer: [They are drop-in base images with Critical and High CVEs patched, They exist for end-of-life base images too]
    explain: Aikido Images are a paid feature that avoids risky upgrades.
  - id: q5
    type: choice
    label: What happens to an image Aikido can no longer find running anywhere, with Only Scan Running Images on?
    options: [It is deleted from the registry, It is deactivated but keeps its history, It is raised to Critical, It is scanned twice as often]
    answer: It is deactivated but keeps its history
    explain: Stale images stop creating issues and come back automatically if they run again.
  - id: q6
    type: choice
    label: "Review from 2026-11-14 (pentest): how do you mark your third-party auth provider in pentest scope?"
    options: [Attackable, Accessible, Excluded completely, Bypassed]
    answer: Accessible
    explain: Agents may use it to sign in, and a supervisor blocks attacks on it.
  - id: q7
    type: choice
    label: "Review from 2026-11-08 (SAST): is AutoTriage a scanner?"
    options: [Yes and it replaces the rule engine, No it judges exploitability after the scan, Yes but only in the IDE, No it only formats reports]
    answer: No it judges exploitability after the scan
    explain: AutoTriage sits downstream of detection and decides exploitability and severity.
```
