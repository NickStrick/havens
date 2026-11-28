---
title: "Connect Bitbucket Cloud"
source: https://help.aikido.dev/code-scanning/connect-your-source-code/connect-bitbucket-account-to-aikido
section: Code Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Connect Bitbucket Cloud

## Connect Bitbucket Account to Aikido

Aikido requests read-only access to your Bitbucket organization to analyze your repositories. After analysis, your code is always wiped from the system.

### 1. Logging in using Bitbucket

To get started, navigate to [https://app.aikido.dev/](https://app.aikido.dev/?regionRedirect=1) and log in with Bitbucket. This will look like the screenshot below. Here, Aikido only requests access to your identity on Bitbucket and the associated email address.

![Access request screen for account information by Aikido User Authentication, with grant or cancel options.](https://help.aikido.dev/_assets/07951e595c29/ucarecdn-10401885-4c52-4133-894a-48f9d2736781.png)

### 2. Authorizing access to an organization

On the next screen, you can choose to connect a real organization or a sample workspace. If you choose a real organization you will be redirected back to Bitbucket. Once there, pick the organization you would like to authorize.

![Aikido requests account and repository access; user must approve or deny.](https://help.aikido.dev/_assets/74422d95e937/ucarecdn-76533a25-f878-4c97-a437-e35e38c780ea.png)

### 3. Select your repos

You can optionally grant access to 1 or 2 repositories instead of all repositories as seen below:

### 4. Checking results

After granting access and validating the repositories you want to scan, Aikido will automatically start scanning. After about 1 minute, you should see the first results come in!

### Fixing a broken or expired connection

Code scanning uses the access you granted when you connected through Bitbucket, so you don't need a Workspace Access Token (WAT). WATs are only available on Bitbucket Premium and are an optional extra for [code scanning](https://help.aikido.dev/code-scanning/connect-your-source-code/connect-bitbucket-account-to-aikido/code-scanning-with-a-workspace-access-token.md) and PR gating.

If Aikido shows a connection error or an expired token for your Bitbucket workspace, reconnect it:

1. Go to [https://app.aikido.dev/onboarding/bitbucket/connect-organization](https://app.aikido.dev/onboarding/bitbucket/connect-organization?regionRedirect=1).
2. Select **Connect Bitbucket** and authorize your workspace again.

If you are not on Bitbucket Premium (for example, you downgraded), reconnecting this way is the only fix. You can't create a new Workspace Access Token.
