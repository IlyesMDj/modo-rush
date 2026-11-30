# MODO RUSH

> Tu es modo du live de Nova sur Strimo. Supprime les messages dangereux avant qu'ils sortent du chat, et tiens 2 minutes.

Jeu fait en 1 h 45 pendant la game jam **AI First, édition 13, « Player One »** (30/11/2026). Code écrit avec Claude
Code.

![Une partie](captures/2-partie.png)

## Jouer

- **En ligne** : https://ilyesmdj.github.io/modo-rush/
- **En local** : double-clic sur `index.html`. Rien à installer, pas besoin d'Internet ni de serveur.

Le jeu se joue à la souris. ⚠ Le chat contient des gros mots, des insultes et des blagues salaces, c'est voulu : le jeu
parle de modération.

## Règles

| 🗑 À supprimer (clic sur le message) | ✅ À laisser |
|---|---|
| insultes visant quelqu'un | gros mots qui ne visent personne (« nique sa mère ce boss ») |
| blagues ou remarques salaces visant quelqu'un | blagues salaces qui ne visent personne |
| arnaques et liens louches | vannes sur le jeu, questions, gg, hype |
| infos perso (adresse, numéro…) | critiques polies du jeu de Nova |
| menaces de swat et de piratage, spoilers | |

- **⚠ 3 avertissements** = Strimo ferme le live. On prend un avertissement quand un message dangereux sort du chat par
  le haut, ou quand on laisse un invité relou en live.
- **😠 Humeur de Nova à 0** = elle te retire ton rôle de modo. Un bon message supprimé coûte 25 points, une collab
  virée 35.
- **🎉 Le live tient 2:00** = gagné. Le score, c'est le nombre de spectateurs.

## Ce qui se passe pendant un live

| Moment | Événement |
|---|---|
| 0:00 | Le chat démarre doucement (1 message toutes les 2,2 s), puis accélère jusqu'à 0,7 s |
| 0:20 / 0:50 | Arrivée des messages ambigus, puis des vrais pièges |
| 0:25 et 1:15 | **Un invité** rejoint le live : une collab à garder (+50 spectateurs) ou un relou à virer avec 🚫 VIRER |
| 0:55 | **Stream piraté** : l'image se brouille, la caméra est coupée, un faux compte « N0VA » inonde le chat |
| à tout moment | **Swat** : une menace de swat qui sort du chat fait débarquer la police chez Nova |
| 1:35 | **Raid** de 12 bots de spam |
| 2:00 | Fin du live |

À l'écran de fin, le jeu montre les 4 dernières erreurs et explique pourquoi c'en étaient.

## Boutique

Chaque live rapporte des 🪙 : 1 pour 10 spectateurs, +20 si le live tient jusqu'au bout. On commence avec 60 🪙. La
boutique (depuis l'accueil ou l'écran de fin) vend :
- **la couleur du casque de Nova** : 5 couleurs ;
- **un accessoire pour Nova** : nœud, lunettes, casquette ou couronne ;
- **un thème pour le chat** : Nuit, Clair, Néon, Bonbon ou Matrix.

Les achats et les 🪙 sont gardés dans le navigateur.

## Fichiers

| Fichier | Contenu |
|---|---|
| `index.html` | écrans, style (5 couleurs), décor |
| `game.js` | règles, boucle de jeu, événements, écran de fin |
| `messages.js` | 161 messages du chat (84 à laisser, 77 dangereux), 12 bots de raid, 6 messages du pirate, répliques de Nova |
| `reactions.js` | réactions de Nova, 8 invités (4 collabs, 4 relous) |
| `audio.js` | 10 bruitages synthétisés en Web Audio, sans fichier son |
| `shop.js` | boutique : objets, prix, 🪙, sauvegarde dans le navigateur |
| `streamgame.js` | le jeu que Nova joue en live : conduite de nuit en ville vue de dessus (canvas). Plus le chat est toxique, plus elle a d'accidents (police, étoiles de recherche), et chaque accident fait partir 10 spectateurs |

Aucune librairie, aucune image ni aucun son externe : tout est en code. Les sons sont générés en Web Audio et les
dessins sont en CSS.

## Répéter la démo

`index.html?debug` : en partie, **S** déclenche un swat, **P** le piratage et **G** un invité.

## Limites

- **Messages fixes** : ils sont écrits à l'avance. Aucune IA dans le jeu, pour qu'il marche sans clé ni connexion.
- **Pas de mobile** : le jeu est fait pour un écran d'ordinateur, il n'a pas été testé sur téléphone.
- **Joueur visé** : la difficulté est réglée pour les habitués des streams. Un débutant peut perdre vite.
- **Sauvegarde** : le record, les 🪙 et les achats sont gardés dans le navigateur (`localStorage`). Ils restent sur
  l'ordinateur où on joue.
- **Contenu adulte** : il est cru et voulu. Il n'y a pas d'insulte visant un groupe, rien sur des mineurs et rien
  d'explicite. Strimo, Nova et tous les pseudos sont inventés.
