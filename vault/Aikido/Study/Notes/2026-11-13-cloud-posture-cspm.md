---
date: 2026-11-13
topic: Cloud posture (CSPM) in Aikido, connecting a cloud and finding the misconfigurations that matter
author: Mirelle Tidecall (Scholar)
sources:
  - https://help.aikido.dev/cloud-scanning/cloud-scanning-overview
  - https://help.aikido.dev/cloud-scanning/connect-your-cloud/aws/connect-aws-account-to-aikido
  - https://help.aikido.dev/cloud-scanning/cloud-inventory
  - https://help.aikido.dev/cloud-scanning/cloud-discovery-querying-the-asset-graph
  - https://help.aikido.dev/cloud-scanning/custom-cspm-rules
  - https://help.aikido.dev/cloud-scanning/kubernetes-cluster-scanning
---
# Cloud posture (CSPM): finding the misconfigurations that matter

## Warm-up (answer out loud before reading on)
1. Your IaC scan is clean. Can your live cloud still be misconfigured? How?
2. A security tool asks for access to your AWS account. What access would you be comfortable giving it?
3. Name three cloud misconfigurations that would let an attacker in.

## Where your notes already land well
- "CSPM monitors the runtime environment. Security is live in production." Correct. IaC scanning checks the files; CSPM checks what is actually deployed, including changes someone made by hand in the console.
- "Looks for the same things as IaC." Good. Same kinds of risks, checked in a different place.
- "Agentless: authenticates to your cloud account through the API." Correct for cloud accounts. For AWS, Aikido gets a **read-only role** and only needs its ARN.
- "Agents are a risk: someone else's software in your most sensitive environment." A fair concern that buyers raise. It is why the agentless cloud connection is a selling point.

> [!warning] Check these against the docs
> - **Agentless for cloud accounts, not for Kubernetes.** Connecting a Kubernetes cluster installs the **Aikido agent** with Helm (one pod), plus an optional SBOM collector for image scanning. So don't say "Aikido is fully agentless" if the buyer runs Kubernetes. Say "cloud accounts connect agentlessly through a read-only role; clusters use a small Helm-installed agent".
> - **"Typically every 24 hours or on cloud event triggers"** (your scanning table). The AWS page confirms a **daily** compliance scan. I could not find "event triggers" in these docs. Leave that part out.

## 1. The concept in plain words
CSPM (cloud security posture management) looks at how your live cloud is set up: who can access what, what is open to the internet, what is unencrypted, what runs outdated software. It finds the misconfigurations an attacker would use to get in. Aikido does this by reading your cloud's configuration through a read-only connection, every day, and putting the risky findings in the same feed as your code findings.

## 2. The technical detail

### Stage 1: Connect (agentless, read-only)
For AWS, the setup wizard creates a new IAM role with a **trust relationship** to Aikido's AWS account. The role can audit, **not edit**, your infrastructure. Aikido only needs the role's **ARN**; no access keys or passwords are shared. The wizard uses a CloudFormation template and can generate the Terraform equivalent. You name the account and pick its **environment** (for example, production), which Aikido uses to prioritize findings. First results appear **within 1 to 2 minutes**. Source: [Connect AWS Account](https://help.aikido.dev/cloud-scanning/connect-your-cloud/aws/connect-aws-account-to-aikido).

Supported clouds in the docs: AWS (account or organization), Azure, Google Cloud, plus Alibaba, DigitalOcean, Oracle, Render and Supabase. Source: [Cloud Scanning Overview](https://help.aikido.dev/cloud-scanning/cloud-scanning-overview).

> [!tip]- What a buyer should hear first
> "Start with your staging account." The docs recommend it for teams that split staging and production across AWS accounts.

### Stage 2: Daily checks
After connecting, Aikido runs a **daily compliance scan** against its list of cloud checks and monitors **Route 53 domains for subdomain takeover**. Optional **advanced cloud rules** can be switched on; they map to compliance reports too. Source: [Connect AWS Account](https://help.aikido.dev/cloud-scanning/connect-your-cloud/aws/connect-aws-account-to-aikido).

### Stage 3: Cloud Inventory, the map
Aikido builds an always up-to-date inventory of every asset (EC2, S3, IAM roles, Lambda, containers) across accounts and regions, enriched with risk such as vulnerabilities and end-of-life software on VMs and containers. The map groups assets by region and VPC. A globe badge shows how many exposure findings an asset has, and each asset shows how it is reachable (for example, "Reachable via load balancer"), its firewall rules and its connections. Source: [Cloud Inventory](https://help.aikido.dev/cloud-scanning/cloud-inventory).

### Stage 4: Cloud Discovery, ask in plain English
Search the inventory in natural language: "public s3 buckets", "users without mfa", "EC2 instances with open management ports", "iam roles accessible from other accounts". Combine them to model an attack chain: "show me public ec2 instances vulnerable to CVE-2025-21613 with access to s3 buckets". Source: [Cloud Discovery](https://help.aikido.dev/cloud-scanning/cloud-discovery-querying-the-asset-graph).

### Stage 5: Custom CSPM rules
Turn any search into a rule. Write the query in natural language (for example "buckets outside eu" for data residency), add a title, a fix and a score, and every match becomes an issue in the feed with the usual ignore, snooze, Slack and task features. Rules apply across all connected accounts and can be tagged to compliance reports (for example a `Backup` tag maps to ISO 27001 A.8.13). Source: [Custom CSPM Rules](https://help.aikido.dev/cloud-scanning/custom-cspm-rules).

### Stage 6: Kubernetes
IaC scanning already checks manifests and Helm charts. Connecting the live cluster adds more checks against what is actually running, plus optional in-cluster **image scanning** (an SBOM collector). It works on EKS, AKS, GKE, self-managed clusters and OpenShift, and installs with Helm. Runtime threat detection is a separate toggle plus a Helm upgrade. Source: [Kubernetes Cluster Scanning](https://help.aikido.dev/cloud-scanning/kubernetes-cluster-scanning).

## 3. In a demo (60 seconds)
1. Open Clouds and a connected AWS account. Say: "Connected in a couple of minutes with a read-only role. No keys, no agent."
2. Open the Inventory map and click an asset with a globe badge. Say: "This one is exposed to the internet, here's how it's reachable, and here are its firewall rules."
3. Type in Cloud Discovery: "public ec2 instances with access to s3 buckets". Say: "That's an attack path in one sentence: exposed, and it can reach your data."
4. Save it as a custom rule. Say: "Now it's a check. Every daily scan, any new match lands in the feed next to your code issues."

## 4. Analogy for a non-technical buyer
Your IaC scan checks the blueprints. CSPM inspects the actual building every morning. People prop doors open, add a side entrance, or leave a window unlocked after the plans were approved. Aikido walks the building with a read-only badge, can't change anything, and tells you which open doors lead to the vault.

## 5. Quiz
Take it in the Ellora inbox. Your answers are graded there and saved to Log/Answers/.

```form
title: Quiz
fields:
  - id: q1
    type: choice
    label: What does Aikido need from you to connect an AWS account?
    options: [An access key and secret, The ARN of a read-only role it can assume, An agent installed on every EC2 instance, Root account credentials]
    answer: The ARN of a read-only role it can assume
    explain: The role has a trust relationship with Aikido's account. No keys or passwords are shared.
  - id: q2
    type: choice
    label: Can Aikido's AWS role change your infrastructure?
    options: [Yes to auto-fix misconfigurations, No it can audit but not edit, Only in staging accounts, Only with admin approval]
    answer: No it can audit but not edit
    explain: The docs say the permissions allow a security audit, not edits.
  - id: q3
    type: choice
    label: A buyer runs EKS and asks if Aikido is fully agentless. What is accurate?
    options: [Yes everything is agentless, Cloud accounts are agentless; Kubernetes clusters use a small Helm-installed agent, No every cloud needs an agent, Aikido doesn't support Kubernetes]
    answer: Cloud accounts are agentless; Kubernetes clusters use a small Helm-installed agent
    explain: Cluster scanning installs the Aikido agent via Helm, plus an optional SBOM collector.
  - id: q4
    type: multi
    label: What does Aikido do after you connect an AWS account? Pick two.
    options: [Runs a daily compliance scan against its cloud checks, Monitors Route 53 domains for subdomain takeover, Rotates your IAM keys, Rewrites your Terraform]
    answer: [Runs a daily compliance scan against its cloud checks, Monitors Route 53 domains for subdomain takeover]
    explain: Both are listed under Features on the Connect AWS Account page.
  - id: q5
    type: choice
    label: A customer must keep all storage buckets in the EU. What is the quickest way to enforce it in Aikido?
    options: [A custom CSPM rule from the search "buckets outside eu", A SAST rule, A pre-commit hook, Ask each team to check by hand]
    answer: A custom CSPM rule from the search "buckets outside eu"
    explain: Custom CSPM rules turn a natural-language search into a recurring check across all accounts.
  - id: q6
    type: choice
    label: "Review from 2026-11-12 (SCA): what does reachability check?"
    options: [Whether a package is popular, Whether there is a path from a real entry point to the vulnerable code, Whether the CVE is High or Critical, Whether the repo is private]
    answer: Whether there is a path from a real entry point to the vulnerable code
    explain: No path means the finding is downgraded or removed.
  - id: q7
    type: choice
    label: "Review from 2026-11-11 (secrets): what does Live Secret Detection do with an active key that has write scope?"
    options: [Lowers its severity, Raises its severity, Rotates it, Hides it]
    answer: Raises its severity
    explain: Active keys with write or delete scope are upgraded for immediate action.
```
