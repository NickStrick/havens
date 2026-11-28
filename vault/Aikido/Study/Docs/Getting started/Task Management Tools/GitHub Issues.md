---
title: "GitHub Issues"
source: https://help.aikido.dev/getting-started/task-management-systems/all-supported-task-trackers/github-issues
section: Getting started
fetched: 2026-11-28
generated: ingest_docs
---
# GitHub Issues

This one-time setup *per workspace* allows everyone in your Aikido organization to create issues directly in GitHub Issues

Following use cases are supported :

- **Manual Ticket Addition**: Manually sync security issue tickets to GitHub Issues.
- **Automated Ticket Creation**: Automatically create and push tickets to specified GitHub Issue projects/repos.

> **Warning:** All issues will be automatically created in the respective repo. If you wish to disable this functionality, contact us.

> **Note:** This integration is for GitHub.com. If you are on a GitHub Enterprise Cloud with data residency tenant (`SUBDOMAIN.ghe.com`), use the [GitHub Enterprise Cloud Issues](https://help.aikido.dev/getting-started/task-management-systems/all-supported-task-trackers/github-enterprise-cloud-issues.md) integration instead.

### Prerequisites

- GitHub account needs to be an organisation account
- Issues need to be enabled inside GitHub

### Connecting the Aikido App to GitHub Issues

1. Navigate to [Integration Settings](https://app.aikido.dev/settings/integrations?regionRedirect=1) within the Aikido app.

2. In the 'Task Trackers' section, select 'GitHub Issues'

3. **Install the Issues App inside your organisation** ([Install Link](https://github.com/apps/aikido-issues/installations/new)). This is needed in order to select your organisation.
   ​

   ![GitHub issue-tracking integration setup requires authorization and organization configuration.](https://help.aikido.dev/_assets/93b533fc1384/ucarecdn-bb36cac9-b2e2-49f3-9efc-eccad640cb18.png)

4. Select your organisation and repos
   ​

   ![Aikido Issues installation prompt with user selection interface.](https://help.aikido.dev/_assets/7d85c606e8b9/ucarecdn-4563a93d-56a5-4793-9297-dd32eadc05b5.png)

5. When installed succesfully, you will get a notification on top of the page in GitHub. **Return to Aikido.**
   ​

   ![Notification confirming "Aikido Issues" was updated for the specified user account.](https://help.aikido.dev/_assets/a6e151429198/ucarecdn-6f174321-dada-40f3-938e-635ce3e1a691.png)

6. **Select your organisation** in the modal.
   ​

   ![Dropdown menu for selecting an organization in settings.](https://help.aikido.dev/_assets/f248f1bc274a/ucarecdn-869211a2-7d05-499d-95b1-76188d6f4518.png)

7. **Click Save.** The status will now change to **Connected.**

   ![GitHub issue-tracking integration successfully connected and ready for use.](https://help.aikido.dev/_assets/d28c3cf8391f/ucarecdn-1816d0df-29de-4d8e-9d64-da3851964f10.png)

8. Close the modal & open the GitHub Issues Integration page. By default all issues will be synced to the 'Default Repo'. **Contact us** if you'd like to have autosyncing issues to the respective repo.

You can set a Default Label that will be send for all Aikido Issues. These will be synced and appear in GitHub.​
​

![Open GitHub issue for minor aws/aws-sdk-php upgrade, labeled low priority security fix.](https://help.aikido.dev/_assets/2c90aeb18f9a/ucarecdn-39e93b13-3513-4384-b079-1b9cba20563e.png)

#### Options for Task Creation in GitHub Issues via Aikido

There are two different options to create new tasks from Aikido into GitHub Issues

1. Manually create tasks from the Aikido interface
2. Automatically create new tasks via Aikido's auto creation functionality.

### Manual Task Creation

1. Hover over any issue in your feed and click the ***+*** in the **assignee column.**
   ​

   ![Task management interface showing "Assignee" column with add and options buttons.](https://help.aikido.dev/_assets/67f13ef08d40/asana_a6b1ac3d-ef37-454a-a531-b366d190f292.png)

   Alternatively, you can click the triple dots in the last columns to open up the action menu. If you have grouped issues, the triple dot action menu is available on every subissue.
   ​

   ![Dropdown menu with task management actions: create, snooze, ignore, copy link, adjust severity.](https://help.aikido.dev/_assets/dcce38234fd3/ucarecdn-7e71f2c8-d4a3-4214-9fc0-26341486d030.png)

2. Fill in the required details in the popup modal.
   ​

   ![Form for creating a new GitHub issue task with project, assignee, and description fields.](https://help.aikido.dev/_assets/39c750f19edf/ucarecdn-c876d6f9-e42b-4d14-9e16-6d8f0474d73d.png)

   ​

3. The newly created task in GitHub Issues will be linked in the Aikido Issue Detail under the 'Tasks' tab (sidepanel).

![Task management dashboard showing a low-priority AWS SDK PHP upgrade task.](https://help.aikido.dev/_assets/cc10cba9af14/ucarecdn-8160a9aa-cc40-4bab-9d96-e0f9f7b3f4c6.png)

### Automated Task Creation

> **Note:** Aikido will automatically create tasks **every hour in bulk.** There is at the moment no option to trigger this manually.

1. Go to the [GitHub Integration](https://app.aikido.dev/settings/integrations/tasktracker?regionRedirect=1) settings page
2. Make sure to enable '**Autocreation**' by clicking the toggle to **On.**
3. Define the criteria for automatic task creation.

You can configure all of these settings in the autocreation modal:

- **On/Off:** Enable or disable autocreation. When off, the threshold is effectively set to `None`.
- **Severity threshold:** Create tickets for issues at `Critical`, `High`, `Medium`, or `Low` and above. For example, `High` creates tickets for `High` and `Critical`.
- **Issue types:** Create tickets for all issue types, or limit them to specific types like `SCA`, `SAST`, `Secrets`, `Cloud`, `IaC`, `Malware`, or `License`.
- **Daily limit:** Set the maximum number of tickets created per day. The default is `25`. Some plans support higher limits.
- **Ticket creation mode:** Create one ticket per issue group, or create separate tickets per location or scope. Per-location mode can create more tickets.
- **Scope:** Available only in per-location mode. Target all repos or clouds, only mapped repos or teams, or specific repos or clouds with include and exclude lists.

4. Aikido will then autonomously generate GitHub Issues based on these settings 🚀

### Automatically Close Issues in GitHub

Aikido can automatically close linked GitHub issues once the related vulnerability is resolved in Aikido, for example after a successful scan no longer reports it, or when you manually mark it solved. The GitHub issue is only closed when there are no remaining open or snoozed Aikido issues for that link (ignored issues do not block closing). You need a GitHub issue linked to the Aikido finding for this to apply.

***
