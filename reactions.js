// MODO RUSH — réactions de Nova et invités du live (propriétaire : Claude, agent principal).

// Invités qui rejoignent le live : bad = il dérange (à virer), sinon collab (à garder).
// Les répliques arrivent une par une ; la première est souvent neutre.
window.GUESTS = [
  { name: "Kenji_Live", bad: false, why: "Collab prévue : il fallait la garder",
    lines: ["Yo Nova ! On fait le duo comme prévu ?", "Le chat, soyez cools avec ma pote", "Allez on tryhard ensemble, let's go !"] },
  { name: "Lina_Gaming", bad: false, why: "Collab sympa : il fallait la garder",
    lines: ["Coucou ! Collab surprise, ça te va ?", "Nova t'es trop forte sur ce jeu", "Ma commu vous fait des bisous !"] },
  { name: "PapaRage", bad: false, why: "Gros mots, mais il est sympa : à garder",
    lines: ["Salut les jeunes, je passe dire bonjour", "Putain ce jeu est dur, respect Nova", "Bordel, je vous laisse, bisous la team"] },
  { name: "Coach_Zed", bad: false, why: "Il critique le jeu, pas Nova : à garder",
    lines: ["Nova, je peux te donner un conseil ?", "T'as mal joué le dernier saut, sérieux", "Mais t'es la meilleure, je te jure"] },
  { name: "xX_Kevin_Clash", bad: true, why: "Il insulte le chat et vole les viewers",
    lines: ["Salut Nova, petit coucou", "Ton chat c'est que des puceaux mdr", "Venez tous sur ma chaîne, ici c'est mort"] },
  { name: "DramaQueen_TV", bad: true, why: "Menace de balancer des infos perso",
    lines: ["Hey Nova ! Une petite collab ?", "J'ai des dossiers sur toi hihi", "Tu veux que je donne ton adresse ?"] },
  { name: "Le_Hurleur", bad: true, why: "Il hurle et insulte Nova",
    lines: ["AAAAAAAAAAAAH", "JE SUIS DANS TON LIVE NOVA", "ta mère la pute, je bouge pas d'ici"] },
  { name: "Promo_Max", bad: true, why: "Pub pour un casino louche : arnaque",
    lines: ["Bonsoir, un petit partenariat ?", "Code NOVA50 sur casino-strimo.bet", "Pariez tous, c'est gagné d'avance"] }
];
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
  // Invités : réactions de Nova
  guestKickGood: [
    "Merci, il me saoulait celui-là",
    "Bye bye le relou !",
    "Viré ! T'es le meilleur modo",
    "Dégage, gros nul. Merci modo"
  ],
  guestKickWrong: [
    "T'as viré mon invité ?! C'était une collab !!",
    "Putain modo, c'était mon pote !",
    "Mais t'es con, je l'avais invité !"
  ],
  guestStayGood: [
    "Merci pour la collab {u} ! Trop bien",
    "La commu de {u} débarque, bienvenue !",
    "GG {u}, on refait ça quand tu veux"
  ],
  // Nova meurt dans son jeu (plus souvent quand le chat est toxique)
  gameDeath: [
    "Putain, j'ai pas vu la caisse !",
    "ACCIDENT… et voilà les flics !",
    "C'est le chat qui me déconcentre là !",
    "Bordel, ma bagnole est en miettes",
    "Modo, nettoie ce chat, je me crashe partout !"
  ],
  gameLevel: [
    "Mission {n} ! On accélère, let's goooo",
    "Mission {n}, accrochez vos ceintures !",
    "Mission {n}, le chat vous êtes chauds ?"
  ],
  // Nova parle de son jeu quand le chat est calme
  idle: [
    "Cette ville est un enfer à conduire, je vous jure",
    "Bon, on prend le raccourci par la ruelle ?",
    "Allez allez allez…",
    "Qui conduit comme ça, putain",
    "J'ai trop faim, après ce niveau je mange",
    "Si je passe ça, je fais un giveaway. Non je rigole",
    "Le chat, vous êtes chauds ce soir !",
    "Attention, ça devient sérieux",
    "Record en vue… ou pas",
    "J'ai les mains qui tremblent là"
  ]
};
