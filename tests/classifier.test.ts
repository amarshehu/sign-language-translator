import { describe, expect, it } from 'vitest';
import { KnnClassifier } from '../src/classifier';
import { FEATURE_LENGTH } from '../src/features';

const vec = (v: number) => new Float32Array(FEATURE_LENGTH).fill(v);

describe('KnnClassifier', () => {
  it('returns null with no samples', () => {
    expect(new KnnClassifier().predict(vec(0))).toBeNull();
  });

  it('predicts the closest class', () => {
    const c = new KnnClassifier(3, 10);
    for (let i = 0; i < 3; i++) c.add('A', vec(0 + i * 0.001));
    for (let i = 0; i < 3; i++) c.add('B', vec(0.5 + i * 0.001));
    expect(c.predict(vec(0.01))?.label).toBe('A');
    expect(c.predict(vec(0.49))?.label).toBe('B');
    expect(c.predict(vec(0.01))?.confidence).toBeCloseTo(1);
  });

  it('returns null when nothing is close enough', () => {
    const c = new KnnClassifier(3, 0.1);
    c.add('A', vec(0));
    expect(c.predict(vec(1))).toBeNull();
  });

  it('clears one label or everything', () => {
    const c = new KnnClassifier();
    c.add('A', vec(0));
    c.add('B', vec(1));
    c.clear('A');
    expect([...c.counts().keys()]).toEqual(['B']);
    c.clear();
    expect(c.size).toBe(0);
  });
});
