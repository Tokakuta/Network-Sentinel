# Installation et vérification

## Prérequis

Git, Node.js 24 LTS recommandé (minimum 22.12), npm. Python 3.12 est nécessaire seulement pour le mode API. Les installations de dépendances nécessitent Internet, pas le simulateur une fois installé.

## Démo autonome

Depuis un clone du dépôt :

```bash
cd frontend
npm ci
npm run dev
```

Ouvrir l'adresse locale affichée. Les données fictives et l'inventaire importé sont conservés dans le stockage du navigateur. Le bouton Reset demonstration ne supprime pas l'inventaire importé ; effacez celui-ci séparément depuis Devices → Imported inventory.

## Mode API et SQLite

Depuis la racine du dépôt :

```bash
cd frontend
npm ci
npm run build:api
cd ../backend
python -m venv .venv
```

**Linux / macOS**

```bash
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m app
```

**Windows (PowerShell)**

```powershell
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m app
```

Ouvrez http://127.0.0.1:8000. Documentation API : http://127.0.0.1:8000/docs (l'interface Swagger peut charger des ressources CDN ; la démo elle-même n'en utilise pas). Arrêtez le serveur par Ctrl+C. La base par défaut est `backend/data/demo.sqlite3` ; elle reste ignorée par Git. Ne la publiez jamais. Ne changez pas l'adresse d'écoute vers une interface publique : l'API n'a pas d'authentification multi-utilisateur.

## Tests

Depuis `frontend/`, après `npm ci` :

```bash
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Sous Linux, si des bibliothèques système manquent, exécutez `npx playwright install --with-deps chromium`.

Depuis `backend/`, créez l'environnement virtuel comme ci-dessus, puis :

```bash
.venv/bin/python -m pip install -r requirements-dev.txt
.venv/bin/python -m pytest -q
```

Sur Windows, utilisez `.venv\Scripts\python.exe` à la place. Enfin, depuis `frontend/` :

```bash
npm run test:api-browser
```

Ce dernier test construit le frontend en mode API, démarre un serveur loopback sur un port de test, vérifie le parcours et la persistance à travers un redémarrage, puis l'arrête. Les tests navigateur utilisent des données fictives et des bases temporaires ; aucune machine n'est sondée. Les captures générées sont ignorées par Git. `npm run build` reconstruit ensuite le mode autonome.

## Dépannage

| Symptôme | Solution |
| --- | --- |
| Version Node incompatible | Utiliser Node 24, puis relancer `npm ci`. |
| Erreur de navigateur Playwright | Installer Chromium avec la commande ci-dessus. |
| L'API répond mais l'interface ne s'affiche pas | Construire le frontend via `npm run build:api` avant de lancer Python. |
| Port occupé | Arrêter l'ancien serveur ou utiliser le port indiqué par Vite ; le serveur API standard utilise 8000. |
| Données de démo inattendues | Utiliser Reset demonstration puis le scénario de préparation dans Lab. |
| Inventaire importé encore présent | L'inventaire est isolé : effacement séparé dans Imported inventory. |
