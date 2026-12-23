# Interface et maquettes

## Style visuel proposé

Interface sombre et sobre de supervision : fond anthracite, surfaces légèrement plus claires, accent bleu discret pour les actions, couleurs réservées aux états. Typographie système, monospace pour les adresses et les identifiants. Pas de dégradés, de lueurs, d'ornements ni d'emojis décoratifs. Le [concept visuel](../assets/dashboard-concept.svg) présente le design actualisé.

| Token | Valeur proposée | Usage |
|---|---|---|
| background | #11151B | Fond général |
| surface | #151A21 | Cartes |
| border | #303844 | Séparateurs |
| text | #E9EDF3 | Texte principal |
| muted | #9BA6B7 | Texte secondaire |
| accent | #93B9FF | Actions et liens |
| online | #71C49A | En ligne |
| offline | #E5AF78 | Hors ligne |
| unknown | #A1ABB9 | Inconnu |

Contraste à vérifier au prototype. Les statuts associent une couleur, un pictogramme et un libellé.

## 1. Dashboard

![Concept du dashboard](../assets/dashboard-concept.svg)

La vue privilégie les métriques principales avant les détails, avec des axes et unités sur le graphique. [Référence : bonnes pratiques Grafana](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/).

```text
┌─────────────────────────────────────────────────────────────┐
│ ◈ NETWORK SENTINEL               MODE DÉMO ●    Paramètres │
├───────────────┬─────────────────────────────────────────────┤
│ Dashboard     │ Vue d'ensemble       Actualisation simulée  │
│ Appareils     │                                             │
│ Activité      │ [ 12 Appareils ] [ 8 En ligne ]              │
│ Paramètres    │ [  2 Hors ligne] [ 2 Inconnus ]              │
│               │                                             │
│               │ Évolution                     Aujourd'hui   │
│               │ ▂▃▃▅▆▅▇▇▆▇                                 │
│               │                                             │
│               │ Appareils récents          Voir tout →      │
│               │ Nom          Statut          Observation    │
│               │ Router Lab   ● En ligne      Il y a 1 min   │
│               │ Laptop Demo  ● En ligne      Il y a 2 min   │
│               │ Printer Lab  ○ Inconnu       Jamais          │
│               │                                             │
│               │ Derniers événements                         │
│               │ 15:10 • Laptop Demo disponible              │
└───────────────┴─────────────────────────────────────────────┘
```

Données volontairement fictives. Les compteurs ne distinguent pas « inconnu » et « hors ligne » à tort : seul un changement de statut confirmé devient un événement.

## 2. Page Appareils

- Barre de recherche : nom, catégorie, libellé d'adresse fictive.
- Filtres : statut, groupe, dernière observation.
- Tableau : nom, catégorie, adresse (si autorisée), statut, dernière observation, action « Détails ».
- Vue mobile : cartes empilées, filtres dans un panneau.

## 3. Fiche appareil

- En-tête : nom, catégorie, statut et dernière observation.
- Métadonnées : origine des données, identifiant interne, adresse si connue.
- Historique : observations horodatées et changements d'état.
- Notes et nom personnalisé.
- Message clair lorsque les données sont absentes ou périmées.

## 4. Activité

Chronologie filtrable des changements d'état et opérations de démonstration. Ne pas enregistrer de données inutiles ni de trafic réseau.

## 5. Paramètres

Affichage du mode, paramètres de la démo, thème et réinitialisation. Une future collecte réelle nécessitera un consentement explicite, une portée autorisée et un mécanisme d'arrêt.

## Comportements à prévoir

- Chargement, erreur, liste vide, absence de données récentes.
- Sur mobile, barre de navigation inférieure ou menu compact.
- Navigation clavier, focus visible, graphiques accompagnés d'une description textuelle.
- Aucun bouton de scan réel dans le MVP.
