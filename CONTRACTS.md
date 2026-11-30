# Contrats — MODO RUSH

Des scripts classiques (pas de module ES, pas d'`export`), chargés par `index.html` dans cet ordre :
`messages.js`, `audio.js`, `game.js`. Le jeu marche en `file://` après un double-clic.

| Fichier | Propriétaire | Rôle |
|---|---|---|
| `index.html` | Claude (agent principal) | structure, CSS, écrans |
| `game.js` | Claude (agent principal) | boucle, règles, rendu |
| `messages.js` | agent Messages | banque de messages et répliques de Nova |
| `audio.js` | agent Sons | bruitages Web Audio |

## `messages.js`

```js
window.MESSAGES = [
  { u: "pseudo", t: "texte du message", bad: true, kind: "insulte", tier: 1, why: "Insulte visant Nova" },
  ...
];
window.RAID_MESSAGES = [ /* 12 messages de bots, tous bad: true, kind: "arnaque" */ ];
window.STREAMER_LINES = {
  start: [], good: [], wrong: [], warning: [], combo: [], win: [], banned: [], fired: [], raid: []
};
```

- **`kind`** : `"ok"` (message à laisser), `"insulte"`, `"arnaque"`, `"perso"`, `"spoiler"` ou `"harcelement"`.
- **`tier`** : 1 = évident, 2 = il faut lire, 3 = piège (un message qui semble mauvais mais ne l'est pas, ou
  l'inverse).
- **`why`** : obligatoire si `bad` vaut `true` ou si `tier` vaut 3, en 55 caractères au plus. Il est affiché sur l'écran
  de fin.

## `audio.js`

```js
window.SFX = {
  unlock(),            // appelé au clic « Lancer le live » : crée ou reprend l'AudioContext
  play(name, level),   // name : "tick", "delete", "wrong", "warning", "combo", "start", "win", "lose", "raid", "click"
                       // level : optionnel, pour "combo" (1, 2, 3…), le son monte avec le combo
  setMuted(bool),
  isMuted()            // renvoie un booléen
};
```

`audio.js` ne lève jamais d'erreur. Sans Web Audio, toutes les fonctions ne font rien.

## Règles du jeu (pour juger un message)

| À supprimer | À laisser |
|---|---|
| insulte ou harcèlement visant une personne | gros mots qui ne visent personne (« putain quel clutch ») |
| remarque ou blague salace visant Nova ou un spectateur | blagues salaces ou double sens qui ne visent personne |
| arnaque, lien louche, faux concours | vannes amicales sur le jeu, questions, emotes, gg |
| infos perso (adresse, numéro, école) | critiques polies du jeu de Nova |
| spoilers | |
