---
title: "Connect GitLab Cloud"
source: https://help.aikido.dev/code-scanning/connect-your-source-code/connect-gitlab-account-to-aikido
section: Code Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Connect GitLab Cloud

Aikido requests read-only access to your GitLab group to analyze your projects. After analysis, your code is always wiped from the system.

***Important before you start***

- If your GitLab is behind a firewall, we have a [list of Static IPs](https://help.aikido.dev/code-scanning/miscellaneous/allowing-ip-addresses-for-code-container-scanning.md) you can allowlist.
- The person who sets up the account needs to have access rights both to the GitLab instance **and** GitLab group.

> **Note:** Important that the user direct member of the subgroup. Inherited membership is not supported for this action.

> **Warning:**
>
> - Important that the user setting up the workspace is a direct member of each Gitlab (sub)group. Inherited membership alone is not sufficient.
> - An Aikido workspace maps by default to a single GitLab group. We recommend to connect Aikido to a top-level GitLab group (i.e. root group) that contains all subgroups. If that's not possible and you need to connect multiple groups to the same Aikido workspace, please follow the specific instructions for [Connecting multiple top-level GitLab groups to a single workspace](https://help.aikido.dev/code-scanning/connect-your-source-code/connect-gitlab-account-to-aikido/connecting-multiple-top-level-gitlab-groups-to-a-single-workspace.md).

> **Tip:** **Repositories not linked to a group**, but linked to just your user can currently not be scanned. If you do have personal repositories which you'd like to have scanned, we recommend to create a personal group, or transfer them to a group you own.

#### Step 1. Logging in using GitLab

To get started, navigate to [https://app.aikido.dev](https://app.aikido.dev/?regionRedirect=1) and log in with GitLab. This will look like the screenshot below. Here, Aikido only requests access to your identity on GitLab and the associated email address.

![Aikido Security requests access to read personal information from a GitLab account.](https://help.aikido.dev/_assets/164f5974405f/ucarecdn-dd58925f-aa33-4b89-9e02-bd75cc1009ad.png)

#### Step 2. Creating a workspace, join an existing workspace or create a demo

After authorizing Aikido to read your personal GitLab information you get the following screen.

On this page you can do one of 3 things:

- **Create a new workspace:** select this option if you want to connect a GitLab group to Aikido and start scanning your code repositories and clouds.
- **Join your team:** select this option if someone in your organization already connected a GitLab group to Aikido, and you'd like to get access to it
- **Use sample repo:** want to have a sneak peak of what Aikido looks like and what it can do? Create a demo account to get a taste of Aikido. You can always connect your GitLab group at a later moment

#### Step 3. Connect a GitLab group to Aikido

If you would like to create a new workspace, Aikido will need **read-only access** to your projects and groups. We will therefore redirect you back to GitLab so you can authorize Aikido.

**Note.** This does *not* give access to the actual repos yet. Selecting which ones you want to have scanned is in the step after this one.

![Aikido Security requests GitLab read access and user information authorization.](https://help.aikido.dev/_assets/fa43abbbef9f/ucarecdn-b461947a-bf2e-4a4e-936a-84efb59a1f48.png)

#### Step 4. Selecting groups & selecting repos

After authorizing Aikido to read your groups and projects, you can select which group you'd like to connect to Aikido.

**Note:** Aikido will include any subgroups of the GitLab group you selected in the workspace

​After selecting the groups of choice, you can choose which repositories you want to give access to.

#### 5. Checking results

After granting access and validating the repositories you want to scan, Aikido will automatically start scanning. After about 1 minute, you should see the first results come in!
