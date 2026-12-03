/**
 * Turns a noisy per-frame prediction stream into committed letters.
 *
 * A letter is committed once it has been predicted with enough confidence for
 * `holdMs`. The same letter is not committed again until the hand changes
 * sign or leaves the frame (so "LL" needs a small pause between letters).
 * When no hand is seen for `spaceMs` after a letter, a space is committed.
 */
import type { Prediction } from './classifier';

export interface StabilizerOptions {
  holdMs: number;
  spaceMs: number;
  minConfidence: number;
}

export const DEFAULT_STABILIZER: StabilizerOptions = {
  holdMs: 700,
  spaceMs: 1500,
  minConfidence: 0.7,
};

export class Stabilizer {
  private candidate: string | null = null;
  private candidateSince = 0;
  private lastCommitted: string | null = null;
  private lastHandSeen = 0;
  private spaceArmed = false;

  constructor(private readonly opts: StabilizerOptions = DEFAULT_STABILIZER) {}

  /** Feed one frame. Returns the text to append ('' if nothing new). */
  update(prediction: Prediction | null, handVisible: boolean, now: number): string {
    if (!handVisible) {
      this.candidate = null;
      this.lastCommitted = null; // hand left: same letter may be signed again
      if (this.spaceArmed && now - this.lastHandSeen >= this.opts.spaceMs) {
        this.spaceArmed = false;
        return ' ';
      }
      return '';
    }
    this.lastHandSeen = now;

    const label = prediction && prediction.confidence >= this.opts.minConfidence ? prediction.label : null;
    if (label !== this.candidate) {
      this.candidate = label;
      this.candidateSince = now;
      // A *different* confident sign means the same letter may follow again.
      // A brief low-confidence flicker (label === null) does not.
      if (label !== null && label !== this.lastCommitted) this.lastCommitted = null;
      return '';
    }
    if (label === null || label === this.lastCommitted) return '';
    if (now - this.candidateSince >= this.opts.holdMs) {
      this.lastCommitted = label;
      this.spaceArmed = true;
      return label;
    }
    return '';
  }

  /** 0..1 progress of the current hold, for the UI ring. */
  progress(now: number): number {
    if (this.candidate === null || this.candidate === this.lastCommitted) return 0;
    return Math.min(1, (now - this.candidateSince) / this.opts.holdMs);
  }

  reset(): void {
    this.candidate = null;
    this.lastCommitted = null;
    this.spaceArmed = false;
  }
}
