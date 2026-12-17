import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallMePac extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 504, height: 504 });
    this.grid = 24;
    this.cols = 21;
    this.rows = 21;
  }

  onStart() {
    this.lives = 3;
    this.pellets = new Set();
    this.powerUntil = 0;
    this.stepTime = 0;
    this.ghostTime = 0;
    this.ghostGrace = 180;
    this.lastTimestamp = null;
    this._buildMaze();
    this._resetActors();
    this._draw();
    this.requestAnimFrame((timestamp) => this._update(timestamp));
  }

  onPause() {
    this.lastTimestamp = null;
  }

  onResume() {
    this.lastTimestamp = null;
  }

  _buildMaze() {
    const layout = [
      '#####################',
      '#.........#.........#',
      '#.###.###.#.###.###.#',
      '#o###.###.#.###.###o#',
      '#...................#',
      '#.###.#.#####.#.###.#',
      '#.....#...#...#.....#',
      '#####.###.#.###.#####',
      '#...#...#.#.#...#...#',
      '#.#.#.###.#.###.#.#.#',
      '#.#.#...........#.#.#',
      '#.#.#.###.#.###.#.#.#',
      '#.#.#.....#.....#.#.#',
      '#...#...#.#.#...#...#',
      '#####.###.#.###.#####',
      '#.....#...#...#.....#',
      '#.###.#.#####.#.###.#',
      '#o.................o#',
      '#.###.###.#.###.###.#',
      '#.........#.........#',
      '#####################'
    ];
    this.maze = layout.map((row) => row.split(''));

    const powerCells = [[1, 3], [19, 3], [1, 17], [19, 17]];
    powerCells.forEach(([x, y]) => {
      this.maze[y][x] = 'o';
    });

    const reachable = new Set();
    const queue = [[10, 19]];
    reachable.add('10,19');
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        const key = `${nx},${ny}`;
        if (
          nx >= 0 && nx < this.cols &&
          ny >= 0 && ny < this.rows &&
          this.maze[ny][nx] !== '#' &&
          !reachable.has(key)
        ) {
          reachable.add(key);
          queue.push([nx, ny]);
        }
      }
    }

    for (const key of reachable) {
      const [x, y] = key.split(',').map(Number);
      if (this.maze[y][x] === '.' || this.maze[y][x] === 'o') {
        this.pellets.add(key);
      }
    }
  }

  _resetActors() {
    this.player = { x: 10, y: 19, dx: 0, dy: 0, nextDx: 0, nextDy: 0 };
    this.ghosts = [
      { x: 9, y: 10, dx: 1, dy: 0, color: '#F87171', personality: 'direct', name: 'Rouge', moveTimer: 0, moveDelay: 4.1 },
      { x: 10, y: 10, dx: 0, dy: -1, color: '#60A5FA', personality: 'ambush', name: 'Bleu', moveTimer: 1, moveDelay: 4.7 },
      { x: 11, y: 10, dx: -1, dy: 0, color: '#FB7185', personality: 'flank', name: 'Rose', moveTimer: 2, moveDelay: 5.1 },
      { x: 12, y: 10, dx: -1, dy: 0, color: '#FBBF24', personality: 'random', name: 'Orange', moveTimer: 3, moveDelay: 5.8 }
    ];
  }

  _isWall(x, y) {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return true;
    return this.maze[y][x] === '#';
  }

  _queueDirection(dx, dy) {
    this.player.nextDx = dx;
    this.player.nextDy = dy;
  }

  onKeyDown(e) {
    const key = e.key.toLowerCase();
    if (key === 'arrowup' || key === 'z' || key === 'w') this._queueDirection(0, -1);
    else if (key === 'arrowdown' || key === 's') this._queueDirection(0, 1);
    else if (key === 'arrowleft' || key === 'q' || key === 'a') this._queueDirection(-1, 0);
    else if (key === 'arrowright' || key === 'd') this._queueDirection(1, 0);
  }

  onTouchAction(action, pressed) {
    if (!pressed) return;
    if (action === 'up') this._queueDirection(0, -1);
    if (action === 'down') this._queueDirection(0, 1);
    if (action === 'left') this._queueDirection(-1, 0);
    if (action === 'right') this._queueDirection(1, 0);
  }

  _update(timestamp = performance.now()) {
    const delta = this.lastTimestamp === null
      ? 1
      : Math.min(2.5, Math.max(0, (timestamp - this.lastTimestamp) / 16.667));
    this.lastTimestamp = timestamp;

    this.stepTime += delta;
    if (this.stepTime >= 3.2) {
      this.stepTime -= 3.2;
      this._movePlayer();
    }

    this.ghostTime += delta;
    this._moveGhosts(delta);

    this.powerUntil = Math.max(0, this.powerUntil - delta);
    this.ghostGrace = Math.max(0, (this.ghostGrace || 0) - delta);
    this._draw();
  }

  _movePlayer() {
    const p = this.player;
    if (!this._isWall(p.x + p.nextDx, p.y + p.nextDy)) {
      p.dx = p.nextDx;
      p.dy = p.nextDy;
    }
    if (!this._isWall(p.x + p.dx, p.y + p.dy)) {
      p.x += p.dx;
      p.y += p.dy;
    }

    const key = `${p.x},${p.y}`;
    if (this.pellets.has(key)) {
      this.pellets.delete(key);
      this.sound?.play('point');
      this.addScore(this.maze[p.y][p.x] === 'o' ? 50 : 10);
      if (this.maze[p.y][p.x] === 'o') {
        this.powerUntil = 420;
      }
      if (this.pellets.size === 0) {
        this.triggerGameOver(this.score + 500);
      }
    }
    this._checkGhostCollision();
  }

  _moveGhosts(delta = 1) {
    if (this.ghostGrace > 0) return;
    for (const ghost of this.ghosts) {
      ghost.moveTimer = (ghost.moveTimer || 0) + delta;
      if (ghost.moveTimer < ghost.moveDelay) continue;
      ghost.moveTimer -= ghost.moveDelay;

      const options = [
        { dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }
      ].filter((d) =>
        !this._isWall(ghost.x + d.dx, ghost.y + d.dy) &&
        (d.dx !== -ghost.dx || d.dy !== -ghost.dy)
      );

      if (!options.length) {
        ghost.dx *= -1;
        ghost.dy *= -1;
        continue;
      }

      let chosen;
      if (this.powerUntil > 0) {
        chosen = this._pickFleeMove(ghost, options);
      } else {
        const target = this._getGhostTarget(ghost);
        chosen = this._pickHuntMove(ghost, options, target);
      }
      ghost.dx = chosen.dx;
      ghost.dy = chosen.dy;
      ghost.x += ghost.dx;
      ghost.y += ghost.dy;
    }
    this._checkGhostCollision();
  }

  _getGhostTarget(ghost) {
    const p = this.player;
    if (ghost.personality === 'direct') {
      return { x: p.x, y: p.y };
    }
    if (ghost.personality === 'ambush') {
      return {
        x: p.x + p.dx * 4,
        y: p.y + p.dy * 4
      };
    }
    if (ghost.personality === 'flank') {
      const side = ghost.x < p.x ? -1 : 1;
      return {
        x: p.x + p.dx * 3 + p.dy * 4 * side,
        y: p.y + p.dy * 3 - p.dx * 4 * side
      };
    }
    const distance = Math.hypot(ghost.x - p.x, ghost.y - p.y);
    if (distance < 7) {
      return { x: 1, y: 19 };
    }
    return { x: p.x, y: p.y };
  }

  _pickHuntMove(ghost, options, target) {
    let best = options[0];
    let bestDistance = Infinity;

    for (const option of options) {
      const x = ghost.x + option.dx;
      const y = ghost.y + option.dy;
      const distance = this._distanceToTarget(x, y, target);
      const score = distance + (Math.random() * (ghost.personality === 'random' ? 3 : 0.15));
      if (score < bestDistance) {
        bestDistance = score;
        best = option;
      }
    }
    return best;
  }

  _pickFleeMove(ghost, options) {
    let best = options[0];
    let bestDistance = -Infinity;

    for (const option of options) {
      const x = ghost.x + option.dx;
      const y = ghost.y + option.dy;
      const distance = Math.abs(x - this.player.x) + Math.abs(y - this.player.y);
      if (distance > bestDistance) {
        bestDistance = distance;
        best = option;
      }
    }
    return best;
  }

  _distanceToTarget(startX, startY, target) {
    const queue = [{ x: startX, y: startY, distance: 0 }];
    const visited = new Set([`${startX},${startY}`]);
    let expansionCount = 0;

    while (queue.length && expansionCount < 220) {
      const current = queue.shift();
      expansionCount++;
      if (current.x === target.x && current.y === target.y) return current.distance;

      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = current.x + dx;
        const y = current.y + dy;
        const key = `${x},${y}`;
        if (x >= 0 && y >= 0 && x < this.cols && y < this.rows &&
            !this._isWall(x, y) && !visited.has(key)) {
          visited.add(key);
          queue.push({ x, y, distance: current.distance + 1 });
        }
      }
    }

    return Math.abs(startX - target.x) + Math.abs(startY - target.y);
  }

  _checkGhostCollision() {
    if (this.powerUntil > 0) {
      for (const ghost of this.ghosts) {
        if (ghost.x === this.player.x && ghost.y === this.player.y) {
          ghost.x = 10;
          ghost.y = 10;
          this.addScore(200);
          this.sound?.play('point');
        }
      }
      return;
    }

    const hit = this.ghosts.some((g) => g.x === this.player.x && g.y === this.player.y);
    if (!hit) return;
    this.lives -= 1;
    this.sound?.play('gameover');
    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      this.powerUntil = 0;
      this.stepTime = 0;
      this.ghostTime = 0;
      this.ghostGrace = 180;
      this._resetActors();
      this._draw();
    }
  }

  _draw() {
    this.clearScreen('#080B12');
    this.ctx.fillStyle = '#101827';
    this.ctx.fillRect(0, 0, this.width, this.height);

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const px = x * this.grid;
        const py = y * this.grid;
        if (this.maze[y][x] === '#') {
          this.ctx.fillStyle = '#1D4ED8';
          this.ctx.fillRect(px + 1, py + 1, this.grid - 2, this.grid - 2);
          this.ctx.strokeStyle = '#60A5FA';
          this.ctx.lineWidth = 1.5;
          this.ctx.strokeRect(px + 3.5, py + 3.5, this.grid - 7, this.grid - 7);
        } else if (this.pellets.has(`${x},${y}`)) {
          const power = this.maze[y][x] === 'o';
          this.ctx.fillStyle = power ? '#FDE68A' : '#FFF7D6';
          this.ctx.beginPath();
          this.ctx.arc(px + this.grid / 2, py + this.grid / 2, power ? 6 : 2.5, 0, Math.PI * 2);
          this.ctx.fill();
        }
      }
    }

    const p = this.player;
    const px = p.x * this.grid + this.grid / 2;
    const py = p.y * this.grid + this.grid / 2;
    let mouth = 0.2 + Math.abs(Math.sin(performance.now() / 120)) * 0.45;
    let angle = 0;
    if (p.dx === -1) angle = Math.PI;
    else if (p.dy === -1) angle = -Math.PI / 2;
    else if (p.dy === 1) angle = Math.PI / 2;
    this.ctx.fillStyle = '#FACC15';
    this.ctx.beginPath();
    this.ctx.moveTo(px, py);
    this.ctx.arc(px, py, 10, angle + mouth, angle + Math.PI * 2 - mouth);
    this.ctx.closePath();
    this.ctx.fill();

    for (const ghost of this.ghosts) {
      const gx = ghost.x * this.grid + this.grid / 2;
      const gy = ghost.y * this.grid + this.grid / 2;
      this.ctx.fillStyle = this.powerUntil > 0 ? '#2563EB' : ghost.color;
      this.ctx.beginPath();
      this.ctx.arc(gx, gy - 2, 9, Math.PI, 0);
      this.ctx.lineTo(gx + 9, gy + 10);
      this.ctx.lineTo(gx + 4, gy + 7);
      this.ctx.lineTo(gx, gy + 10);
      this.ctx.lineTo(gx - 4, gy + 7);
      this.ctx.lineTo(gx - 9, gy + 10);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.beginPath();
      this.ctx.arc(gx - 3.5, gy - 2, 2.5, 0, Math.PI * 2);
      this.ctx.arc(gx + 3.5, gy - 2, 2.5, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.fillStyle = '#F8FAFC';
    this.ctx.font = '700 14px system-ui, sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`VIES  ${'●'.repeat(Math.max(0, this.lives))}`, 12, 18);
  }
}
