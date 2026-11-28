---
title: "Installing Zen Firewall - Setup Summary"
source: https://help.aikido.dev/zen-firewall/zen-installation-instructions
section: Zen FIrewall
fetched: 2026-11-28
generated: ingest_docs
---
# Installing Zen Firewall: nested pages (summary)

56 setup pages live under this section. They were not downloaded,
to keep the vault focused on concepts. This list shows what each one covers.
To pull them in, remove this section's URL from SUMMARIZE_NESTED in
forge/ingest_docs.py and run it again.

- [Configuration via Environment Variables](https://help.aikido.dev/zen-firewall/zen-installation-instructions/configuration-via-environment-variables): Use the AIKIDOTOKEN env variable to set the token you generated in Aikido: You can use the AIKIDOBLOCK env variable to enable blocking mode.
- [Creating an Aikido Zen Firewall Token](https://help.aikido.dev/zen-firewall/zen-installation-instructions/creating-an-aikido-zen-firewall-token): Create your Aikido account if you haven't done so already 2.
- [Proxy & Load Balancer Settings](https://help.aikido.dev/zen-firewall/zen-installation-instructions/proxy-load-balancer-settings): We'll automatically use the x-forwarded-for header to determine the client's IP address when behind a proxy.
- [Zen Firewall for Serverless Environments](https://help.aikido.dev/zen-firewall/zen-installation-instructions/setup-and-installation-of-zen-firewall-for-serverless-environments): Zen Firewall can be deployed directly into popular serverless platforms to protect your applications and event-driven workloads.
- [Zen Firewall for Dotnet](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-dotnet): Zen Firewall for Dotnet
- [Zen Firewall for Golang](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-golang): Zen Firewall for Golang
- [Zen Firewall for Java, Kotlin and Groovy](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-java-kotlin-and-groovy): Zen Firewall for Java, Kotlin and Groovy
- [Zen Firewall for Nodejs (JavaScript & TypeScript)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript): Zen Firewall for Nodejs (JavaScript & TypeScript)
- [Zen Firewall for PHP](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php): Zen Firewall for PHP
- [Zen Firewall for Python](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-python): Zen Firewall for Python
- [Zen Firewall for Ruby](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-ruby): Zen Firewall for Ruby

## Zen Firewall for Dotnet
- [ASP.NET Core](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-dotnet/aspnet-core): https://github.com/AikidoSec/firewall-dotnet C#/.NET 6+ (tested up to .NET 10).
- [ASP.NET Framework (including OWIN)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-dotnet/aspnet-framework): https://github.com/AikidoSec/firewall-dotnet C#/.NET Framework 4.6+ (tested up to 4.8.x).

## Zen Firewall for Golang
- [Go (Echo)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-golang/echo): https://github.com/AikidoSec/firewall-go Go 1.24+.
- [Go (Gin)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-golang/gin): https://github.com/AikidoSec/firewall-go Go 1.24+.
- [Go (net/http and Chi)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-golang/go-net-http-and-chi): https://github.com/AikidoSec/firewall-go Go 1.24+.

## Zen Firewall for Java, Kotlin and Groovy
- [Java (Javalin)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-java-kotlin-and-groovy/javalin): https://github.com/AikidoSec/firewall-java Java 17+ (tested up to Java 21; also supports Kotlin/Groovy with same agent).
- [Java (Spring MVC)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-java-kotlin-and-groovy/spring-mvc): https://github.com/AikidoSec/firewall-java Java 17+ (tested up to Java 21; also supports Kotlin/Groovy with same agent).
- [Java (Spring WebFlux)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-java-kotlin-and-groovy/spring-webflux): https://github.com/AikidoSec/firewall-java Spring WebFlux support is still evolving because of thread/context behavior in reactive pipelines.

## Zen Firewall for Nodejs (JavaScript & TypeScript)
- [Nodejs (AWS Lambda)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/aws-lambda): https://github.com/AikidoSec/firewall-node Node.js 16+ (Lambda runtime).
- [Nodejs Bundlers (generic)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/bundlers): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (ElysiaJS)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/elysiajs): https://github.com/AikidoSec/firewall-node Zen currently supports ElysiaJS only when running on Node.js runtimes.
- [Nodejs with esbuild](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/esbuild): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (Express)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/express): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (Fastify)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/fastify): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (Generic middleware)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/generic-middleware): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (Google Cloud Functions)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/google-cloud-functions): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (Google Cloud Pub/Sub)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/google-cloud-pubsub): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (hapi)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/hapi): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (Hono)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/hono): https://github.com/AikidoSec/firewall-node Zen currently supports Hono only when running on Node.js runtimes.
- [Nodejs (Koa)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/koa): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (micro)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/micro): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (NestJS)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/nestjs): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (Next.js standalone)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/nextjs): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (ESM)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/node.js-esm): Please also check the documentation on how to integrate Zen with your used web framework.
- [Nodejs (Restify)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/restify): https://github.com/AikidoSec/firewall-node Node.js 16+.
- [Nodejs (tRPC)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-nodejs-javascript-and-typescript/trpc): https://github.com/AikidoSec/firewall-node If you are using tRPC together with a web framework like Express or Fastify, also check that framework's…

## Zen Firewall for PHP
- [PHP on Apache (mod_php)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/apache-mod-php): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).
- [PHP on AWS Elastic Beanstalk](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/aws-elastic-beanstalk): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).
- [PHP on Caddy with PHP-FPM](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/caddy-php-fpm): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).
- [PHP on Fly.io](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/fly-io): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).
- [FrankenPHP classic](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/frankenphp-classic): https://github.com/AikidoSec/firewall-php FrankenPHP 8.2+ (tested up to FrankenPHP 8.5).
- [FrankenPHP (Laravel Octane)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/frankenphp-laravel-octane): https://github.com/AikidoSec/firewall-php FrankenPHP 8.2+ (tested up to FrankenPHP 8.5).
- [FrankenPHP worker](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/frankenphp-worker): https://github.com/AikidoSec/firewall-php FrankenPHP 8.2+ (tested up to FrankenPHP 8.5).
- [PHP Generic](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/generic-php): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).
- [PHP Framework Laravel](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/laravel): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).
- [PHP on Laravel Forge](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/laravel-forge): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).
- [PHP on nginx or Apache with PHP-FPM](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/nginx-apache-php-fpm): This guide installs Zen Firewall for a PHP app served by nginx or Apache through PHP-FPM.
- [PHP Framework Symfony](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-php/symfony): https://github.com/AikidoSec/firewall-php PHP 7.2+ (tested up to PHP 8.5).

## Zen Firewall for Python
- [Python (Django)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-python/django): https://github.com/AikidoSec/firewall-python Python 3.8+ (supported through 3.14).
- [Python (FastAPI)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-python/fastapi): https://github.com/AikidoSec/firewall-python Python 3.8+ (supported through 3.14).
- [Python (Flask)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-python/flask): https://github.com/AikidoSec/firewall-python Python 3.8+ (supported through 3.14).
- [Python (Gunicorn)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-python/gunicorn): https://github.com/AikidoSec/firewall-python Gevent workers are not supported.
- [Python (Quart)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-python/quart): https://github.com/AikidoSec/firewall-python Python 3.8+ (supported through 3.14).
- [Python (Starlette)](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-python/starlette): https://github.com/AikidoSec/firewall-python Python 3.8+ (supported through 3.14).

## Zen Firewall for Ruby
- [Ruby on Rails](https://help.aikido.dev/zen-firewall/zen-installation-instructions/zen-firewall-for-ruby/rails): https://github.com/AikidoSec/firewall-ruby Ruby 2.7+.
