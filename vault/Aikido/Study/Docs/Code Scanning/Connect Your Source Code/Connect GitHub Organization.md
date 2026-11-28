---
title: "Connect GitHub Organization"
source: https://help.aikido.dev/code-scanning/connect-your-source-code/connect-github-account-to-aikido
section: Code Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Connect GitHub Organization

Aikido requests read-only access to your GitHub organization to analyze your repositories. We use the new GitHub App system, so we don't have to store any tokens in our database at all. After analysis, your code is always wiped from the system.

#### 1. Logging in using GitHub

To get started, navigate to [https://app.aikido.dev/](https://app.aikido.dev/?regionRedirect=1) and log in with GitHub. This will look like the screenshot below. Here, Aikido only requests access to your identity on GitHub and the associated email address.

![Aikido Security requests GitHub authorization to access user identity and email addresses.](https://help.aikido.dev/_assets/e5fd725c5e1d/test.png)

#### 2. Authorizing access to an organization

On the next screen, you can choose to connect a real organization or a sample workspace. If you choose a real organization you will be redirected back to GitHub. Once there, pick the organization you would like to authorize. You can optionally grant access to 1 or 2 repositories instead of all repositories as seen below:

![Authorize Aikido Security to access all repositories and read email addresses on GitHub.](https://help.aikido.dev/_assets/3ced59a3408d/ucarecdn-c8faa94c-a2c8-4173-8dc3-d938951f8aae.png)

#### 3. Checking results

After granting access and validating the repositories you want to scan, Aikido will automatically start scanning. After about 1 minute, you should see the first results come in!
