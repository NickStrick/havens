---
title: "Azure DevOps Boards"
source: https://help.aikido.dev/getting-started/task-management-systems/all-supported-task-trackers/azure-devops-boards
section: Getting started
fetched: 2026-11-28
generated: ingest_docs
---
# Azure DevOps Boards

This one-time setup *per workspace* allows everyone in your Aikido organization to create issues directly in Azure DevOps Boards.

Following use cases are supported :

- **Automated Ticket Creation**: Automatically create and push tickets to specified Boards projects for seamless tracking of security issues.
- **Manual Ticket Addition**: Manually add security issue tickets to Boards, ensuring targeted attention for critical vulnerabilities.

## Connecting the Aikido App to Boards

1. Navigate to [Integration Settings](https://app.aikido.dev/settings/integrations?regionRedirect=1) within the Aikido app.

2. In the 'Task Trackers' section, select 'Azure DevOps Boards'
   A modal will request some more information to authenticate:

   - **UserID**​: this is your **email**
   - **Access Token**: Can be found inside Azure DevOps. As scope, under '**Work Items**', you can select '**Read & write**'.
   - **Organisation** ***Name*****:** name of the organisation, can be found in the URL Make sure to include the organisation name ONLY, without the prefix of the url https://...

   ![Azure DevOps integration setup screen prompting for user ID, token, and organization.](https://help.aikido.dev/_assets/d9239827eeb3/ucarecdn-d8185da7-4270-4757-983c-2f49135d8433.png)

3. After filling in the credentials correctly, press save and Close the modal.
   ​

4. Open the Azure DevOps Boards Integration page to manage the auto creation settings.
   ​

   ![Azure DevOps Boards integration setup: map repos, enable autocreation, set default task type.](https://help.aikido.dev/_assets/6359990ffed9/azure-devops-boards_6ca66041-0504-4364-9a0c-281eee90ffa3.png)

## Options for Task Creation in Azure DevOps Boards via Aikido

There are two different options to create new tasks from Aikido into Boards

1. Manually create tasks from the Aikido interface
2. Automatically create new tasks via Aikido's auto creation functionality.

## 1. Manual Task Creation

1. Hover over any issue in your feed and click the ***+*** in the **assignee column.**
   ​

   ![Task assignment table section with add and options buttons.](https://help.aikido.dev/_assets/67f13ef08d40/asana_a6b1ac3d-ef37-454a-a531-b366d190f292.png)

   Alternatively, you can click the triple dots in the last columns to open up the action menu. If you have grouped issues, the triple dot action menu is available on every subissue.
   ​

   ![Actions dropdown menu with options for task management and severity adjustment.](https://help.aikido.dev/_assets/4881eda3bc68/ucarecdn-a9b48cf3-8614-447c-b1dd-252ae08967c8.png)

2. Fill in the required details in the popup modal.
   ​

   ![Azure DevOps Boards task creation form with fields for project, assignee, scope, summary, and description.](https://help.aikido.dev/_assets/4ed8f11a55cd/ucarecdn-636e8271-d106-4556-9e2f-fb9c1cc51345.png)

   ​

3. The newly created task in Boards will be linked in the Aikido Issue Detail under the 'Tasks' tab (sidepanel).

![High-priority task: Minor upgrade for @babel/traverse, assigned to aaron aikidodev.](https://help.aikido.dev/_assets/9cba4430b86a/ucarecdn-803ed3f1-1548-49b0-ba58-64e153b91f1a.png)

## 2. Automated Task Creation

> **Note:** Aikido will automatically create tasks **every hour in bulk.** There is at the moment no option to trigger this manually.

1. Go to the [Azure DevOps Boards Integration](https://app.aikido.dev/settings/integrations/tasktracker?regionRedirect=1) settings page
2. Select '**Change auto creation**'
3. Define the criteria for automatic task creation.

You can configure all of these settings in the autocreation modal:

- **On/Off:** Enable or disable autocreation. When off, the threshold is effectively set to `None`.
- **Severity threshold:** Create tickets for issues at `Critical`, `High`, `Medium`, or `Low` and above. For example, `High` creates tickets for `High` and `Critical`.
- **Issue types:** Create tickets for all issue types, or limit them to specific types like `SCA`, `SAST`, `Secrets`, `Cloud`, `IaC`, `Malware`, or `License`.
- **Daily limit:** Set the maximum number of tickets created per day. The default is `25`. Some plans support higher limits.
- **Ticket creation mode:** Create one ticket per issue group, or create separate tickets per location or scope. Per-location mode can create more tickets.
- **Scope:** Available only in per-location mode. Target all repos or clouds, only mapped repos or teams, or specific repos or clouds with include and exclude lists.

4. Aikido will then autonomously generate Boards tickets based on these settings 🚀

***
