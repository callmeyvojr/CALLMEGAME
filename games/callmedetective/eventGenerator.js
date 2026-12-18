export const EVENT_TEMPLATES = [
  {
    nature: 'Disparition',
    object: 'un téléphone',
    place: 'un couloir',
    circumstance: 'pendant la pause',
    detail: 'L’appareil était posé près du banc.'
  },
  {
    nature: 'Vol',
    object: 'un portefeuille',
    place: 'la cour',
    circumstance: 'à la sortie des cours',
    detail: 'Le portefeuille a disparu juste après le rang.'
  },
  {
    nature: 'Disparition',
    object: 'une somme d’argent',
    place: 'la salle de classe',
    circumstance: 'pendant une activité en groupe',
    detail: 'Les billets étaient dans une enveloppe sur le bureau.'
  },
  {
    nature: 'Vol',
    object: 'un sac',
    place: 'le terrain de sport',
    circumstance: 'pendant l’entraînement',
    detail: 'Le sac était posé contre le mur du vestiaire.'
  },
  {
    nature: 'Disparition',
    object: 'une calculatrice',
    place: 'la bibliothèque',
    circumstance: 'pendant une lecture silencieuse',
    detail: 'La calculatrice était sur une table près de la fenêtre.'
  },
  {
    nature: 'Vol',
    object: 'des écouteurs',
    place: 'la cantine',
    circumstance: 'pendant le déjeuner',
    detail: 'Les écouteurs étaient rangés dans leur boîte.'
  }
];

export function generateEvent(participants, random = Math.random, forced = null) {
  if (!Array.isArray(participants) || participants.length < 2) {
    throw new Error('La génération d’événement requiert au moins deux participants.');
  }

  const template = EVENT_TEMPLATES[Math.floor(random() * EVENT_TEMPLATES.length)];
  let thief = forced?.thiefId
    ? participants.find((participant) => participant.id === forced.thiefId)
    : participants[Math.floor(random() * participants.length)];
  if (!thief) thief = participants[Math.floor(random() * participants.length)];

  const eligibleVictims = participants.filter((participant) => participant.id !== thief.id);
  let victim = forced?.victimId
    ? participants.find((participant) => participant.id === forced.victimId && participant.id !== thief.id)
    : null;
  if (!victim) victim = eligibleVictims[Math.floor(random() * eligibleVictims.length)];

  return {
    ...template,
    victimId: victim.id,
    thiefId: thief.id,
    description: `${template.nature} de ${template.object} dans ${template.place}, ${template.circumstance}. ${template.detail}`
  };
}
