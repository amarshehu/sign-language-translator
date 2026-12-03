import { describe, expect, it } from 'vitest';
import { parse, serialize } from '../src/dataset';
import { FEATURE_LENGTH } from '../src/features';

const features = new Float32Array(FEATURE_LENGTH).fill(0.25);

describe('dataset import/export', () => {
  it('round-trips samples', () => {
    const out = parse(serialize([{ label: 'A', features }]));
    expect(out).toHaveLength(1);
    expect(out[0]!.label).toBe('A');
    expect(out[0]!.features[5]).toBeCloseTo(0.25);
  });

  it.each([
    ['not json', 'nope'],
    ['wrong version', JSON.stringify({ version: 99, samples: [] })],
    ['html label', JSON.stringify({ version: 1, samples: [{ label: '<img src=x onerror=alert(1)>', features: Array(63).fill(0) }] })],
    ['short features', JSON.stringify({ version: 1, samples: [{ label: 'A', features: [1, 2] }] })],
    ['non-number', JSON.stringify({ version: 1, samples: [{ label: 'A', features: Array(63).fill('x') }] })],
    ['huge number', JSON.stringify({ version: 1, samples: [{ label: 'A', features: Array(63).fill(1e9) }] })],
  ])('rejects %s', (_name, text) => {
    expect(() => parse(text)).toThrow();
  });
});
