# Fonctionnalités : guide détaillé

Toutes les mesures sont synthétiques. L'inventaire importé est distinct des données de démonstration et n'est jamais sondé.

## Simulation interactive

Sur l'accueil, **Start live demo** lance des observations horaires fictives et **Pause simulation** l'arrête. Choisir un intervalle de 2, 5 ou 10 secondes; les heures affichées sont fictives. Une observation ordinaire fait varier légèrement la latence sans provoquer de panne arbitraire. On peut avancer manuellement, et la simulation s'arrête si l'on quitte l'accueil ou que l'onglet n'est plus visible. Les compteurs d'alertes et la dernière activité mènent directement aux écrans de détails.

## Carte interactive

<div align="center">
  <img src="../assets/map-demo.webp" alt="Carte des dépendances du réseau fictif" width="100%"/>
</div>

L’onglet **Map** regroupe les équipements par dépendance simulée : sonde en amont du routeur, switch, puis point d’accès et clients. Les appareils sont recherchables ; leurs fiches distinguent panne locale et indisponibilité en amont. Une panne du switch laisse le routeur joignable, mais coupe le chemin des clients derrière le switch. La réparation du switch rétablit les clients sans panne indépendante. Il s’agit d’une topologie fictive, pas d’une découverte réelle. [Exemple d'une panne du switch](../assets/topology-outage-demo.webp). [Voir la carte sur mobile](../assets/map-mobile-demo.webp).

## Historique par appareil

<div align="center"><img src="../assets/history-demo.webp" alt="Fiche appareil et historique de métriques sur 24 heures simulées" width="350"/></div>

Depuis **Map** ou **Devices**, ouvrir un appareil, puis sélectionner **24h** ou **7d**. Chaque avance de la simulation ajoute une observation par appareil (statut et latence simulée). Les graphiques distinguent hors ligne, inconnu et absence de données. Le taux de disponibilité est calculé sur les observations connues ; la moyenne et le pic de latence ne concernent que les observations en ligne. L'historique est limité à 168 observations horaires par appareil. Les anciennes installations démarrent un historique à leur état courant, sans inventer des mesures passées.

## Centre d'incidents et d'alertes

<div align="center"><img src="../assets/incidents-demo.webp" alt="Une panne de switch et ses 8 appareils en aval" width="100%"/></div>

La vue **Active incidents** identifie les pannes locales indépendantes, leur niveau de gravité et les équipements dont le chemin est bloqué. Recherche, filtres et fiches détaillées permettent d’analyser l’impact. Les alertes conservées restent distinctes de l’état courant : acquitter une alerte ne répare pas une panne. Les états inconnus ne sont pas assimilés à des pannes.

<div align="center">
  <img src="../assets/alerts-demo.webp" alt="Capture réelle du centre d’alertes et des règles" width="100%"/>
</div>

Les scénarios sont fictifs : pannes/rétablissements ciblés du routeur, switch ou point d’accès, panne d’un terminal, dépassement du seuil de latence (10 à 1 000 ms), et nouvel appareil simulé. Une même panne d’infrastructure crée une alerte de cause racine et des événements corrélés pour les appareils en aval. Le dashboard propose aussi une simulation manuelle et un mode automatique (une observation simulée toutes les 2, 5 ou 10 secondes), avec arrêt visible. Chaque règle peut être désactivée. Les alertes peuvent être acquittées individuellement ou en bloc et filtrées par type/statut; les paramètres persistent dans les deux modes. Aucun ping ni scan n'est exécuté.

## Laboratoire de simulation

<div align="center"><img src="../assets/lab-start-demo.webp" alt="Laboratoire guidé sur données simulées" width="100%"/></div>

L’onglet **Lab** propose six exercices guidés : panne du switch, panne de passerelle, panne Wi-Fi, pannes multiples, latence élevée et apparition d’un équipement fictif. Chaque exercice commence par une préparation explicite de la topologie sans effacer les données. Le TP de disponibilité reproduit une panne, rétablit exactement le même switch puis collecte un relevé de stabilité. Chaque étape compare les appareils, compteurs, transitions et alertes à l'état effectivement obtenu. Lorsque le résultat correspond aux attentes, le journal affiche une seule synthèse de la cause et de son impact, avec la comparaison complète dépliable. En cas d’écart, les preuves sont visibles immédiatement. Le redémarrage d'un exercice réinitialise uniquement son journal, pas l'inventaire ni la simulation. Les exercices sont fictifs et aucun trafic réseau n’est généré.

<div align="center"><img src="../assets/lab-diagnosis-mobile-demo.webp" alt="Diagnostic compact du switch sur mobile" width="350"/></div>

[Étude de cas : diagnostic d’une panne de switch](case-study.md).

## Inventaire manuel

<div align="center">
  <img src="../assets/inventory-demo.webp" alt="Capture réelle de l'import manuel avec deux appareils fictifs" width="100%"/>
</div>

Import CSV avec prévisualisation, validation, dédoublonnage et confirmation d'autorisation. Les données importées restent locales et isolées de la démo : elles sont toujours marquées comme inconnues, jamais sondées. [Format et mode d'emploi](inventory.md).

## Rapports et données

<div align="center"><img src="../assets/reports-demo.webp" alt="Aperçu du module de rapports de surveillance" width="100%"/></div>

Dans **Devices**, le tableau affiche la latence simulée et permet de trier par nom, statut ou latence décroissante. **Export visible CSV** télécharge uniquement les résultats filtrés. Dans **Reports**, sélectionner une durée de 24 heures ou 7 jours simulés puis **Download PDF report** : bilan des appareils, incidents actifs au moment de l’export, disponibilité, latence moyenne et alertes conservées. **Download JSON report** exporte également les incidents actifs et observations détaillées, les appareils, les événements, les règles et les alertes. Les notes libres et l'inventaire importé sont exclus des exports. Les fichiers sont générés localement, sans transfert externe.

