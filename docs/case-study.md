# Étude de cas : diagnostic d'une panne de switch

## Problème identifié

Lors des essais sur téléphone, une limite de la première simulation est apparue : un serveur devenait indisponible, puis le routeur changeait d'état sans lien causal. Le journal répétait également les appareils dans les résultats attendus et observés, ce qui nuisait à la lecture.

## Évolution

Le simulateur différencie désormais l'état local d'un équipement et sa joignabilité depuis une sonde fictive située en amont. Les pannes et réparations d'infrastructure suivent une topologie de dépendances définie ; les autres défauts ne sont pas effacés par un rétablissement amont. Le centre d'incidents rassemble la cause racine, les équipements impactés et l'état actuel indépendamment de l'acquittement des alertes.

## Reproduire sur la démo

| Étape | Joignables | Injoignables | Inconnus |
| --- | ---: | ---: | ---: |
| Préparation de la référence | 10 | 0 | 2 |
| Panne du switch du labo | 1 | 9 | 2 |
| Rétablissement du switch | 10 | 0 | 2 |
| Nouvelle observation stable | 10 | 0 | 2 |

Ces valeurs correspondent au jeu initial de douze appareils sans découverte supplémentaire. Il s'agit de mesures simulées. Si la règle de panne est active, une alerte est créée pour le switch ; les huit équipements en aval sont associés à la cause dans le centre d'incidents.

![Diagnostic de la panne](../assets/lab-diagnosis-demo.webp)

![Centre d'incidents](../assets/incidents-demo.webp)

L'exercice illustre une démarche de supervision et de diagnostic : identifier l'origine, mesurer l'impact, distinguer panne et symptôme, rétablir la cause et confirmer la stabilité. Il ne mesure aucun réseau réel et ne prétend pas constituer une validation de compétences officielle.
