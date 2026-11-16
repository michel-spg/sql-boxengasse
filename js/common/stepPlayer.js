/**
 * Base class for step-by-step animations (play, pause, single steps, speed).
 * A lock prevents overlapping runs, e.g. when a button is clicked again while
 * a step is still animating.
 *
 * Subclasses override the hooks:
 *  - executeStep(step): Promise   performs one step (may animate)
 *  - delayFor(step): number       pause after a step during playback (ms at speed 1)
 *  - onFinish()                   called once after the last step
 *  - onStateChange()              called whenever buttons need to be updated
 */
class StepPlayer {
  constructor() {
    this.speed = 2;
    this.steps = [];
    this.position = 0;
    this.playing = false;
    this.busy = false;
  }

  /** True once all steps have been executed. */
  get finished() {
    return this.position >= this.steps.length;
  }

  /** Stops playback and replaces the step list. */
  start(steps) {
    this.pause();
    this.steps = steps;
    this.position = 0;
    this.onStateChange();
  }

  /** Starts or continues automatic playback. */
  async play() {
    if (this.playing || this.busy || this.finished) return;
    this.playing = true;
    this.onStateChange();
    const token = (this.runToken = Symbol('run'));
    while (this.playing && this.runToken === token && !this.finished) {
      const steps = this.steps;
      const step = steps[this.position];
      this.busy = true;
      await this.executeStep(step);
      this.busy = false;
      if (steps !== this.steps) return; // restarted while the step was animating
      this.position++;
      if (this.finished) this.onFinish();
      await StepPlayer.sleep(this.delayFor(step) / this.speed);
    }
    if (this.runToken === token) this.playing = false;
    this.onStateChange();
  }

  /** Stops automatic playback after the current step. */
  pause() {
    this.playing = false;
    this.runToken = null;
    this.onStateChange();
  }

  /** Toggles between play and pause. */
  toggle() {
    return this.playing ? this.pause() : this.play();
  }

  /** Executes exactly one step manually. */
  stepOnce() {
    return this.runManual(() => false);
  }

  /**
   * Executes steps manually as long as `continueWhile()` returns true.
   * @param {() => boolean} continueWhile evaluated before every further step
   */
  async runManual(continueWhile) {
    if (this.busy || this.finished) return;
    this.busy = true; // set before pause() so onStateChange already disables the buttons
    this.pause();
    const steps = this.steps;
    try {
      do {
        await this.executeStep(this.steps[this.position]);
        if (steps !== this.steps) return;
        this.position++;
      } while (!this.finished && continueWhile());
      if (this.finished) this.onFinish();
    } finally {
      this.busy = false;
      this.onStateChange();
    }
  }

  /* ---- hooks with neutral defaults ---- */
  async executeStep() {}
  delayFor() { return 500; }
  onFinish() {}
  onStateChange() {}

  static sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
