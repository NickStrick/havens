---
title: "Code Scanning with a Service Account Access Token"
source: https://help.aikido.dev/code-scanning/connect-your-source-code/connect-gitlab-account-to-aikido/code-scanning-with-a-service-account-access-token
section: Code Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Code Scanning with a Service Account Access Token

### ⚠️ Disclaimer

This guide is only available for **Gitlab Premium &** **Gitlab Ultimate** users. Check out our the setup with [personal access tokens](https://help.aikido.dev/code-scanning/connect-your-source-code/connect-gitlab-account-to-aikido/code-scanning-with-a-personal-access-token.md) for **Gitlab Free** users

### Introduction

You can use service account tokens which Aikido uses to perform the code scanning. You can update this token on the [update workspace access token](https://app.aikido.dev/onboarding/gitlab/update-workspace-access-token?regionRedirect=1) page.

### Creating a Service Account and Access Token

1. Navigate to the "Service Accounts" settings page. Group > Settings > Service accounts

   ![Gitlab group sidebar: highlighting "Service accounts" under the "Settings" option](https://help.aikido.dev/_assets/0f1c6be138e9/image-76.png)

2. Click on "**Add service account**"

3. Give a **Name** and **Username** to the Service Account and click **Create**

4. Click the options of the newly created service account and select **Manage access tokens**

   ![Gitlab Service Accounts overview](https://help.aikido.dev/_assets/29e43866ee73/image-77.png)

5. Click on "**Add new token**"

6. Enter a name for the token, remove the expiration date or set it to the max value and select the **api** scope

7. Click on "**Create token**"

8. Copy the token and keep it for the "[update workspace access token](https://app.aikido.dev/onboarding/gitlab/update-workspace-access-token?regionRedirect=1)" page

9. Go to the members page: **Group** > **Manage** > **Members**

   ![Gitlab Group sidebar; showing members under the manage option](https://help.aikido.dev/_assets/b5a859a50ca8/image-80.png)

10. Click "**Invite Members**"

11. Search for your new Service account created earlier and set role to "**Maintainer**"
