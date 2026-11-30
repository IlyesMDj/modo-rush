// MODO RUSH — réactions de Nova pendant le live (propriétaire : Claude, agent principal).
// {u} est remplacé par le pseudo du spectateur.
window.NOVA_REACTIONS = {
  // Nova lit un bon message du chat et lui répond
  readsGood: [
    "Merci {u} !",
    "Ptdr {u} t'es con",
    "{u} je sais, je sais…",
    "Bien vu {u} !",
    "{u} wesh, ça dit quoi ?",
    "Oui {u}, on y croit !",
    "{u} laisse-moi tranquille mdr",
    "{u} t'as raison, putain",
    "Mais {u} arrête, je vais rire",
    "Salut {u} !",
    "{u} c'est noté, chef",
    "MDRR {u} sort de mon chat",
    "{u} ferme-la, je me concentre KEKW"
  ],
  // Un message dangereux reste affiché : Nova le voit
  seesBad: {
    insulte: [
      "Euh… on m'insulte là, modo ?",
      "Sympa l'ambiance… MODO ?",
      "Je vais faire semblant de pas avoir lu…",
      "Ah ouais, carrément ? Modo !"
    ],
    harcelement: [
      "Beurk. Modo, vire-moi ce gros dégueulasse",
      "Sérieux ?! Modo, fais ton taf",
      "Ok là c'est malaisant… MODO",
      "Non mais il se croit où lui ?"
    ],
    arnaque: [
      "Cliquez pas sur ce lien les gars !",
      "Encore un bot de merde…",
      "C'est une arnaque ça, touchez à rien",
      "Modo, y a un lien chelou là"
    ],
    perso: [
      "Attends… comment il sait ça ?!",
      "MODO. Supprime ça. MAINTENANT.",
      "Ok ça fait flipper là…",
      "Effacez ça, putain !"
    ],
    spoiler: [
      "NOOON pas de spoil putain !",
      "Je lis pas, je lis pas, modo vire ça !",
      "Qui spoile ?! Je vais le bannir moi-même",
      "Bouchez-vous les yeux, spoiler !"
    ],
    swat: [
      "Attends… c'est quoi ce délire de police ?!",
      "Modo, vire ça VITE, c'est pas drôle",
      "J'ai entendu un bruit en bas… MODO !",
      "Arrêtez avec le swat putain, c'est grave"
    ],
    hack: [
      "Mon mot de passe ?! Modo, supprime ça",
      "C'est un pirate ça, vire-le !",
      "Personne clique, personne donne son code !",
      "Ça sent le hack, modo réveille-toi"
    ]
  },
  // Un message de swat est sorti du chat : la police débarque
  swatHit: [
    "QUOI ?! Y'a la police chez moi !!",
    "Putain les flics défoncent ma porte !",
    "Je lève les mains, je lève les mains !!",
    "C'est un swat ! Bordel de merde !"
  ],
  // Le stream est piraté
  hackStart: [
    "On m'a piraté ?! Modo, vire tout ce qui vient du pirate !",
    "C'est pas moi N0VA ! Supprime ses messages !",
    "Ma chaîne est hackée putain ! MODO !"
  ],
  hackEnd: [
    "C'est bon, j'ai repris la main. Merci modo",
    "Mot de passe changé. Bande d'enculés",
    "Ouf… le pirate est dehors"
  ],
  // Nova parle de son jeu quand le chat est calme
  idle: [
    "Ce saut est impossible, je vous jure",
    "Bon, on tente le raccourci ?",
    "Allez allez allez…",
    "Qui a mis ce piège ici, putain",
    "J'ai trop faim, après ce niveau je mange",
    "Si je passe ça, je fais un giveaway. Non je rigole",
    "Le chat, vous êtes chauds ce soir !",
    "Attention, ça devient sérieux",
    "Record en vue… ou pas",
    "J'ai les mains qui tremblent là"
  ]
};
