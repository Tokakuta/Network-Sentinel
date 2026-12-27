<div align="center">
  <img src="assets/banner.svg" alt="Network Sentinel" width="100%" />

  <p><strong>Network monitoring simulator and troubleshooting lab.</strong></p>

  [![CI](https://github.com/Tokakuta/Network-Sentinel/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Tokakuta/Network-Sentinel/actions/workflows/ci.yml)
  [![MIT](https://img.shields.io/badge/license-MIT-66758a?style=flat-square)](LICENSE)
  [Français](README.md)
</div>

![Network Sentinel dashboard](assets/desktop-demo.webp)

Network Sentinel is an educational full-stack portfolio project for exploring device availability, simulated latency, network dependencies and incident diagnosis. It is not a network scanner. All measurements are synthetic; manually imported inventory records are never probed.

## Quick start

Requirements: Git, Node.js 24 recommended (22.12 or newer), npm.

```bash
git clone https://github.com/Tokakuta/Network-Sentinel.git
cd Network-Sentinel/frontend
npm ci
npm run dev
```

Open the loopback address printed by Vite. The standalone demo stores state in your browser. The optional FastAPI and SQLite mode keeps state locally across server restarts. See the [complete installation guide (French)](docs/getting-started.md).

## Highlights

- Interactive dashboard and dependency-aware network map.
- Active root-cause incidents, correlated downstream impact and configurable synthetic alerts.
- Per-device simulated availability and latency history (24 hours / 7 days).
- Six guided labs: switch, gateway, Wi-Fi, multiple faults, high latency, unexpected device.
- Manually imported CSV inventory kept separate from simulated observations.
- Local CSV, PDF and JSON exports; responsive interface.

A reproducible [switch failure case study](docs/case-study.md) explains the distinction between local device state and reachability from a monitoring probe.

## Stack and quality

React, TypeScript, Vite, FastAPI, SQLite. Node and pytest suites cover the models, API, validation and reporting. Playwright checks desktop and mobile-width Chromium flows, including SQLite persistence. See [CI](.github/workflows/ci.yml) and [test instructions](docs/getting-started.md#tests).

The local API is single-user and loopback-only by default; it is not intended for public Internet deployment. No real network discovery is implemented. Please never include private inventory data, credentials or logs in issues.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT License](LICENSE)
