# Import manuel d'inventaire

## Mode d'emploi

1. Dans **Devices**, sélectionner **Imported inventory**.
2. Choisir un fichier CSV local ou coller son contenu.
3. Sélectionner **Preview import**. Les lignes sont validées avant enregistrement.
4. Confirmer que vous possédez ou êtes explicitement autorisé à documenter les appareils.
5. Sélectionner **Import validated records**. Les doublons sont ignorés sans écraser les anciens enregistrements.

Utilisez [l'exemple fictif](../examples/inventory-example.csv) pour tester sans partager de données personnelles.

## Format

Le CSV doit comporter exactement les colonnes suivantes (dans cet ordre) :

```csv
name,category,address,notes
Example router,Infrastructure,192.0.2.1,Documentation address only
Example computer,Computer,192.0.2.10,Fictional example
```

- Encodage UTF-8, séparateur virgule, guillemets CSV standard pris en charge.
- Nom obligatoire (1 à 70 caractères). Catégorie facultative (40 max), notes facultatives (500 max).
- Adresse facultative. IPv4 privés RFC 1918, préfixes de documentation 192.0.2.0/24, 198.51.100.0/24 et 203.0.113.0/24 ; IPv6 ULA, link-local et 2001:db8::/32. Pas d'URL, de noms d'hôtes ou d'adresses publiques.
- 200 lignes maximum par import, taille maximale 256 KiB, 500 appareils maximum au total.
- Une adresse est normalisée avant dédoublonnage ; sans adresse, le nom sans distinction de casse sert de clé.
- N'incluez jamais de mot de passe, clé, jeton ou donnée personnelle inutile.

## Séparation des données

Les enregistrements manuels sont stockés uniquement dans le navigateur (mode autonome) ou une table SQLite dédiée (mode API). Ils ne sont jamais ajoutés au tableau de bord synthétique, aux observations ou aux alertes. Leur état est toujours **Unknown**, pas une preuve d'indisponibilité. Aucune adresse importée ne fait l'objet de ping, de requête HTTP, de résolution DNS ou de découverte automatique.

La réinitialisation de la démo ne supprime pas l'inventaire. Utilisez **Remove** pour supprimer un appareil et **Clear inventory**, puis confirmez, pour effacer tous les enregistrements importés.

Les fichiers CSV personnels sont ignorés par Git; seul l'exemple fictif est versionné. N'envoyez pas une base SQLite, une capture de données réelles ou un export privé dans le dépôt.

## API locale (mode SQLite)

- GET /api/inventory
- POST /api/inventory/import : `{ "authorized": true, "records": [...] }`
- POST /api/inventory/remove : `{ "key": "ip:192.0.2.1" }`
- POST /api/inventory/clear : `{ "confirm": true }`

Le serveur valide de nouveau les entrées, refuse les mutations depuis des origines externes et conserve les données localement. Les tests vérifient le refus des adresses publiques, les doublons, la persistance, le consentement, et l'effacement séparé.
