# Historique, rapports et laboratoire

Le mode démo est exclusivement synthétique. Un tick de simulation équivaut à une heure fictive, même quand les étapes s’enchaînent toutes les deux secondes. Chaque appareil reçoit un échantillon de statut et de latence (latence nulle lorsqu’il n’est pas en ligne). Le stockage conserve les 168 ticks les plus récents, soit sept jours simulés ; un appareil introduit plus tard ne possède aucune donnée antérieure à sa création. Les anciens états sans échantillons démarrent à leur tick courant.

## Métriques

- Disponibilité : nombre d’observations en ligne / nombre d’observations connues (en ligne + hors ligne) × 100. Avec zéro observation connue, aucune valeur n’est calculée.
- Latence moyenne et maximale : seules les observations en ligne avec une valeur de latence sont utilisées. Les périodes hors ligne, inconnues ou non mesurées ne sont pas reliées artificiellement sur le graphique.
- La fenêtre 24 h ou 7 j est inclusive du tick courant. Les observations présentes et absentes sont visibles dans la fiche appareil.

Les échantillons sont stockés dans `samples` (navigateur) et dans la table SQLite `device_samples` (clé primaire tick / identifiant). L'ajout d’un échantillon et l’avancement du tick sont atomiques. Le format d’événement existant reste compatible.

## Exports

Le PDF A4 est généré directement dans le navigateur, sans service externe. Il comprend l’état courant de l’inventaire synthétique, les métriques par appareil et les alertes conservées de la période choisie. Le rapport JSON comprend en plus les observations détaillées. Aucune note libre ni donnée importée manuellement n’est exportée. Les rapports reflètent le temps simulé, pas des mesures d’un vrai réseau.

## Topologie de démonstration

Le point de supervision fictif est placé en amont du routeur. Le routeur est relié au switch, puis le switch dessert les serveurs et clients filaires ainsi que le point d’accès ; ce dernier dessert les clients sans fil. Les appareils non observés restent inconnus.

```mermaid
flowchart TD
    P[Probe fictive] --> R[Routeur]
    R --> S[Switch]
    S --> W[Clients filaires et serveurs]
    S --> AP[Point d'accès]
    AP --> C[Clients sans fil]
```

Le statut local d'un équipement est séparé de sa joignabilité depuis la sonde. Une panne de l'amont rend les voies dépendantes injoignables sans supposer que les appareils sont éteints. Une réparation d'infrastructure ne répare pas une panne indépendante d'un appareil. Les transitions corrélées sont conservées dans Activity ; une seule alerte est créée pour la panne racine si la règle est activée. La date de dernière joignabilité est conservée pendant une panne. Une observation ordinaire fait varier légèrement les mesures de latence, sans provoquer de nouvelles pannes. Le dépassement de seuil contrôlé dure un tick et normalise au relevé suivant.

Le nombre d'appareils joignables depuis une sonde ne prouve pas l'arrêt des communications locales. Cette topologie est définie par le simulateur et ne provient pas d'une découverte réseau.

## Diagnostic des incidents

La section **Active incidents** de l’onglet Alerts reflète l’état courant, indépendamment des enregistrements historiques et de l’acquittement des alertes. Elle regroupe les équipements injoignables derrière leur cause amont simulée, distingue les pannes locales indépendantes, sépare la dégradation de latence et indique les équipements inconnus. Le niveau critique, majeur ou avertissement est une convention de la démo : passerelle critique, autre infrastructure majeure, terminal ou latence en avertissement. Il ne constitue pas un classement universel de risque. Recherche et filtre permettent de retrouver un appareil affecté, puis sa fiche.

Le rapport PDF et JSON distingue les incidents actifs au moment de l’export des alertes historiques conservées dans la période. Les notes et inventaires importés ne sont jamais exportés.

## Exercices

- Disponibilité : établir une référence, déconnecter le switch, rétablir ce même switch, vérifier la stabilité du réseau.
- Passerelle : provoquer une perte de chemin depuis la sonde, rétablir explicitement le routeur et vérifier la stabilité.
- Wi-Fi : déconnecter le point d’accès, vérifier que les clients filaires restent joignables, rétablir le même AP.
- Pannes multiples : panne de l’AP et de la passerelle ; rétablir d’abord la passerelle et constater que le Wi-Fi reste indisponible jusqu’à sa réparation.
- Latence : préparer les appareils connus, dépasser le seuil configuré, puis vérifier un nouvel échantillon.
- Nouvel équipement : préparer la topologie, introduire un client Wi-Fi fictif et vérifier son observation ; l'AP doit être joignable.

Une étape de préparation rétablit explicitement les appareils connus sans effacer notes, alertes, règles, historique ni inventaire manuel. Relancer un exercice efface seulement son journal. Les étapes comparent tous les états, mesures, transitions et alertes attendus avec les résultats reçus. Le journal annonce le diagnostic observé (cause, impact, nombre de chemins rétablis) une seule fois. La comparaison complète est repliée si les résultats concordent et visible d’emblée si ce n’est pas le cas. Le journal est conservé pendant la navigation de la session.

Les anciens états de démo infèrent les pannes locales à partir des états antérieurs ; les observations historiques ne sont pas recalculées rétroactivement. La préparation du laboratoire fournit une nouvelle référence cohérente. Aucun trafic extérieur ni scan réseau n'est généré.

## Démonstration reproductible pour le portfolio

Sur une référence neuve de 12 appareils, préparer la topologie dans le TP Availability incident : 10 joignables, 0 injoignables, 2 inconnus. Déconnecter le switch : 1 joignable (routeur), 9 injoignables dont 8 en aval, 2 inconnus. Dans Alerts, le centre affiche une cause racine et les 8 appareils dépendants ; acquitter l’alerte n’enlève pas la panne. Rétablir le switch et prélever un nouvel échantillon : 10 joignables, 0 injoignables, 2 inconnus. Ces nombres varient si d’autres appareils fictifs ont été ajoutés.
