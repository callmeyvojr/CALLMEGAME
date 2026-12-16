import { Canvas2DGame } from '@core/Canvas2DGame.js';

const PLATFORM_COLORS = {
  normal: ['#34D399', '#059669'],
  moving: ['#38BDF8', '#2563EB'],
  spring: ['#FDE047', '#F97316']
};

export default class CallmeJump extends Canvas2DGame {
  constructor(options) {
    super({ ...options, width: 640, height: 480 });
  }

  onStart() {
    this.elapsed = 0;
    this.backgroundOffset = 0;
    this.facing = 1;
    this.keys = {};
    this.particles = [];
    this.clouds = Array.from({ length: 7 }, (_, index) => ({
      x: (index * 113 + 42) % this.width,
      y: (index * 79 + 28) % this.height,
      scale: 0.65 + (index % 3) * 0.2
    }));

    this.platforms = [];
    for (let i = 0; i < 8; i++) {
      const width = i === 0 ? 104 : 82 + Math.random() * 18;
      this.platforms.push({
        x: i === 0 ? (this.width - width) / 2 : Math.random() * (this.width - width),
        y: this.height - 44 - i * 59,
        w: width,
        h: 14,
        type: 'normal',
        vx: 0
      });
    }

    const firstPlatform = this.platforms[0];
    this.player = {
      x: this.width / 2 - 13,
      y: firstPlatform.y - 27,
      vy: -9.5,
      w: 26,
      h: 27
    };
    this.requestAnimFrame(() => this._update());
  }

  onKeyDown(event) {
    this.keys[String(event.key || '').toLowerCase()] = true;
  }

  onKeyUp(event) {
    this.keys[String(event.key || '').toLowerCase()] = false;
  }

  onTouchAction(action, pressed) {
    if (action === 'left') this.keys.arrowleft = pressed;
    if (action === 'right') this.keys.arrowright = pressed;
  }

  _createPlatform(y) {
    const width = 72 + Math.random() * 26;
    let type = 'normal';
    if (this.score > 180 && Math.random() < 0.18) type = 'moving';
    else if (this.score > 420 && Math.random() < 0.12) type = 'spring';

    return {
      x: Math.random() * (this.width - width),
      y,
      w: width,
      h: 14,
      type,
      vx: type === 'moving' ? (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random()) : 0
    };
  }

  _landOn(platform) {
    this.player.vy = platform.type === 'spring' ? -12.4 : -9.5;
    this.sound?.play(platform.type === 'spring' ? 'point' : 'click');

    const color = PLATFORM_COLORS[platform.type][0];
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: this.player.x + this.player.w / 2,
        y: platform.y,
        vx: (Math.random() - 0.5) * 3.2,
        vy: -Math.random() * 2.4,
        life: 1,
        color
      });
    }
  }

  _update() {
    this.elapsed += 1;
    const left = this.keys.arrowleft || this.keys.a || this.keys.q;
    const right = this.keys.arrowright || this.keys.d;
    if (left) {
      this.player.x -= 5.5;
      this.facing = -1;
    }
    if (right) {
      this.player.x += 5.5;
      this.facing = 1;
    }
    if (this.player.x < -this.player.w) this.player.x = this.width;
    if (this.player.x > this.width) this.player.x = -this.player.w;

    for (const platform of this.platforms) {
      if (platform.type !== 'moving') continue;
      platform.x += platform.vx;
      if (platform.x < 0 || platform.x + platform.w > this.width) {
        platform.vx *= -1;
        platform.x = Math.max(0, Math.min(this.width - platform.w, platform.x));
      }
    }

    const previousBottom = this.player.y + this.player.h;
    this.player.vy += 0.34;
    this.player.y += this.player.vy;

    if (this.player.vy > 0) {
      const landed = this.platforms.find((platform) =>
        previousBottom <= platform.y + 2 &&
        this.player.y + this.player.h >= platform.y &&
        this.player.x + this.player.w - 3 > platform.x &&
        this.player.x + 3 < platform.x + platform.w
      );
      if (landed) this._landOn(landed);
    }

    if (this.player.y < this.height * 0.4) {
      const shift = this.height * 0.4 - this.player.y;
      this.player.y = this.height * 0.4;
      this.addScore(Math.floor(shift));
      this.backgroundOffset = (this.backgroundOffset + shift * 0.22) % this.height;

      for (const platform of this.platforms) platform.y += shift;
      let nextY = Math.min(...this.platforms.map((platform) => platform.y)) - 58;
      for (const platform of this.platforms) {
        if (platform.y > this.height) {
          Object.assign(platform, this._createPlatform(nextY));
          nextY -= 58;
        }
      }
    }

    this.particles = this.particles.filter((particle) => particle.life > 0);
    this.particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.08;
      particle.life -= 0.035;
    });

    if (this.player.y > this.height + 24) {
      this._draw();
      return this.triggerGameOver();
    }

    this._draw();
  }

  _drawCloud(x, y, scale) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.ellipse(x, y, 34 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 18 * scale, y - 4 * scale, 20 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 15 * scale, y - 2 * scale, 17 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawBackground() {
    const { ctx } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, '#111827');
    sky.addColorStop(0.55, '#172554');
    sky.addColorStop(1, '#164E63');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    const glow = ctx.createRadialGradient(this.width / 2, this.height * 0.38, 12, this.width / 2, this.height * 0.38, 290);
    glow.addColorStop(0, 'rgba(34,211,238,0.12)');
    glow.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = 'rgba(219,234,254,0.08)';
    this.clouds.forEach((cloud) => {
      const y = (cloud.y + this.backgroundOffset) % (this.height + 40) - 20;
      this._drawCloud(cloud.x, y, cloud.scale);
    });

    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, 365);
    ctx.lineTo(100, 310);
    ctx.lineTo(214, 377);
    ctx.lineTo(353, 294);
    ctx.lineTo(478, 366);
    ctx.lineTo(640, 308);
    ctx.lineTo(640, this.height);
    ctx.closePath();
    ctx.fill();
  }

  _drawPlatform(platform) {
    const { ctx } = this;
    const [topColor, bottomColor] = PLATFORM_COLORS[platform.type];
    const gradient = ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.h);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);

    ctx.fillStyle = 'rgba(2,6,23,0.28)';
    ctx.beginPath();
    ctx.roundRect(platform.x, platform.y + 4, platform.w, platform.h, 7);
    ctx.fill();

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(platform.x, platform.y, platform.w, platform.h, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.roundRect(platform.x + 5, platform.y + 2, platform.w - 10, 3, 2);
    ctx.fill();

    if (platform.type === 'spring') {
      ctx.strokeStyle = '#7C2D12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(platform.x + platform.w / 2 - 9, platform.y - 1);
      ctx.lineTo(platform.x + platform.w / 2 - 5, platform.y - 7);
      ctx.lineTo(platform.x + platform.w / 2, platform.y - 1);
      ctx.lineTo(platform.x + platform.w / 2 + 5, platform.y - 7);
      ctx.lineTo(platform.x + platform.w / 2 + 9, platform.y - 1);
      ctx.stroke();
    }
  }

  _drawPlayer() {
    const { ctx, player } = this;
    const squash = Math.min(1, Math.abs(player.vy) / 10);
    const bodyH = player.h + (player.vy > 2 ? 2 : -1);
    const centerX = player.x + player.w / 2;
    const centerY = player.y + player.h / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(1 + (1 - squash) * 0.06, bodyH / player.h);

    const body = ctx.createLinearGradient(-13, -14, 13, 14);
    body.addColorStop(0, '#A7F3D0');
    body.addColorStop(0.45, '#34D399');
    body.addColorStop(1, '#059669');
    ctx.fillStyle = 'rgba(2,6,23,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 15, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(-13, -15, 26, 29, 11);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.beginPath();
    ctx.ellipse(-5, -8, 4, 2, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.ellipse(this.facing * 4, -2, 6, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(this.facing * 6, -2, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#065F46';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 13);
    ctx.lineTo(-12, 17);
    ctx.moveTo(8, 13);
    ctx.lineTo(12, 17);
    ctx.stroke();
    ctx.restore();
  }

  _draw() {
    const { ctx } = this;
    this._drawBackground();
    this.platforms.forEach((platform) => this._drawPlatform(platform));

    this.particles.forEach((particle) => {
      ctx.globalAlpha = particle.life;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 2 + particle.life * 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    this._drawPlayer();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(226,232,240,0.85)';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('ALTITUDE', 20, 28);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(String(this.score), 20, 54);
  }
}
