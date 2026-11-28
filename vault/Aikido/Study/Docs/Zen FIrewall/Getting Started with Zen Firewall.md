---
title: "Getting Started with Zen Firewall"
source: https://help.aikido.dev/zen-firewall/getting-started-with-zen-firewall
section: Zen FIrewall
fetched: 2026-11-28
generated: ingest_docs
---
# Getting Started with Zen Firewall

### Introduction

Zen Firewall by Aikido is a powerful Application Firewall that embeds directly into your code to protect your applications against attacks.

[Video](https://vimeo.com/1216963383/d61fe93406)

It protects your apps by preventing user input containing dangerous strings, which usually allow for **injection** and **path traversal** attacks. Zen protects your apps from common attacks by:

- ✨ Preventing dangerous user input that enables injection and path traversal
- 🛡️ Automatically blocking critical injection attacks
- 🚦 Rate limiting routes and users
- 🤖 Blocking malicious traffic (bots, TOR, known attackers)
- 🌍 Controlling access by country
- 🔍 Monitoring outbound traffic

### Languages and How to install

> We do **not send** any data back to the cloud to do security checks. The token is only used to communicate when attacks are detected to show in the dashboard.

- **Supported:**
  - [Node.js](https://github.com/AikidoSec/firewall-node)
  - [Python](https://github.com/AikidoSec/firewall-python?tab=readme-ov-file)
  - [PHP](https://github.com/AikidoSec/firewall-php)
  - [Java](https://github.com/AikidoSec/firewall-java)
  - [.NET Core and Framework](https://github.com/AikidoSec/firewall-dotnet)
  - [Ruby](https://github.com/AikidoSec/firewall-ruby)
  - [Golang](https://github.com/AikidoSec/firewall-go) (beta)
