<div align="center">
  <img src="assets/banner.svg" alt="Network Sentinel — Local network observability" width="100%" />

  <p>Un projet de supervision locale pour visualiser les équipements de son réseau, leur disponibilité et leurs changements d'état.</p>

  ![Status](https://img.shields.io/badge/status-local%20MVP-93b9ff?style=flat-square) ![Mode](https://img.shields.io/badge/mode-demo%20first-66758a?style=flat-square) ![License](https://img.shields.io/badge/license-MIT-66758a?style=flat-square)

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
> Le MVP propose une démo entièrement synthétique et un inventaire manuel séparé (CSV fourni par l'utilisateur, uniquement pour des appareils autorisés). Il fonctionne dans le navigateur ou avec l'API FastAPI et SQLite locales. Aucune découverte de réseau ni mesure de latence réelle n'est implémentée.

## Fonctionnalités

| Module | Description |
| :--- | :--- |
| **Dashboard** | Vue d'ensemble, courbe lissée, alertes non acquittées, dernière activité et simulation en direct. |
| **Inventaire** | Liste des dispositifs de démo, latence simulée, recherche, tri, filtres et import manuel séparé. |
| **Carte interactive** | Topologie fictive par liens de dépendance, cause racine et appareils injoignables, filtres et fiches. |
| **Fiches appareils** | Métadonnées, dernière observation, notes et historique récent des changements d’état, disponibilité et latence sur 24 h ou 7 jours. |
| **Activité** | Chronologie des changements d'état. |
| **Alertes locales** | Centre d’incidents actifs (cause, impact, gravité), alertes historiques, règles et acquittement. |
| **Laboratoire** | Six exercices guidés : switch, passerelle, Wi-Fi, pannes multiples, latence et nouvel équipement ; diagnostic compact et preuves dépliables. |
| **Mode démo** | Jeu de données fictives, indépendant du réseau réel. |
| **Exports** | CSV des dispositifs visibles, rapports PDF (24 h / 7 j) et JSON, sans notes ni inventaire importé. |

## Simulation interactive

Sur l'accueil, **Start live demo** lance des observations horaires fictives et **Pause simulation** l'arrête. Choisir un intervalle de 2, 5 ou 10 secondes; les heures affichées sont fictives. Une observation ordinaire fait varier légèrement la latence sans provoquer de panne arbitraire. On peut avancer manuellement, et la simulation s'arrête si l'on quitte l'accueil ou que l'onglet n'est plus visible. Les compteurs d'alertes et la dernière activité mènent directement aux écrans de détails.

## Carte interactive

<div align="center">
  <img src="assets/map-demo.webp" alt="Carte des dépendances du réseau fictif" width="100%"/>
</div>

L’onglet **Map** regroupe les équipements par dépendance simulée : sonde en amont du routeur, switch, puis point d’accès et clients. Les appareils sont recherchables ; leurs fiches distinguent panne locale et indisponibilité en amont. Une panne du switch laisse le routeur joignable, mais coupe le chemin des clients derrière le switch. La réparation du switch rétablit les clients sans panne indépendante. Il s’agit d’une topologie fictive, pas d’une découverte réelle. [Exemple d'une panne du switch](assets/topology-outage-demo.webp). [Voir la carte sur mobile](assets/map-mobile-demo.webp).

## Historique par appareil

<div align="center"><img src="assets/history-demo.webp" alt="Fiche appareil et historique de métriques sur 24 heures simulées" width="350"/></div>

Depuis **Map** ou **Devices**, ouvrir un appareil, puis sélectionner **24h** ou **7d**. Chaque avance de la simulation ajoute une observation par appareil (statut et latence simulée). Les graphiques distinguent hors ligne, inconnu et absence de données. Le taux de disponibilité est calculé sur les observations connues ; la moyenne et le pic de latence ne concernent que les observations en ligne. L'historique est limité à 168 observations horaires par appareil. Les anciennes installations démarrent un historique à leur état courant, sans inventer des mesures passées.

## Centre d'incidents et d'alertes

<div align="center"><img src="assets/incidents-demo.webp" alt="Une panne de switch et ses 8 appareils en aval" width="100%"/></div>

La vue **Active incidents** identifie les pannes locales indépendantes, leur niveau de gravité et les équipements dont le chemin est bloqué. Recherche, filtres et fiches détaillées permettent d’analyser l’impact. Les alertes conservées restent distinctes de l’état courant : acquitter une alerte ne répare pas une panne. Les états inconnus ne sont pas assimilés à des pannes.

<div align="center">
  <img src="assets/alerts-demo.webp" alt="Capture réelle du centre d’alertes et des règles" width="100%"/>
</div>

Les scénarios sont fictifs : pannes/rétablissements ciblés du routeur, switch ou point d’accès, panne d’un terminal, dépassement du seuil de latence (10 à 1 000 ms), et nouvel appareil simulé. Une même panne d’infrastructure crée une alerte de cause racine et des événements corrélés pour les appareils en aval. Le dashboard propose aussi une simulation manuelle et un mode automatique (une observation simulée toutes les 2, 5 ou 10 secondes), avec arrêt visible. Chaque règle peut être désactivée. Les alertes peuvent être acquittées individuellement ou en bloc et filtrées par type/statut; les paramètres persistent dans les deux modes. Aucun ping ni scan n'est exécuté.

## Laboratoire de simulation

<div align="center"><img src="assets/lab-start-demo.webp" alt="Laboratoire guidé sur données simulées" width="100%"/></div>

L’onglet **Lab** propose six exercices guidés : panne du switch, panne de passerelle, panne Wi-Fi, pannes multiples, latence élevée et apparition d’un équipement fictif. Chaque exercice commence par une préparation explicite de la topologie sans effacer les données. Le TP de disponibilité reproduit une panne, rétablit exactement le même switch puis collecte un relevé de stabilité. Chaque étape compare les appareils, compteurs, transitions et alertes à l'état effectivement obtenu. Lorsque le résultat correspond aux attentes, le journal affiche une seule synthèse de la cause et de son impact, avec la comparaison complète dépliable. En cas d’écart, les preuves sont visibles immédiatement. Le redémarrage d'un exercice réinitialise uniquement son journal, pas l'inventaire ni la simulation. Les exercices sont fictifs et aucun trafic réseau n’est généré.

<div align="center"><img src="assets/lab-diagnosis-mobile-demo.webp" alt="Diagnostic compact du switch sur mobile" width="350"/></div>

[Étude de cas : diagnostic d’une panne de switch](docs/case-study.md).

## Inventaire manuel

<div align="center">
  <img src="assets/inventory-demo.webp" alt="Capture réelle de l'import manuel avec deux appareils fictifs" width="100%"/>
</div>

Import CSV avec prévisualisation, validation, dédoublonnage et confirmation d'autorisation. Les données importées restent locales et isolées de la démo : elles sont toujours marquées comme inconnues, jamais sondées. [Format et mode d'emploi](docs/inventory.md).

## Rapports et données

<div align="center"><img src="assets/reports-demo.webp" alt="Aperçu du module de rapports de surveillance" width="100%"/></div>

Dans **Devices**, le tableau affiche la latence simulée et permet de trier par nom, statut ou latence décroissante. **Export visible CSV** télécharge uniquement les résultats filtrés. Dans **Reports**, sélectionner une durée de 24 heures ou 7 jours simulés puis **Download PDF report** : bilan des appareils, incidents actifs au moment de l’export, disponibilité, latence moyenne et alertes conservées. **Download JSON report** exporte également les incidents actifs et observations détaillées, les appareils, les événements, les règles et les alertes. Les notes libres et l'inventaire importé sont exclus des exports. Les fichiers sont générés localement, sans transfert externe.

## Architecture

<div align="center">

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-20232A?style=flat-square&logo=typescript&logoColor=3178C6)
![Python](https://img.shields.io/badge/Python-20232A?style=flat-square&logo=python&logoColor=FFD43B)
![FastAPI](https://img.shields.io/badge/FastAPI-20232A?style=flat-square&logo=fastapi&logoColor=009688)
![SQLite](https://img.shields.io/badge/SQLite-20232A?style=flat-square&logo=sqlite&logoColor=61DAFB)
![Docker](https://img.shields.io/badge/Docker-20232A?style=flat-square&logo=docker&logoColor=2496ED)

</div>

Stack actuelle : React + TypeScript, Vite, Python + FastAPI, SQLite, tests unitaires avec Node et pytest, tests navigateur avec Playwright. Docker Compose reste optionnel.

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
| [**Inventaire manuel**](docs/inventory.md) | Import CSV et séparation des données. |
| [**Historique, rapports et laboratoire**](docs/monitoring-lab.md) | Métriques, conservation, exports et exercices. |
| [**Étude de cas**](docs/case-study.md) | Diagnostic reproductible, cause, impact et rétablissement. |
| [**Sécurité**](docs/securite.md) | Autorisations, confidentialité et limites. |

## Roadmap

- [x] Conception et documentation
- [x] Identité visuelle et maquette du tableau de bord
- [x] Prototype de l'interface sur données fictives
- [x] API locale et stockage SQLite
- [x] Historique et événements simulés côté interface
- [x] Persistance et historique côté serveur
- [x] Centre d’alertes locales et règles personnalisables
- [x] Import CSV manuel, validation, dédoublonnage et stockage séparé
- [x] Tri des appareils, latence visible, exports CSV et JSON
- [x] Carte logique interactive et historique récent par appareil
- [x] Historique de disponibilité et de latence sur 24 h / 7 j
- [x] Rapports PDF et JSON sur données fictives
- [x] Laboratoire d'incidents guidés
- [x] Topologie de dépendances, pannes corrélées et rétablissement ciblé
- [x] Centre d’incidents actifs, six TP et journal diagnostique compact
- [ ] Étude éventuelle d'une collecte locale autorisée
- [ ] Tests, documentation de lancement et démo portfolio

**Prochaine étape :** finaliser la présentation portfolio et, uniquement sur un laboratoire autorisé, étudier une collecte optionnelle. Aucune découverte de réseau n'est active.

## Lancer le prototype

Prérequis : Node.js 22.12+ et npm.

```bash
cd frontend
npm ci
npm run dev
```

Ouvrir l'adresse locale affichée par Vite. Aucun serveur externe ni accès réseau local n'est requis par l'application. Les dépendances npm sont nécessaires à l'installation.

### Mode SQLite (local)

Prérequis supplémentaires : Python 3.12. Depuis la racine du dépôt, construire l'interface API puis lancer le serveur local :

```bash
cd frontend
npm ci
npm run build:api
cd ../backend
python -m venv .venv
# macOS / Linux
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m app
```

Sur Windows, remplacer les deux dernières commandes par :

```powershell
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m app
```

Ouvrir http://127.0.0.1:8000. La documentation interactive de l'API est disponible à http://127.0.0.1:8000/docs. Le serveur écoute uniquement sur l'interface de boucle locale. Le fichier SQLite est créé dans `backend/data/`, ignoré par Git. Il contient les données de démo et, si l'utilisateur l'a explicitement importé, l'inventaire manuel séparé. Ne jamais le partager ni le pousser sur GitHub.

### Vérifier

```bash
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Pour le backend, installer `backend/requirements-dev.txt` dans l'environnement virtuel puis exécuter `python -m pytest` depuis `backend/`. Le parcours intégré `npm run test:api-browser` vérifie également la persistance SQLite après redémarrage du serveur (nécessite l'environnement Python et Chromium Playwright). Les 34 tests de logique JavaScript/TypeScript, 14 tests API, les deux compilations et les parcours navigateur ordinateur/mobile ont été vérifiés. Ils vérifient notamment la persistance, la durée de conservation des observations, les rapports et les scénarios du laboratoire. Les captures correspondent au prototype exécuté avec des données synthétiques. [Voir la capture mobile](assets/mobile-demo.webp).

## Sécurité et utilisation responsable

Network Sentinel est réservé aux réseaux et environnements de test pour lesquels l'utilisateur dispose d'une autorisation explicite. Le mode démo ne doit nécessiter aucun scan réseau. Aucune donnée privée, adresse réelle ou clé d'accès ne doit être publiée dans le dépôt. Voir [Sécurité](docs/securite.md).

## Sécurité du dépôt et licence

- [Politique de sécurité](SECURITY.md) : périmètre et signalement responsable.
- [Dependabot](.github/dependabot.yml) : recherche hebdomadaire des mises à jour npm, Python et GitHub Actions, sous forme de pull requests.
- [CI](.github/workflows/ci.yml) : tests et compilation lors des modifications du code.
- [Licence MIT](LICENSE) : réutilisation et modification autorisées selon ses conditions. Le dépôt reste privé.

## Inspirations

La présentation du projet s'inspire de la structure documentaire de [Uptime Kuma](https://github.com/louislam/uptime-kuma) et [Netdata](https://github.com/netdata/netdata). Les principes de hiérarchie visuelle, d’usage des couleurs et de visualisation suivent les [recommandations Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/). L'identité visuelle et les maquettes Network Sentinel sont propres à ce projet.

---

<div align="center">
  <img src="assets/logo.svg" width="50" alt="Network Sentinel logo"/>
  <p><strong>NETWORK SENTINEL</strong><br/><sub>Local network observability · Portfolio project by <a href="https://github.com/Tokakuta">Tokakuta</a></sub></p>
</div>
