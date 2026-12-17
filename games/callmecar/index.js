import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeCar extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
    this.canvas.style.touchAction = 'none';
  }

  onStart() {
    this.lane = 1;
    this.targetLane = 1;
    this.playerX = 0;
    this.speed = 9;
    this.distance = 0;
    this.scoreTimer = 0;
    this.spawnTimer = 0;
    this.roadOffset = 0;
    this.lastTimestamp = null;
    this.traffic = [];
    this.sparks = [];
    this._draw();
    this.requestAnimFrame((timestamp) => this._update(timestamp));
  }

  onPause() {
    this.lastTimestamp = null;
  }

  onResume() {
    this.lastTimestamp = null;
  }

  onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a' || key === 'q') this._changeLane(-1);
    if (key === 'arrowright' || key === 'd') this._changeLane(1);
  }

  onTouchAction(action, pressed) {
    if (!pressed) return;
    if (action === 'left') this._changeLane(-1);
    if (action === 'right') this._changeLane(1);
  }

  _changeLane(delta) {
    this.targetLane = Math.max(0, Math.min(2, this.targetLane + delta));
  }

  _laneX(lane, y) {
    const horizon = 150;
    const depth = Math.max(0, Math.min(1, (y - horizon) / (this.height - horizon)));
    const roadCenter = this.width / 2 + Math.sin(this.distance * 0.004) * 38 * depth;
    const roadWidth = 90 + depth * 310;
    return roadCenter + (lane - 1) * roadWidth / 3;
  }

  _update(timestamp = performance.now()) {
    const delta = this.lastTimestamp === null
      ? 1
      : Math.min(2.5, Math.max(0, (timestamp - this.lastTimestamp) / 16.667));
    this.lastTimestamp = timestamp;

    this.speed = Math.min(18, 9 + this.distance / 2200);
    this.distance += this.speed * delta;
    this.roadOffset += this.speed * delta;
    this.scoreTimer += delta;
    while (this.scoreTimer >= 10) {
      this.addScore(1);
      this.scoreTimer -= 10;
    }

    const laneTarget = this._laneX(this.targetLane, 420);
    const playerTarget = laneTarget - this.width / 2;
    this.playerX += (playerTarget - this.playerX) * 0.16 * delta;
    this.lane = this.targetLane;

    this.spawnTimer += delta;
    if (this.spawnTimer >= Math.max(38, 75 - this.speed * 2)) {
      this.spawnTimer = 0;
      const lane = Math.floor(Math.random() * 3);
      const colors = ['#60A5FA', '#A78BFA', '#34D399', '#F97316', '#F8FAFC'];
      this.traffic.push({
        lane,
        y: 155,
        w: 44,
        h: 62,
        passed: false,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    for (const car of this.traffic) {
      car.y += (this.speed - 2.5) * 0.48 * delta * (0.55 + car.y / 700);
      const cx = this._laneX(car.lane, car.y);
      const px = this.width / 2 + this.playerX;
      const py = 410;
      if (Math.abs(cx - px) < 45 && Math.abs(car.y - py) < 55) {
        for (let i = 0; i < 12; i++) {
          this.sparks.push({
            x: px + (Math.random() - 0.5) * 30,
            y: py + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 30
          });
        }
        this._draw();
        return this.triggerGameOver();
      }
      if (!car.passed && car.y > py + 40) {
        car.passed = true;
        this.addScore(25);
        this.sound?.play('point');
      }
    }
    this.traffic = this.traffic.filter((car) => car.y < this.height + 90);

    this.sparks.forEach((spark) => {
      spark.x += spark.vx * delta;
      spark.y += spark.vy * delta;
      spark.life -= delta;
    });
    this.sparks = this.sparks.filter((spark) => spark.life > 0);
    this._draw();
  }

  _drawRoad() {
    const { ctx } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, '#172554');
    sky.addColorStop(0.65, '#475569');
    sky.addColorStop(1, '#F97316');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, 150);

    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.arc(500, 74, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.beginPath();
    ctx.arc(500, 74, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#14532D';
    ctx.fillRect(0, 150, this.width, this.height - 150);

    for (let y = 150; y < this.height; y += 8) {
      const depth = (y - 150) / (this.height - 150);
      const center = this.width / 2 + Math.sin(this.distance * 0.004) * 38 * depth;
      const halfWidth = 45 + depth * 155;
      ctx.fillStyle = Math.floor((y + this.roadOffset * 0.45) / 18) % 2 ? '#334155' : '#283448';
      ctx.fillRect(center - halfWidth, y, halfWidth * 2, 8);
    }

    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let y = 150; y <= this.height; y += 10) {
        const depth = (y - 150) / (this.height - 150);
        const center = this.width / 2 + Math.sin(this.distance * 0.004) * 38 * depth;
        const x = center + side * (45 + depth * 155);
        if (y === 150) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    for (let laneLine = 1; laneLine <= 2; laneLine++) {
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 18]);
      ctx.beginPath();
      for (let y = 150; y <= this.height; y += 10) {
        const lane = laneLine === 1 ? 0.5 : 1.5;
        const x = this._laneX(lane, y);
        if (y === 150) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  _drawCar(x, y, color, scale = 1, player = false) {
    const { ctx } = this;
    const w = 44 * scale;
    const h = 64 * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(2,6,23,.38)';
    ctx.beginPath();
    ctx.ellipse(0, h * 0.47, w * 0.62, h * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, h * 0.38);
    ctx.lineTo(-w * 0.34, -h * 0.24);
    ctx.lineTo(-w * 0.18, -h * 0.5);
    ctx.lineTo(w * 0.18, -h * 0.5);
    ctx.lineTo(w * 0.34, -h * 0.24);
    ctx.lineTo(w * 0.42, h * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.fillRect(-w * 0.22, -h * 0.34, w * 0.44, h * 0.28);
    ctx.fillStyle = player ? '#FEF08A' : '#FCA5A5';
    ctx.fillRect(-w * 0.31, h * 0.31, w * 0.15, h * 0.09);
    ctx.fillRect(w * 0.16, h * 0.31, w * 0.15, h * 0.09);
    ctx.restore();
  }

  _draw() {
    this._drawRoad();
    for (const car of this.traffic) {
      const depth = Math.max(0.45, Math.min(1.25, car.y / 360));
      this._drawCar(this._laneX(car.lane, car.y), car.y - car.h * depth / 2, car.color, depth);
    }

    const playerX = this.width / 2 + this.playerX;
    this._drawCar(playerX, 410, '#EF4444', 1.08, true);

    for (const spark of this.sparks) {
      this.ctx.fillStyle = `rgba(254,240,138,${Math.max(0, spark.life / 30)})`;
      this.ctx.fillRect(spark.x, spark.y, 3, 3);
    }

    this.ctx.fillStyle = '#F8FAFC';
    this.ctx.font = '800 18px system-ui, sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`DISTANCE  ${Math.floor(this.distance)} m`, 20, 32);
    this.ctx.fillStyle = '#FDE68A';
    this.ctx.font = '700 14px system-ui, sans-serif';
    this.ctx.fillText(`${Math.floor(this.speed * 14)} KM/H`, 20, 54);
  }
}
