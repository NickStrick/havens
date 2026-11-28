---
title: "Linked Repositories"
source: https://help.aikido.dev/deep-review/link-repositories
section: Deep Review
fetched: 2026-11-28
generated: ingest_docs
---
# Linked Repositories

Link related repositories when Deep Review needs context that lives outside the pull request's repository. This is useful when your services, shared libraries, or APIs are split across repositories.

## Step 1: Open the repository

Open [**Repositories**](https://app.aikido.dev/repositories?regionRedirect=1) and select the repository you want to configure.

## Step 2: Open the Insights tab

Open the **Insights** tab of the repository and select **Linked Repositories**.

## Step 3: Add a repository

Click **"Link Repository"**.

![Linked Repositories section of the Insights tab with a Link Repository button.](https://help.aikido.dev/_assets/82abaa9ca402/deep-review-linked-repositories.png)

## Step 4: Select the repository and add context

Search for the repository Deep Review should use as additional context. Optionally use the **Instruction** field to explain how the repository is related, for example that it holds the backend API your frontend calls. Then click **"Link Repository"**.

![Link Repository dialog with a repository search field and an optional instruction field.](https://help.aikido.dev/_assets/a21db69325b5/deep-review-link-repository.png)

Each repository can link the following number of repositories, depending on your Aikido plan:

| Plan | Linked repositories per repository |
| --- | --- |
| Developer | 0 |
| Basic | 1 |
| Pro | 1 |
| Advanced | 5 |
| Enterprise | 10 |
