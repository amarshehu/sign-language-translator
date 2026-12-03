import { describe, expect, it } from 'vitest';
import { FEATURE_LENGTH, landmarksToFeatures, type Landmark } from '../src/features';

function hand(offsetX = 0, scale = 1): Landmark[] {
  return Array.from({ length: 21 }, (_, i) => ({ x: offsetX + i * 0.01 * scale, y: i * 0.02 * scale, z: 0 }));
}

describe('landmarksToFeatures', () => {
  it('returns 63 values with the wrist at the origin', () => {
    const f = landmarksToFeatures(hand(), 'Right');
    expect(f.length).toBe(FEATURE_LENGTH);
    expect([f[0], f[1], f[2]]).toEqual([0, 0, 0]);
  });

  it('ignores position and size of the hand', () => {
    const a = landmarksToFeatures(hand(0, 1), 'Right');
    const b = landmarksToFeatures(hand(0.4, 2.5), 'Right');
    a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 5));
  });

  it('mirrors left hands so both hands share one feature space', () => {
    const right = landmarksToFeatures(hand(), 'Right');
    const left = landmarksToFeatures(hand().map((p) => ({ ...p, x: -p.x })), 'Left');
    right.forEach((v, i) => expect(v).toBeCloseTo(left[i]!, 5));
  });

  it('rejects the wrong number of landmarks', () => {
    expect(() => landmarksToFeatures(hand().slice(0, 5), 'Right')).toThrow();
  });
});
