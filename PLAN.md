# Plan — MODO RUSH

Début 19:40 · gel du code 21:10 · tests 21:10-21:40 · démo en fin de soirée.
Les phases de `planning.py` sont remplacées par les 5 paliers du brief, ramenés à 1 h 30.

| Palier | De | À | Fin du palier |
|---|---|---|---|
| 1. Fiche et projet | 19:40 | 19:50 | `FICHE.md`, `SUJET.md` |
| 2. Cœur du jeu | 19:50 | 20:20 | jouable en formes grises → **test du voisin à 20:20** |
| 3. Ressenti | 20:20 | 20:40 | sons, retours, moments forts |
| 4. Direction artistique | 20:40 | 20:55 | palette, décor, accueil et fin → **gel des fonctions à 20:55** |
| 5. Finitions et gel | 20:55 | 21:10 | twist, difficulté, GitHub Pages → **code gelé à 21:10** |
| Tests | 21:10 | 21:40 | 10 parties, son coupé, inconnu, `DEMO.md` |

## Choix
- **Rôle** : Claude code ; Ilyés teste et décide.
- **Ambition** : les 5 paliers, solides.
- **Stack** : un seul `index.html` en JS, sans librairie.
- **Rejouer** : relance directe, avec un lien « Accueil ».
- **Son** : actif, avec un bouton 🔊.
- **Joueur visé** : les habitués des streams.
- **Dépôt** : GitHub public et GitHub Pages.

## Exigences → tâches (dans l'ordre de la démo)
| ID | Tâche | Qui | État |
|---|---|---|---|
| L2 | Fiche d'identité | Claude | ✅ |
| F1 F2 | `index.html` qui s'ouvre, écran d'accueil | Claude | ⬜ |
| F4 R3 | Messages qui défilent, clic = supprimé | Claude | ⬜ |
| F5 R4 | Avertissements 3/3, humeur à 0, chrono 2:00 | Claude | ⬜ |
| F7 | Rejouer sans recharger, tout remis à zéro | Claude | ⬜ |
| F3 | Test du voisin (30 s, sans rien dire) | Ilyés | ⬜ |
| F8 F9 R6 | Retours, moments forts, progression | Claude | ⬜ |
| F10 R5 | Sons Web Audio, bouton 🔊, même info à l'écran | Claude | ⬜ |
| F11 R7 | Palette, décor, visage du streamer, écran de fin | Claude | ⬜ |
| F12 | Twist (un seul) | Claude | ⬜ |
| B1 | GitHub Pages | Claude | ⬜ |
| P1-P4 | `DEMO.md` | Claude + Ilyés | ⬜ |

## Coupes possibles si on est en retard
1. Le twist.
2. GitHub Pages (on garde le dépôt).
3. Le décor qui bouge.
4. Le visage animé du streamer (un emoji suffit).
