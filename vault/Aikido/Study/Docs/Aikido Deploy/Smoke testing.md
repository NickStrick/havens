---
title: "Smoke testing"
source: https://help.aikido.dev/aikido-deploy/smoke-testing
section: Aikido Deploy
fetched: 2026-11-28
generated: ingest_docs
---
# Smoke testing

Aikido Deploy validates the changes are not impacting the functionality of the application by running a smoke test on a live environment.

Smoke tests are configured per respository and environment, for each environment you specify:

- the domain Aikido Deploy should connect to
- the credentials Aikido Deploy should use to authenticate
- the instructions to follow to execute the smoke test

Aikido Deploy will tell you wether the smoke test passed or failed and give you a report with screenshots on what it actually tested.

## IP addresses for Aikido Deploy Smoke Testing

Aikido uses dedicated IP addresses to perform smoke testing in your environment. To prevent connectivity issues, rate limiting, or security blocks, add these IPs to your firewall’s allowlist or other security software:

- 34.252.102.184
- 52.48.122.82
- 52.49.182.62
- 52.209.168.11
- 52.210.210.125
- 54.76.103.212
- 54.194.175.200
- 54.217.255.121

### Private networks

If your application is hosted on a strictly private network, VPN, or intranet that cannot accept inbound traffic from the public internet, you can use [Aikido Broker](https://help.aikido.dev/pentests/configure-a-pentest/pentesting-with-the-broker.md). Install the broker inside your network, register the internal URLs, and add the **internal domains** in the smoke test configuration, Aikido Deploy will automatically connect through the broker. Inbound allowlisting is not required.
