---
title: "Send Alerts to Multiple Slack Channels"
source: https://help.aikido.dev/getting-started/chat-and-alerts/send-alerts-to-multiple-slack-channels
section: Getting started
fetched: 2026-11-28
generated: ingest_docs
---
# Send Alerts to Multiple Slack Channels

## Introduction

Streamline your security response with Aikido by setting up tailored alerts to be sent to designated Slack channels. This guide will help you ensure that your team receives timely and relevant security notifications.

## Setting Up Slack Alerts

*Prerequisites: Ensure your Slack integration is active. You can find how to set up the Slack Integration* [*here*](https://help.aikido.dev/getting-started/chat-and-alerts/slack-notifications.md)*.*

#### Step 1: Create an Alert

- Navigate to the [Slack integration page](https://app.aikido.dev/settings/integrations/notifications/slack?regionRedirect=1) and click **Create alert**.

#### Step 2: Opt for Team-Based Notifications

- Under **Team to notify**, select **All Teams** or one team. Link repositories, containers, and other resources to that team first, so the alert only covers what that team owns.

![Configure Slack alerts for all users or specific teams with custom options.](https://help.aikido.dev/_assets/4d608a38768a/ucarecdn-d97b50e1-80b2-44fa-918e-6ac469f5c347.png)

#### Step 3: Map Channels to Teams

Create a separate alert for each notification. Instant alerts and the weekly digest can be limited to one team. SLA alerts apply to the whole workspace.

See [Slack Notifications](https://help.aikido.dev/getting-started/chat-and-alerts/slack-notifications.md) for every option on each alert type, including issue type, severity, and SLA timing.

#### Step 4: Save Your Configuration

- Confirm your choices and click 'Save Alert' to activate the alerting system.

## Implementation Tips

- Regularly review and correct team settings in Aikido to maintain alert accuracy.
- Confirm that the Slack channels correspond to the correct teams to ensure proper communication

***
