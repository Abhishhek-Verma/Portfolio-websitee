import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

interface SoundContextValue {
  enabled: boolean;
  unlocked: boolean;
  toggleSound: () => void;
  unlockSound: () => void;
  playHover: () => void;
  playNavHover: () => void;
  playMotionBrush: () => void;
  playMenuOpen: () => void;
  playMenuClose: () => void;
  playBowlChime: () => void;
  playDrawer: (open: boolean) => void;
  playKeystroke: () => void;
  playRackToggle: (open: boolean) => void;
  playRackDoor: (open: boolean) => void;
  playRackSwitch: (on: boolean) => void;
  playGaugeTick: (val: number) => void;
  playPrinterFeed: () => void;
  playModalOpen: () => void;
  playModalClose: () => void;
  playTransmit: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

// Calm DMaj9 / Lydian felt-piano notes matching Gymnopédie No. 1 (D4, F#4, A4, C#5, E5, F#5)
const CALM_PIANO_NOTES = [293.66, 369.99, 440.0, 554.37, 659.25, 739.99];

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const bowlBufferRef = useRef<AudioBuffer | null>(null);
  const damaruBufferRef = useRef<AudioBuffer | null>(null);
  const printerBufferRef = useRef<{ buf: AudioBuffer; peakOffset: number } | null>(null);
  const drawerBufferRef = useRef<{ buf: AudioBuffer; peakOffset: number } | null>(null);
  const printerRawRef = useRef<ArrayBuffer | null>(null);
  const drawerRawRef = useRef<ArrayBuffer | null>(null);
  const enabledRef = useRef(false);
  const lastMotionAtRef = useRef(0);
  const noteIndexRef = useRef(0);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  // Preload BGM & foley audio immediately on page load so playback starts with 0ms delay on click
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!bgmAudioRef.current) {
      const audio = new Audio("/audio/piano-calm.mp3");
      audio.loop = true;
      audio.volume = 0.18;
      audio.preload = "auto";
      audio.load();
      bgmAudioRef.current = audio;
    }
    fetch("/audio/printer-real.ogg")
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        printerRawRef.current = buf;
      })
      .catch(() => {});
    fetch("/audio/drawer-real.ogg")
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        drawerRawRef.current = buf;
      })
      .catch(() => {});
  }, []);

  /** Normalize quiet Wikimedia field recordings to peak 0.95 & find loudest transient window */
  const prepareFoleyBuffer = (ctx: AudioContext, decoded: AudioBuffer, windowSec: number) => {
    const data = decoded.getChannelData(0);
    let maxAbs = 0;
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > maxAbs) maxAbs = a;
    }
    if (maxAbs > 0.001) {
      const scale = 0.95 / maxAbs;
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        const ch = decoded.getChannelData(c);
        for (let i = 0; i < ch.length; i++) {
          ch[i] = Math.max(-1, Math.min(1, ch[i] * scale));
        }
      }
    }
    const winSamples = Math.min(data.length, Math.floor(windowSec * decoded.sampleRate));
    const step = Math.max(1, Math.floor(decoded.sampleRate * 0.05));
    let bestStart = 0;
    let bestEnergy = -1;
    for (let start = 0; start + winSamples <= data.length; start += step) {
      let energy = 0;
      for (let j = 0; j < winSamples; j += 8) {
        energy += Math.abs(data[start + j]);
      }
      if (energy > bestEnergy) {
        bestEnergy = energy;
        bestStart = start;
      }
    }
    return { buf: decoded, peakOffset: bestStart / decoded.sampleRate };
  };

  // Slow, relaxing solo piano BGM + warm felt-piano UI/animation SFX + real printer/drawer foley
  const ensureAudio = useCallback(() => {
    if (typeof window === "undefined") return null;

    if (!bgmAudioRef.current) {
      const audio = new Audio("/audio/piano-calm.mp3");
      audio.loop = true;
      audio.volume = 0.18;
      audio.preload = "auto";
      bgmAudioRef.current = audio;
    }

    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
        ctxRef.current = ctx;
        masterGainRef.current = master;

        const decodeFromRawOrFetch = (
          rawRef: React.MutableRefObject<ArrayBuffer | null>,
          url: string,
          winSec: number,
          targetRef: React.MutableRefObject<{ buf: AudioBuffer; peakOffset: number } | null>,
        ) => {
          const runDecode = (buf: ArrayBuffer) =>
            ctx
              .decodeAudioData(buf.slice(0))
              .then((decoded) => {
                targetRef.current = prepareFoleyBuffer(ctx, decoded, winSec);
              })
              .catch(() => {});

          if (rawRef.current) {
            void runDecode(rawRef.current);
          } else {
            fetch(url)
              .then((r) => r.arrayBuffer())
              .then(runDecode)
              .catch(() => {});
          }
        };

        decodeFromRawOrFetch(printerRawRef, "/audio/printer-real.ogg", 1.1, printerBufferRef);
        decodeFromRawOrFetch(drawerRawRef, "/audio/drawer-real.ogg", 0.55, drawerBufferRef);
      }
    }

    if (ctxRef.current && ctxRef.current.state === "suspended") {
      void ctxRef.current.resume();
    }

    return ctxRef.current;
  }, []);

  const playBowlSlice = useCallback((gainLevel = 0.45, duration = 2.2, force = false) => {
    if (!enabledRef.current && !force) return;
    const ctx = ensureAudio();
    const master = masterGainRef.current;
    const buf = bowlBufferRef.current;
    if (!ctx || !master) return;

    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      const now = ctx.currentTime;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gainLevel, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration);
      src.connect(g);
      g.connect(master);
      src.start(now, 0.35, duration);
      return;
    }

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.95);
  }, [ensureAudio]);

  // Real acoustic Damaru double-strike using decoded damaru-tap.ogg
  const playDamaruTap = useCallback((gainLevel = 0.52, force = false) => {
    if (!enabledRef.current && !force) return;
    const ctx = ensureAudio();
    const master = masterGainRef.current;
    const buf = damaruBufferRef.current;
    if (!ctx || !master) return;

    if (buf) {
      [0, 0.11].forEach((offset, i) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = i === 0 ? 1.35 : 1.58;
        const g = ctx.createGain();
        const t = ctx.currentTime + offset;
        g.gain.setValueAtTime(gainLevel * (i === 0 ? 1 : 0.8), t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        src.connect(g);
        g.connect(master);
        src.start(t, 0.04, 0.3);
      });
    }
  }, [ensureAudio]);

  /** Warm felt-piano tone: fundamental + soft 2nd harmonic through 1600Hz lowpass */
  const playWarmPianoNote = useCallback(
    (freq: number, dur = 0.35, gainVal = 0.12, force = false) => {
      if (!enabledRef.current && !force) return;
      const ctx = ensureAudio();
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const subGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);
      subGain.gain.value = 0.16;

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(620, now + dur);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainVal, now + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc1.connect(filter);
      osc2.connect(subGain);
      subGain.connect(filter);
      filter.connect(env);
      env.connect(master);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.03);
      osc2.stop(now + dur + 0.03);
    },
    [ensureAudio],
  );

  const playSoftTap = useCallback(
    (freq: number, dur: number, gainVal = 0.18, endFreq?: number, force = false) => {
      if (!enabledRef.current && !force) return;
      const ctx = ensureAudio();
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(gainVal, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    [ensureAudio],
  );

  const playNoiseFoley = useCallback(
    (dur: number, centerHz: number, gainVal = 0.16, delay = 0, force = false) => {
      if (!enabledRef.current && !force) return;
      const ctx = ensureAudio();
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const len = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = centerHz;
      filter.Q.value = 1.2;

      const g = ctx.createGain();
      const t = ctx.currentTime + delay;
      g.gain.setValueAtTime(gainVal, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(filter);
      filter.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + dur + 0.02);
    },
    [ensureAudio],
  );

  const fadeBgm = useCallback((targetVol: number) => {
    const audio = bgmAudioRef.current;
    if (!audio) return;
    if (targetVol > 0) {
      audio.volume = 0.03;
      void audio.play().catch(() => {});
      const start = performance.now();
      const duration = 550;
      const stepFade = (now: number) => {
        if (!bgmAudioRef.current || !enabledRef.current) return;
        const p = Math.min(1, (now - start) / duration);
        bgmAudioRef.current.volume = 0.03 + (targetVol - 0.03) * p;
        if (p < 1) requestAnimationFrame(stepFade);
      };
      requestAnimationFrame(stepFade);
    } else {
      audio.pause();
    }
  }, []);

  const toggleSound = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    setUnlocked(true);
    ensureAudio();

    if (next) {
      fadeBgm(0.18);
      playWarmPianoNote(293.66, 0.75, 0.12, true);
      window.setTimeout(() => playWarmPianoNote(440.0, 0.85, 0.1, true), 90);
    } else {
      fadeBgm(0);
    }
  }, [ensureAudio, fadeBgm, playWarmPianoNote]);

  const unlockSound = useCallback(() => {
    if (unlocked) return;
    setUnlocked(true);
    if (!enabledRef.current) {
      enabledRef.current = true;
      setEnabled(true);
      ensureAudio();
      fadeBgm(0.18);
      playWarmPianoNote(293.66, 0.75, 0.12, true);
    }
  }, [ensureAudio, fadeBgm, playWarmPianoNote, unlocked]);

  const playHover = useCallback(() => {
    playWarmPianoNote(554.37, 0.16, 0.07);
  }, [playWarmPianoNote]);

  const playNavHover = useCallback(() => {
    const note = CALM_PIANO_NOTES[noteIndexRef.current % CALM_PIANO_NOTES.length];
    noteIndexRef.current += 1;
    playWarmPianoNote(note, 0.28, 0.1);
  }, [playWarmPianoNote]);

  // Gentle felt-piano arpeggio on 3D Kailash & Trishul hover/motion
  const playMotionBrush = useCallback(() => {
    if (!enabledRef.current) return;
    const now = performance.now();
    if (now - lastMotionAtRef.current < 380) return;
    lastMotionAtRef.current = now;
    const note = CALM_PIANO_NOTES[noteIndexRef.current % CALM_PIANO_NOTES.length];
    noteIndexRef.current += 1;
    playWarmPianoNote(note, 0.45, 0.09);
  }, [playWarmPianoNote]);

  const playMenuOpen = useCallback(() => {
    playWarmPianoNote(293.66, 0.35, 0.11);
    window.setTimeout(() => playWarmPianoNote(440.0, 0.42, 0.1), 70);
  }, [playWarmPianoNote]);

  const playMenuClose = useCallback(() => {
    playWarmPianoNote(440.0, 0.3, 0.1);
    window.setTimeout(() => playWarmPianoNote(293.66, 0.38, 0.09), 70);
  }, [playWarmPianoNote]);

  const playBowlChime = useCallback(() => {
    playWarmPianoNote(293.66, 0.8, 0.12, true);
    window.setTimeout(() => playWarmPianoNote(369.99, 0.85, 0.1, true), 80);
    window.setTimeout(() => playWarmPianoNote(554.37, 0.95, 0.09, true), 160);
  }, [playWarmPianoNote]);

  const playDrawer = useCallback(
    (open: boolean) => {
      const ctx = ensureAudio();
      const master = masterGainRef.current;
      const entry = drawerBufferRef.current;
      if (ctx && master && entry) {
        const src = ctx.createBufferSource();
        src.buffer = entry.buf;
        src.playbackRate.value = open ? 0.96 : 1.12;

        // Warm lowpass so wooden slide sounds soft & natural without harsh hiss
        const warmth = ctx.createBiquadFilter();
        warmth.type = "lowpass";
        warmth.frequency.value = 2400;

        const g = ctx.createGain();
        const now = ctx.currentTime;
        const dur = Math.min(0.48, entry.buf.duration - entry.peakOffset);
        g.gain.setValueAtTime(0.01, now);
        g.gain.linearRampToValueAtTime(0.48, now + 0.04);
        g.gain.setValueAtTime(0.48, now + Math.max(0.06, dur - 0.16));
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);

        src.connect(warmth);
        warmth.connect(g);
        g.connect(master);
        src.start(now, entry.peakOffset, dur);
        return;
      }
      playNoiseFoley(0.18, open ? 850 : 620, 0.24, 0, true);
    },
    [ensureAudio, playNoiseFoley],
  );

  const playKeystroke = useCallback(() => {
    playNoiseFoley(0.032, 2400, 0.22, 0, true);
    playSoftTap(1080, 0.032, 0.15, 680, true);
  }, [playNoiseFoley, playSoftTap]);

  const playRackToggle = useCallback(
    (open: boolean) => {
      playDamaruTap(0.28, true);
      playSoftTap(open ? 340 : 240, 0.12, 0.18, open ? 480 : 160, true);
    },
    [playDamaruTap, playSoftTap],
  );

  const playRackDoor = useCallback(
    (open: boolean) => {
      if (open) {
        // Metallic latch release + glass door air swing open
        playSoftTap(1480, 0.04, 0.24, 920, true);
        playNoiseFoley(0.035, 2800, 0.22, 0, true);
        playNoiseFoley(0.28, 720, 0.26, 0.04, true);
        playSoftTap(280, 0.22, 0.14, 420, true);
      } else {
        // Glass door air sweep + solid magnetic seal thud & latch click
        playNoiseFoley(0.2, 540, 0.22, 0, true);
        playNoiseFoley(0.055, 1600, 0.28, 0.15, true);
        window.setTimeout(() => {
          playSoftTap(140, 0.11, 0.36, 58, true);
          playSoftTap(980, 0.045, 0.24, 440, true);
        }, 150);
      }
    },
    [playNoiseFoley, playSoftTap],
  );

  const playRackSwitch = useCallback(
    (on: boolean) => {
      if (on) {
        playNoiseFoley(0.025, 3200, 0.28, 0, true);
        playSoftTap(1320, 0.045, 0.26, 1760, true);
      } else {
        playNoiseFoley(0.028, 1900, 0.26, 0, true);
        playSoftTap(760, 0.05, 0.26, 320, true);
      }
    },
    [playNoiseFoley, playSoftTap],
  );

  const playGaugeTick = useCallback(
    (val: number) => {
      playSoftTap(380 + val * 4.2, 0.08, 0.2, undefined, true);
    },
    [playSoftTap],
  );

  const playPrinterFeed = useCallback(() => {
    const ctx = ensureAudio();
    const master = masterGainRef.current;
    const entry = printerBufferRef.current;
    if (ctx && master && entry) {
      const src = ctx.createBufferSource();
      src.buffer = entry.buf;
      src.playbackRate.value = 1.04;

      const shape = ctx.createBiquadFilter();
      shape.type = "lowpass";
      shape.frequency.value = 3400;

      const g = ctx.createGain();
      const now = ctx.currentTime;
      const dur = Math.min(0.95, entry.buf.duration - entry.peakOffset);
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.62, now + 0.04);
      g.gain.setValueAtTime(0.62, now + Math.max(0.1, dur - 0.18));
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(shape);
      shape.connect(g);
      g.connect(master);
      src.start(now, entry.peakOffset, dur);
      return;
    }
    for (let i = 0; i < 6; i++) {
      playNoiseFoley(0.07, 2000, 0.28, i * 0.095, true);
    }
  }, [ensureAudio, playNoiseFoley]);

  const playModalOpen = useCallback(() => {
    playBowlSlice(0.32, 1.5);
  }, [playBowlSlice]);

  const playModalClose = useCallback(() => {
    playSoftTap(520, 0.14, 0.16, 280);
  }, [playSoftTap]);

  const playTransmit = useCallback(() => {
    playBowlSlice(0.45, 2.6, true);
  }, [playBowlSlice]);

  useEffect(() => {
    return () => {
      bgmAudioRef.current?.pause();
      if (ctxRef.current) {
        void ctxRef.current.close();
      }
    };
  }, []);

  return (
    <SoundContext.Provider
      value={{
        enabled,
        unlocked,
        toggleSound,
        unlockSound,
        playHover,
        playNavHover,
        playMotionBrush,
        playMenuOpen,
        playMenuClose,
        playBowlChime,
        playDrawer,
        playKeystroke,
        playRackToggle,
        playRackDoor,
        playRackSwitch,
        playGaugeTick,
        playPrinterFeed,
        playModalOpen,
        playModalClose,
        playTransmit,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error("useSound must be used inside SoundProvider");
  }
  return ctx;
}
