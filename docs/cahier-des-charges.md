# Cahier des charges

## 1. Objectif et périmètre

Créer une application de supervision locale permettant de comprendre quels équipements sont connus, quand ils ont été observés et comment leur disponibilité évolue. L'application doit rester utile sans accès à un réseau privé grâce à un mode démonstration autonome.

**Public cible :** utilisateur d'un réseau domestique ou d'un laboratoire explicitement autorisé.
**Hors périmètre :** analyse de réseaux publics ou tiers, exploitation de vulnérabilités, collecte de trafic ou d'identifiants, scan Internet, attribution automatique de risques.

## 2. Scénarios utilisateurs

| ID | Besoin | Validation |
|---|---|---|
| F01 | Consulter l'état global du parc | Le total correspond à la liste et aux compteurs par état. |
| F02 | Filtrer les équipements | Recherche et filtres se combinent et peuvent être réinitialisés. |
| F03 | Ouvrir la fiche d'un équipement | Les informations et l'historique correspondent à l'identifiant sélectionné. |
| F04 | Observer un changement d'état | Le changement apparaît dans la timeline; pas de doublon inutile. |
| F05 | Personnaliser un appareil | Nom, catégorie et notes restent disponibles après rechargement. |
| F06 | Utiliser le mode démo | Les écrans fonctionnent sans connexion à un réseau ni permissions spéciales. |
| F07 | Comprendre l'origine des données | Le mode et la date de dernière observation sont toujours affichés. |
| F08 | Réinitialiser le jeu de démo | Retour à un état connu, avec confirmation avant effacement. |
| F09 | Consulter les alertes | Liste, filtre non acquitté, détail du type et de la valeur. |
| F10 | Personnaliser les règles | Désactivation par règle, seuil de 10 à 1 000 ms pour la latence. |
| F11 | Simuler les scénarios ciblés | Panne, rétablissement, latence fictive et nouvel appareil synthétique. |
| F12 | Importer un inventaire autorisé | CSV local, prévisualisation, données minimales, consentement et dédoublonnage. |
| F13 | Gérer l'inventaire importé | Recherche et suppression; aucun effet de la réinitialisation de la démo. |
| F14 | Visualiser une démo en direct | Cadence réglable, pause et arrêt quand la page est masquée. |
| F15 | Trier les alertes et rechercher l'activité | Filtre type/statut et acquittement global. |

## 3. Exigences non fonctionnelles

- Interface réactive sur ordinateur et mobile, navigation clavier et contraste lisible.
- Indicateurs de statut accompagnés de texte ou d'icône; ne pas dépendre de la couleur seule.
- Traitement explicite des erreurs, états vides, chargement et données périmées.
- Stockage local par défaut. Aucune télémétrie ni publication automatique.
- Documentation d'installation et de lancement reproductible à ajouter lorsque le code existe.
- Tests unitaires du métier et test de parcours de la démo avant toute fonctionnalité réseau.

## 4. Priorités (MoSCoW)

- **Must :** démo synthétique, dashboard, liste, fiche, filtres, historique, sécurité.
- **Should :** personnalisation d'équipements, alertes locales, export anonymisé.
- **Could :** thèmes, groupes, graphique de disponibilité, conteneurisation.
- **Won't (MVP) :** découverte active sur réseau réel, accès distant, compte cloud, application mobile native.

## 5. Critères de réussite

Une personne qui clone la version démo doit pouvoir la lancer à partir du README, explorer la liste et les fiches, simuler un changement de statut et comprendre les limites des observations. La démo ne doit engendrer aucune requête de découverte vers un réseau local.

## 6. Décisions restant ouvertes

- Identité visuelle définitive et nom commercial.
- Choix final de la stack après prototype.
- Méthode d'import ou de collecte locale, à décider en phase suivante sur un réseau autorisé uniquement.
