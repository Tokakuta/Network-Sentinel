# Architecture et modèle de données

## Proposition

```mermaid
flowchart LR
    UI[Interface React / TypeScript] --> API[API locale Python / FastAPI]
    API --> Service[Services métier]
    Service --> DB[(SQLite)]
    Demo[Fournisseur de données fictives] --> Service
    Local[Collecte locale future et optionnelle] -. autorisation explicite .-> Service
```

Le mode démonstration est indépendant de la future collecte. Les services métier consomment des observations normalisées ; ils ne supposent pas qu'une réponse absente correspond à un appareil éteint. L'interface affiche la provenance et la fraîcheur des données.

## Modèle proposé

| Entité | Champs essentiels |
|---|---|
| Device | id, display_name, category, address_label, source, notes, created_at |
| Observation | id, device_id, observed_at, state, source |
| Event | id, device_id, occurred_at, previous_state, new_state, summary |
| Settings | mode, theme, demo_seed |
| AlertRule | kind, enabled, threshold_ms |
| Alert | id, kind, device_id, observed_at, value_ms, acknowledged |
| ManualInventory | key, name, category, address, notes (table distincte, aucune liaison à la démo) |

États : `online`, `offline`, `unknown`. La dernière observation est calculée ou mise à jour lors de chaque observation valide. Horodatages stockés en UTC et convertis par l'interface.

Les noms, adresses et identifiants de démo doivent être entièrement synthétiques, distincts des données réelles de l'utilisateur.

## API proposée (locale, MVP)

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
| POST /api/demo/advance?scenario=status\|offline\|recover\|latency\|discovery | Simulation d'un scénario |
| GET /api/alerts | Boîte d'alertes |
| GET /api/alerts/rules | Règles actuelles |
| PATCH /api/alerts/rules/{kind} | Modifier activation et seuil |
| POST /api/alerts/{id}/acknowledge | Acquitter une alerte |
| POST /api/alerts/acknowledge-all | Acquitter toutes les alertes |
| GET /api/inventory | Inventaire manuel |
| POST /api/inventory/import | Ajouter les enregistrements autorisés après validation |
| POST /api/inventory/remove | Retirer un enregistrement |
| POST /api/inventory/clear | Effacement confirmé de l'inventaire manuel |

## Organisation future du code

```text
Network-Sentinel/
├── README.md
├── docs/
├── frontend/
│   ├── src/components/
│   ├── src/pages/
│   └── src/services/
├── backend/
│   ├── app/api/
│   ├── app/models/
│   ├── app/services/
│   └── app/providers/
├── tests/
└── .gitignore
```

Le frontend et le backend sont implémentés pour les données de démonstration. Le premier mode fonctionne sans backend (localStorage). Le second utilise FastAPI et SQLite, avec le même format de données. Le serveur local peut servir le frontend compilé en mode API. Aucune source réelle ni collecte n'est implémentée. Les modèles et règles sont testés dans les deux couches.

## Tests

- Le fournisseur démo produit un scénario reproductible.
- Le total des appareils correspond aux états agrégés.
- Les observations identiques ne génèrent pas d'événements en double.
- Le mode démo n'appelle aucun fournisseur réel.
- L'API valide les entrées et réagit proprement aux identifiants inconnus.
- Une erreur de collecte future ne doit pas transformer automatiquement tous les appareils en « hors ligne ».
