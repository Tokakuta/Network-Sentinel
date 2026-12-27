# Roadmap

Le périmètre actuel est celui d'un MVP pédagogique de supervision simulée et d'un laboratoire de diagnostic.

## Livré

- [x] Conception, identité visuelle et interface responsive.
- [x] Dashboard, inventaire fictif, recherche, filtres, fiches et activité.
- [x] API FastAPI locale, persistance SQLite et mode autonome.
- [x] Alertes configurables et gestion des incidents actifs.
- [x] Import CSV manuel autorisé, validation et stockage séparé.
- [x] Topologie de dépendances, pannes ciblées et rétablissement corrélé.
- [x] Historique par appareil, rapports PDF / JSON et export CSV.
- [x] Six exercices de laboratoire avec comparaison attendu/observé.
- [x] Tests Node, pytest et parcours navigateur ; CI et Dependabot.
- [x] Documentation, politique de sécurité, licence MIT et étude de cas.

## Pistes futures

| Priorité | Piste | Critère de réussite |
| --- | --- | --- |
| Haute | Stabiliser l'installation et les versions | Vérifications répétables depuis un environnement propre. |
| Haute | Améliorer l'accessibilité et le diagnostic | Clavier, contrastes et scénarios plus riches sans bruit visuel. |
| Moyenne | Étendre les exercices pédagogiques | Dépendances supplémentaires et preuves cohérentes, toujours fictives. |
| À étudier | Collecte sur un laboratoire autorisé | Mode séparé, opt-in, portée locale explicite et vérification des risques. |

Pas de calendrier imposé. La collecte réelle, l'authentification multi-utilisateur et l'hébergement d'une API publique ne sont pas inclus dans le MVP. Aucune découverte de réseau n'est active.
