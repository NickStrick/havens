---
title: "Shortcut"
source: https://help.aikido.dev/getting-started/task-management-systems/all-supported-task-trackers/shortcut
section: Getting started
fetched: 2026-11-28
generated: ingest_docs
---
# Shortcut

This one-time setup *per workspace* allows everyone in your Aikido organization to create issues directly in Shortcut.

Following use cases are supported :

- **Automated Ticket Creation**: Automatically create and push tickets to specified Shortcut projects for seamless tracking of security issues.
- **Manual Ticket Addition**: Manually add security issue tickets to Shortcut, ensuring targeted attention for critical vulnerabilities.

## Connecting the Aikido App to Shortcut

1. Navigate to [Integration Settings](https://app.aikido.dev/settings/integrations?regionRedirect=1) within the Aikido app.

2. In the 'Task Trackers' section, select 'Shortcut'

3. A prompt will request authorization for Shortcut.
   ​

   ![Shortcut issue-tracking setup screen prompting for API key configuration.](https://help.aikido.dev/_assets/661753e1730d/shortcut_47c4c8f3-3a8c-4029-ade4-7aae235f0cf1.png)

   ​

4. Login into your Shortcut account

5. Grant Aikido permission to access your Shortcut workspace

6. Once authorized, Aikido is successfully connected to Shortcut, enhancing your task management capabilities 🚀

![Shortcut autocreation settings with severity, issue types, daily task limit, ticket creation, and scope options.](https://help.aikido.dev/_assets/7c718a5dc147/shortcut-autocreation-settings.png)

## Options for Task Creation in Shortcut via Aikido

There are two different options to create new tasks from Aikido into Shortcut.

1. Manually create tasks from the Aikido interface
2. Automatically create new tasks via Aikido's auto creation functionality.

## 1. Manual Task Creation

1. Hover over any issue in your feed and click the ***+*** in the **assignee column.**
   ​

   ![Task table section showing "Assignee" field with add and options buttons.](https://help.aikido.dev/_assets/67f13ef08d40/asana_a6b1ac3d-ef37-454a-a531-b366d190f292.png)

   Alternatively, you can click the triple dots in the last columns to open up the action menu. If you have grouped issues, the triple dot action menu is available on every subissue.
   ​

   ![Dropdown menu with task management actions: create, snooze, ignore, copy link, adjust severity.](https://help.aikido.dev/_assets/3578658e8769/shortcut_357ca834-144e-425d-80c3-e125c3b7ccd7.png)

2. Fill in the required details in the popup modal.
   ​

3. The newly created task in ClickUp will be linked in the Aikido Issue Detail under the 'Tasks' tab (sidepanel).

![High-priority tzinfo upgrade task, currently unassigned and open for action.](https://help.aikido.dev/_assets/97acde3560e6/shortcut_ad2fc758-eca3-4e95-94e4-7fb186aca52b.png)

## 2. Automated Task Creation

> **Note:** Aikido will automatically create tasks **every hour in bulk.** There is at the moment no option to trigger this manually.

1. Go to the [Shortcut Integration](https://app.aikido.dev/settings/integrations/tasktracker?regionRedirect=1) settings
2. Select '**Change auto creation**'
3. Define the criteria for automatic task creation.

You can configure all of these settings in the autocreation modal:

- **On/Off:** Enable or disable autocreation. When off, the threshold is effectively set to `None`.
- **Severity threshold:** Create tickets for issues at `Critical`, `High`, `Medium`, or `Low` and above. For example, `High` creates tickets for `High` and `Critical`.
- **Issue types:** Create tickets for all issue types, or limit them to specific types like `SCA`, `SAST`, `Secrets`, `Cloud`, `IaC`, `Malware`, or `License`.
- **Daily limit:** Set the maximum number of tickets created per day. The default is `25`. Some plans support higher limits.
- **Ticket creation mode:** Create one ticket per issue group, or create separate tickets per location or scope. Per-location mode can create more tickets.
- **Scope:** Available only in per-location mode. Target all repos or clouds, only mapped repos or teams, or specific repos or clouds with include and exclude lists.

4. Aikido will then autonomously generate Shortcut tickets based on these settings 🚀

***
