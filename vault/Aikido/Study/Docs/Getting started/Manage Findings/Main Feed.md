---
title: "Main Feed"
source: https://help.aikido.dev/getting-started/core-functionalities/main-feed
section: Getting started
fetched: 2026-11-28
generated: ingest_docs
---
# Main Feed

Aikido's Feed is meticulously designed to streamline security management: it groups similar issues for clarity, allows for customizable views to highlight what's currently important. The main feed focusses on open issues only. Snoozed and ignored issues are accessible on a separate page for a clean giving a focused and clean overview.

[Video](https://vimeo.com/1221779979/217c87dec5)

### Aikido's Main Feed

The **Feed** is the central hub for monitoring and managing security issues. A similar view can be found all over Aikido when going into details of repositories, clouds and domains.

By default, Aikido enables the **Focus** view, containing all issues that are important to follow-up. By toggling to **All** we will also show issues that have been auto-triaged and ignored.

*Status Column*

Shows the status of the particular issue.

- *New*: issues that have been around for less than 7 days

- *To Do:* all other issues that are still unresolved

- *Task Open:* only when a task manager is linked

- *PR Open:* clicking will take you to PR / branch scan overview.

### Sidebar

Aikido's Feed is equipped with a detailed sidebar, designed to provide users with comprehensive information and actionable options for each security issue. The image below shows the main important actions one can take.

**#1 Group Actions:** these are actions that can be taken on group level of an issue.

**#2 Subissue Actions:** you can also take actions on a subissue separately. This can be important when certain subissues want to be snoozed or ignored, but the overall issue group should remain in the main feed.

**#3 Reachability Analysis:** visualizes accessible code paths for that specific issue.

**#4 Detail Screen**: Separate detail screen with even more information (e.g., CVE information).

![Security dashboard showing a critical vulnerability in the 'bson' package with actionable steps.](https://help.aikido.dev/_assets/583cf226a54e/ucarecdn-7d0dadc8-a23e-4f23-b207-c1710b0ce1df.png)

**Reachability Analysis**

### Filter Issues

You can easily adjust the view in order to filter on those issues that are most important to you in the moment. These filters can be found above the issue table in every feed view. You can filter on

- **Issue Type**
- **Predefined filtered views**
  - If you are using the [**SLA functionality**](https://help.aikido.dev/getting-started/core-functionalities/enable-slas-in-aikido.md), you will be able to see all upcoming and out of SLA issues

### Export Issues to CSV or PDF

You can export a CSV or PDF of issues. You can configure which issues to export exactly. This can be triggered from the Actions menu in the top right.

![Export issues: Filter by status, type, team, and format for CSV or PDF download.](https://help.aikido.dev/_assets/f6ea4ef04d1c/ucarecdn-fc64121c-f6e4-4e98-87b9-e2c0cedcdf20.png)

### Show issues per team or project

**Aikido's Feed** features a **team filter** at the top of the page. This filter allows users to tailor the feed to display only the issues relevant to selected teams ([📖 Set Up Teams](https://help.aikido.dev/getting-started/manage-teams-and-applications/managing-user-access-with-teams.md)).

![Team selector dropdown with search and statistics on solved and new issues.](https://help.aikido.dev/_assets/5e22bbbc31be/ucarecdn-1c6dccbd-d42b-46d0-afb8-741ac1a85163.png)
