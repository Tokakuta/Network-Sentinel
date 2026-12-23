<div align="center">
  <img src="assets/banner.svg" alt="Network Sentinel — Local network observability" width="100%" />

  <p>Un projet de supervision locale pour visualiser les équipements de son réseau, leur disponibilité et leurs changements d'état.</p>

  ![Status](https://img.shields.io/badge/status-in%20design-93b9ff?style=flat-square) ![Mode](https://img.shields.io/badge/mode-demo%20first-66758a?style=flat-square)

  <a href="#aperçu"><b>Aperçu</b></a> ·
  <a href="#fonctionnalités"><b>Fonctionnalités</b></a> ·
  <a href="#architecture"><b>Architecture</b></a> ·
  <a href="#documentation"><b>Documentation</b></a> ·
  <a href="#roadmap"><b>Roadmap</b></a>
</div>

---

## Aperçu

<div align="center">
  <img src="assets/dashboard-concept.svg" alt="Maquette du tableau de bord Network Sentinel, sur données fictives" width="100%"/>
  <p><em>Concept visuel du dashboard • données fictives • interface pas encore implémentée.</em></p>
</div>

Network Sentinel est un projet de développement full-stack et de cybersécurité défensive : une interface centralisée pour connaître les équipements d'un réseau personnel ou d'un laboratoire autorisé, suivre leur disponibilité et explorer leur historique.

> [!NOTE]
> Le projet est actuellement en phase de conception. Les fonctionnalités et technologies présentées sont prévues, pas encore implémentées. Le premier prototype fonctionne exclusivement avec des données synthétiques, sans scan de réseau.

## Fonctionnalités

| Module | Description |
| :--- | :--- |
| **Dashboard** | Vue globale du parc, compteurs, tendances et événements récents. |
| **Inventaire** | Liste des dispositifs, recherche, catégories et filtres de statut. |
| **Fiches appareils** | Métadonnées, dernière observation, notes et historique. |
| **Activité** | Chronologie des changements d'état. |
| **Alertes locales** | Notifications de changement significatif, à développer. |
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

Stack proposée : React + TypeScript pour l'interface, Python + FastAPI pour l'API, SQLite pour les données locales. Tests avec pytest et tests d'interface ; Docker Compose envisagé après le MVP.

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
- [ ] Prototype de l'interface sur données fictives
- [ ] API locale et stockage SQLite
- [ ] Historique et alertes de démonstration
- [ ] Étude d'une collecte locale autorisée, optionnelle
- [ ] Tests, documentation de lancement et démo portfolio

**Prochaine étape :** construire le dashboard et sa navigation avec des données fictives.

> Aucun guide d'installation n'est encore fourni : l'application n'est pas implémentée.

## Sécurité et utilisation responsable

Network Sentinel est réservé aux réseaux et environnements de test pour lesquels l'utilisateur dispose d'une autorisation explicite. Le mode démo ne doit nécessiter aucun scan réseau. Aucune donnée privée, adresse réelle ou clé d'accès ne doit être publiée dans le dépôt. Voir [Sécurité](docs/securite.md).

## Inspirations

La présentation du projet s'inspire de la structure documentaire de [Uptime Kuma](https://github.com/louislam/uptime-kuma) et [Netdata](https://github.com/netdata/netdata). Les principes de hiérarchie visuelle, d’usage des couleurs et de visualisation suivent les [recommandations Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/). L'identité visuelle et les maquettes Network Sentinel sont propres à ce projet.

---

<div align="center">
  <img src="assets/logo.svg" width="50" alt="Network Sentinel logo"/>
  <p><strong>NETWORK SENTINEL</strong><br/><sub>Local network observability · Portfolio project by <a href="https://github.com/Tokakuta">Tokakuta</a></sub></p>
</div>
