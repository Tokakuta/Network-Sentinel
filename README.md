<div align="center">
  <img src="assets/banner.svg" alt="Network Sentinel — Local network observability" width="100%" />

  <p>Un projet de supervision locale pour visualiser les équipements de son réseau, leur disponibilité et leurs changements d'état.</p>

  ![Status](https://img.shields.io/badge/status-demo%20prototype-93b9ff?style=flat-square) ![Mode](https://img.shields.io/badge/mode-demo%20first-66758a?style=flat-square) ![License](https://img.shields.io/badge/license-MIT-66758a?style=flat-square)

  <a href="#aperçu"><b>Aperçu</b></a> ·
  <a href="#fonctionnalités"><b>Fonctionnalités</b></a> ·
  <a href="#architecture"><b>Architecture</b></a> ·
  <a href="#documentation"><b>Documentation</b></a> ·
  <a href="#roadmap"><b>Roadmap</b></a>
</div>

---

## Aperçu

<div align="center">
  <img src="assets/desktop-demo.webp" alt="Capture réelle du prototype Network Sentinel, sur données fictives" width="100%"/>
  <p><em>Capture du prototype interactif, testée sur navigateur avec données fictives.</em></p>
</div>

Network Sentinel est un projet de développement full-stack et de cybersécurité défensive : une interface centralisée pour connaître les équipements d'un réseau personnel ou d'un laboratoire autorisé, suivre leur disponibilité et explorer leur historique.

> [!NOTE]
> Le prototype front-end fonctionne exclusivement avec des données synthétiques, sans scan de réseau. L'API Python, SQLite et la collecte locale ne sont pas encore implémentées.

## Fonctionnalités

| Module | Description |
| :--- | :--- |
| **Dashboard** | Vue globale du parc, compteurs, tendances et événements récents. |
| **Inventaire** | Liste des dispositifs, recherche, catégories et filtres de statut. |
| **Fiches appareils** | Métadonnées, dernière observation, notes et historique. |
| **Activité** | Chronologie des changements d'état. |
| **Alertes locales** | Notifications de changement significatif, à développer après le prototype. |
| **Mode démo** | Jeu de données fictives, indépendant du réseau réel. |

## Architecture

<div align="center">

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-20232A?style=flat-square&logo=typescript&logoColor=3178C6)
![Python](https://img.shields.io/badge/Python-20232A?style=flat-square&logo=python&logoColor=FFD43B)
![FastAPI](https://img.shields.io/badge/FastAPI-20232A?style=flat-square&logo=fastapi&logoColor=009688)
![SQLite](https://img.shields.io/badge/SQLite-20232A?style=flat-square&logo=sqlite&logoColor=61DAFB)
![Docker](https://img.shields.io/badge/Docker-20232A?style=flat-square&logo=docker&logoColor=2496ED)

</div>

Prototype actuel : React + TypeScript, Vite et stockage local dans le navigateur. Stack prévue ensuite : Python + FastAPI, SQLite, tests API avec pytest et Docker Compose éventuel.

```mermaid
flowchart LR
    UI[Dashboard] --> API[API locale]
    API --> S[Services métier]
    S --> DB[(SQLite)]
    DEMO[Fournisseur démo] --> S
    LOCAL[Source locale future] -. Autorisation explicite .-> S
```

La séparation entre les données, les services et l'interface permet de construire et tester toute la démo avant toute collecte réelle.

## Documentation

| Document | Contenu |
| :--- | :--- |
| [**Cahier des charges**](docs/cahier-des-charges.md) | Objectifs, exigences, périmètre et critères d'acceptation. |
| [**Interface & design**](docs/interface.md) | Palette, maquettes, navigation et règles de l'interface. |
| [**Architecture technique**](docs/architecture.md) | Flux, modèle de données, API et organisation du code. |
| [**Roadmap**](docs/roadmap.md) | Phases de développement, tâches et validations. |
| [**Sécurité**](docs/securite.md) | Autorisations, confidentialité et limites. |

## Roadmap

- [x] Conception et documentation
- [x] Identité visuelle et maquette du tableau de bord
- [x] Prototype de l'interface sur données fictives
- [ ] API locale et stockage SQLite
- [x] Historique et événements simulés côté interface
- [ ] Alertes et persistance côté serveur
- [ ] Étude d'une collecte locale autorisée, optionnelle
- [ ] Tests, documentation de lancement et démo portfolio

**Prochaine étape :** implémenter l'API locale et le stockage SQLite, en conservant le mode démo par défaut.

## Lancer le prototype

Prérequis : Node.js 22.12+ et npm.

```bash
cd frontend
npm ci
npm run dev
```

Ouvrir l'adresse locale affichée par Vite. Aucun serveur externe ni accès réseau local n'est requis par l'application. Les dépendances npm sont nécessaires à l'installation.

### Vérifier

```bash
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Les tests de logique, la compilation et les parcours navigateur ordinateur/mobile ont été vérifiés. Les captures correspondent au prototype exécuté avec des données synthétiques. [Voir la capture mobile](assets/mobile-demo.webp).

## Sécurité et utilisation responsable

Network Sentinel est réservé aux réseaux et environnements de test pour lesquels l'utilisateur dispose d'une autorisation explicite. Le mode démo ne doit nécessiter aucun scan réseau. Aucune donnée privée, adresse réelle ou clé d'accès ne doit être publiée dans le dépôt. Voir [Sécurité](docs/securite.md).

## Sécurité du dépôt et licence

- [Politique de sécurité](SECURITY.md) : périmètre et signalement responsable.
- [Dependabot](.github/dependabot.yml) : recherche hebdomadaire des mises à jour npm et GitHub Actions, sous forme de pull requests.
- [CI](.github/workflows/ci.yml) : tests et compilation lors des modifications du code.
- [Licence MIT](LICENSE) : réutilisation et modification autorisées selon ses conditions. Le dépôt reste privé.

## Inspirations

La présentation du projet s'inspire de la structure documentaire de [Uptime Kuma](https://github.com/louislam/uptime-kuma) et [Netdata](https://github.com/netdata/netdata). Les principes de hiérarchie visuelle, d’usage des couleurs et de visualisation suivent les [recommandations Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/). L'identité visuelle et les maquettes Network Sentinel sont propres à ce projet.

---

<div align="center">
  <img src="assets/logo.svg" width="50" alt="Network Sentinel logo"/>
  <p><strong>NETWORK SENTINEL</strong><br/><sub>Local network observability · Portfolio project by <a href="https://github.com/Tokakuta">Tokakuta</a></sub></p>
</div>
