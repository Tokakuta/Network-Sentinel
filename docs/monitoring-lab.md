# Historique, rapports et laboratoire

Le mode démo est exclusivement synthétique. Un tick de simulation équivaut à une heure fictive, même quand les étapes s’enchaînent toutes les deux secondes. Chaque appareil reçoit un échantillon de statut et de latence (latence nulle lorsqu’il n’est pas en ligne). Le stockage conserve les 168 ticks les plus récents, soit sept jours simulés ; un appareil introduit plus tard ne possède aucune donnée antérieure à sa création. Les anciens états sans échantillons démarrent à leur tick courant.

## Métriques

- Disponibilité : nombre d’observations en ligne / nombre d’observations connues (en ligne + hors ligne) × 100. Avec zéro observation connue, aucune valeur n’est calculée.
- Latence moyenne et maximale : seules les observations en ligne avec une valeur de latence sont utilisées. Les périodes hors ligne, inconnues ou non mesurées ne sont pas reliées artificiellement sur le graphique.
- La fenêtre 24 h ou 7 j est inclusive du tick courant. Les observations présentes et absentes sont visibles dans la fiche appareil.

Les échantillons sont stockés dans `samples` (navigateur) et dans la table SQLite `device_samples` (clé primaire tick / identifiant). L'ajout d’un échantillon et l’avancement du tick sont atomiques. Le format d’événement existant reste compatible.

## Exports

Le PDF A4 est généré directement dans le navigateur, sans service externe. Il comprend l’état courant de l’inventaire synthétique, les métriques par appareil et les alertes conservées de la période choisie. Le rapport JSON comprend en plus les observations détaillées. Aucune note libre ni donnée importée manuellement n’est exportée. Les rapports reflètent le temps simulé, pas des mesures d’un vrai réseau.

## Exercices

- Disponibilité : panne, récupération simulée, observation supplémentaire. Vérifier si l'appareil rétabli est bien celui de la panne initiale.
- Latence : dépassement du seuil configuré, puis nouvel échantillon. Distinguer dégradation et perte de disponibilité.
- Nouvel équipement : ajout fictif puis nouvel échantillon. Vérifier l’inventaire et les règles d’alerte.

Les étapes modifient la démo existante et produisent des preuves comparables dans Activity, Alerts, Map et les fiches appareils. Les règles désactivées restent désactivées. Le journal d’exercice est conservé pendant la navigation de la session ; relancer l'exercice efface uniquement ce journal. Rien n'est envoyé vers un réseau extérieur.
