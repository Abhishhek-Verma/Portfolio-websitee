import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHRONICLE_ENTRIES } from "@/data/semaraData";
import { IsometricGadget } from "./IsometricGadgets";
import { useHoverScramble } from "@/lib/scrambleText";
import { useSound } from "@/context/SoundContext";

gsap.registerPlugin(ScrollTrigger);

export function ChronicleSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const headingHover = useHoverScramble("History", 340);
  const { playHover } = useSound();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 100);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(1400, getDistance())}`,
          onUpdate: (self) => {
            const idx = Math.min(
              CHRONICLE_ENTRIES.length - 1,
              Math.floor(self.progress * CHRONICLE_ENTRIES.length),
            );
            setActiveIdx(idx);
          },
        },
      });
      stRef.current = tween.scrollTrigger ?? null;
    });

    return () => {
      stRef.current = null;
      mm.revert();
    };
  }, []);

  const focusChapter = (idx: number) => {
    setActiveIdx(idx);
    playHover();
    if (window.innerWidth >= 768 && stRef.current) {
      const st = stRef.current;
      const ratio = (idx + 0.35) / CHRONICLE_ENTRIES.length;
      const targetY = st.start + ratio * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    const card = cardRefs.current[idx];
    if (card) {
      card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  };

  return (
    <section
      id="history"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#ecebe7] py-20 text-[#1d1e22] md:py-0"
    >
      {/* Pixel Mosaic Transition Band */}
      <div className="pointer-events-none flex h-6 w-full overflow-hidden opacity-75">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="flex-1"
            style={{
              backgroundColor:
                i % 7 === 0
                  ? "#d9302a"
                  : i % 5 === 0
                    ? "#b98b45"
                    : i % 3 === 0
                      ? "#121316"
                      : "transparent",
              opacity: i % 2 === 0 ? 0.85 : 0.35,
            }}
          />
        ))}
      </div>

      <div className="flex flex-col justify-center md:min-h-screen md:pb-14 md:pt-16">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory items-stretch gap-8 overflow-x-auto px-6 py-8 md:snap-none md:overflow-visible md:px-12"
        >
          {/* Intro Spread Card with Clickable Chapter Index */}
          <div className="flex w-[88vw] shrink-0 flex-col justify-between border-r border-[#1d1e22]/15 pr-8 sm:w-[470px] md:w-[540px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7a7d85]">
                  <span className="mr-1.5 text-[#d9302a]">•</span>CHAPTERS 05 — 01
                </p>
                <h2
                  onMouseEnter={() => {
                    headingHover.trigger();
                    playHover();
                  }}
                  className="mt-2 font-sans text-5xl font-bold tracking-tight text-[#1d1e22] md:text-7xl"
                >
                  {headingHover.display}
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#7a7d85]">
                  Education, engineering internships, verified certifications, and shipped projects. Interact with every gadget across the track.
                </p>
              </div>

              {/* Clean English Archive Seal */}
              <div className="hidden h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border border-[#d9302a]/40 font-mono text-[9px] uppercase tracking-[0.18em] text-[#d9302a] sm:flex">
                <span>ARCHIVE</span>
                <span className="mt-0.5 text-[11px] font-bold">23—27</span>
              </div>
            </div>

            {/* Clickable Chapter Index */}
            <div className="mt-8 divide-y divide-[#1d1e22]/12 border-y border-[#1d1e22]/12">
              {CHRONICLE_ENTRIES.map((entry, idx) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => focusChapter(idx)}
                  data-cursor="SELECT"
                  className={`flex w-full items-center justify-between py-2.5 text-left font-mono text-xs transition hover:text-[#d9302a] ${
                    activeIdx === idx ? "font-semibold text-[#d9302a]" : "text-[#1d1e22]/85"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] text-[#7a7d85]">{entry.chapter}</span>
                    <span className="w-24 text-[10px] text-[#7a7d85]">{entry.period}</span>
                    <span className="font-sans text-sm font-medium">{entry.title}</span>
                  </div>
                  <span className="hidden text-[9px] tracking-[0.16em] text-[#7a7d85] sm:inline">
                    {entry.category}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
              <span>SCROLL OR INTERACT WITH GADGETS →</span>
              <span className="text-[#d9302a]">0{activeIdx + 1} / 0{CHRONICLE_ENTRIES.length}</span>
            </div>
          </div>

          {/* 5 Interactive Chapter Cards */}
          {CHRONICLE_ENTRIES.map((entry, idx) => (
            <article
              key={entry.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => setActiveIdx(idx)}
              className={`paper-card flex w-[86vw] shrink-0 snap-center flex-col justify-between rounded-2xl p-6 transition sm:w-[405px] md:w-[435px] ${
                activeIdx === idx ? "ring-1 ring-[#d9302a]/45" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#1d1e22]/10 pb-3 font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="font-semibold text-[#d9302a]">
                    CHAPTER {entry.chapter} · {entry.period}
                  </span>
                  <span className="text-[#7a7d85]">{entry.category}</span>
                </div>

                {/* Working Interactive Isometric Gadget */}
                <div className="my-4 rounded-xl border border-[#1d1e22]/12 bg-[#ecebe7]/75 p-4">
                  <IsometricGadget type={entry.gadget} />
                </div>

                <h3 className="font-sans text-2xl font-bold text-[#1d1e22]">
                  {entry.title}
                </h3>
                <p className="font-serif text-base italic text-[#b98b45]">
                  {entry.place}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#7a7d85] md:text-sm">
                  {entry.summary}
                </p>

                <ul className="mt-3 space-y-1 border-t border-[#1d1e22]/10 pt-3">
                  {entry.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 font-mono text-[10.5px] text-[#1d1e22]/85">
                      <span className="h-1 w-1 rounded-full bg-[#d9302a]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-4 border-t border-[#1d1e22]/10 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7a7d85]">
                {entry.gadgetHint}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
