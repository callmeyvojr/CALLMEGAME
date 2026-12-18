export class AIPlayer {
  choosePoliceSuspect(round, policeId) {
    const scores = round.caseData.suspectDescriptions.map((description) => {
      let score = 1;
      if (round.caseData.clues.some((clue) => clue.toLowerCase().includes(description.feature))) score += 2;
      if (round.roleByParticipant.get(description.participantId) === 'Suspect 1') score += 1;
      return { participantId: description.participantId, score };
    });
    scores.sort((a, b) => b.score - a.score);
    return scores[0]?.participantId || round.suspects[0]?.id;
  }

  communicateAsCommissioner(round) {
    return round.caseData.clues;
  }

  getRoleAction(role) {
    const actions = {
      Voleur: 'Surveille l’enquête sans révéler ce que tu sais.',
      Victime: 'Observe les témoignages et les descriptions.',
      'Suspect 1': 'Attends l’examen du policier.',
      'Suspect 2': 'Attends l’examen du policier.'
    };
    return actions[role] || 'Participe selon les informations autorisées.';
  }
}
