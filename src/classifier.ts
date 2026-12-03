/**
 * k-nearest-neighbours classifier over normalised landmark features.
 *
 * This is the "teachable" classifier: it learns instantly from samples the
 * user records in Teach mode. A trained neural network (see training/) will
 * implement the same `Classifier` interface later, so the UI won't change.
 */
import { FEATURE_LENGTH } from './features';

export interface Prediction {
  label: string;
  /** 0..1, share of the k neighbours' vote weight that went to `label`. */
  confidence: number;
}

export interface Classifier {
  predict(features: Float32Array): Prediction | null;
}

export interface Sample {
  label: string;
  features: Float32Array;
}

export class KnnClassifier implements Classifier {
  private samples: Sample[] = [];

  constructor(
    private readonly k = 5,
    /** Neighbours further than this are ignored (unknown sign). */
    private readonly maxDistance = 0.6,
  ) {}

  add(label: string, features: Float32Array): void {
    if (features.length !== FEATURE_LENGTH) throw new Error('Bad feature length');
    this.samples.push({ label, features });
  }

  clear(label?: string): void {
    this.samples = label === undefined ? [] : this.samples.filter((s) => s.label !== label);
  }

  get size(): number {
    return this.samples.length;
  }

  counts(): Map<string, number> {
    const m = new Map<string, number>();
    for (const s of this.samples) m.set(s.label, (m.get(s.label) ?? 0) + 1);
    return m;
  }

  all(): readonly Sample[] {
    return this.samples;
  }

  predict(features: Float32Array): Prediction | null {
    if (this.samples.length === 0) return null;

    const nearest: { label: string; dist: number }[] = [];
    for (const s of this.samples) {
      const dist = euclidean(features, s.features);
      if (dist > this.maxDistance) continue;
      if (nearest.length < this.k) {
        nearest.push({ label: s.label, dist });
        nearest.sort((a, b) => a.dist - b.dist);
      } else if (dist < nearest[nearest.length - 1]!.dist) {
        nearest[nearest.length - 1] = { label: s.label, dist };
        nearest.sort((a, b) => a.dist - b.dist);
      }
    }
    if (nearest.length === 0) return null;

    const votes = new Map<string, number>();
    let total = 0;
    for (const n of nearest) {
      const w = 1 / (n.dist + 1e-3);
      votes.set(n.label, (votes.get(n.label) ?? 0) + w);
      total += w;
    }
    let best = '';
    let bestW = -1;
    for (const [label, w] of votes) {
      if (w > bestW) {
        best = label;
        bestW = w;
      }
    }
    return { label: best, confidence: bestW / total };
  }
}

function euclidean(a: Float32Array, b: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i]! - b[i]!;
    sum += d * d;
  }
  return Math.sqrt(sum);
}
