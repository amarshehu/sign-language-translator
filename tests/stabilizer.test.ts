import { describe, expect, it } from 'vitest';
import { Stabilizer } from '../src/stabilizer';

const opts = { holdMs: 500, spaceMs: 1000, minConfidence: 0.7 };
const p = (label: string, confidence = 0.9) => ({ label, confidence });

describe('Stabilizer', () => {
  it('commits a letter only after it is held', () => {
    const s = new Stabilizer(opts);
    expect(s.update(p('A'), true, 0)).toBe('');
    expect(s.update(p('A'), true, 300)).toBe('');
    expect(s.update(p('A'), true, 600)).toBe('A');
    expect(s.update(p('A'), true, 2000)).toBe(''); // no repeats while held
  });

  it('ignores low-confidence predictions', () => {
    const s = new Stabilizer(opts);
    s.update(p('A', 0.3), true, 0);
    expect(s.update(p('A', 0.3), true, 1000)).toBe('');
  });

  it('allows a repeat after a different sign', () => {
    const s = new Stabilizer(opts);
    s.update(p('L'), true, 0);
    expect(s.update(p('L'), true, 600)).toBe('L');
    s.update(p('B'), true, 700);
    s.update(p('L'), true, 800);
    expect(s.update(p('L'), true, 1400)).toBe('L');
  });

  it('does not repeat after a brief low-confidence flicker', () => {
    const s = new Stabilizer(opts);
    s.update(p('A'), true, 0);
    expect(s.update(p('A'), true, 600)).toBe('A');
    s.update(p('A', 0.2), true, 650);
    s.update(p('A'), true, 700);
    expect(s.update(p('A'), true, 1400)).toBe('');
  });

  it('adds a space after the hand leaves for a while', () => {
    const s = new Stabilizer(opts);
    s.update(p('A'), true, 0);
    s.update(p('A'), true, 600);
    expect(s.update(null, false, 900)).toBe('');
    expect(s.update(null, false, 1700)).toBe(' ');
    expect(s.update(null, false, 3000)).toBe(''); // only one space
  });
});
