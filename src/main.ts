import './style.css';
import { HandLandmarker } from '@mediapipe/tasks-vision';
import { KnnClassifier } from './classifier';
import { landmarksToFeatures, type Handedness } from './features';
import { Stabilizer } from './stabilizer';
import { createHandLandmarker, startCamera, type HandLandmarkerResult } from './tracker';
import * as dataset from './dataset';

// ---------- DOM ----------
function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}
const video = $<HTMLVideoElement>('video');
const overlay = $<HTMLCanvasElement>('overlay');
const ctx = overlay.getContext('2d')!;
const letterEl = $('letter');
const holdBar = $('holdBar');
const statusEl = $('status');
const startPanel = $('startPanel');
const startBtn = $<HTMLButtonElement>('startBtn');
const transcriptEl = $('transcript');
const labelSelect = $<HTMLSelectElement>('labelSelect');
const recordBtn = $<HTMLButtonElement>('recordBtn');
const countsEl = $('counts');
const importInput = $<HTMLInputElement>('importInput');

// ---------- State ----------
const LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const RECORD_FRAMES = 40;
const classifier = new KnnClassifier();
const stabilizer = new Stabilizer();
let landmarker: HandLandmarker | null = null;
let transcript = '';
let recording: { label: string; remaining: number } | null = null;
let lastVideoTime = -1;

for (const s of dataset.loadLocal()) classifier.add(s.label, s.features);

// ---------- UI helpers (textContent only — never innerHTML with data) ----------
function setStatus(msg: string, isError = false): void {
  statusEl.textContent = msg;
  statusEl.classList.toggle('error', isError);
}

function renderTranscript(): void {
  transcriptEl.textContent = transcript || '…';
}

function renderCounts(): void {
  const counts = classifier.counts();
  countsEl.replaceChildren(
    ...LABELS.map((l) => {
      const chip = document.createElement('span');
      const n = counts.get(l) ?? 0;
      chip.className = n > 0 ? 'chip has' : 'chip';
      chip.textContent = n > 0 ? `${l} ${n}` : l;
      return chip;
    }),
  );
}

function persist(): void {
  if (!dataset.saveLocal(classifier.all())) setStatus('Could not save samples in this browser (storage full or blocked).', true);
}

// ---------- Drawing ----------
const CONNECTIONS = HandLandmarker.HAND_CONNECTIONS;

function draw(result: HandLandmarkerResult): void {
  const w = (overlay.width = video.videoWidth);
  const h = (overlay.height = video.videoHeight);
  ctx.clearRect(0, 0, w, h);
  const hand = result.landmarks[0];
  if (!hand) return;
  ctx.lineWidth = Math.max(2, w / 320);
  ctx.strokeStyle = '#38bdf8';
  for (const { start, end } of CONNECTIONS) {
    const a = hand[start]!;
    const b = hand[end]!;
    ctx.beginPath();
    ctx.moveTo(a.x * w, a.y * h);
    ctx.lineTo(b.x * w, b.y * h);
    ctx.stroke();
  }
  ctx.fillStyle = '#f472b6';
  for (const p of hand) {
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, Math.max(3, w / 220), 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- Main loop ----------
function loop(): void {
  requestAnimationFrame(loop);
  if (!landmarker || video.readyState < 2 || video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;

  const now = performance.now();
  const result = landmarker.detectForVideo(video, now);
  draw(result);

  const hand = result.landmarks[0];
  const handedness = (result.handedness[0]?.[0]?.categoryName ?? 'Right') as Handedness;
  const features = hand ? landmarksToFeatures(hand, handedness) : null;

  if (recording) {
    if (features) {
      classifier.add(recording.label, features);
      recording.remaining--;
      setStatus(`Recording ${recording.label}… ${RECORD_FRAMES - recording.remaining}/${RECORD_FRAMES}`);
      if (recording.remaining <= 0) {
        setStatus(`Saved ${RECORD_FRAMES} samples for ${recording.label}.`);
        recording = null;
        recordBtn.disabled = false;
        persist();
        renderCounts();
      }
    } else {
      setStatus('Show your hand to the camera to record…');
    }
    letterEl.textContent = '';
    holdBar.style.width = '0%';
    return;
  }

  const prediction = features ? classifier.predict(features) : null;
  letterEl.textContent = prediction && prediction.confidence >= 0.5 ? prediction.label : '';
  const added = stabilizer.update(prediction, Boolean(hand), now);
  holdBar.style.width = `${Math.round(stabilizer.progress(now) * 100)}%`;
  if (added && !(added === ' ' && (transcript === '' || transcript.endsWith(' ')))) {
    transcript += added;
    renderTranscript();
  }
  if (!hand) setStatus('Show one hand to the camera.');
  else if (classifier.size === 0) setStatus('No signs learned yet — open Teach mode below to record some letters.');
  else setStatus('');
}

// ---------- Events ----------
startBtn.addEventListener('click', async () => {
  startBtn.disabled = true;
  try {
    setStatus('Loading hand tracking model…');
    landmarker ??= await createHandLandmarker();
    setStatus('Starting camera…');
    await startCamera(video);
    startPanel.hidden = true;
    setStatus('');
    requestAnimationFrame(loop);
  } catch (err) {
    startBtn.disabled = false;
    const name = err instanceof DOMException ? err.name : '';
    setStatus(
      name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access in your browser settings and try again.'
        : name === 'NotFoundError'
          ? 'No camera was found on this device.'
          : `Could not start: ${err instanceof Error ? err.message : String(err)}`,
      true,
    );
  }
});

$('clearBtn').addEventListener('click', () => {
  transcript = '';
  stabilizer.reset();
  renderTranscript();
});
$('backBtn').addEventListener('click', () => {
  transcript = transcript.slice(0, -1);
  renderTranscript();
});
$('speakBtn').addEventListener('click', () => {
  if (!('speechSynthesis' in window) || !transcript.trim()) return;
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(transcript));
});

recordBtn.addEventListener('click', () => {
  if (!landmarker) return setStatus('Start the camera first.', true);
  const label = labelSelect.value;
  if (!dataset.isValidLabel(label)) return;
  recording = { label, remaining: RECORD_FRAMES };
  recordBtn.disabled = true;
});

$('clearLabelBtn').addEventListener('click', () => {
  const label = labelSelect.value;
  if (!confirm(`Delete all samples for "${label}"?`)) return;
  classifier.clear(label);
  persist();
  renderCounts();
});
$('clearAllBtn').addEventListener('click', () => {
  if (!confirm('Delete ALL recorded samples?')) return;
  classifier.clear();
  persist();
  renderCounts();
});

$('exportBtn').addEventListener('click', () => {
  const blob = new Blob([dataset.serialize(classifier.all())], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sign-samples-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

importInput.addEventListener('change', async () => {
  const file = importInput.files?.[0];
  importInput.value = '';
  if (!file) return;
  try {
    if (file.size > dataset.MAX_IMPORT_BYTES) throw new Error('File is too large.');
    const samples = dataset.parse(await file.text());
    if (classifier.size + samples.length > dataset.MAX_SAMPLES) throw new Error('That would exceed the sample limit.');
    for (const s of samples) classifier.add(s.label, s.features);
    persist();
    renderCounts();
    setStatus(`Imported ${samples.length} samples.`);
  } catch (err) {
    setStatus(`Import failed: ${err instanceof Error ? err.message : String(err)}`, true);
  }
});

// ---------- Init ----------
for (const l of LABELS) labelSelect.add(new Option(l, l));
renderTranscript();
renderCounts();
if (!window.isSecureContext) setStatus('Camera access needs HTTPS (or localhost).', true);
