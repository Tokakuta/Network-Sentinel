# Architecture et modèle de données

## Architecture actuelle

```mermaid
flowchart LR
    UI[React / TypeScript] -->|Mode autonome| TS[Simulateur TypeScript]
    TS --> LS[(localStorage)]
    UI -->|Même origine, boucle locale| API[FastAPI]
    API --> PY[Simulateur Python]
    PY --> DB[(SQLite)]
```

Le navigateur autonome n'appelle pas l'API. Les deux modes reproduisent les mêmes scénarios synthétiques ; l'inventaire manuel reste séparé. Le serveur FastAPI peut servir le frontend compilé en mode API. Aucune collecte réelle n'est implémentée.

## Modèle conceptuel

| Entité | Champs essentiels |
|---|---|
| Device | id, display_name, category, address_label, source, notes, created_at |
| Observation | id, device_id, observed_at, state, source |
| Event | id, device_id, occurred_at, previous_state, new_state, summary |
| Settings | mode, theme, demo_seed |
| AlertRule | kind, enabled, threshold_ms |
| Alert | id, kind, device_id, observed_at, value_ms, acknowledged |
| ManualInventory | key, name, category, address, notes (table distincte, aucune liaison à la démo) |

États : `online`, `offline`, `unknown`. La dernière observation est calculée ou mise à jour lors de chaque observation valide. Les observations utilisent une horloge fictive, distincte du temps réel.

Les noms, adresses et identifiants de démo doivent être entièrement synthétiques, distincts des données réelles de l'utilisateur.

## API locale (MVP)

| Méthode et route | Utilité |
|---|---|
| GET /api/health | Vérification de l'application |
| GET /api/demo/state | État complet de la démo, synchronisation UI |
| GET /api/summary | Compteurs et fraîcheur |
| GET /api/devices | Liste, recherche, filtres |
| GET /api/devices/{id} | Fiche |
| PATCH /api/devices/{id} | Notes ou libellé personnalisé |
| GET /api/devices/{id}/observations | Historique |
| GET /api/events | Événements |
| POST /api/demo/reset | Réinitialisation des seules données fictives |
| POST /api/demo/advance?scenario=status\|offline\|recover\|latency\|discovery | Simulation d'un scénario (dont baseline et les pannes/rétablissements ciblés du routeur, switch et point d’accès) |
| GET /api/alerts | Boîte d'alertes |
| GET /api/alerts/rules | Règles actuelles |
| PATCH /api/alerts/rules/{kind} | Modifier activation et seuil |
| POST /api/alerts/{id}/acknowledge | Acquitter une alerte |
| POST /api/alerts/acknowledge-all | Acquitter toutes les alertes |
| GET /api/inventory | Inventaire manuel |
| POST /api/inventory/import | Ajouter les enregistrements autorisés après validation |
| POST /api/inventory/remove | Retirer un enregistrement |
| POST /api/inventory/clear | Effacement confirmé de l'inventaire manuel |

## Organisation du code

```text
Network-Sentinel/
├── .github/                 CI, Dependabot, modèles d'issues
├── assets/                  Logo et captures fictives
├── docs/                    Architecture, guides et étude de cas
├── examples/                Exemple d'inventaire CSV fictif
├── frontend/
│   ├── src/                 Interface, modèle, API, topologie, incidents et rapports
│   ├── tests/               Tests Node et parcours Playwright
│   └── public/              Assets de l'application
├── backend/
│   ├── app/                 API FastAPI, SQLite, simulation et validation
│   └── tests/               Tests pytest
├── README.md
└── LICENSE
```

`frontend/src/model.ts` et `topology.ts` décrivent le modèle synthétique ; `incidents.ts` rassemble les causes actuelles ; `lab.ts` décrit les exercices. Le backend utilise `app/database.py` et `app/main.py`. Dans les deux modes, l'API et les modules métier ne sondent aucun appareil.

## Tests

- Le fournisseur démo produit un scénario reproductible.
- Le total des appareils correspond aux états agrégés.
- Les observations identiques ne génèrent pas d'événements en double.
- Le mode démo n'appelle aucun fournisseur réel.
- L'API valide les entrées et réagit proprement aux identifiants inconnus.
- Une erreur de collecte future ne doit pas transformer automatiquement tous les appareils en « hors ligne ».
