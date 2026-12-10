/**
 * Âm thanh giao diện — tổng hợp hoàn toàn bằng Web Audio API.
 *
 * Không cần tệp âm thanh, không phụ thuộc dịch vụ ngoài và chạy được trong
 * bản build một tệp. Ba hiệu ứng chính:
 *  - "correct": tiếng vỗ tay rộn ràng + hợp âm chúc mừng.
 *  - "wrong": tiếng "tèn tèn ten" trầm xuống đầy thất vọng.
 *  - "applause": tràng vỗ tay dài hơn cho màn hình kết quả.
 *
 * Lưu ý trình duyệt: AudioContext chỉ được mở khoá sau một thao tác của người
 * dùng. `unlockAudio()` được gọi ở lần chạm/phím đầu tiên trong App.
 */
export type SoundName =
  | "select"
  | "correct"
  | "wrong"
  | "complete"
  | "applause"
  | "reveal"
  | "start"
  | "tick"
  | "whoosh";

type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
let bus: DynamicsCompressorNode | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let unlocked = false;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor: AudioCtor | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
      // Bộ nén giữ các tràng vỗ tay không bị vỡ tiếng trên loa điện thoại.
      bus = ctx.createDynamicsCompressor();
      bus.threshold.value = -20;
      bus.knee.value = 24;
      bus.ratio.value = 3.2;
      bus.attack.value = 0.003;
      bus.release.value = 0.25;

      master = ctx.createGain();
      master.gain.value = 0.85;

      bus.connect(master).connect(ctx.destination);
    } catch {
      ctx = null;
      bus = null;
      master = null;
      return null;
    }
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  return ctx;
}

/** Gọi trong một sự kiện chạm/phím để mở khoá âm thanh trên iOS/Android. */
export function unlockAudio() {
  const audio = ensureContext();
  if (!audio || unlocked) return;
  unlocked = true;
  try {
    const src = audio.createBufferSource();
    src.buffer = audio.createBuffer(1, 1, 22050);
    src.connect(audio.destination);
    src.start(0);
  } catch {
    /* trình duyệt cũ — bỏ qua */
  }
}

function out(): DynamicsCompressorNode | null {
  return bus;
}

function noiseBuffer(audio: AudioContext): AudioBuffer {
  if (noise) return noise;
  const length = Math.floor(audio.sampleRate * 1.4);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  noise = buffer;
  return buffer;
}

/** Thời điểm bắt đầu an toàn, luôn nhích hơn hiện tại một chút. */
function at(audio: AudioContext, delay = 0) {
  return audio.currentTime + 0.035 + delay;
}

interface ToneOptions {
  type?: OscillatorType;
  gain?: number;
  attack?: number;
  glideTo?: number;
  vibratoRate?: number;
  vibratoDepth?: number;
  /** Tần số cắt của bộ lọc thông thấp, bỏ trống nếu không cần */
  lowpass?: number;
}

function toneAt(
  audio: AudioContext,
  freq: number,
  t0: number,
  dur: number,
  options: ToneOptions = {},
) {
  const destination = out();
  if (!destination) return;

  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const peak = Math.max(options.gain ?? 0.03, 0.0003);
  const attack = Math.max(options.attack ?? 0.012, 0.004);

  osc.type = options.type ?? "sine";
  osc.frequency.setValueAtTime(Math.max(20, freq), t0);
  if (options.glideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.glideTo), t0 + dur);
  }

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  let tail: AudioNode = osc;
  if (options.lowpass) {
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(options.lowpass, t0);
    filter.Q.value = 0.6;
    tail = osc.connect(filter);
  }
  tail.connect(gain).connect(destination);

  if (options.vibratoRate && options.vibratoDepth) {
    const lfo = audio.createOscillator();
    const depth = audio.createGain();
    lfo.type = "sine";
    lfo.frequency.value = options.vibratoRate;
    depth.gain.value = options.vibratoDepth;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t0);
    lfo.stop(t0 + dur + 0.05);
  }

  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseSweep(
  audio: AudioContext,
  t0: number,
  dur: number,
  from: number,
  to: number,
  gain: number,
  q = 1,
) {
  const destination = out();
  if (!destination) return;
  const src = audio.createBufferSource();
  src.buffer = noiseBuffer(audio);
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
  const amp = audio.createGain();
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), t0 + dur * 0.28);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(destination);
  src.start(t0, Math.random() * 0.5, dur + 0.02);
  src.stop(t0 + dur + 0.03);
}

/** Một tiếng vỗ tay đơn lẻ: nhiễu ngắn qua bộ lọc, có độ trễ ngẫu nhiên. */
function clapAt(audio: AudioContext, t0: number, dur: number, gain: number, freq: number, pan: number) {
  const destination = out();
  if (!destination) return;
  const src = audio.createBufferSource();
  src.buffer = noiseBuffer(audio);

  const high = audio.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 520;
  high.Q.value = 0.7;

  const band = audio.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = freq;
  band.Q.value = 1.1;

  const amp = audio.createGain();
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), t0 + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  const panner = audio.createStereoPanner();
  panner.pan.value = pan;

  src.connect(high).connect(band).connect(amp).connect(panner).connect(destination);
  src.start(t0, Math.random() * 0.9, dur + 0.01);
  src.stop(t0 + dur + 0.02);
}

/** Tràng vỗ tay: lớp "đám đông" nền + rất nhiều tiếng vỗ ngẫu nhiên. */
function applause(audio: AudioContext, t0: number, level: number) {
  const destination = out();
  if (!destination) return;

  // Lớp nền rì rào của đám đông.
  const bed = audio.createBufferSource();
  bed.buffer = noiseBuffer(audio);
  const bedFilter = audio.createBiquadFilter();
  bedFilter.type = "bandpass";
  bedFilter.frequency.value = 1350;
  bedFilter.Q.value = 0.55;
  const bedGain = audio.createGain();
  bedGain.gain.setValueAtTime(0.0001, t0);
  bedGain.gain.exponentialRampToValueAtTime(0.03 * level, t0 + 0.28);
  bedGain.gain.exponentialRampToValueAtTime(0.014 * level, t0 + 1.35);
  bedGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.15);
  bed.connect(bedFilter).connect(bedGain).connect(destination);
  bed.start(t0, 0, 2.2);
  bed.stop(t0 + 2.2);

  const count = Math.round(42 * level);
  for (let i = 0; i < count; i += 1) {
    // Mật độ dày hơn ở nửa giây đầu rồi loãng dần.
    const offset = Math.pow(Math.random(), 0.72) * 1.85;
    const dur = 0.028 + Math.random() * 0.05;
    const gain = (0.018 + Math.random() * 0.032) * level;
    const freq = 1100 + Math.random() * 2300;
    clapAt(audio, t0 + offset, dur, gain, freq, i % 2 === 0 ? -0.65 : 0.65);
  }
}

/** Hợp âm chúc mừng ngắn, ấm và không chói. */
function cheerChord(audio: AudioContext, t0: number) {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    toneAt(audio, freq, t0 + i * 0.055, 0.95 - i * 0.05, {
      type: "triangle",
      gain: 0.026,
      attack: 0.02,
    });
  });
  toneAt(audio, 261.63, t0, 0.75, { type: "sine", gain: 0.022 });
  toneAt(audio, 1567.98, t0 + 0.24, 0.5, { type: "sine", gain: 0.011 });
  toneAt(audio, 2093, t0 + 0.32, 0.55, { type: "sine", gain: 0.008 });
}

/** Kèn "tèn tèn ten" đi xuống — rõ ràng là tiếng thất vọng nhưng không chói tai. */
function sadTrombone(audio: AudioContext, t0: number) {
  const notes = [196, 185, 174.61, 164.81];
  notes.forEach((freq, i) => {
    const last = i === notes.length - 1;
    const start = t0 + i * 0.235;
    const dur = last ? 0.95 : 0.25;
    toneAt(audio, freq, start, dur, {
      type: "sawtooth",
      gain: 0.032,
      attack: 0.014,
      glideTo: last ? 116.54 : undefined,
      vibratoRate: 5.6,
      vibratoDepth: last ? 7 : 3,
      lowpass: last ? 520 : 640,
    });
    // Lớp sóng tam giác mềm phía sau tạo độ dày.
    toneAt(audio, freq / 2, start, dur, {
      type: "triangle",
      gain: 0.012,
      attack: 0.02,
      lowpass: 700,
    });
  });
  toneAt(audio, 98, t0 + 0.02, 0.35, { type: "sine", gain: 0.05, glideTo: 58 });
}

export function playSound(name: SoundName) {
  const audio = ensureContext();
  if (!audio) return;

  switch (name) {
    case "select": {
      const t0 = at(audio);
      toneAt(audio, 640, t0, 0.07, { type: "sine", gain: 0.018 });
      toneAt(audio, 960, t0 + 0.02, 0.05, { type: "sine", gain: 0.01 });
      break;
    }
    case "correct": {
      const t0 = at(audio);
      applause(audio, t0, 0.95);
      cheerChord(audio, t0 + 0.1);
      break;
    }
    case "wrong": {
      sadTrombone(audio, at(audio));
      break;
    }
    case "complete": {
      const t0 = at(audio);
      // Hợp âm C trưởng ấm áp, kết thúc lắng lại.
      [261.63, 329.63, 392, 523.25].forEach((freq, i) => {
        toneAt(audio, freq, t0 + i * 0.085, 1.15, {
          type: "triangle",
          gain: 0.022,
          attack: 0.03,
        });
      });
      toneAt(audio, 130.81, t0, 1.2, { type: "sine", gain: 0.024 });
      break;
    }
    case "applause": {
      const t0 = at(audio);
      applause(audio, t0, 1.2);
      cheerChord(audio, t0 + 0.16);
      break;
    }
    case "reveal": {
      const t0 = at(audio);
      [261.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        toneAt(audio, freq, t0 + i * 0.115, 1.7 - i * 0.06, {
          type: "triangle",
          gain: 0.017,
          attack: 0.035,
        });
      });
      toneAt(audio, 130.81, t0, 2.2, { type: "sine", gain: 0.028 });
      noiseSweep(audio, t0 + 0.1, 1.5, 2400, 5000, 0.007, 1.6);
      break;
    }
    case "start": {
      const t0 = at(audio);
      noiseSweep(audio, t0, 0.36, 320, 1900, 0.028, 0.9);
      toneAt(audio, 392, t0 + 0.02, 0.16, { type: "sine", gain: 0.025 });
      toneAt(audio, 587.33, t0 + 0.12, 0.32, { type: "triangle", gain: 0.024 });
      break;
    }
    case "tick": {
      const t0 = at(audio);
      toneAt(audio, 1046.5, t0, 0.055, { type: "sine", gain: 0.016 });
      break;
    }
    case "whoosh": {
      noiseSweep(audio, at(audio), 0.4, 420, 2600, 0.035, 0.8);
      break;
    }
  }
}
