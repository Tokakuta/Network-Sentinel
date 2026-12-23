# Security Policy

## Supported versions

Network Sentinel is currently a private, pre-release portfolio project. The latest version of the default branch is the only version maintained. The demo is not intended for production use.

| Version | Support |
| --- | --- |
| Current `main` (pre-release) | Best-effort fixes |
| Previous snapshots | Not maintained |

## Responsible use

Use Network Sentinel only with synthetic data or on networks and environments you have explicit authorization to monitor. The current demo does not perform network discovery. The optional FastAPI server binds to loopback by default.

Manually imported inventory is stored locally, separately from demo data. Do not collect credentials, intercept traffic, upload personal network inventories, or use this application on public or third-party networks without consent.

## Reporting a vulnerability

Please contact the repository maintainer privately through an existing authorized contact channel. If GitHub private vulnerability reporting becomes available and is enabled, use the repository's Security tab and the private report form.

Do not post exploit details, private addresses, access tokens, logs containing sensitive information, or personal data in a public issue.

Include:
- affected version or commit SHA;
- a concise description, impact, and reproduction steps in a local test environment;
- a suggested mitigation, if known.

Reports are handled on a best-effort basis. Please allow the maintainer time to investigate and address the issue before public disclosure. No response deadline or bounty is promised.

## Dependency and development security

Dependabot is configured for weekly dependency version checks. Updates should be reviewed and tested before merging. Do not commit credentials, local database files or personal network information.

See [the project's security boundaries](docs/securite.md) for additional details.
