# Network Sentinel

> Projet de supervision de réseau local, conçu pour apprendre les réseaux, le développement et la cybersécurité défensive.

## Objectif

Network Sentinel permet de visualiser les équipements de son propre réseau, leur disponibilité et l'évolution de leur état dans une interface claire. Il sert également de projet de portfolio démontrant la conception d'une architecture full-stack, la collecte de données, leur stockage, la visualisation et les tests.

**Statut :** conception initiale. Les fonctionnalités ci-dessous sont une feuille de route, pas des fonctionnalités déjà implémentées.

## Fonctionnalités prévues

- Tableau de bord : appareils en ligne, hors ligne, état inconnu, historique des observations.
- Inventaire des équipements du réseau personnel ou d'un laboratoire autorisé.
- Fiche d'un appareil : nom, adresse, dernière observation, historique, notes et catégorie.
- Recherche, filtres et tri.
- Alertes locales sur les changements d'état, avec seuil évitant les faux positifs.
- Mode démonstration utilisant exclusivement des données fictives, sans accès réseau nécessaire.

## Stack proposée

| Couche | Choix initial |
|---|---|
| Interface | React + TypeScript |
| API | Python + FastAPI |
| Stockage | SQLite |
| Collecte | Adaptateur local, désactivé par défaut |
| Tests | pytest + tests d'interface |
| Déploiement | Docker Compose, optionnel, après le MVP |

Les choix sont provisoires et pourront évoluer. Aucune dépendance ni version n'est encore installée.

## Documentation

- [Cahier des charges](docs/cahier-des-charges.md)
- [Design et maquettes](docs/interface.md)
- [Architecture et données](docs/architecture.md)
- [Roadmap et critères de validation](docs/roadmap.md)
- [Sécurité et limites](docs/securite.md)

## Utilisation responsable

Le projet est réservé à son réseau personnel ou à un environnement de test explicitement autorisé. Le mode démo doit fonctionner sans aucune collecte réelle. Ne pas utiliser sur le Wi-Fi d'un établissement, hôtel, résidence ou autre réseau partagé sans autorisation explicite. Ne pas inclure d'adresses réelles, de données personnelles ou de secrets dans le dépôt.

## Première étape

Construire le dashboard en mode démo avec un jeu de données synthétique, avant de connecter la moindre source réseau.

