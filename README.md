<div align="center">
  <img src="assets/banner.svg" alt="Network Sentinel — Local network observability" width="100%" />

  <p><strong>Supervision réseau simulée et laboratoire de diagnostic.</strong></p>
  <p>Explorez une topologie, identifiez les causes d'incidents et vérifiez le rétablissement des équipements.</p>

  [![CI](https://github.com/Tokakuta/Network-Sentinel/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Tokakuta/Network-Sentinel/actions/workflows/ci.yml)
  [![Licence MIT](https://img.shields.io/badge/license-MIT-66758a?style=flat-square)](LICENSE)
  ![Statut](https://img.shields.io/badge/status-MVP-93b9ff?style=flat-square)
  ![Données](https://img.shields.io/badge/data-synthetic-66758a?style=flat-square)

  [Aperçu](#aperçu) · [Démarrage](#démarrage) · [Fonctionnalités](#fonctionnalités) · [Architecture](#architecture) · [Documentation](#documentation) · [English](README.en.md)
</div>

## Aperçu

![Tableau de bord Network Sentinel avec données fictives](assets/desktop-demo.webp)

Network Sentinel est un projet full-stack orienté réseaux et télécommunications. Il reproduit les mécanismes de supervision d'un laboratoire : disponibilité, latence, dépendances entre équipements, alertes et diagnostic.

> [!NOTE]
> Il s'agit d'un simulateur, pas d'un scanner réseau. Toutes les mesures sont synthétiques. Un inventaire CSV autorisé peut être importé et conservé localement, mais aucun appareil importé n'est sondé. Il n'y a ni télémétrie ni collecte réelle.

## Démarrage

### Démo autonome

**Prérequis :** Git, Node.js 24 LTS recommandé (22.12 minimum) et npm.

```bash
git clone https://github.com/Tokakuta/Network-Sentinel.git
cd Network-Sentinel/frontend
npm ci
npm run dev
```

Ouvrez l'adresse locale affichée par Vite, généralement `http://127.0.0.1:5173`. La démo fonctionne sans base de données ni compte. Les données persistent dans le navigateur.

### Démo avec API et SQLite

La seconde option utilise Python 3.12, FastAPI et SQLite. Elle conserve les données après redémarrage du serveur, sans hébergement distant. [Installation complète (Linux, macOS et Windows)](docs/getting-started.md#mode-api-et-sqlite).

## Fonctionnalités

| Module | Description |
| :--- | :--- |
| Dashboard | Compteurs, courbe de disponibilité, activité et simulation manuelle ou automatique. |
| Inventaire | Recherche, filtres, tri, latence, notes et import CSV séparé. |
| Carte interactive | Dépendances simulées, cause racine et fiches des équipements. |
| Incidents et alertes | Pannes corrélées, impact, gravité, règles configurables et acquittement. |
| Historique | Disponibilité et latence par appareil sur 24 h et 7 jours simulés. |
| Laboratoire | Six exercices guidés avec diagnostic et comparaison attendu/observé. |
| Rapports | Export CSV filtré, PDF et JSON générés localement. |

<table>
  <tr>
    <td width="50%"><img src="assets/map-demo.webp" alt="Carte logique de la topologie"/><br/><strong>Carte des équipements</strong></td>
    <td width="50%"><img src="assets/incidents-demo.webp" alt="Centre d'incidents et équipements impactés"/><br/><strong>Centre d'incidents</strong></td>
  </tr>
  <tr>
    <td><img src="assets/lab-start-demo.webp" alt="Sélection des exercices du laboratoire"/><br/><strong>Laboratoire guidé</strong></td>
    <td><img src="assets/reports-demo.webp" alt="Rapports PDF et JSON"/><br/><strong>Rapports</strong></td>
  </tr>
</table>

[Exemples et mode d'emploi](docs/features.md) · [Capture mobile](assets/mobile-demo.webp)

### Étude de cas : panne du switch

Le laboratoire modélise une sonde située en amont d'un routeur. Lorsqu'un switch devient indisponible, la sonde atteint toujours le routeur, mais perd le chemin vers huit équipements en aval. Le simulateur identifie un incident de cause racine et permet de vérifier un rétablissement ciblé.

| Étape | Joignables | Injoignables | Inconnus |
| --- | ---: | ---: | ---: |
| Référence | 10 | 0 | 2 |
| Panne du switch | 1 | 9 | 2 |
| Rétablissement | 10 | 0 | 2 |

Ces chiffres correspondent à l'inventaire fictif initial de 12 appareils. Un appareil injoignable depuis la sonde n'est pas nécessairement éteint.

[Lire l'étude de cas et reproduire le diagnostic](docs/case-study.md).

## Architecture

<div align="center">

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-20232A?style=flat-square&logo=typescript&logoColor=3178C6)
![Python](https://img.shields.io/badge/Python-20232A?style=flat-square&logo=python&logoColor=FFD43B)
![FastAPI](https://img.shields.io/badge/FastAPI-20232A?style=flat-square&logo=fastapi&logoColor=009688)
![SQLite](https://img.shields.io/badge/SQLite-20232A?style=flat-square&logo=sqlite&logoColor=61DAFB)

</div>

```mermaid
flowchart LR
    UI[React / TypeScript] -->|Démo autonome| SIM[Simulateur TS]
    SIM --> LS[(localStorage)]
    UI -->|Mode API, localhost| API[FastAPI]
    API --> DB[(SQLite)]
    API --> MODEL[Simulateur Python]
```

Le navigateur autonome et l'API locale implémentent les mêmes scénarios synthétiques ; l'inventaire importé est isolé des observations et des alertes fictives. [Architecture et routes API](docs/architecture.md).

## Qualité et tests

Les tests couvrent les dépendances topologiques, l'attribution des causes, les règles d'alertes, la validation de l'inventaire, les exports et la persistance SQLite. GitHub Actions exécute les tests Node et Python, les builds ainsi que les parcours navigateur Chromium (dont un format mobile de 390 px).

[![CI](https://github.com/Tokakuta/Network-Sentinel/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Tokakuta/Network-Sentinel/actions/workflows/ci.yml)

[Commandes de test](docs/getting-started.md#tests) · [Politique de sécurité](SECURITY.md) · [Dependabot](.github/dependabot.yml)

## Documentation

| Guide | Contenu |
| --- | --- |
| [Installation](docs/getting-started.md) | Démarrage, mode SQLite, tests et dépannage. |
| [Fonctionnalités](docs/features.md) | Utilisation des vues et captures détaillées. |
| [Architecture](docs/architecture.md) | Modèle, structure du code et API locale. |
| [Laboratoire et rapports](docs/monitoring-lab.md) | Exercices, historique, incidents et calcul des métriques. |
| [Import CSV](docs/inventory.md) | Format, validation et séparation des données. |
| [Étude de cas](docs/case-study.md) | Diagnostic reproductible d'une panne du switch. |
| [Cahier des charges](docs/cahier-des-charges.md) | Objectifs et périmètre initial. |
| [Interface](docs/interface.md) | Principes de design et navigation. |
| [Sécurité](docs/securite.md) | Autorisations, confidentialité et limites. |
| [Roadmap](docs/roadmap.md) | État du projet et prochaines pistes. |

## Contribution et licence

Les propositions sont bienvenues : reproductions de bugs avec données fictives, améliorations de documentation, tests ou ergonomie. Consultez [CONTRIBUTING.md](CONTRIBUTING.md), le [journal des versions](CHANGELOG.md) et la [politique de sécurité](SECURITY.md).

Le code est distribué sous [licence MIT](LICENSE). L'application locale n'est pas conçue pour être exposée sur Internet. Aucun réseau réel n'est analysé.

Inspirations de présentation et de visualisation : [Uptime Kuma](https://github.com/louislam/uptime-kuma), [Netdata](https://github.com/netdata/netdata), [Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/).

<div align="center">
  <img src="assets/logo.svg" width="48" alt="Network Sentinel"/>
  <p><strong>NETWORK SENTINEL</strong><br/><sub>Portfolio project by <a href="https://github.com/Tokakuta">Tokakuta</a></sub></p>
</div>
