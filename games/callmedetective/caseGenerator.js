const FEATURES = [
  ['veste bleue', 'une veste bleue'],
  ['sac rouge', 'un sac rouge'],
  ['chaussures claires', 'des chaussures claires'],
  ['casquette noire', 'une casquette noire'],
  ['montre verte', 'une montre verte'],
  ['livre jaune', 'un livre jaune']
];

export function generateCase(event, participants, roleByParticipant, random = Math.random) {
  const thief = participants.find((participant) =>
    roleByParticipant.get(participant.id) === 'Voleur'
  );
  const suspects = participants.filter((participant) => {
    const role = roleByParticipant.get(participant.id);
    return role === 'Voleur' || role === 'Suspect 1' || role === 'Suspect 2';
  });

  if (!thief || suspects.length < 2) {
    throw new Error('La génération de l’affaire manque d’un voleur ou de suspects.');
  }

  const mixedFeatures = [...FEATURES];
  for (let i = mixedFeatures.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [mixedFeatures[i], mixedFeatures[j]] = [mixedFeatures[j], mixedFeatures[i]];
  }

  const thiefFeature = mixedFeatures[0];
  const alternativeFeature = mixedFeatures[1];

  const clues = [
    `Le témoin décrit ${thiefFeature[1]} près de ${event.place}.`,
    `Le geste a été observé ${event.circumstance}.`,
    `L’objet ciblé correspond à ${event.object}.`
  ];

  const suspectDescriptions = suspects.map((suspect) => {
    const isThief = suspect.id === thief.id;
    return {
      participantId: suspect.id,
      name: suspect.name,
      feature: isThief ? thiefFeature[0] : alternativeFeature[0],
      compatible: isThief
    };
  });

  return {
    clues,
    suspectDescriptions
  };
}
