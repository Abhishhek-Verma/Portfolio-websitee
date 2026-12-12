import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronLeft, ChevronRight, Code2, ExternalLink, Layers, X } from "lucide-react";
import { PORTFOLIO_PROFILE, PORTFOLIO_PROJECTS, type PortfolioProject } from "@/data/semaraData";
import { useSound } from "@/context/SoundContext";
import { useHoverScramble } from "@/lib/scrambleText";

gsap.registerPlugin(ScrollTrigger);

const STACK_FILTERS = [
  "All",
  "Web Technologies",
  "Database & Storage",
  "Cloud, DevOps & Infrastructure",
  "AI / LLM Engineering",
  "Distributed Systems",
] as const;

export function WorkSection() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [stackFilter, setStackFilter] = useState<string>("All");
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const trishulSpinRef = useRef<SVGSVGElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { playHover, playModalOpen, playModalClose } = useSound();
  const workHover = useHoverScramble("Work", 340);

  const visibleSkills = useMemo(() => {
    if (stackFilter === "All") {
      const featured = [
        "Next.js",
        "React",
        "Node.js",
        "TypeScript",
        "PostgreSQL",
        "Docker",
        "Microservices",
        "Monorepo",
        "Saga Pattern",
      ];
      return featured
        .map((name) => PORTFOLIO_PROFILE.skills.find((s) => s.name === name))
        .filter((s): s is NonNullable<typeof s> => Boolean(s));
    }
    return PORTFOLIO_PROFILE.skills.filter((s) => s.category === stackFilter);
  }, [stackFilter]);

  useEffect(() => {
    const svg = trishulSpinRef.current;
    const sec = sectionRef.current;
    if (!svg || !sec) return;

    const ctx = gsap.context(() => {
      gsap.to(svg, {
        rotation: 120,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top bottom",
          end: "center center",
          scrub: true,
        },
      });

      const rule = sec.querySelector<HTMLElement>("[data-work-rule]");
      if (rule) {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sec,
              start: "top 80%",
              once: true,
            },
          },
        );
      }

      const revealEls = sec.querySelectorAll<HTMLElement>("[data-work-reveal]");
      if (revealEls.length > 0) {
        gsap.from(revealEls, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sec,
            start: "top 75%",
            once: true,
          },
        });
      }
    }, sec);
    return () => ctx.revert();
  }, []);

  const openProject = (index: number) => {
    setSelectedIdx(index);
    setSlideIdx(0);
    playModalOpen();
  };

  const closeProject = () => {
    setSelectedIdx(null);
    playModalClose();
  };

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeProject();
      if (e.key === "ArrowRight") {
        setSelectedIdx((prev) => (prev === null ? 0 : (prev + 1) % PORTFOLIO_PROJECTS.length));
        setSlideIdx(0);
      }
      if (e.key === "ArrowLeft") {
        setSelectedIdx((prev) =>
          prev === null ? 0 : (prev - 1 + PORTFOLIO_PROJECTS.length) % PORTFOLIO_PROJECTS.length,
        );
        setSlideIdx(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIdx]);

  const activeProject: PortfolioProject | null =
    selectedIdx !== null ? PORTFOLIO_PROJECTS[selectedIdx] : null;

  const flagship = PORTFOLIO_PROJECTS.slice(0, 2);
  const archiveRows = PORTFOLIO_PROJECTS.slice(2);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#1d1e22]/15 bg-[#ecebe7] px-6 py-14 text-[#1d1e22] md:px-10 md:py-20"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Compact Editorial Work Header with Kinetic Orbit + Expanding Rule */}
        <div className="relative mb-10 flex flex-col items-center justify-center pt-2 text-center">
          <div className="mb-2 flex w-full items-start justify-between">
            <p className="text-left font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-[#7a7d85]">
              SIX PROJECTS.
              <br />
              BUILT, SHIPPED,
              <br />
              STILL RUNNING.
            </p>

            <svg viewBox="0 0 64 64" className="h-10 w-10 text-[#1d1e22] spin-slow">
              <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
              <circle cx="16" cy="16" r="7" fill="#1d1e22" />
              <circle cx="48" cy="16" r="7" fill="#d9302a" />
              <circle cx="16" cy="48" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="48" cy="48" r="7" fill="#1d1e22" />
            </svg>
          </div>

          <svg
            ref={trishulSpinRef}
            viewBox="0 0 220 220"
            className="pointer-events-none absolute h-44 w-44 text-[#1d1e22]/18 md:h-52 md:w-52"
          >
            <circle cx="110" cy="110" r="92" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="5 7" />
            <circle cx="110" cy="110" r="64" fill="none" stroke="#d9302a" strokeWidth="1" strokeOpacity="0.35" />
            <circle cx="110" cy="18" r="4" fill="#d9302a" opacity="0.65" />
            <circle cx="110" cy="202" r="3.5" fill="#b98b45" opacity="0.7" />
            <line x1="110" y1="26" x2="110" y2="194" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.35" />
          </svg>

          <h2
            onMouseEnter={() => {
              workHover.trigger();
              playHover();
            }}
            className="relative z-10 font-serif text-[clamp(4rem,10vw,8.2rem)] font-bold italic leading-none tracking-tight text-[#1d1e22]"
          >
            {workHover.display}
          </h2>

          {/* Kinetic center-expanding hairline rule */}
          <div
            data-work-rule
            className="relative z-10 mt-4 h-[1.5px] w-full max-w-md origin-center bg-gradient-to-r from-transparent via-[#d9302a] to-transparent"
          />

          <div className="mt-4 flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
            <span>FROM DISTRIBUTED CACHING...</span>
            <span>...TO RAG AI ASSISTANTS</span>
          </div>
        </div>

        {/* Distinct Asymmetric Arrangement 1: Two Flagship Staggered Showcase Cards */}
        <div className="grid gap-8 md:grid-cols-12">
          {flagship.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              data-work-reveal
              onClick={() => openProject(idx)}
              onMouseEnter={playHover}
              data-cursor={`INSPECT ${project.code}`}
              className={`group flex flex-col justify-between rounded-2xl border p-6 text-left transition duration-300 hover:-translate-y-1 md:col-span-6 ${
                idx === 1
                  ? "border-[#121316] bg-[#121316] text-[#ecebe7] md:mt-10"
                  : "border-[#1d1e22]/15 bg-[#f6f5f2] text-[#1d1e22] hover:border-[#d9302a]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-[#d9302a]">{project.code} · FLAGSHIP</span>
                  <span className="text-[#7a7d85]">3 IMAGES INSIDE</span>
                </div>

                <div className="mt-4 aspect-[16/9] overflow-hidden rounded-xl border border-current/10 bg-[#1d1e22]/5">
                  <img
                    src={project.images[0]}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <h3 className="mt-5 font-sans text-2xl font-bold md:text-3xl">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#7a7d85]">
                  {project.architectureNote}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-current/10 pt-4 font-mono text-[10px] uppercase tracking-[0.14em]">
                <span>{project.technologies.slice(0, 4).join(" · ")}</span>
                <ArrowUpRight className="h-4 w-4 text-[#d9302a]" />
              </div>
            </button>
          ))}
        </div>

        {/* Distinct Asymmetric Arrangement 2: Editorial Index List for Remaining 4 Projects */}
        <div className="mt-12 divide-y divide-[#1d1e22]/15 border-y border-[#1d1e22]/15">
          {archiveRows.map((project, offset) => {
            const globalIdx = offset + 2;
            return (
              <button
                key={project.id}
                type="button"
                data-work-reveal
                onClick={() => openProject(globalIdx)}
                onMouseEnter={playHover}
                data-cursor={`OPEN ${project.code}`}
                className="group grid w-full items-center gap-5 py-6 text-left transition hover:bg-[#f6f5f2]/65 md:grid-cols-12 md:px-4"
              >
                <div className="flex items-center gap-4 md:col-span-5">
                  <span className="font-mono text-xs text-[#d9302a]">{project.code}</span>
                  <div>
                    <h3 className="font-sans text-xl font-bold text-[#1d1e22] transition group-hover:text-[#d9302a] md:text-2xl">
                      {project.title}
                    </h3>
                    <p className="font-serif text-sm italic text-[#7a7d85]">
                      {project.subtitle}
                    </p>
                  </div>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[#7a7d85] md:col-span-4">
                  {project.architectureNote}
                </p>

                <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                  <div className="flex -space-x-2">
                    {project.images.map((imgUrl, thumbIdx) => (
                      <img
                        key={thumbIdx}
                        src={imgUrl}
                        alt=""
                        loading="lazy"
                        className="h-10 w-14 rounded-md border border-[#ecebe7] object-cover shadow-sm"
                      />
                    ))}
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#1d1e22] transition group-hover:text-[#d9302a]" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Stack Filter & GitHub Constellation */}
        <div className="mt-12 grid gap-5 md:grid-cols-12">
          <div className="paper-card rounded-2xl p-6 md:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#1d1e22]">
                <Layers className="h-4 w-4 text-[#d9302a]" />
                <span>PRODUCTION STACK</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STACK_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setStackFilter(cat);
                      playHover();
                    }}
                    className={`rounded-sm px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] transition ${
                      stackFilter === cat
                        ? "bg-[#1d1e22] text-[#f6f5f2]"
                        : "border border-[#1d1e22]/15 bg-[#ecebe7] text-[#1d1e22] hover:border-[#d9302a]"
                    }`}
                  >
                    {cat === "Cloud, DevOps & Infrastructure" ? "Cloud & DevOps" : cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {visibleSkills.slice(0, 9).map((skill) => {
                const iconUrl =
                  skill.iconType === "devicon"
                    ? `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${skill.icon}/${skill.icon}-original.svg`
                    : skill.iconType === "simple"
                      ? `https://cdn.simpleicons.org/${skill.icon}`
                      : skill.icon;
                const isActive = activeSkill === skill.name;

                return (
                  <button
                    key={skill.name}
                    type="button"
                    onMouseEnter={playHover}
                    onClick={() => {
                      setActiveSkill((prev) => (prev === skill.name ? null : skill.name));
                      playHover();
                    }}
                    className={`group flex flex-col items-center justify-center gap-2 rounded-xl border px-3 py-4 text-center transition-all duration-200 ${
                      isActive
                        ? "border-[#d9302a] bg-[#ffffff] shadow-sm"
                        : "border-[#1d1e22]/12 bg-[#ecebe7]/65 hover:border-[#d9302a] hover:bg-[#ffffff] hover:shadow-sm"
                    }`}
                  >
                    <img
                      src={iconUrl}
                      alt=""
                      loading="lazy"
                      className={`h-6 w-6 object-contain transition-all duration-200 ${
                        isActive
                          ? "scale-110 opacity-100 grayscale-0"
                          : "opacity-80 grayscale group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0"
                      }`}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                    <span className="font-mono text-[11px] font-medium text-[#1d1e22]">
                      {skill.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <a
            href={PORTFOLIO_PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={playHover}
            data-cursor="GITHUB"
            className="group flex flex-col justify-between rounded-2xl border border-[#1d1e22]/15 bg-[#121316] p-6 text-[#ecebe7] transition hover:border-[#d9302a] md:col-span-4"
          >
            <div className="flex items-center justify-between">
              <Code2 className="h-6 w-6 text-[#d9302a]" />
              <ArrowUpRight className="h-4 w-4 text-[#7a7d85] transition group-hover:text-[#d9302a]" />
            </div>
            <div className="mt-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#b98b45]">
                SOURCE REPOSITORIES
              </span>
              <p className="mt-1 font-sans text-2xl font-bold">@Abhishhek-Verma</p>
              <p className="mt-1 text-xs text-[#7a7d85]">
                Explore distributed systems, RAG engines, and API codebases.
              </p>
            </div>
          </a>
        </div>
      </div>

      {/* Split-Pane Modal with 3-Image Carousel per Project */}
      {activeProject && selectedIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#121316]/75 p-4 backdrop-blur-sm"
          onClick={closeProject}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#1d1e22]/20 bg-[#ecebe7] text-[#1d1e22] shadow-2xl"
          >
            <div data-lenis-prevent className="panel-scroll grid flex-1 overflow-y-auto overscroll-contain md:grid-cols-12">
              {/* Left Dark Media Stage with 3-Image Carousel */}
              <div className="flex flex-col justify-between bg-[#121316] p-6 text-[#ecebe7] md:col-span-7">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#7a7d85]">
                  <span>
                    {activeProject.code} · IMAGE 0{slideIdx + 1} / 03
                  </span>
                  <span>PROJECT 0{selectedIdx + 1} / 0{PORTFOLIO_PROJECTS.length}</span>
                </div>

                <div className="relative my-4 overflow-hidden rounded-xl border border-white/10 bg-[#191b20]">
                  <img
                    src={activeProject.images[slideIdx]}
                    alt={`${activeProject.title} screenshot ${slideIdx + 1}`}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Previous screenshot"
                    onClick={() => setSlideIdx((s) => (s + 2) % 3)}
                    className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#121316]/80 text-[#ecebe7] transition hover:bg-[#d9302a]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next screenshot"
                    onClick={() => setSlideIdx((s) => (s + 1) % 3)}
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#121316]/80 text-[#ecebe7] transition hover:bg-[#d9302a]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* 3 Thumbnail Selectors */}
                <div className="grid grid-cols-3 gap-2">
                  {activeProject.images.map((thumb, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className={`overflow-hidden rounded-md border transition ${
                        slideIdx === idx
                          ? "border-[#d9302a] opacity-100"
                          : "border-white/10 opacity-55 hover:opacity-90"
                      }`}
                    >
                      <img src={thumb} alt="" className="h-14 w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Light Editorial Inspector */}
              <div className="flex flex-col justify-between p-6 md:col-span-5 md:p-8">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d9302a]">
                      • PROJECT
                    </span>
                    <button
                      type="button"
                      onClick={closeProject}
                      aria-label="Close project detail"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-[#1d1e22]/20 text-[#1d1e22] transition hover:border-[#d9302a] hover:text-[#d9302a]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="mt-3 font-sans text-3xl font-bold tracking-tight">
                    {activeProject.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#1d1e22]/80">
                    {activeProject.description}
                  </p>

                  <div className="mt-6 border-t border-[#1d1e22]/15 pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
                      <span className="mr-1 text-[#d9302a]">•</span>STACK
                    </p>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-[#1d1e22]">
                      {activeProject.tags.join(" · ")}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#1d1e22]/15 pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
                      <span className="mr-1 text-[#d9302a]">•</span>LINKS
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeProject.demoUrl && (
                        <a
                          href={activeProject.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-sm bg-[#1d1e22] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f6f5f2] hover:bg-[#d9302a]"
                        >
                          LIVE DEMO <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {activeProject.sourceUrl && activeProject.sourceUrl !== "#" && (
                        <a
                          href={activeProject.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#1d1e22]/25 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1d1e22] hover:border-[#d9302a] hover:text-[#d9302a]"
                        >
                          GITHUB <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#1d1e22]/15 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIdx(
                        (selectedIdx - 1 + PORTFOLIO_PROJECTS.length) % PORTFOLIO_PROJECTS.length,
                      );
                      setSlideIdx(0);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#1d1e22] hover:text-[#d9302a]"
                  >
                    <ChevronLeft className="h-4 w-4" /> PREV PROJECT
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIdx((selectedIdx + 1) % PORTFOLIO_PROJECTS.length);
                      setSlideIdx(0);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#1d1e22] hover:text-[#d9302a]"
                  >
                    NEXT PROJECT <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
