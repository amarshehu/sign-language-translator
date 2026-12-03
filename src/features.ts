/**
 * Turns 21 raw hand landmarks into a feature vector that does not depend on
 * where the hand is in the frame, how big it is, or which hand is used.
 *
 * 1. Translate so the wrist (landmark 0) is the origin.
 * 2. Mirror left hands so they look like right hands.
 * 3. Scale so the farthest landmark from the wrist is at distance 1.
 */

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export type Handedness = 'Left' | 'Right';

export const NUM_LANDMARKS = 21;
export const FEATURE_LENGTH = NUM_LANDMARKS * 3;

export function landmarksToFeatures(landmarks: readonly Landmark[], handedness: Handedness): Float32Array {
  if (landmarks.length !== NUM_LANDMARKS) {
    throw new Error(`Expected ${NUM_LANDMARKS} landmarks, got ${landmarks.length}`);
  }
  const wrist = landmarks[0]!;
  const mirror = handedness === 'Left' ? -1 : 1;
  const out = new Float32Array(FEATURE_LENGTH);

  let maxDist = 0;
  landmarks.forEach((p, i) => {
    const x = (p.x - wrist.x) * mirror;
    const y = p.y - wrist.y;
    const z = p.z - wrist.z;
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
    maxDist = Math.max(maxDist, Math.hypot(x, y, z));
  });

  if (maxDist > 1e-6) {
    for (let i = 0; i < out.length; i++) out[i]! /= maxDist;
  }
  return out;
}
