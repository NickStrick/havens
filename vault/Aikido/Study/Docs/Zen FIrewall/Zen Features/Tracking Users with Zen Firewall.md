---
title: "Tracking Users with Zen Firewall"
source: https://help.aikido.dev/zen-firewall/zen-features/blocking-users-with-zen-firewall
section: Zen FIrewall
fetched: 2026-11-28
generated: ingest_docs
---
# Tracking Users with Zen Firewall

Zen Firewall by Aikido provides a way to identify and block users who are unwanted or trigger attacks, enhancing your app's security by preventing malicious activity.

### Use Cases

- 🔍 **Monitoring active users:** Track user activity to identify and respond to potential threats.
- 🛡️ **Block Malicious Users**: Prevent access from users who have triggered security events

### How to Identify Users

**Step 1:** Configure the Aikido middleware using the provided installation instructions.

- [Installing Zen Firewall](https://help.aikido.dev/zen-firewall/zen-installation-instructions.md)

**Step 2:** Use the `setUser` function to specify the current user in your application's context.

Once set, Aikido will display all active users in the dashboard.

![User management dashboard showing user status and last activity for a demo app.](https://help.aikido.dev/_assets/bf247b5aa50d/Screenshot-2025-10-30-at-11.59.35.png)

**Step 2:** Identify which user to block and open the Action menu by clicking the triple dots.

![User management table showing "Active" status with a menu option to block a user.](https://help.aikido.dev/_assets/31eea93483d4/Screenshot-2025-10-30-at-11.59.44.png)

> **Note:** Note that user blocking is not immediate; it takes up to a minute for the block to take effect.

## Features

### Block a User

You can permanently block a user from accessing your application by clicking on the actions menu of a User and using the "Block User" action.

### Remove Rate Limiting

Disable Rate limiting for a specific user by clicking on the actions menu of a User and using the "Disable Rate Limiting" action. This will disable **ALL** rate limits for this specific user.

## Privacy & GDPR

Passing the user's name is optional, but it can help you identify the user in the dashboard. You will be required to list Aikido Security as a processor if you choose to share personal identifiable information (PII).
