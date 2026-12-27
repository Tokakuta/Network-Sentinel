# Contributing / Contribuer

Network Sentinel is a simulated monitoring lab, not a live scanner. Contributions in French or English are welcome.

## Before opening an issue

- Reproduce the problem with the fictional inventory and describe the commit or version, OS, browser and steps.
- Use GitHub's private security reporting for vulnerabilities, if enabled. See [SECURITY.md](SECURITY.md).
- Do not share real device inventories, IP addresses, logs, database files, secrets or other personal information.

## Pull requests

1. Fork the repository, create a branch and keep the change focused.
2. Follow the established TypeScript/Python style and keep user-facing screens readable.
3. Add or update tests, including browser/API parity when the simulation changes.
4. Run the commands in [the installation guide](docs/getting-started.md#tests).
5. Explain what changed, how it was verified and any limitations. Use synthetic data for screenshots and examples.

Keep the demo independent of real network access. Any proposal for actual monitoring must first specify authorization, scope, isolation and data handling. Do not add unsolicited scanning, telemetry or external collection. The local API is not a public-facing service.

By contributing, you agree that your contributions are licensed under the repository's [MIT license](LICENSE).
