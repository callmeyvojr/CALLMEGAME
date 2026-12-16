const PREFIX = 'callmegame_score_v1_';

class ScoreService {
  constructor(storage = window.localStorage) {
    this.storage = storage;
  }

  _key(gameId) {
    return `${PREFIX}${String(gameId).toLowerCase()}`;
  }

  getBestScore(gameId) {
    try {
      const raw = this.storage.getItem(this._key(gameId));
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      return Math.max(0, Math.floor(Number(parsed.bestScore) || 0));
    } catch {
      return 0;
    }
  }

  recordScore(gameId, score) {
    const clean = Math.max(0, Math.floor(Number(score) || 0));
    const previousBest = this.getBestScore(gameId);
    const isNewRecord = clean > previousBest;
    const bestScore = isNewRecord ? clean : previousBest;

    try {
      this.storage.setItem(this._key(gameId), JSON.stringify({
        gameId,
        bestScore,
        lastScore: clean,
        updatedAt: new Date().toISOString()
      }));
    } catch {
      // Ignorer si quota localStorage indisponible
    }

    return { score: clean, bestScore, isNewRecord };
  }
}

export const scoreService = new ScoreService();
