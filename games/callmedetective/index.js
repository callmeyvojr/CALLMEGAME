import { BaseGame } from '@core/BaseGame.js';
import { DetectiveGameEngine } from './gameEngine.js';
import { DetectiveUI } from './ui.js';

export default class CallmeDetective extends BaseGame {
  onStart() {
    this.isRunning = true;
    this.isGameOver = false;
    this.isPaused = false;
    this.roundIndex = 0;

    const participants = [
      { id: 'player', name: 'Vous', isHuman: true },
      { id: 'mia', name: 'Mia', isHuman: false },
      { id: 'yann', name: 'Yann', isHuman: false },
      { id: 'nora', name: 'Nora', isHuman: false },
      { id: 'koffi', name: 'Koffi', isHuman: false },
      { id: 'adele', name: 'Adèle', isHuman: false }
    ];

    this.engine = new DetectiveGameEngine({ participants, playerId: 'player' });
    this.ui = new DetectiveUI({
      container: this.container,
      engine: this.engine,
      onRoundResult: (result, nextRound) => {
        if (nextRound) this.startNextRound();
      },
      onWinner: (winner, scores) => this.finishWinner(winner, scores)
    });
    this.ui.start();
    this.startNextRound();
  }

  startNextRound() {
    if (this.isGameOver) return;
    this.engine.startRound();
    this.ui.renderCardReveal();
  }

  finishWinner(winner, scores) {
    if (this.isGameOver) return;
    const winnerScore = scores[winner.id] || 0;
    this.ui.renderFinal(winner, scores);
    this.setScore(winnerScore);
    this.sound?.play('win');
    this.triggerGameOver(winnerScore);
  }

  onKeyDown() {}
  onTouchAction() {}

  destroy() {
    super.destroy();
  }
}
