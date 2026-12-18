export class CountdownTimer {
  constructor(onTick, onDone) {
    this.onTick = onTick;
    this.onDone = onDone;
    this.id = null;
    this.remaining = 0;
  }

  start(seconds = 10) {
    this.stop();
    this.remaining = seconds;
    this.onTick(this.remaining);
    this.id = window.setInterval(() => {
      this.remaining -= 1;
      this.onTick(Math.max(0, this.remaining));
      if (this.remaining <= 0) {
        this.stop();
        this.onDone();
      }
    }, 1000);
  }

  stop() {
    if (this.id !== null) {
      window.clearInterval(this.id);
      this.id = null;
    }
  }
}
