# Security Policy

Last updated: July 2026

SwarmOS includes frontend and backend code for a development dashboard. Security concerns should be reported privately, especially if they involve authentication, environment variables, notification keys, backend routes, logs, or service URLs.

## Reporting A Security Issue

Please report security concerns privately by email:

**majumdar.amrik@gmail.com**

Include the affected file or endpoint, a short description, and steps to reproduce when applicable.

## Public-Safe Configuration

- Keep `.env` files out of the repository.
- Use `.env.example` only for placeholder values.
- Do not publish VAPID private keys or bearer tokens.
- Do not publish real operational logs or private data sources.
- Review backend routes before deploying beyond local development.
