export const GAMES_CATALOG = [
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
    shortDesc: "Alignez 3 gemmes identiques ou plus pour déclencher des réactions en chaîne.",
    instructions: ["Sélectionnez deux gemmes adjacentes pour les échanger et former des alignements de 3+."],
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
    shortDesc: "Partie d'échecs 2D simplifiée et lisible contre l'ordinateur.",
    instructions: ["Sélectionnez une pièce puis cliquez sur l'une des cases de destination mises en évidence."],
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
    shortDesc: "Négociez les virages en dérapage contrôlé pour accumuler un maximum de points.",
    instructions: ["Haut/W accélérer, Gauche/Droite tourner, Espace/Drift pour glisser dans les virages."],
    touchControls: ["up", "left", "right", "drift"]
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
