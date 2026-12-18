export const ROLE_NAMES = [
  'Commissaire',
  'Policier',
  'Voleur',
  'Victime',
  'Suspect 1',
  'Suspect 2'
];

export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function distributeCards(participants, event, random = Math.random) {
  if (participants.length < 6) {
    throw new Error('CALLMEDETECTIVE requiert six participants.');
  }

  const roleByParticipant = new Map();
  roleByParticipant.set(event.thiefId, 'Voleur');
  roleByParticipant.set(event.victimId, 'Victime');

  const remaining = participants.filter((participant) =>
    participant.id !== event.thiefId && participant.id !== event.victimId
  );
  const mixed = shuffle(remaining, random);

  roleByParticipant.set(mixed[0].id, 'Commissaire');
  roleByParticipant.set(mixed[1].id, 'Policier');
  roleByParticipant.set(mixed[2].id, 'Suspect 1');
  roleByParticipant.set(mixed[3].id, 'Suspect 2');

  const roles = [...roleByParticipant.entries()].map(([participantId, role]) => ({
    participantId,
    role
  }));

  if (new Set(roles.map((card) => card.role)).size !== 6) {
    throw new Error('Distribution invalide : chaque rôle requis doit être unique.');
  }

  return roleByParticipant;
}
