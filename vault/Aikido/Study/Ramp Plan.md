---
type: plan
read_by: [foreman, scholar, coach]
updated: 2026-11-13
---
# Ramp plan: two weeks to day one

Goal: walk in able to (1) explain every product area from memory, (2) run a clean 20-minute demo,
(3) set Aikido up on GitHub, GitLab, Bitbucket, Azure DevOps, AWS, GCP and Azure without the docs open,
and (4) answer the top objections calmly.

Assumes about 2 hours on weekdays and 4 hours on weekend days. Day 1 is a weekday.
Map the days to real dates and adjust if your week looks different.

## The daily template (weekdays, 2 hours)
| Block | Time | What |
|---|---|---|
| Anki | 20 min | Aikido deck. 30 new cards a day finishes all 508 in about 17 days. Do reviews first. |
| Learn | 40 min | The day's topic: Mirelle's lesson plus the source doc pages. Take the quiz in Ellora. |
| Pitch rep | 30 min | One recorded rep (see Pitch reps). Log it as a practice_rep. Suri reviews it at night. |
| Lab | 30 min | One small lab step. Weekends do the big lab sessions. |

Weekend days (4 hours): 20 min Anki, then a 3-hour lab block, then a 40-minute full mock demo.

## The two weeks
| Day | Learn topic | Pitch rep | Lab |
|---|---|---|---|
| 1 | Getting started: feed, severity score, teams, SLAs | 30-second "what is Aikido" | Lab 0 setup |
| 2 | SAST + AutoTriage (re-read lesson 1) | 60-second SAST explanation | Lab 0: read the first findings |
| 3 | Secrets + SCA/reachability (lessons 2, 3) | "We already have Snyk" objection | Lab 0: PR gating + AutoFix PR |
| 4 | CSPM + Kubernetes (lesson 4) | 60-second CSPM demo | Lab 1: AWS connect (quick, you know AWS) |
| 5 | Containers (lesson 6) | "Our code can't leave our network" objection | Lab 1: ECR + Aikido Scanner |
| 6 (wknd) | Review week's quiz misses | Full mock demo #1 | **Lab 2: Google Cloud** (3 hours) |
| 7 (wknd) | Integrations: GitLab + Bitbucket pages | Discovery call role-play | Lab 2 finish + teardown, write GCP cheat sheet |
| 8 | AI Pentest (lesson 5) | 60-second pentest demo | Lab 4: Zen in Juice Shop |
| 9 | Zen + Runtime Sensors (lesson 7) | "AutoFix will break our build" objection | Lab 4: Blocking Mode + playbook |
| 10 | Azure DevOps integration pages | "Is it agentless?" objection (cloud vs K8s) | Lab 3 prep: Azure DevOps org + Repos |
| 11 | AutoFix, Libraries, Images (lesson 8) | 60-second AutoFix demo | Lab 3: Azure DevOps PR gating + AutoFix |
| 12 | Compliance + reports, Device Protection | Pricing/credits questions | Lab 5: Local Scanner in CI |
| 13 (wknd) | Review all quiz misses | Full mock demo #2 | **Lab 3: Azure cloud** (3 hours) |
| 14 (wknd) | Day-one questions list | Full mock demo #3, timed | Lab 3 teardown, write Azure cheat sheet |

## Pitch reps
Record each rep on your phone or Loom. Score yourself 1 to 5 on clarity, accuracy and calm. Only say numbers the docs back.
- **30-second pitch:** one platform for code, cloud, containers, domains and runtime, one feed, noise cut by reachability and AutoTriage, fixes as PRs.
- **Discovery questions:** How long do PR checks take today? How many alerts does the team triage a week? Which Git provider, which cloud, which registry? Who owns fixing? Any compliance deadline (SOC 2, ISO 27001)?
- **Objections to drill:** we have Snyk/Wiz, code can't leave our network (Local Scanner), AutoFix will break things (minimum fixing version, CI runs first), is it agentless (cloud yes, Kubernetes uses a small Helm agent), how is AI pentest safe (scope, supervisor, prove-then-stop).
- **The 20-minute demo spine:** discovery recap → feed and noise reduction → open a reachable finding → AutoFix PR → PR gating settings → cloud inventory + Cloud Discovery query → container with grouped "no fix" issue → pentest finding with request/response → close on next step.

## Labs (example projects)
Rules for every lab:
- Use public, intentionally vulnerable apps only. Never client code or client data.
- Set a budget alert before creating anything. Tear down the same day. Write a short cheat sheet after: steps, permissions/scopes, gotchas.
- Many features (VM scanning, AWS org, in-cluster image scanning, Secrets AutoTriage) need Pro or above. Ask on day one for an internal demo or sandbox workspace and redo the labs there.

The sample apps:
- **OWASP Juice Shop** (Node/Angular, intentionally vulnerable). Your main lab app, since you know JavaScript.
- **Damn Vulnerable Python Web App (DVPWA)**. The app Aikido's own AutoTriage/AutoFix tutorial uses.

### Lab 0: Code basics (GitHub)
1. Fork Juice Shop and DVPWA to your GitHub. Create a free Aikido workspace with GitHub login. Connect only those two repos.
2. Read the feed: SCA, SAST, secrets, IaC, licenses. Open one reachable and one auto-ignored finding. Note why.
3. Turn on GitHub PR gating (Aikido PR Checks app). Open a PR that adds a hardcoded fake key. Watch the check and the inline comment.
4. Create an AutoFix PR for a dependency. Look at the version it picked and the breaking-change marker.
5. Add an `.aikido` file that excludes a folder, and an `AGENTS.md`. Rescan.

### Lab 1: AWS (warm-up, 1 hour)
1. Connect a sandbox account via the CloudFormation read-only role. Look at the trust relationship and the ARN.
2. Push Juice Shop's image to ECR. Connect ECR with the Aikido Scanner. Link the image to the repo (try the `aik:repository` ECR tag).
3. Run three Cloud Discovery queries. Make one custom CSPM rule.

### Lab 2: Google Cloud (new for you)
Setup: new GCP project, billing budget alert, Cloud Shell for commands.
1. **Connect the project** using **Workload Identity Federation** (no keys). Note the APIs it asks you to enable and the roles (Security Reviewer, Viewer). Compare with the service-account-key path.
2. **Artifact Registry:** push the Juice Shop image. Connect it with the Aikido Scanner (service account `AikidoContainerReader`). Compare with the GCP scanner option and know why Aikido's rescans daily.
3. **GKE:** smallest cluster you can (Autopilot or one small node). Deploy Juice Shop. Connect it as a Kubernetes cluster with the Aikido Helm chart, `sbomCollector.enabled=true`. Look at Kubernetes Configuration issues and container reachability.
4. **Compute Engine:** one small VM. Set up agentless VM scanning. Note the snapshot bucket permissions.
5. **Teardown:** delete the cluster, VM and registry, or delete the whole project. Disconnect the cloud in Aikido.
6. Cheat sheet: `Aikido/Practice/Cheat sheet - GCP.md`.

### Lab 3: Azure and Azure DevOps (new for you)
Setup: Azure subscription with a budget alert, plus a free Azure DevOps organization. Do the DevOps part first, since many customers use Azure DevOps even with AWS.
1. **Azure Repos:** import Juice Shop (Git, not TFVC, which PR gating doesn't support). Connect the org in Aikido with Microsoft login. Note: one Azure DevOps project maps to one workspace. Note which PAT scopes it asks for.
2. **PR gating:** set it up with a dedicated user PAT (needs to manage service hooks), then read how the **Entra service principal** option works (no secret stored). Open a PR with a fake key.
3. **AutoFix write access:** check "Third-party application access via OAuth" in Organization policies. Create an AutoFix PR.
4. **Subscription CSPM:** register an Entra app `AikidoSecurity`, client secret, Reader roles. Connect. Know what Management Groups add (Pro+).
5. **ACR:** push the image. Create a token with `content/read` and `metadata/read`. Connect.
6. **AKS:** smallest cluster. Deploy, install the Aikido Helm chart. Compare with GKE.
7. **Azure VM:** one small Linux VM. VM scanning with the custom role from the docs.
8. **Teardown:** delete the resource group. Delete the Entra app secret.
9. Cheat sheet: `Aikido/Practice/Cheat sheet - Azure.md`. Add Entra SAML notes (the `aikido_role` / Access Profile claims).

### Lab 4: Zen Firewall in Juice Shop (local, free)
1. Install Zen in Juice Shop (Node) with an `AIKIDO_TOKEN`. Run it locally in Docker.
2. Trigger a SQL injection in Detection Mode. Read the event and stack trace.
3. Switch to Blocking Mode. Repeat. Add a playbook: attack wave → block IP 30 minutes. Click Simulate Attack.
4. Add `setUser` and a rate limit on the login route.

### Lab 5: Local Scanner and gating in CI
1. Run the Local Scanner on a laptop repo, then in a GitHub Actions workflow with `--fail-on high`.
2. Image scan with release gating before push. Try an ephemeral scan to a JSON file.
3. Know the story: code never leaves the runner; only results are uploaded.

## Day-one questions to bring
- Is there an internal sandbox or demo workspace (Pro or above) and shared demo repos?
- Which clouds and Git providers come up most in our deals?
- Where do the real numbers live (noise reduction, scan times) that I'm allowed to say?
- What does a POC handoff from AE to SE look like here?
- Can I shadow two demo calls in week one?
