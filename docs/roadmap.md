# Roadmap

Les étapes ne sont pas liées à une date fixe. Chaque phase doit être validée avant la suivante.

## Phase 0 — Conception

- [x] Créer le dépôt privé
- [x] Documenter le périmètre, la sécurité, l'architecture et la maquette
- [x] Valider le design minimaliste avec le propriétaire
- [x] Définir les données fictives et les scénarios

## Phase 1 — Prototype interface (sans réseau)

- [x] Initialiser React + TypeScript
- [x] Créer les tokens de design et les composants (indicateurs, badges, tableau)
- [x] Construire le dashboard avec données fictives
- [x] Créer la liste, la fiche appareil et la timeline
- [x] Adapter le rendu au mobile et prévoir des contrôles clavier
- [x] Vérifier le parcours navigateur, la simulation, les filtres et la persistance locale

**Terminé quand :** les pages sont navigables, les états vides et erreurs sont gérés, aucun accès réseau réel n'est requis.

## Phase 2 — Backend de démonstration

- [x] Initialiser une API Python et SQLite
- [x] Implémenter les entités Device, Observation, Event
- [x] Connecter la démo et les événements simulés
- [x] Relier les pages à l'API
- [x] Tester les changements d'état, l'historique, les mises à jour concurrentes et la persistance
- [x] Implémenter les alertes locales, le seuil personnalisable et l'acquittement
- [x] Ajouter les scénarios ciblés panne/rétablissement et le mode de simulation automatique
- [x] Ajouter le résumé d'alertes, la dernière activité et les filtres dédiés
- [x] Carte logique interactive par catégories et historique récent par appareil
- [x] Tester les règles désactivées et la persistance des alertes après redémarrage
- [ ] Développer une gestion avancée des données périmées pour la future collecte optionnelle

**Terminé quand :** les observations synthétiques persistent et l'interface reflète les changements.

## Phase 3 — Import de données locales

- [x] Concevoir et implémenter un import manuel de données d'inventaire autorisées
- [x] Valider les fichiers et minimiser les champs conservés
- [x] Séparer les données réelles de la démo
- [x] Documenter les droits d'accès, l'effacement et les limites
- [ ] Étudier une collecte optionnelle uniquement sur un laboratoire privé explicitement autorisé

**Terminé quand :** aucune collecte n'est déclenchée par défaut, et une erreur est visible sans faux diagnostic.

## Phase 4 — Qualité et portfolio

- [x] Nouvelle identité visuelle vectorielle et favicon
- [x] Exports de démonstration CSV et JSON, tri et latence visible
- [x] Tests unitaires et d'intégration
- [ ] Vérifier le lancement à partir d'un clone propre
- [x] Ajouter captures d'écran prises avec données fictives
- [x] Documenter l'installation et les choix techniques
- [x] Ajouter CI, licence et politique de sécurité
- [ ] Vérifier absence de secrets et de données privées avant toute publication
- [ ] Décider avec le propriétaire du passage éventuel en public

## Première session de développement

Le prototype comprend douze appareils fictifs et une simulation déterministe. L'API locale et SQLite sont également implémentées et testées. Les alertes et l'import manuel sont implémentés. Les tests de parcours vérifient que l'inventaire reste séparé et persistant; la collecte réelle demeure hors du MVP.
