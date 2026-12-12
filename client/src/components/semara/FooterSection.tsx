import { useEffect, useRef } from "react";
import { ArrowUpRight, FileDown } from "lucide-react";
import { PORTFOLIO_PROFILE } from "@/data/semaraData";
import { useSound } from "@/context/SoundContext";
import { useHoverScramble } from "@/lib/scrambleText";
import resumePdf from "@assets/Resume (Abhishek Verma).pdf";

interface FooterSectionProps {
  onOpenTalk: () => void;
  onNavigate: (hash: string) => void;
}

export function FooterSection({ onOpenTalk, onNavigate }: FooterSectionProps) {
  const petalCanvasRef = useRef<HTMLCanvasElement>(null);
  const { playHover } = useSound();
  const ctaScramble = useHoverScramble("Let's talk.", 320);

  useEffect(() => {
    const canvas = petalCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);
    let raf = 0;

    const petals = Array.from({ length: 30 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: Math.random() * 0.65 + 0.3,
      vx: Math.sin(i) * 0.35,
      size: Math.random() * 3.5 + 2,
      rot: Math.random() * Math.PI,
      gold: i % 4 === 0,
    }));

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", onResize);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
        p.y += p.vy;
        p.rot += 0.02;
        if (p.y > h + 10) {
          p.y = -10;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.gold ? "rgba(185, 139, 69, 0.7)" : "rgba(217, 48, 42, 0.72)";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-[#1d1e22]/15 bg-[#ecebe7] px-6 pb-20 pt-24 text-[#1d1e22] md:px-10"
    >
      <canvas
        ref={petalCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div
          onClick={onOpenTalk}
          onMouseEnter={() => {
            ctaScramble.trigger();
            playHover();
          }}
          data-cursor="WRITE TO ME"
          className="group relative flex min-h-[260px] cursor-pointer items-center justify-center overflow-hidden rounded-t-3xl"
        >
          <svg
            viewBox="0 0 1200 280"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <path
              d="M160,280 C210,120 265,30 350,20 L850,20 C935,30 990,120 1040,280 Z"
              fill="#121316"
            />
          </svg>

          <div className="relative z-10 flex w-full items-center justify-between px-4 md:px-12">
            <span className="rounded-md bg-[#ecebe7]/92 px-3 py-1 font-sans text-3xl font-bold tracking-tight text-[#1d1e22] transition group-hover:text-[#d9302a] md:bg-transparent md:px-0 md:text-6xl">
              {ctaScramble.display.split(" ")[0]}
            </span>
            <span className="mx-6 h-px flex-1 bg-[#ecebe7]/20" />
            <span className="rounded-md bg-[#ecebe7]/92 px-3 py-1 font-sans text-3xl font-bold tracking-tight text-[#1d1e22] transition group-hover:text-[#d9302a] md:bg-transparent md:px-0 md:text-6xl">
              {ctaScramble.display.split(" ").slice(1).join(" ") || "talk."}
            </span>
          </div>
        </div>

        <div className="grid gap-8 bg-[#121316] p-8 text-[#ecebe7] md:grid-cols-4 md:p-12">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
              CODE · SYSTEMS · SCALE
            </p>
            <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#ecebe7]/75">
              Engineered with React, GSAP ScrollTrigger, Lenis, Three.js PBR Trishul &amp; Raga Yaman Sitar Audio.
            </p>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
              INDEX
            </p>
            <ul className="mt-4 space-y-2 font-mono text-xs uppercase tracking-[0.14em]">
              {[
                { label: "HOME", href: "#top" },
                { label: "THE TRISHUL", href: "#trishul" },
                { label: "HISTORY", href: "#history" },
                { label: "WORK", href: "#work" },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.href);
                    }}
                    className="text-[#ecebe7]/80 transition hover:text-[#d9302a]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
              SOCIALS
            </p>
            <ul className="mt-4 space-y-2 font-mono text-xs uppercase tracking-[0.14em]">
              <li>
                <a
                  href={PORTFOLIO_PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#ecebe7]/80 transition hover:text-[#d9302a]"
                >
                  GITHUB <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={PORTFOLIO_PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#ecebe7]/80 transition hover:text-[#d9302a]"
                >
                  LINKEDIN <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
              CONTACT ME AT
            </p>
            <div className="mt-4 space-y-3 font-mono text-xs">
              <a
                href={`mailto:${PORTFOLIO_PROFILE.email}`}
                className="block text-[#ecebe7] transition hover:text-[#d9302a]"
              >
                {PORTFOLIO_PROFILE.email}
              </a>
              <a
                href={resumePdf}
                download="Abhishek_Verma_Resume.pdf"
                className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#ecebe7] transition hover:border-[#d9302a] hover:bg-[#d9302a]"
              >
                <FileDown className="h-3.5 w-3.5" />
                DOWNLOAD RÉSUMÉ
              </a>
            </div>
          </div>
        </div>

        <div className="overflow-hidden bg-[#121316] px-6 pb-8 pt-4 text-center text-[#ecebe7]">
          <p className="ghost-outline-dark select-none whitespace-nowrap font-display text-[clamp(2.4rem,9.8vw,9rem)] font-extrabold leading-none tracking-[-0.03em]">
            ABHISHEK
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7a7d85]">
            © {new Date().getFullYear()} {PORTFOLIO_PROFILE.owner} · {PORTFOLIO_PROFILE.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
