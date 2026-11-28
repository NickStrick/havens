---
title: "Scanning Hetzner with Aikido"
source: https://help.aikido.dev/workflows-and-guides/additional-cloud-providers/scanning-hetzner-with-aikido
section: Integrations & Workflows
fetched: 2026-11-28
generated: ingest_docs
---
# Scanning Hetzner with Aikido

Aikido fully supports protecting workloads on Hetzner through specific integrations. A native integration may be added in the future, but you can already achieve full coverage by combining:

- [**Container image scanning**](https://help.aikido.dev/workflows-and-guides/additional-cloud-providers/scanning-hetzner-with-aikido.md#container-image-scanning) for OCI-compatible registries hosted on Hetzner
- [**Kubernetes cluster scanning**](https://help.aikido.dev/workflows-and-guides/additional-cloud-providers/scanning-hetzner-with-aikido.md#kubernetes-cluster-scanning) for self-managed clusters
- [**Kubernetes cluster image scanning**](https://help.aikido.dev/workflows-and-guides/additional-cloud-providers/scanning-hetzner-with-aikido.md#kubernetes-cluster-image-scanning) for self-managed clusters
- [**Virtual machine scanning**](https://help.aikido.dev/workflows-and-guides/additional-cloud-providers/scanning-hetzner-with-aikido.md#virtual-machine-scanning) via the Local VM Scanner on Hetzner instances

## Features

### Container image scanning

Scan third-party registries that are OCI-compatible and hosted on Hetzner. Follow the OCI guide below to configure container image scanning

- [Generic OCI-Compatible Registry](https://help.aikido.dev/container-image-scanning/standalone-registries/generic-oci-compatible-registry.md)

### Kubernetes cluster scanning

If you run your own Kubernetes clusters on Hetzner VMs, you can connect them as generic Kubernetes clusters.

- [Kubernetes Cluster Scanning](https://help.aikido.dev/cloud-scanning/kubernetes-cluster-scanning.md): This page describes the scanning capabilities for your Kubernetes clusters. It applies to managed Kubernetes environments (e.g., EKS, AKS, and GKE) as well as self-managed/on-prem/OpenShift clusters.

### Kubernetes cluster image scanning

If you run your own Kubernetes clusters on Hetzner VMs, you can scan the images of running containers with Kubernetes image scanning.

- [Kubernetes In-Cluster Image Scanning](https://help.aikido.dev/cloud-scanning/kubernetes-cluster-scanning/kubernetes-in-cluster-image-scanning.md): This page describes how Aikido can scan container images within the Kubernetes cluster where they are deployed.

### Virtual Machine scanning

To scan Virtual Machines on Hetzner, use the Local VM Scanner. It inspects packages, system dependencies and configuration directly on the instance.

- [Local VM Scanning](https://help.aikido.dev/virtual-machine-scanning/local-vm-scanning.md)

You can roll this out centrally using your usual automation tooling (e.g. Ansible, Terraform-provisioned scripts, or cloud-init) so that new Hetzner instances are automatically enrolled.
