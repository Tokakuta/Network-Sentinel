# Sécurité, autorisation et confidentialité

## Cadre d'usage

Network Sentinel est un projet défensif d'inventaire et de supervision. Il doit être utilisé exclusivement avec des données synthétiques, sur son propre réseau ou sur un laboratoire pour lequel une autorisation explicite a été donnée. La présence d'un appareil sur un Wi-Fi partagé n'autorise pas son analyse.

Le MVP n'implémente aucune découverte réseau réelle. Les alertes de latence utilisent exclusivement une valeur synthétique, et les appareils ajoutés par simulation utilisent des adresses réservées à la documentation. Aucun paquet réseau n'est envoyé. Il offre un mode autonome dans le navigateur, ainsi qu'un mode FastAPI/SQLite servi uniquement en boucle locale. Il ne capture pas de trafic, ne tente aucune authentification, n'exploite pas de failles et ne recherche pas de services sur des systèmes tiers.

## Principes de conception

1. **Mode démo par défaut.** Aucune collecte réelle sans action explicite.
2. **Portée limitée.** Toute future collecte doit être confinée au périmètre autorisé, avec possibilité d'arrêt.
3. **Minimisation.** Ne conserver que les champs nécessaires à l'inventaire et à l'affichage.
4. **Pas de fuite.** Interface et API locales; pas de télémétrie, de sauvegarde cloud ou de publication automatique. Les mutations API refusent les origines de navigateur externes et les hôtes non autorisés.
5. **Transparence.** Indiquer la source, la date d'observation et l'état inconnu lorsque les informations sont insuffisantes.
6. **Secrets hors Git.** Ne jamais pousser de mot de passe, token, export d'appareils réels ou fichier de configuration personnel.

## Risques à traiter

| Risque | Mesure |
|---|---|
| Exposition de données du parc | Données fictives dans les démonstrations; stockage local. |
| Erreur de statut | État inconnu distinct, date de dernière observation, validation des données. |
| Collecte non autorisée | Fournisseur réel absent du MVP et désactivé par défaut à terme. |
| Secret dans le dépôt | Fichiers locaux ignorés, contrôle avant chaque publication. |
| Interface/API exposée par erreur | Lancement local par défaut; documenter les implications avant toute exposition distante. |

## Import manuel

Les enregistrements importés sont isolés dans une table SQLite distincte ou dans une clé de stockage navigateur distincte. Leur état est toujours inconnu. La réinitialisation de la démo ne les efface pas. Une confirmation d'autorisation est requise avant l'import, et une confirmation explicite avant l'effacement global. Aucun enregistrement n'est envoyé sur le réseau ni à GitHub. Les adresses publiques et les URL sont refusées. Seuls les préfixes IPv4 privés/documentation et IPv6 locaux/documentation sont acceptés; voir [format CSV](inventory.md).

## Avant publication

Avant chaque publication, vérifier les fichiers, captures, historiques, éventuels secrets et données personnelles. Une publication du code ne rend pas les données locales ou une démo privée publiques.

## Limites d'interprétation

« En ligne » signifie qu'une observation compatible avec cet état existe, à une date donnée. « Hors ligne » n'est pas une preuve d'arrêt physique. « Inconnu » indique une information insuffisante ou périmée. Aucun de ces états ne constitue un diagnostic de sécurité.
