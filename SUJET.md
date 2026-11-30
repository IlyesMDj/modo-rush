# Player One — fiche du sujet

Événement : AI First, édition 13, meetup game jam « Player One », 30/11/2026, chez Lenstra.
Sources lues : le brief, collé par l'utilisateur. Le kit facultatif (`2026-11-30-player-one-kit.zip`, lien relatif) n'a pas été lu.

## En une phrase
Sortir en 2 h (ici 1 h 30 de construction et 30 min de test) son propre jeu, jouable dans un navigateur, qui passe les
7 critères de « terminé ». Une partie se joue en direct en démo, en fin de soirée.

## Ce que le jury veut voir
- « Un quiz de dix questions qui les passe vaut mieux qu'un RPG qui ne se termine pas » : c'est le jeu terminé qui
  compte, pas l'ambition.
- « Le joueur a toujours raison » : un inconnu doit comprendre sans aucune explication.
- « Les mêmes règles, un autre jeu » : le ressenti, c'est-à-dire un retour à chaque action, des sons et des moments
  forts (*Juice it or lose it*).
- Mettre en jeu quelque chose qui nous appartient. Ici, la culture du stream et le rôle de modérateur.
- **(déduit)** Il n'y a pas de barème : c'est une démo de meetup, filmée. On marque des points avec un jeu clair, fini
  et drôle, et une partie qui va jusqu'au bout sur grand écran.

## Exigences
| ID | Exigence | Citation du sujet | Preuve |
|---|---|---|---|
| F1 | Se lance dans un navigateur, sans installation | « Il se lance dans un navigateur, sans installation. » (§03-1) | double-clic sur `index.html` |
| F2 | Écran d'accueil : nom, une phrase qui dit quoi faire, bouton pour commencer | « Un écran d'accueil affiche son nom. » (§03-2), palier 4 | capture |
| F3 | Un inconnu comprend sans explication orale | « Un inconnu comprend quoi faire sans explication orale. » (§03-3) | test du voisin |
| F4 | Le joueur agit et le jeu répond (clic sur un message = supprimé) | « Le joueur prend des décisions ou agit, et le jeu y répond. » (§03-4) | partie en direct |
| F5 | Une fin : victoire (le live tient 2:00) ou défaite (live fermé, modo renvoyé) | « Une fin : victoire, défaite, score… » (§03-5) | partie en direct |
| F6 | Une partie dure quelques minutes (2:00 au plus) | « tient en quelques minutes » (§03-6) | chrono à l'écran |
| F7 | Rejouer sans recharger la page, tout remis à zéro, 10 parties d'affilée | « Il est possible de recommencer. » (§03-7), palier 5 | 10 parties de suite |
| F8 | Un retour visible ou audible à chaque action, en moins de 0,1 s, et un retour plus fort aux moments forts | palier 3 « Retour » | jouer |
| F9 | La progression se voit : chrono, jauges, spectateurs | palier 3 « Progression » | jouer |
| F10 | Un son par action, et un bouton 🔊 visible | palier 3 « Le son » | jouer |
| F11 | 3 à 5 couleurs, un seul style, un décor, un écran de fin avec le résultat et « Rejouer » | palier 4 | capture |
| F12 | Une seule touche finale (le twist) | palier 5 | jouer |
| R1 | Pas de multijoueur en ligne, de compte, de monde ouvert, d'application à installer ni de paiement | « Hors périmètre » | lecture du code |
| R2 | Rien à saisir avant de jouer : ni compte, ni clé, ni réglage. Donc aucune IA dans le jeu | palier 5 « Accès » | double-clic |
| R3 | Le contrôle répond au clic, sans retard | palier 2 « Contrôles » | jouer |
| R4 | Le joueur peut perdre | palier 2 « Enjeu » | les 2 défaites |
| R5 | Tout ce que dit un son, l'écran le dit aussi | palier 3 « Sans son » | jouer son coupé |
| R6 | Effets mesurés : tremblement bref, flash qui n'éblouit pas | palier 3 « Mesure » | jouer |
| R7 | Une information ne passe jamais que par la couleur (icône ou mot en plus) | palier 4 « Couleur » | capture |
| R8 | Images et sons à nous, générés ou sous licence libre | palier 4 « Droits » | sons synthétisés en Web Audio, formes CSS |
| R9 | Gel : à la fin, le code ne bouge plus. Sinon, retour à la dernière version qui tournait | palier 5 « Gel » | `git log` |
| R10 | Le ressenti ne change pas les règles | palier 3 « Règles » | même difficulté qu'avant |
| L1 | Le jeu, montré en démo | « Livrables » | — |
| L2 | La fiche d'identité remplie (elle sert de consigne) | palier 1 | `FICHE.md` |
| B1 | Post sur le Discord (capture ou GIF, lien si le jeu est en ligne) | § 08 | GitHub Pages |
| P1 | Ce que j'ai mis en jeu, et pour qui, en une phrase | § 08-1 | `DEMO.md` |
| P2 | Une partie jouée en direct, jusqu'à une fin | § 08-2 | `DEMO.md` |
| P3 | Ce que le voisin a fait au test, et ce que j'ai changé ensuite | § 08-3 | `DEMO.md` |
| P4 | Ce que je ferais avec une heure de plus | § 08-4 | `DEMO.md` |

## Données que Claude ne lit pas
Aucune. Le jeu ne contient que des messages inventés.

## Pièges
- **R2** : vouloir générer les messages avec une IA demanderait une clé. → Les messages sont écrits dans le code.
- **Démo filmée** : le nom ou le logo de Twitch. → Plateforme fictive « Strimo ». Les gros mots et les blagues salaces
  sont voulus par Ilyés, mais il n'y a ni insulte visant un groupe ni contenu explicite.
- **Joueur habitué** : un inconnu peut perdre en 20 s en démo. → Démarrage en douceur (1 message toutes les 2,2 s,
  messages évidents seulement pendant 20 s), et je joue moi-même la partie de démo.
- **R9** : le jeu qui marchait à 1:50 et qui ne se lance plus. → Un commit à chaque étape.
- **R5** : un avertissement qui n'est donné que par le son. → Bandeau texte et icône ⚠.

## Zones floues
| Question | Hypothèse | À demander à |
|---|---|---|
| Durée de chaque passage en démo ? | Partie de 2:00 au plus | animateurs (Discord) |
| Test du voisin : quand, puisque je travaille seul ? | Vers 20:20, quand le cœur du jeu est jouable | — |
| Le kit change-t-il quelque chose ? | Non, il est facultatif | — |

## Rendu et démo
Code gelé à 21:10, tests jusqu'à 21:40, démo en fin de soirée sur grand écran (filmée). Post Discord après la soirée.
