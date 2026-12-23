# Interface et maquettes

## Style visuel proposé

Interface sombre et sobre de supervision : fond presque noir, surfaces légèrement plus claires, accent bleu pervenche discret pour les actions, couleurs réservées aux états. Typographie système, monospace pour les adresses et les identifiants. Pas de dégradés, de lueurs, d'ornements ni d'emojis décoratifs. Le [concept visuel](../assets/dashboard-concept.svg) présente le design actualisé.

| Token | Valeur proposée | Usage |
|---|---|---|
| background | #101113 | Fond général |
| surface | #141517 | Cartes |
| border | #26282C | Séparateurs |
| text | #ECEEF0 | Texte principal |
| muted | #989BA3 | Texte secondaire |
| accent | #9AAFFF | Actions et liens |
| online | #8CDFA9 | En ligne |
| offline | #E6AF78 | Hors ligne |
| unknown | #9CA3AF | Inconnu |

Contraste à vérifier au prototype. Les statuts associent une couleur, un pictogramme et un libellé.

L’identité repose sur un monogramme S à deux segments angulaires, qui évoquent des flux de données opposés. Le logo en SVG est utilisé dans l’application, la bannière, et une version adaptée sert de favicon.

## 1. Dashboard

![Concept du dashboard](../assets/dashboard-concept.svg)

La vue privilégie les métriques principales avant les détails, avec des axes et unités sur le graphique. [Référence : bonnes pratiques Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/).

Le prototype interactif suit cette direction. [Capture ordinateur](../assets/desktop-demo.webp) · [Capture mobile](../assets/mobile-demo.webp).

La navigation principale est horizontale. Le contrôle de simulation automatique est visible en haut de l'accueil, avec réglage de la cadence, arrêt explicite et désactivation lorsque la page n'est plus visible. Sous le graphique, un résumé des alertes non acquittées et la dernière activité conduisent aux vues correspondantes. Les quatre indicateurs sont regroupés sans cartes individuelles : total, en ligne, hors ligne et inconnus. Le graphique de disponibilité occupe la largeur du contenu, avec une courbe lissée illustrant des observations horaires, un axe de temps, un axe du nombre d'appareils et un point de lecture sur la dernière observation. Le tableau des appareils récents termine la vue.

Données volontairement fictives. Les compteurs ne distinguent pas « inconnu » et « hors ligne » à tort : seul un changement de statut confirmé devient un événement.

## Carte logique interactive

![Carte des catégories et appareils](../assets/map-demo.webp)

La vue **Map** présente les groupes reliés au workspace de démonstration. La couleur et le texte indiquent l’état; chaque nœud affiche l’adresse fictive et la latence simulée. Recherche et filtres modifient la carte, et un clic ouvre la fiche avec l’historique des huit derniers changements d’état disponibles. Les identifiants stables relient les nouveaux événements même après renommage. Les liens symbolisent les catégories, jamais des connexions physiques détectées. [Capture mobile](../assets/map-mobile-demo.webp).

## 2. Page Appareils

- Barre de recherche : nom, catégorie, libellé d'adresse fictive.
- Filtres : texte et statut. Tri : nom, latence décroissante ou statut.
- Tableau : nom, catégorie, adresse (si autorisée), statut, latence simulée, dernière observation. Le nom ouvre la fiche.
- Export CSV des résultats visibles, sans notes ni inventaire manuel.
- Vue mobile : cartes empilées, filtres dans un panneau.

### Inventaire importé

![Capture de l'inventaire](../assets/inventory-demo.webp)

Un onglet distinct dans la page Appareils propose la sélection ou la saisie manuelle d'un CSV, une prévisualisation et la confirmation de l'autorisation. Les données importées sont recherchables, supprimables, et toujours marquées « Unknown ». Elles sont exclues des compteurs et alertes de démonstration.

## 3. Fiche appareil

- En-tête : nom, catégorie, statut et dernière observation.
- Métadonnées : origine des données, identifiant interne, adresse si connue.
- Historique : huit derniers changements d'état disponibles, liés par identifiant stable.
- Notes et nom personnalisé.
- Message clair lorsque les données sont absentes ou périmées.

## 4. Activité

Chronologie filtrable des changements d'état et opérations de démonstration. Ne pas enregistrer de données inutiles ni de trafic réseau.

## 5. Alertes

![Capture de l'écran Alertes](../assets/alerts-demo.webp)

Quatre scénarios ciblés permettent de tester l'inventaire sans accéder à un réseau : appareil hors ligne, rétablissement, latence élevée et ajout d'un appareil fictif. La boîte d'alertes indique les éléments non acquittés, avec filtres par type et statut, et acquittement global. Les règles peuvent être activées ou désactivées; le seuil de latence est réglable. Les statuts sont identifiables sans couleur seule.

## 6. Paramètres

Affichage du mode, réinitialisation et téléchargement d'un rapport JSON de démonstration (sans notes ni inventaire importé). Une future collecte réelle nécessitera un consentement explicite, une portée autorisée et un mécanisme d'arrêt.

## Comportements à prévoir

- Chargement, erreur, liste vide, absence de données récentes.
- Sur mobile, navigation compacte, indicateurs en grille 2 × 2, graphique adaptatif et tableau transformé en liste.
- Navigation clavier, focus visible, graphiques accompagnés d'une description textuelle.
- Aucun bouton de scan réel dans le MVP.
