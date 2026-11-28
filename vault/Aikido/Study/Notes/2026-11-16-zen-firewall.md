---
date: 2026-11-16
topic: Zen Firewall, a firewall that lives inside the app instead of in front of it
author: Mirelle Tidecall (Scholar)
sources:
  - https://help.aikido.dev/zen-firewall/getting-started-with-zen-firewall
  - https://help.aikido.dev/zen-firewall/how-does-zen-work
  - https://help.aikido.dev/zen-firewall/protect-your-app-with-zen-firewall
  - https://help.aikido.dev/zen-firewall/zen-features/blocking-vs-detection-mode-in-zen-firewall
  - https://help.aikido.dev/zen-firewall/zen-features/playbooks
  - https://help.aikido.dev/zen-firewall/zen-features/setting-up-rate-limiting-for-routes
  - https://help.aikido.dev/zen-firewall/zen-features/idor-protection-with-zen-firewall
  - https://help.aikido.dev/zen-firewall/miscellaneous/how-zen-works-performance-reliability
  - https://help.aikido.dev/zen-firewall/miscellaneous/data-sent-by-aikido-zen
  - https://help.aikido.dev/runtime-sensors/runtime-sensors-overview
---
# Zen Firewall: a firewall inside the app, not in front of it

## Warm-up (answer out loud before reading on)
1. A WAF sees the request `?name=' OR 1=1 --`. What can't it see that would tell it whether this request is dangerous?
2. You find a SQL injection on Friday. The fix ships Wednesday. What protects you in between?
3. Name one attack an in-app firewall can't stop, no matter how smart it is.

## Where your notes already land well
- Your four domains: **Code, Cloud, Attack, Protect.** Zen is the main piece of Protect. It defends the running app in production.
- "Real-time / continuous in production." Correct. Zen checks every request in the app process as it happens.

> [!warning] Check these against the docs
> - **eBPF is not Zen.** Your interview Scenario B (eBPF probes catching `execve` syscalls) describes **Runtime Sensors**, a separate product for Kubernetes clusters and Linux VMs. Zen works differently: it's a library inside your app that instruments functions like `mysql.query` and `fs.readFile`. Keep the two apart on calls: Zen protects the application, Runtime Sensors watch the host and containers.
> - **Zen does not stop DDoS.** The docs say so directly. It sits too far inside the stack to stop a flood of traffic. A network firewall or WAF is still needed for that.
> - **Zen starts in Detection Mode.** It reports attacks but lets them through until someone switches on Blocking Mode. Don't demo "it blocks out of the box" without checking the mode.

## 1. The concept in plain words
A normal web application firewall (WAF) stands at the door and inspects every visitor's bag for suspicious shapes. It never sees what the visitor does inside. Zen is a small library you install into the app itself. When user input is about to reach a dangerous place, like a database query, a file path or an outbound web request, Zen checks whether that input changes what the operation does. If it does, Zen stops that one operation and records exactly where it happened.

## 2. The technical detail

### Stage 1: How it decides
- Zen **instruments key packages and built-in modules**, for example `fs.readFile`, `http.request`, `fetch` and `mysql.query` in Node.js.
- It traces user input to the spot where it's used. If the input breaks out of SQL quotes, changes a file path, or changes the hostname of an outbound call, Zen throws an exception before the operation runs and captures a stack trace for the developers.
- Because it sees the real context, it needs less tuning than a WAF that pattern-matches on the request alone.
- **Languages:** Node.js, Python, PHP, Java, .NET, Go and Ruby. Installs with roughly one command, like adding OpenTelemetry.

Source: [How Does Zen Work?](https://help.aikido.dev/zen-firewall/how-does-zen-work)

### Stage 2: Detection Mode vs Blocking Mode
- **Detection Mode (default):** logs attacks and lets them through. Good for a trial period.
- **Blocking Mode:** blocks SQL injection, NoSQL injection, shell injection, path traversal and SSRF.
- Bot blocking, known threat actors, Tor and country blocking are **separate switches**. They're enforced even in Detection Mode.

Source: [Blocking vs Detection Mode](https://help.aikido.dev/zen-firewall/zen-features/blocking-vs-detection-mode-in-zen-firewall).

### Stage 3: The setup checklist (from the docs)
1. Turn on **Blocking Mode**.
2. Add **playbooks**: "Attack wave detected → Block IP for 30 minutes". Blocking Mode stops one request; a playbook blocks the attacker behind it. Your own app can send events too, with `track` (for example failed logins).
3. Block **known threat actors** (CrowdSec lists: botnets, brute forcers, exploit scanners).
4. Monitor or block **bots** by category.
5. Block **countries** you don't serve.
6. Call **`setUser`** so Zen knows who made a request. Then you can block a user or rate limit per user.
7. **Rate limit** routes like login and password reset, by IP, user, or a group such as a company ID. Not available in serverless.
8. Review **outbound domains**. This catches shadow IT, like production data going to an AI API nobody approved.

Source: [Protect Your App with Zen Firewall](https://help.aikido.dev/zen-firewall/protect-your-app-with-zen-firewall).

### Stage 4: Extras that WAFs don't have
- **IDOR protection:** Zen checks SQL queries at runtime and throws an error if a query is missing the tenant filter (for example `tenant_id`) or uses the wrong one. In Node.js it works with mysql/mysql2, pg and SQLite, so ORMs like Drizzle, Knex, Sequelize and TypeORM work too. Source: [IDOR Protection](https://help.aikido.dev/zen-firewall/zen-features/idor-protection-with-zen-firewall).
- **Attack waves:** Zen spots scanners probing for `.env`, `.git/config` or `wp-config.php`, and a playbook can block that IP.
- **Automatic API docs:** Zen samples live traffic to build an OpenAPI spec that Aikido can use for API testing.
- **AI usage tracking:** tokens, models and cost estimates for calls to providers like OpenAI and Anthropic.

### Stage 5: The objections it has to survive
- **Performance:** all checks run locally in the app. Zen talks to Aikido in a background process, not once per request.
- **Reliability:** if Zen loses its connection, the app keeps running and basic attack blocking stays on. Only features like bot detection may be limited until it reconnects.
- **Privacy:** Zen sends aggregated stats every 10 minutes (routes and hit counts, packages, outbound hostnames). It doesn't send request payloads, except details of a detected attack.

Sources: [Performance & Reliability](https://help.aikido.dev/zen-firewall/miscellaneous/how-zen-works-performance-reliability), [Data sent by Aikido Zen](https://help.aikido.dev/zen-firewall/miscellaneous/data-sent-by-aikido-zen).

### Where Zen fits next to the rest of Aikido
Code scanning finds a bug before release. AutoFix and pentest retests close it. Zen is the safety net while the fix is on its way, and for legacy apps nobody wants to touch. The docs' line on legacy apps: scanners report issues but don't stop attacks, and WAFs lack context. Zen works with the app as it exists today.

## 3. In a demo (60 seconds)
1. Open a Zen app's **Firewall** tab. Point at Blocking Mode. Say: "Starts in detection so you can watch first. One switch to block."
2. Click **Simulate Attack** on attack waves. Say: "That's what a scanner probing your app looks like. Here's the IP."
3. Open the **Playbooks** tab. Say: "Attack wave detected, block the IP for 30 minutes. Nobody has to be watching."
4. Open a blocked injection event and show the stack trace. Say: "Not just 'blocked'. Here's the exact line of code it was about to hit."
5. Open **Outbound Domains**. Say: "And here's every external service your app talks to. Anything new pings you."

## 4. Analogy for a non-technical buyer
A WAF is the security guard at the front door checking bags. Zen is a guard standing next to the vault. It doesn't care what a visitor looks like. It only cares whether they're about to open the vault without permission, and it stops that one move.

## 5. Quiz
Take it in the Ellora inbox. Your answers are graded there and saved to Log/Answers/.

```form
title: Quiz
fields:
  - id: q1
    type: choice
    label: How does Zen decide that a request is an attack?
    options: [It pattern-matches the raw HTTP request at the network edge, It traces user input to risky functions inside the app and checks whether it changes the operation, It asks the Aikido cloud on every request, It blocks every request with a quote character]
    answer: It traces user input to risky functions inside the app and checks whether it changes the operation
    explain: Zen instruments functions like mysql.query and fs.readFile, then throws before the unsafe operation runs.
  - id: q2
    type: choice
    label: Zen was just installed and a SQL injection arrives. What happens by default?
    options: [It is blocked, It is reported but let through, The app crashes, The IP is banned for 30 minutes]
    answer: It is reported but let through
    explain: Zen starts in Detection Mode. Switch on Blocking Mode to stop attacks.
  - id: q3
    type: choice
    label: Which attack can Zen not defend against?
    options: [SQL injection, Path traversal, A large DDoS flood, SSRF]
    answer: A large DDoS flood
    explain: Zen sits inside the app, too far in to stop a traffic flood. A network firewall or WAF handles that.
  - id: q4
    type: multi
    label: Which are true about Zen? Pick two.
    options: [Security checks run locally in the app, Basic attack blocking keeps working if Zen loses its connection, It sends every request payload to Aikido, It is built on eBPF kernel probes]
    answer: [Security checks run locally in the app, Basic attack blocking keeps working if Zen loses its connection]
    explain: eBPF is Runtime Sensors. Zen sends only aggregated stats plus details of detected attacks.
  - id: q5
    type: choice
    label: Blocking Mode stops one attack request. What stops the attacker from trying again?
    options: [A playbook that blocks the IP, A SAST rule, Exporting an SBOM, Turning on Detection Mode]
    answer: A playbook that blocks the IP
    explain: For example Attack wave detected then Block IP for 30 minutes.
  - id: q6
    type: choice
    label: "Review from 2026-11-15 (containers): what unlocks Container AutoFix for an image?"
    options: [Linking the image to its code repository, Turning on Blocking Mode, Exporting an SBOM, Connecting Slack]
    answer: Linking the image to its code repository
    explain: Once linked, Aikido can find the Dockerfile and open a fix PR.
  - id: q7
    type: choice
    label: "Review from 2026-11-13 (CSPM): can Aikido's AWS role change your infrastructure?"
    options: [Yes to auto-fix misconfigurations, No it can audit but not edit, Only in staging accounts, Only with admin approval]
    answer: No it can audit but not edit
    explain: The role has read-only audit permissions.
```
