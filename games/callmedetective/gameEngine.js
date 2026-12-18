import { generateEvent } from './eventGenerator.js';
import { distributeCards } from './cardManager.js';
import { generateCase } from './caseGenerator.js';
import { AIPlayer } from './aiPlayer.js';
import { ScoreManager } from './scoreManager.js';

export class DetectiveGameEngine {
  constructor({ participants, playerId = 'player', random = Math.random } = {}) {
    if (!participants || participants.length !== 6) {
      throw new Error('CALLMEDETECTIVE nécessite exactement six participants.');
    }
    this.participants = participants.map((participant, index) => ({
      ...participant,
      joinOrder: index
    }));
    this.playerId = playerId;
    this.random = random;
    this.ai = new AIPlayer();
    this.scoreManager = new ScoreManager(this.participants);
    this.roundIndex = 0;
    this.round = null;
  }

  startRound() {
    this.roundIndex += 1;
    const thief = this.participants[Math.floor(this.random() * this.participants.length)];
    const victimCandidates = this.participants.filter((participant) => participant.id !== thief.id);
    const victim = victimCandidates[Math.floor(this.random() * victimCandidates.length)];
    const event = generateEvent(this.participants, this.random, {
      thiefId: thief.id,
      victimId: victim.id
    });
    const roleByParticipant = distributeCards(this.participants, event, this.random);

    const thiefId = event.thiefId;
    const victimId = event.victimId;
    const suspects = this.participants.filter((participant) => {
      const role = roleByParticipant.get(participant.id);
      return role === 'Voleur' || role === 'Suspect 1' || role === 'Suspect 2';
    });
    const policeman = this.participants.find((participant) =>
      roleByParticipant.get(participant.id) === 'Policier'
    );
    const commissioner = this.participants.find((participant) =>
      roleByParticipant.get(participant.id) === 'Commissaire'
    );

    const provisionalRound = {
      id: `round-${this.roundIndex}`,
      event,
      thiefId,
      victimId,
      roleByParticipant,
      suspects,
      policeman,
      commissioner,
      policeAnswerId: null,
      policeAnswerCorrect: false,
      resolved: false
    };
    provisionalRound.caseData = generateCase(
      event,
      this.participants,
      roleByParticipant,
      this.random
    );
    this.round = provisionalRound;
    return this.round;
  }

  getPlayerRole(playerId = this.playerId) {
    return this.round?.roleByParticipant.get(playerId) || null;
  }

  getPublicView(playerId = this.playerId) {
    if (!this.round) return null;
    const role = this.getPlayerRole(playerId);
    const base = {
      roundId: this.round.id,
      roundIndex: this.roundIndex,
      event: this.round.event,
      role,
      scores: this.scoreManager.getScores(),
      suspects: this.round.suspects.map((participant) => ({
        id: participant.id,
        name: participant.name
      }))
    };

    if (role === 'Commissaire') {
      return { ...base, clues: this.ai.communicateAsCommissioner(this.round) };
    }
    if (role === 'Policier') {
      return {
        ...base,
        clues: this.round.caseData.clues,
        descriptions: this.round.caseData.suspectDescriptions
      };
    }
    if (role === 'Voleur') {
      return {
        ...base,
        knownRoles: {
          commissaire: this.round.commissioner?.name,
          policier: this.round.policeman?.name
        }
      };
    }
    return base;
  }

  resolveRound(answerId) {
    if (!this.round || this.round.resolved) {
      return { scores: this.scoreManager.getScores(), winner: this.scoreManager.getWinner(this.participants) };
    }

    this.round.policeAnswerId = answerId;
    this.round.policeAnswerCorrect = answerId === this.round.thiefId;
    this.round.resolved = true;
    const scores = this.scoreManager.applyRound(
      this.round.id,
      this.participants,
      this.round
    );
    const winner = this.scoreManager.getWinner(this.participants);
    return {
      scores,
      winner,
      thiefId: this.round.thiefId,
      policeAnswerCorrect: this.round.policeAnswerCorrect
    };
  }

  choosePoliceAnswer() {
    if (!this.round) return null;
    return this.ai.choosePoliceSuspect(this.round, this.round.policeman?.id);
  }
}
