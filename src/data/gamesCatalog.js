export const GAMES_CATALOG = [
  {
    id: 'callmedetective',
    title: 'CALLMEDETECTIVE',
    category: 'Stratégie',
    difficulty: 'Difficile',
    popular: true,
    isNew: true,
    accentColor: '#8B5CF6',
    shortDesc: "Observe les indices, analyse les suspects et démêle les rôles secrets face à l'ordinateur.",
    instructions: [
      "Votre rôle est distribué secrètement à chaque manche.",
      "Quand vous êtes policier, choisissez le voleur avant la fin du chronomètre de 10 secondes.",
      "Le premier participant à atteindre 200 points remporte la partie."
    ],
    touchControls: []
  },
  {
    id: 'callmecar',
    title: 'CALLMECAR',
    category: 'Arcade',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#EF4444',
    shortDesc: "Enchainez les dépassements à toute vitesse sur une route infinie inspirée des jeux d'arcade.",
    instructions: [
      "Gauche/Droite ou A/D pour changer de voie.",
      "Évitez les voitures adverses et gagnez des points selon la distance parcourue.",
      "La vitesse augmente progressivement avec votre distance."
    ],
    touchControls: ["left", "right"]
  },
  {
    id: 'callmepac',
    title: 'CALLMEPAC',
    category: 'Arcade',
    difficulty: 'Facile',
    popular: false,
    isNew: true,
    accentColor: '#FACC15',
    shortDesc: "Traversez le labyrinthe, avalez les pac-gommes et échappez aux fantômes.",
    instructions: [
      "Flèches ou ZQSD pour déplacer CallMePac.",
      "Ramassez toutes les pac-gommes pour terminer le niveau.",
      "Les grosses pac-gommes vous rendent invincible temporairement contre les fantômes."
    ],
    touchControls: ["up", "down", "left", "right"]
  },
  {
    id: 'callmesnake',
    title: 'CALLMESNAKE',
    category: 'Arcade',
    difficulty: 'Facile',
    popular: true,
    isNew: true,
    accentColor: '#10B981',
    shortDesc: "Dirigez le serpent, mangez les cibles et évitez vos propres anneaux.",
    instructions: ["Flèches ou ZQSD pour tourner.", "Chaque cible rapporte +10 points et accélère légèrement la cadence.", "Évitez les murs et votre propre corps."],
    touchControls: ["up", "down", "left", "right"]
  },
  {
    id: 'callmememory',
    title: 'CALLMEMEMORY',
    category: 'Réflexion',
    difficulty: 'Facile',
    popular: true,
    isNew: false,
    accentColor: '#8B5CF6',
    shortDesc: "Retournez les cartes deux par deux pour associer toutes les paires.",
    instructions: ["Cliquez ou touchez deux cartes pour révéler leurs symboles.", "Trouvez toutes les paires avec le moins d'essais possible."],
    touchControls: []
  },
  {
    id: 'callmepong',
    title: 'CALLMEPONG',
    category: 'Arcade',
    difficulty: 'Facile',
    popular: true,
    isNew: false,
    accentColor: '#3B82F6',
    shortDesc: "Affrontez l'ordinateur dans un duel de raquettes au rythme croissant.",
    instructions: ["Flèche Haut/Bas, W/S ou glisser/toucher l'écran pour déplacer votre raquette.", "Marquez des points en faisant passer la balle derrière la raquette adverse."],
    touchControls: ["up", "down"]
  },
  {
    id: 'callmebreakout',
    title: 'CALLMEBREAKOUT',
    category: 'Arcade',
    difficulty: 'Moyen',
    popular: true,
    isNew: false,
    accentColor: '#F59E0B',
    shortDesc: "Faites rebondir la balle avec votre raquette pour détruire toutes les briques.",
    instructions: [
      "Flèches, A/D, souris ou boutons tactiles pour déplacer la raquette.",
      "Espace, clic ou touche sur le plateau pour lancer la balle.",
      "Vous avez 3 vies ; chaque niveau ajoute des rangées et accélère la balle."
    ],
    touchControls: ["left", "right"]
  },
  {
    id: 'callmeflappy',
    title: 'CALLMEFLAPPY',
    category: 'Arcade',
    difficulty: 'Moyen',
    popular: true,
    isNew: false,
    accentColor: '#06B6D4',
    shortDesc: "Gardez l'équilibre dans les airs et faufilez-vous entre les obstacles.",
    instructions: ["Espace, Clic ou bouton Sauter pour battre des ailes.", "Franchissez chaque obstacle pour marquer des points."],
    touchControls: ["jump"]
  },
  {
    id: 'callmetetris',
    title: 'CALLMETETRIS',
    category: 'Réflexion',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#8B5CF6',
    shortDesc: "Assemblez les blocs qui tombent pour compléter des lignes horizontales.",
    instructions: ["Gauche/Droite pour déplacer, Haut/X pour pivoter, Bas pour descendre, Espace pour chute rapide."],
    touchControls: ["left", "right", "down", "rotate", "drop"]
  },
  {
    id: 'callmemines',
    title: 'CALLMEMINES',
    category: 'Réflexion',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#EF4444',
    shortDesc: "Décelez les cases sûres grâce aux indices numériques sans déclencher de mine.",
    instructions: ["Clic/Tap pour révéler une case ; bouton Drapeau pour marquer une mine suspectée."],
    touchControls: ["flag"]
  },
  {
    id: 'callmesudoku',
    title: 'CALLMESUDOKU',
    category: 'Réflexion',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#3B82F6',
    shortDesc: "Complétez la grille 9x9 avec les chiffres 1 à 9 sans doublon par ligne, colonne ou bloc.",
    instructions: ["Sélectionnez une case vide puis choisissez un chiffre de 1 à 9 (ou Effacer)."],
    touchControls: []
  },
  {
    id: 'callmematch',
    title: 'CALLMEMATCH',
    category: 'Réflexion',
    difficulty: 'Facile',
    popular: false,
    isNew: true,
    accentColor: '#EC4899',
    shortDesc: "Échangez des gemmes, créez des combos et marquez un maximum de points en 25 coups.",
    instructions: [
      "Échangez deux gemmes voisines pour créer une ligne de 3 gemmes identiques ou plus.",
      "Les colonnes tombent après chaque combinaison et les réactions en chaîne rapportent des bonus.",
      "Un échange sans combinaison est annulé ; le plateau est mélangé s'il n'y a plus de coup possible."
    ],
    touchControls: []
  },
  {
    id: 'callme2048',
    title: 'CALLME2048',
    category: 'Réflexion',
    difficulty: 'Moyen',
    popular: true,
    isNew: true,
    accentColor: '#F97316',
    shortDesc: "Faites glisser les tuiles de même valeur pour atteindre la tuile 2048.",
    instructions: [
      "Flèches, ZQSD, glissement ou boutons tactiles pour déplacer les tuiles.",
      "Annulez le dernier coup avec le bouton Annuler, U ou Ctrl+Z.",
      "Atteignez 2048 et continuez à jouer pour battre votre record."
    ],
    touchControls: ["up", "down", "left", "right"]
  },
  {
    id: 'callmexo',
    title: 'CALLMEXO',
    category: 'Réflexion',
    difficulty: 'Facile',
    popular: false,
    isNew: true,
    accentColor: '#8B5CF6',
    shortDesc: "Alignez trois symboles identiques sur une grille 3x3 face à l'IA.",
    instructions: ["Cliquez ou touchez une case libre pour placer votre symbole X."],
    touchControls: []
  },
  {
    id: 'callmechess',
    title: 'CALLMECHESS',
    category: 'Stratégie',
    difficulty: 'Difficile',
    popular: false,
    isNew: true,
    accentColor: '#A855F7',
    shortDesc: "Jouez contre l'ordinateur avec les règles classiques, le roque et la prise en passant.",
    instructions: [
      "Sélectionnez une pièce blanche puis une case légale mise en évidence ; le roi ne peut pas être laissé en échec.",
      "Roque, prise en passant, promotion automatique en dame, échec et mat et pat sont gérés.",
      "Utilisez Annuler pour reprendre votre dernier coup."
    ],
    touchControls: []
  },
  {
    id: 'callmejump',
    title: 'CALLMEJUMP',
    category: 'Arcade',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#22C55E',
    shortDesc: "Enchaînez les sauts de plateforme en plateforme vers les sommets.",
    instructions: [
      "Gauche/Droite ou A/D (ou boutons tactiles) pour orienter votre saut.",
      "Les plateformes bleues bougent ; les oranges vous propulsent plus haut."
    ],
    touchControls: ["left", "right"]
  },
  {
    id: 'callmerun',
    title: 'CALLMERUN',
    category: 'Arcade',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#3B82F6',
    shortDesc: "Courez à toute vitesse, sautez par-dessus les obstacles et survivez le plus longtemps.",
    instructions: ["Espace ou Haut / bouton Sauter pour franchir les obstacles."],
    touchControls: ["jump"]
  },
  {
    id: 'callmepixel',
    title: 'CALLMEPIXEL',
    category: 'Création',
    difficulty: 'Facile',
    popular: false,
    isNew: true,
    accentColor: '#14B8A6',
    shortDesc: "Dessinez votre propre art pixelisé 16x16 avec plusieurs palettes.",
    instructions: ["Cliquez ou glissez pour colorier les pixels ; chaque création rapporte des points d'artiste."],
    touchControls: []
  },
  {
    id: 'callmespace',
    title: 'CALLMESPACE',
    category: 'Arcade',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#6366F1',
    shortDesc: "Pilotez votre chasseur spatial et repoussez les vagues d'envahisseurs.",
    instructions: [
      "Gauche/Droite, A/D ou boutons tactiles pour piloter.",
      "Votre chasseur tire automatiquement ; esquivez les vagues et détruisez les envahisseurs."
    ],
    touchControls: ["left", "right"]
  },
  {
    id: 'callmepuzzle',
    title: 'CALLMEPUZZLE',
    category: 'Réflexion',
    difficulty: 'Facile',
    popular: false,
    isNew: true,
    accentColor: '#0EA5E9',
    shortDesc: "Reconstituez l'ordre numérique 1 à 15 sur un taquin coulissant.",
    instructions: ["Cliquez ou touchez une tuile adjacente à la case vide pour la faire glisser."],
    touchControls: []
  },
  {
    id: 'callmebubble',
    title: 'CALLMEBUBBLE',
    category: 'Arcade',
    difficulty: 'Facile',
    popular: false,
    isNew: true,
    accentColor: '#F43F5E',
    shortDesc: "Visez et lancez des bulles colorées pour former des groupes de 3 couleurs identiques.",
    instructions: ["Viser avec la souris/tactile ou Gauche/Droite, puis cliquer ou Tirer pour lancer."],
    touchControls: ["left", "right", "fire"]
  },
  {
    id: 'callmedrift',
    title: 'CALLMEDRIFT',
    category: 'Arcade',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#8B5CF6',
    shortDesc: "Maîtrisez votre voiture, enchaînez les points de contrôle et marquez en driftant.",
    instructions: [
      "Haut/W/Z pour accélérer, Bas/S pour freiner ou reculer, Gauche/Droite pour tourner.",
      "Maintenez Espace ou Drift en tournant à bonne vitesse pour marquer des points et augmenter le combo.",
      "Passez les quatre points de contrôle dans l'ordre et restez sur la piste."
    ],
    touchControls: ["up", "down", "left", "right", "drift"]
  },
  {
    id: 'callmeword',
    title: 'CALLMEWORD',
    category: 'Réflexion',
    difficulty: 'Moyen',
    popular: false,
    isNew: true,
    accentColor: '#10B981',
    shortDesc: "Devinez le mot mystère de 5 lettres en 6 essais grâce aux indices de couleur.",
    instructions: ["Tapez vos lettres au clavier ou via le clavier visuel, puis validez avec Entrée."],
    touchControls: []
  }
];

export const CATEGORIES = ['Tous', 'Arcade', 'Réflexion', 'Stratégie', 'Création'];
