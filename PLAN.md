# Plan — MODO RUSH

Début 19:40 · fin demandée par Ilyés « vers 21:25 », gel du code à 21:25 · démo en fin de soirée.
Les phases de `planning.py` sont remplacées par les 5 paliers du brief.

| Palier | De | À | Fin du palier |
|---|---|---|---|
| 1. Fiche et projet | 19:40 | 19:50 | ✅ `FICHE.md`, `SUJET.md` |
| 2. Cœur du jeu | 19:50 | 20:20 | ✅ jouable dès 19:53 → **test du voisin** |
| 3. Ressenti | 20:20 | 20:45 | corrections après le test du voisin, réglage des retours |
| 4. Direction artistique | 20:45 | 21:00 | finitions visuelles → **gel des fonctions à 21:00** |
| 5. Finitions et tests | 21:00 | 21:25 | difficulté, 10 parties, son coupé, `DEMO.md`, `README.md` → **gel du code à 21:25** |

## Choix
- **Rôle** : Claude code ; Ilyés teste et décide.
- **Ambition** : les 5 paliers, solides.
- **Stack** : `index.html`, `game.js`, `messages.js` et `audio.js`, sans librairie (contrats dans `CONTRACTS.md`).
- **Rejouer** : relance directe, avec un lien « Accueil ».
- **Son** : actif, avec un bouton 🔊.
- **Joueur visé** : les habitués des streams.
- **Dépôt** : https://github.com/IlyesMDj/modo-rush, et le jeu en ligne sur https://ilyesmdj.github.io/modo-rush/.

## Exigences → tâches (dans l'ordre de la démo)
| ID | Tâche | Qui | État |
|---|---|---|---|
| L2 | Fiche d'identité | Claude | ✅ |
| F1 F2 | `index.html` qui s'ouvre, écran d'accueil (nom, phrase, règles, bouton) | Claude | ✅ |
| F4 R3 | Messages qui défilent, `pointerdown` = supprimé | Claude | ✅ |
| F5 R4 | 3 avertissements, humeur à 0, chrono 2:00 | Claude | ✅ (test sans écran : renvoi du modo à 0:22) |
| F7 | Rejouer sans recharger, tout remis à zéro | Claude | ✅ (test sans écran) · 10 parties à faire |
| F3 | Test du voisin (30 s, sans rien dire) | Ilyés | ⬜ |
| F8 F9 R6 | Retours (pop, combo, tremblement, flash), progression | Claude | 🔄 à valider en jouant |
| F10 R5 | Sons Web Audio, bouton 🔊, bandeau ⚠ à l'écran | Claude | 🔄 à écouter |
| F11 R7 | Palette de 5 couleurs, ville qui défile, caméra de Nova, écran de fin | Claude | ✅ |
| F12 | Twist : raid de 12 bots à 0:25 de la fin | Claude | ✅ |
| — | Demandes d'Ilyés : réactions de Nova, insultes crues, swat, stream piraté, invités, boutique | Claude | ✅ (captures et tests sans écran) |
| F7 | 10 parties d'affilée sans recharger | Claude | ✅ (test sans écran : 10/10, chaque partie repart propre) |
| F5 | Victoire de bout en bout (2:00, piratage, raid, invité viré, record) | Claude | ✅ (joueur parfait, sans écran) |
| B1 | GitHub Pages | Claude | ✅ répond (200) |
| P1-P4 | `DEMO.md` | Claude + Ilyés | ✅ écrit · P3 à remplir après le test du voisin |
| — | `README.md`, captures pour le plan B | Claude | ✅ |

## Coupes possibles si on est en retard
1. Le raid.
2. Le décor qui défile.
3. Le visage animé de Nova (un emoji suffit).
