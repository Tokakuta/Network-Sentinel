# Roadmap

Les étapes ne sont pas liées à une date fixe. Chaque phase doit être validée avant la suivante.

## Phase 0 — Conception

- [x] Créer le dépôt privé
- [x] Documenter le périmètre, la sécurité, l'architecture et la maquette
- [ ] Valider le design et les outils avec le propriétaire
- [ ] Définir les données fictives et les scénarios

## Phase 1 — Prototype interface (sans réseau)

- [ ] Initialiser React + TypeScript
- [ ] Créer les tokens de design et les composants (cartes, badges, tableau)
- [ ] Construire le dashboard avec données fictives
- [ ] Créer la liste, la fiche appareil et la timeline
- [ ] Adapter le rendu au mobile et au clavier

**Terminé quand :** les pages sont navigables, les états vides et erreurs sont gérés, aucun accès réseau réel n'est requis.

## Phase 2 — Backend de démonstration

- [ ] Initialiser une API Python et SQLite
- [ ] Implémenter les entités Device, Observation, Event
- [ ] Connecter la démo et les événements simulés
- [ ] Relier les pages à l'API
- [ ] Tester les cas de changement d'état, données périmées et doublons

**Terminé quand :** les observations synthétiques persistent et l'interface reflète les changements.

## Phase 3 — Import de données locales

- [ ] Concevoir un import manuel de données d'inventaire autorisées
- [ ] Valider les fichiers et minimiser les champs conservés
- [ ] Séparer les données réelles de la démo
- [ ] Documenter les droits d'accès, l'effacement et les limites
- [ ] Étudier une collecte optionnelle uniquement sur un laboratoire privé explicitement autorisé

**Terminé quand :** aucune collecte n'est déclenchée par défaut, et une erreur est visible sans faux diagnostic.

## Phase 4 — Qualité et portfolio

- [ ] Tests unitaires et d'intégration
- [ ] Vérifier le lancement à partir d'un clone propre
- [ ] Ajouter captures d'écran prises avec données fictives
- [ ] Documenter l'installation et les choix techniques
- [ ] Ajouter CI, licence et instructions de contribution si pertinents
- [ ] Vérifier absence de secrets et de données privées avant toute publication
- [ ] Décider avec le propriétaire du passage éventuel en public

## Première session de développement

Lancer uniquement le prototype de dashboard avec une douzaine d'appareils fictifs. L'objectif est un écran fonctionnel et présentable, non une collecte réelle.
