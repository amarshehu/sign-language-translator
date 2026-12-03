/**
 * Saving, loading, importing and exporting recorded samples.
 *
 * Imported files are untrusted input: everything is validated (type, size,
 * label format, number ranges) before it touches the classifier.
 */
import { FEATURE_LENGTH } from './features';
import type { Sample } from './classifier';

export const DATASET_VERSION = 1;
export const MAX_SAMPLES = 20_000;
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024;
const LABEL_RE = /^[A-Z0-9]{1,8}$/;
const STORAGE_KEY = 'slt.dataset.v1';

interface DatasetFile {
  version: number;
  samples: { label: string; features: number[] }[];
}

export function serialize(samples: readonly Sample[]): string {
  const file: DatasetFile = {
    version: DATASET_VERSION,
    samples: samples.map((s) => ({
      label: s.label,
      features: Array.from(s.features, (v) => Math.round(v * 1e4) / 1e4),
    })),
  };
  return JSON.stringify(file);
}

export function parse(text: string): Sample[] {
  if (text.length > MAX_IMPORT_BYTES) throw new Error('File is too large.');
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('File is not valid JSON.');
  }
  if (typeof raw !== 'object' || raw === null) throw new Error('Unexpected file format.');
  const { version, samples } = raw as Partial<DatasetFile>;
  if (version !== DATASET_VERSION) throw new Error(`Unsupported dataset version: ${String(version)}`);
  if (!Array.isArray(samples)) throw new Error('Missing "samples" array.');
  if (samples.length > MAX_SAMPLES) throw new Error(`Too many samples (max ${MAX_SAMPLES}).`);

  return samples.map((s, i) => {
    if (typeof s !== 'object' || s === null) throw new Error(`Sample ${i} is invalid.`);
    if (typeof s.label !== 'string' || !LABEL_RE.test(s.label)) throw new Error(`Sample ${i} has an invalid label.`);
    if (!Array.isArray(s.features) || s.features.length !== FEATURE_LENGTH) {
      throw new Error(`Sample ${i} has the wrong number of features.`);
    }
    const features = new Float32Array(FEATURE_LENGTH);
    s.features.forEach((v, j) => {
      if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 10) {
        throw new Error(`Sample ${i} has an invalid value.`);
      }
      features[j] = v;
    });
    return { label: s.label, features };
  });
}

export function isValidLabel(label: string): boolean {
  return LABEL_RE.test(label);
}

/** localStorage can be unavailable (private mode) or full — never crash. */
export function saveLocal(samples: readonly Sample[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, serialize(samples));
    return true;
  } catch {
    return false;
  }
}

export function loadLocal(): Sample[] {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    return text ? parse(text) : [];
  } catch {
    return [];
  }
}
