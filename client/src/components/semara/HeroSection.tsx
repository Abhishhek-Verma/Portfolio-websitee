import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Play } from "lucide-react";
import { useSound } from "@/context/SoundContext";
import { useHoverScramble, useScrambleText } from "@/lib/scrambleText";
import { PORTFOLIO_PROFILE } from "@/data/semaraData";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onNavigate: (hash: string) => void;
  onOpenTalk: () => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const layersRef = useRef<HTMLDivElement>(null);
  const kailash3DRef = useRef<HTMLDivElement>(null);
  const gangaCanvasRef = useRef<HTMLCanvasElement>(null);
  const birdsRef = useRef<SVGSVGElement>(null);
  const cloudsRef = useRef<SVGSVGElement>(null);
  const [reelHover, setReelHover] = useState(false);
  const { playHover, unlockSound } = useSound();

  const intro1 = useScrambleText("Code.", true, 480);
  const intro2 = useScrambleText("Systems.", true, 640);
  const intro3 = useScrambleText("Scale.", true, 800);

  const hover1 = useHoverScramble(intro1, 280);
  const hover2 = useHoverScramble(intro2, 280);
  const hover3 = useHoverScramble(intro3, 280);

  // Flowing Ganga ripples + drifting red/ink particles over the real Kailash art
  useEffect(() => {
    const canvas = gangaCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let raf = 0;
    let time = 0;

    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.3) * 0.35,
      vy: Math.random() * 0.24 + 0.1,
      r: Math.random() * 1.9 + 0.7,
      red: i % 5 === 0,
      alpha: Math.random() * 0.35 + 0.12,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const draw = () => {
      time += 0.02;
      ctx.clearRect(0, 0, w, h);

      // Gentle live Ganga ripples along lower valley
      const riverTop = h * 0.65;
      const center = w * 0.5;
      for (let i = 0; i < 10; i++) {
        const y = riverTop + i * 15;
        const spread = 28 + i * 11;
        const shift = Math.sin(time + i * 0.7) * 14;
        ctx.beginPath();
        ctx.moveTo(center - spread + shift, y);
        ctx.quadraticCurveTo(center + shift * 0.4, y + 3, center + spread + shift, y);
        ctx.strokeStyle = `rgba(29, 30, 34, ${0.1 - i * 0.007})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y > h + 10) {
          m.y = -10;
          m.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.red
          ? `rgba(217, 48, 42, ${m.alpha})`
          : `rgba(29, 30, 34, ${m.alpha * 0.45})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  // 3D perspective tilt on real Kailash artwork + multi-layer scroll/pointer parallax + sound on motion
  useEffect(() => {
    const section = sectionRef.current;
    const container = layersRef.current;
    const kailash3D = kailash3DRef.current;
    if (!section || !container) return;

    const layers = Array.from(container.querySelectorAll<HTMLElement>("[data-depth]"));

    const ctx = gsap.context(() => {
      if (cloudsRef.current) {
        gsap.to(cloudsRef.current, {
          x: 45,
          duration: 13,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (birdsRef.current) {
        gsap.to(birdsRef.current, {
          x: 34,
          y: -16,
          duration: 8.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      layers.forEach((layer) => {
        const depth = parseFloat(layer.dataset.depth || "0.2");
        gsap.to(layer, {
          yPercent: depth * 26,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    }, section);

    const onMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;

      if (kailash3D) {
        gsap.to(kailash3D, {
          rotateY: nx * 11,
          rotateX: -ny * 7,
          x: nx * -18,
          y: ny * -12,
          scale: 1.03,
          duration: 0.75,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      layers.forEach((layer) => {
        const depth = parseFloat(layer.dataset.depth || "0.2");
        gsap.to(layer, {
          x: nx * depth * -44,
          y: ny * depth * -24,
          duration: 0.85,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      onClick={(e) => {
        if ((e.target as HTMLElement | null)?.closest("[data-sound-toggle]")) return;
        unlockSound();
      }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#ecebe7] px-6 pb-8 pt-24 text-[#1d1e22] md:px-10 md:pt-28"
    >
      {/* Living 3D-Tilted Mount Kailash & Ganga Parallax Stage (NO watermark text!) */}
      <div
        ref={layersRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ perspective: "1200px" }}
      >
        {/* Layer 1 (0.06): Subtle Breathing Red Sun Glow */}
        <div
          data-depth="0.06"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 34%, rgba(217, 48, 42, 0.14), rgba(185, 139, 69, 0.06) 32%, rgba(236, 235, 231, 0) 62%)",
          }}
        />

        {/* Layer 2 (0.14): Drifting Mist Clouds */}
        <div data-depth="0.14" className="absolute inset-0 flex items-center justify-center">
          <svg ref={cloudsRef} viewBox="0 0 1440 420" className="w-[110vw] opacity-55">
            <path
              d="M90,220 Q240,185 390,215 T700,205 T1020,220 T1330,198"
              fill="none"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M160,268 Q330,238 510,260 T860,250 T1190,266"
              fill="none"
              stroke="rgba(29,30,34,0.10)"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Layer 3 (0.28): Real Fine-Art Kailash & Ganga Artwork with 3D Perspective Tilt */}
        <div data-depth="0.28" className="absolute inset-0 flex items-center justify-center">
          <div ref={kailash3DRef} className="mt-4 will-change-transform" style={{ transformStyle: "preserve-3d" }}>
            <img
              src="/assets/kailash-hero.jpg"
              alt="Mount Kailash and Ganga ink-wash artwork"
              className="h-[72vh] max-h-[720px] w-auto max-w-[94vw] object-contain mix-blend-multiply opacity-95"
            />
          </div>
        </div>

        {/* Layer 4 (0.44): Live Animated Ganga Water Ripples & Drifting Motes */}
        <div data-depth="0.44" className="absolute inset-0">
          <canvas ref={gangaCanvasRef} className="h-full w-full" />
        </div>

        {/* Layer 5 (0.58): Gliding Himalayan Birds */}
        <div data-depth="0.58" className="absolute inset-x-0 top-[20%] flex justify-center">
          <svg ref={birdsRef} viewBox="0 0 420 120" className="w-80 text-[#1d1e22]/80">
            <path d="M55,55 Q65,42 75,55 Q85,42 95,55" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="M125,38 Q133,28 141,38 Q149,28 157,38" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M295,48 Q304,36 313,48 Q322,36 331,48" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </div>
      </div>

      {/* Foreground Grid: Left Headline + Right Showreel */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1460px] items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="overflow-visible font-sans text-[clamp(3.1rem,6.5vw,6.1rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#1d1e22]">
            <span
              onMouseEnter={() => {
                hover1.trigger();
                playHover();
              }}
              className="block cursor-default"
            >
              {hover1.display}
            </span>
            <span
              onMouseEnter={() => {
                hover2.trigger();
                playHover();
              }}
              className="block cursor-default"
            >
              {hover2.display}
            </span>
            <span
              onMouseEnter={() => {
                hover3.trigger();
                playHover();
              }}
              className="block cursor-default"
            >
              {hover3.display}
            </span>
          </h1>

          <div className="mt-5 flex items-center gap-4">
            <span className="h-px w-10 bg-[#d9302a]" />
            <p className="font-serif text-lg italic text-[#1d1e22]/80 md:text-xl">
              Portfolio of <strong className="font-semibold not-italic text-[#1d1e22]">{PORTFOLIO_PROFILE.owner}</strong>
            </p>
          </div>

          <p className="mt-3 max-w-sm font-mono text-[11px] leading-relaxed tracking-[0.08em] text-[#7a7d85]">
            DISTRIBUTED CACHES · BACKEND APIS · RAG AI SYSTEMS
          </p>
        </div>

        <div className="hidden lg:col-span-4 lg:block" />

        <div className="flex items-center justify-end gap-5 lg:col-span-3">
          <button
            type="button"
            onClick={() => onNavigate("#work")}
            onMouseEnter={() => {
              setReelHover(true);
              playHover();
            }}
            onMouseLeave={() => setReelHover(false)}
            data-cursor="OPEN WORK"
            className="group relative w-64 overflow-hidden rounded-xl border border-[#1d1e22]/20 bg-[#121316] p-3 text-left text-[#ecebe7] shadow-xl transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[10px] tracking-[0.16em] text-[#7a7d85]">
              <span>Showreel</span>
              <span className="text-[#d9302a]">{reelHover ? "LIVE ▸" : "00:06"}</span>
            </div>

            <div className="relative mt-2.5 flex h-28 flex-col items-center justify-center overflow-hidden rounded-lg bg-[#191b20] p-3">
              {reelHover ? (
                <div className="space-y-1 text-center font-mono text-[10px] text-[#ecebe7]">
                  <p className="text-[#d9302a]">06 PRODUCTION SYSTEMS</p>
                  <p>Redis Hash · RAG · DevScope</p>
                  <p className="text-[#b98b45]">Click to view projects ↗</p>
                </div>
              ) : (
                <>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-[#ecebe7] transition group-hover:scale-110 group-hover:border-[#d9302a]">
                    <Play className="ml-0.5 h-3.5 w-3.5" />
                  </div>
                  <span className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#7a7d85]">
                    HOVER TO PLAY
                  </span>
                </>
              )}
            </div>
          </button>

          <span className="hidden rotate-180 select-none font-mono text-[10px] tracking-[0.28em] text-[#1d1e22]/55 [writing-mode:vertical-rl] sm:inline">
            KAILASH · TRISHUL · GANGA
          </span>
        </div>
      </div>

      <div className="relative z-10 flex justify-center">
        <a
          href="#trishul"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("#trishul");
          }}
          onMouseEnter={playHover}
          data-cursor="SCROLL"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[#7a7d85] transition hover:text-[#d9302a]"
        >
          <span>SCROLL</span>
          <ArrowDown className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
}
