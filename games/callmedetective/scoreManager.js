export const SCORE_RULES = Object.freeze({
  policeCorrect: 20,
  policeWrong: -10,
  thiefEscapes: 10,
  thiefIdentified: -30,
  others: 5,
  winningScore: 200
});

export class ScoreManager {
  constructor(participants) {
    this.scores = new Map(participants.map((participant) => [participant.id, 0]));
    this.appliedRoundIds = new Set();
  }

  applyRound(roundId, participants, round) {
    if (this.appliedRoundIds.has(roundId)) return this.getScores();
    this.appliedRoundIds.add(roundId);

    for (const participant of participants) {
      const role = round.roleByParticipant.get(participant.id);
      let delta = SCORE_RULES.others;

      if (role === 'Policier') {
        delta = round.policeAnswerCorrect ? SCORE_RULES.policeCorrect : SCORE_RULES.policeWrong;
      } else if (role === 'Voleur') {
        delta = round.policeAnswerCorrect ? SCORE_RULES.thiefIdentified : SCORE_RULES.thiefEscapes;
      }

      this.scores.set(participant.id, this.scores.get(participant.id) + delta);
    }
    return this.getScores();
  }

  getScores() {
    return Object.fromEntries(this.scores);
  }

  getWinner(participants) {
    const winners = participants
      .filter((participant) => (this.scores.get(participant.id) || 0) >= SCORE_RULES.winningScore)
      .sort((a, b) => (this.scores.get(b.id) - this.scores.get(a.id)) ||
        (a.joinOrder || 0) - (b.joinOrder || 0));
    return winners[0] || null;
  }
}
