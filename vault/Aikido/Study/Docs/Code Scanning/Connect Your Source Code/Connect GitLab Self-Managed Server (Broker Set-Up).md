---
title: "Connect GitLab Self-Managed Server (Broker Set-Up)"
source: https://help.aikido.dev/code-scanning/connect-your-source-code/connect-gitlab-self-managed-server-to-aikido/connect-gitlab-self-managed-server-broker-set-up
section: Code Scanning
fetched: 2026-11-28
generated: ingest_docs
---
# Connect GitLab Self-Managed Server (Broker Set-Up)

Aikido lets you connect a self-managed GitLab instance to scan and secure your code. Follow the steps below to connect your GitLab server to Aikido.

### Before you start

- The person setting this up needs access to both the GitLab instance **and** the GitLab group you want to connect.

> **Warning:** An Aikido workspace always maps to a single GitLab group.
>
> We recommend connecting Aikido to a top-level (root) group that contains all subgroups. If you don’t have a root group, create one workspace per GitLab group. You can do this after creating your first workspace via the top-left dropdown: “Add another workspace”.

## Configuration

### Step 1

**Create an Aikido account**

To connect your GitLab server, first sign up or log in to Aikido using Google or Microsoft. On the [signup screen](https://app.aikido.dev/login?regionRedirect=1), click **Google / Microsoft**.

### Step 2

**Start the GitLab setup**

Once you’re authenticated, create a new workspace by clicking **Self-Managed** in the GitLab section.

### Step 3

**Enable Broker access**

Enable the **Aikido broker** by clicking the toggle in the "Advanced Connection Options" section.

Click **Create Group** to continue.

### Step 4

**Configure the Broker**

Configure the Broker using the guide below. After you deploy it, return here to finish the GitLab setup.

- [Aikido Broker for Internal Applications](https://help.aikido.dev/miscellaneous-info/aikido-broker-for-internal-applications.md)

### Step 5

**Complete GitLab server setup**

After you create the broker and deploy it in your environment, you can complete the GitLab setup.

First, copy the **Broker URL**. It looks similar to this:

```
https://55673-355dsfwea68cb.aikidobroker.com
```

Then click **Complete GitLab Server Setup**.

### Step 6

**Enter the Broker URL**

Paste the Broker resource URL from the previous step in the input field for the "server URL".

### Step 7

**Create a GitLab personal access token (PAT)**

Next, create a personal access token (PAT). We recommend using a dedicated service account

- Log in to your GitLab server
- Go to the admin area (`/admin`)
- Go to **Settings** → **Service accounts**
- Click **Add service account**, enter a name, then save

> **Warning:** Add the service account to the GitLab group you want to connect, like any other user. See GitLab’s docs on [group members](https://docs.gitlab.com/user/group/manage/).

Now that the service account is created, you can create a PAT for it by clicking the three dots and select "**Manage access tokens**"

- Click on "**Add new token**"
- Enter a name for the token, for example: `Aikido Security Access Token`
- Set an expiration date that matches your internal policy. Rotate the token before it expires.
- We need the following scopes to be selected:
  - **read_user**
  - **read_api**
  - **read_repository**
- Click the **Create token** button at the bottom of the form.

- Copy the token being shown on the screen and enter it in the input field.

**Important:** You won’t be able to see the token again after you leave this screen. Copy it before you continue.

Aikido will now check the connection to your GitLab server. If it fails, double-check the server URL and the token.

### Step 8

**Complete the installation**

After you click **Next, Connect Group**, select the group you want to start with. You can always connect more groups later.

In the final step, select the repositories you want Aikido to monitor.

> **Note:** Also scanning your GitLab container registry through the Broker? The registry usually runs on its own host that needs a separate Broker resource. See [GitLab Self Managed Container Registry](https://help.aikido.dev/container-image-scanning/standalone-registries/gitlab-self-managed-container-registry.md#connect-a-registry-on-an-internal-network-broker).
