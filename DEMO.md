# Démo — MODO RUSH (environ 3 min)

Une partie dure 2:00, plus 15 s pour l'écran de fin. La durée de passage n'est pas connue : si on n'a que 2 min,
sauter la partie « Ce que je ferais avec une heure de plus ».

| Temps | Ce qu'on dit | Ce qu'on montre | Point du brief |
|---|---|---|---|
| 0:00 | « J'ai mis en jeu la modération du chat d'un stream, pour les habitués des lives. Tu es le modo : tu supprimes ce qui est dangereux, mais les gros mots, ça passe. » | Écran d'accueil, les deux colonnes de règles | P1 |
| 0:15 | « Lancer le live. » | Clic sur ▶ LANCER LE LIVE | P2 |
| 0:20 | « Je supprime les insultes et les arnaques, je laisse le reste. Nova réagit à tout ce que je fais. » | Quelques suppressions, le combo, la bulle de Nova | P2 |
| 0:40 | « Un invité arrive : collab ou relou ? » | Le garder ou le virer selon sa 2e réplique | P2 |
| 1:10 | « Le stream se fait pirater. » | Brouillage, faux compte N0VA, suppression de ses messages | P2 |
| 1:50 | « Raid de bots à la fin. » | Nettoyage du raid | P2 |
| 2:15 | « Fin du live. Les spectateurs deviennent des 🪙 pour la boutique. » | Écran de fin : score, stats, erreurs expliquées, 🪙 gagnés, ↻ REJOUER | P2 |
| 2:25 | « Et on habille Nova. » (si le temps le permet) | 🛍 Boutique : acheter un casque ou un thème de chat | P2 |
| 2:30 | « Mon voisin, au test… » (à remplir) | — | P3 |
| 2:45 | « Avec une heure de plus… » | — | P4 |

## P3 — Ce que le voisin a fait (à remplir par Ilyés après le test)
- Ce qu'il a fait sans que je l'aie prévu : …
- Ce que j'ai changé ensuite : …
- Déjà changé après mes propres tests : il y avait trop de messages (1,45 s entre deux messages au début, passé à 3 s),
  et le chat qui se tassait empêchait les avertissements.

## P4 — Avec une heure de plus
- Les actions d'un vrai modo : exclure 30 s ou bannir, en plus de supprimer.
- Plusieurs streamers, avec des règles de chat différentes (live familial, live « tout est permis »).
- Des messages générés par une IA locale, pour ne jamais revoir le même chat.
- Un classement des meilleurs modos.

## Avant de passer
- [ ] Ouvrir `index.html` en plein écran (F11), son allumé, casque branché sur le PC de démo si possible.
- [ ] Faire une partie d'échauffement : le record s'affichera sur l'accueil, et les 🪙 gagnés permettront un achat en
      direct dans la boutique.
- [ ] Pour montrer un swat à coup sûr, ouvrir `index.html?debug` et appuyer sur **S** pendant la partie (et **P**
      pour le piratage, **G** pour un invité). ⚠ **S compte un vrai avertissement** : l'utiliser à 0/3 seulement.
- [ ] Copier le **dossier entier** sur le PC de démo, pas seulement `index.html`.
- [ ] Vérifier sur le vidéoprojecteur que la barre du haut tient sur une ligne (sinon dézoomer à 90 % avec Ctrl −).
- [ ] Dire avant le passage si on ne veut pas être filmé.

## Plan B
- **Le jeu ne se lance pas** : la version en ligne, https://ilyesmdj.github.io/modo-rush/
- **Plus rien ne marche** : les captures du dossier `captures/` (accueil, partie, invité, piratage, swat, boutique).

## Questions probables
1. **Pourquoi des gros mots dans le jeu ?** → C'est le vrai travail d'un modo : un gros mot ne vise personne, une
   insulte vise quelqu'un. Toute la difficulté est là.
2. **Les messages sont générés par une IA ?** → Non, 161 messages écrits à l'avance, avec Claude. Le jeu marche sans
   clé et sans Internet.
3. **Pourquoi « Strimo » et pas Twitch ?** → Une plateforme inventée : pas de marque réelle dans une démo filmée.
4. **Comment tu as réglé la difficulté ?** → En jouant : le début était trop rapide. Les pièges n'arrivent qu'après
   50 s, et l'écran de fin explique chaque erreur.
5. **Comment tu as travaillé avec l'IA ?** → Claude Code a écrit le code en parallèle (moteur, messages, sons, avec un
   contrat entre les fichiers). Moi, je jouais après chaque changement et je décidais.
