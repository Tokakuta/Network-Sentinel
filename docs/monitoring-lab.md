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

## Exercices

- Disponibilité : établir une référence, déconnecter le switch, rétablir ce même switch, vérifier la stabilité du réseau.
- Passerelle : provoquer une perte de chemin depuis la sonde, rétablir explicitement le routeur et vérifier la stabilité.
- Latence : préparer les appareils connus, dépasser le seuil configuré, puis vérifier un nouvel échantillon.
- Nouvel équipement : préparer la topologie, introduire un client Wi-Fi fictif et vérifier son observation ; l'AP doit être joignable.

Une étape de préparation rétablit explicitement les appareils connus sans effacer notes, alertes, règles, historique ni inventaire manuel. Relancer un exercice efface seulement son journal. Les étapes comparent tous les états, mesures, transitions et alertes attendus avec les résultats reçus. Le journal est conservé pendant la navigation de la session.

Les anciens états de démo infèrent les pannes locales à partir des états antérieurs ; les observations historiques ne sont pas recalculées rétroactivement. La préparation du laboratoire fournit une nouvelle référence cohérente. Aucun trafic extérieur ni scan réseau n'est généré.
