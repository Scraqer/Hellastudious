const MINUTE_MS = 60 * 1000;

export class StudyTimer {
  constructor(initialState, onUpdate, onCoinsEarned) {
    this.pausedSessionMs = initialState.pausedSessionMs || 0;
    this.remainderMs = initialState.remainderMs || 0;
    this.startTime = initialState.startTime || null;
    this.onUpdate = onUpdate;
    this.onCoinsEarned = onCoinsEarned;

    // Natychmiastowe przeliczenie po powrocie do aplikacji na iOS / wybudzeniu ekranu
    const handleResume = () => this.tick();
    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('pageshow', handleResume);
    window.addEventListener('focus', handleResume);

    setInterval(() => this.tick(), 250);
    this.tick();
  }

  isRunning() {
    return this.startTime !== null;
  }

  syncProgress() {
    if (this.startTime === null) return;

    const now = Date.now();
    const elapsed = Math.max(0, now - this.startTime);
    if (elapsed === 0) return;

    this.pausedSessionMs += elapsed;
    this.remainderMs += elapsed;
    this.startTime = now;

    if (this.remainderMs >= MINUTE_MS) {
      const earnedCoins = Math.floor(this.remainderMs / MINUTE_MS);
      this.remainderMs = this.remainderMs % MINUTE_MS;
      this.onCoinsEarned(earnedCoins);
    }
  }

  start() {
    if (this.startTime !== null) return;
    this.startTime = Date.now();
    this.tick();
  }

  pause() {
    if (this.startTime === null) return;
    this.syncProgress();
    this.startTime = null;
    this.tick();
  }

  reset() {
    this.pausedSessionMs = 0;
    this.remainderMs = 0;
    this.startTime = null;
    this.tick();
  }

  tick() {
    this.syncProgress();

    const secondsLeft = Math.max(1, Math.ceil((MINUTE_MS - this.remainderMs) / 1000));

    this.onUpdate({
      formatted: this.formatTime(this.pausedSessionMs),
      running: this.isRunning(),
      secondsToNextCoin: secondsLeft,
      pausedSessionMs: this.pausedSessionMs,
      remainderMs: this.remainderMs,
      startTime: this.startTime,
    });
  }

  formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
}