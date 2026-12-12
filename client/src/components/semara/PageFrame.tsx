import { useEffect, useState } from "react";
import { SoundEqualizer } from "./HeaderBar";

export function PageFrame() {
  const [scrollPct, setScrollPct] = useState(0);
  const [scrollPx, setScrollPx] = useState(0);
  const [fps, setFps] = useState(60);

  useEffect(() => {
    const onScroll = () => {
      const y = Math.round(window.scrollY);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPx(y);
      setScrollPct(Math.min(100, Math.max(0, Math.round((y / max) * 100))));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      frames += 1;
      if (now - last >= 800) {
        setFps(Math.min(144, Math.round((frames * 1000) / (now - last))));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div className="semara-grain" aria-hidden="true" />

      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-[#1d1e22]/10">
        <div
          className="h-full bg-[#d9302a] transition-[width] duration-75"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      <div
        className="pointer-events-none fixed inset-3 z-30 hidden border border-[#1d1e22]/10 md:block"
        aria-hidden="true"
      />

      {/* Bottom-Left Equalizer + Tagline + Compact Telemetry */}
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-3 md:bottom-5 md:left-6">
        <SoundEqualizer compact />
        {scrollPx > 140 && (
          <div className="pointer-events-none hidden rounded-md border border-[#1d1e22]/15 bg-[#f6f5f2]/92 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#1d1e22] shadow-sm backdrop-blur-md xl:block">
            <span>FPS: {fps}</span>
            <span className="mx-2 text-[#1d1e22]/30">|</span>
            <span>↑ TOP: {scrollPx} PX</span>
          </div>
        )}
      </div>
    </>
  );
}
