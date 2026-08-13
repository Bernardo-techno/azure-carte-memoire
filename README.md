# Azure — Carte mémoire de la hiérarchie

Une aide-mémoire interactive sur la hiérarchie Azure, du **groupe d'administration racine** jusqu'au **centre de données**. Conçue pour la révision de la certification **AZ-900**.

**→ [Consulter la carte](https://bernardo-techno.github.io/azure-carte-memoire/)**

Aucune dépendance, aucune étape de build : trois fichiers, ouvre le HTML.

## Ce que la carte couvre

**Hiérarchie logique** — comment on organise, on gouverne et on facture

1. Groupe d'administration racine · *Tenant Root Group*
2. Groupes d'administration · *Management Groups*
3. Abonnements · *Subscriptions*
4. Groupes de ressources · *Resource Groups*
5. Ressources · *Resources*

**Hiérarchie physique** — où ça tourne vraiment

6. Régions Azure · *Regions*
7. Zones de disponibilité · *Availability Zones*
8. Centres de données · *Datacenters*

Plus les familles de ressources et un tableau de résilience (zonal, régional, LRS/ZRS/GRS).

## Comment s'en servir

**Le schéma d'emboîtement.** Survole ou sélectionne un niveau : il s'allume avec **tout ce qu'il contient**, et un encart explique sa portée. C'est la façon la plus directe de comprendre l'héritage — une policy posée sur la racine retombe sur 100 % du tenant. La ressource est dessinée une seule fois, à cheval sur les deux hiérarchies : c'est le seul objet qui existe des deux côtés.

**Le mode révision.** Un bouton masque les 17 réponses et ne laisse que les titres. Tu récites, tu cliques, tu vérifies. Un compteur suit ta progression.

**Les deux thèmes.** Papier clair, ou **blueprint sombre** — traits clairs sur bleu de Prusse, la grille du papier passant du creux au relief, comme un cyanotype. La carte suit la préférence de ton système ; le bouton impose un choix, mémorisé d'une visite à l'autre.

**L'impression.** `Ctrl/Cmd + P` sort la carte complète, sur papier blanc quel que soit le thème écran, sans ombres, sans masquage et sans animation.

## Structure

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure et contenu |
| `styles.css` | Styles, en 13 sections numérotées |
| `app.js` | Comportement (schéma, mode révision, apparitions) |

## Notes techniques

**La couleur est un système, pas une palette.** Le chroma est tenu, seule la teinte tourne — c'est elle qui porte « ça se réchauffe en descendant vers le physique ». Le plus grand saut de teinte (235° → 70°) tombe exactement sur la rupture logique/physique. Chaque niveau ne déclare que `--h` et `--ch` ; les quatre rôles (pastille, aplat, encre, fond translucide) en découlent, chacun avec sa clarté propre pour garantir le contraste AA dans son usage.

**Le thème sombre est la preuve du système.** Il ne redéfinit que les quatre clartés et les neutres : **les huit teintes sont identiques dans les deux thèmes**. Trois états gérés — préférence système par défaut, `[data-theme]` pour un choix explicite qui gagne dans les deux sens.

**Amélioration progressive.** Sans JavaScript, la page reste entièrement lisible : rien n'est masqué et le schéma se lit en entier. Le traçage de la colonne au défilement est en CSS *scroll-driven*, derrière un `@supports` ; là où il n'est pas supporté, la page est simplement statique. `prefers-reduced-motion` est respecté partout.

**Limite connue.** Le masquage du mode révision est visuel (flou) : un lecteur d'écran lit tout de même le texte masqué.

## Licence

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr) — réutilise et adapte librement, avec attribution.
