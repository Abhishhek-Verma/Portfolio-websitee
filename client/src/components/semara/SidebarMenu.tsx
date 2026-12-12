import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FileDown, X } from "lucide-react";
import { useSound } from "@/context/SoundContext";
import { PORTFOLIO_PROFILE } from "@/data/semaraData";
import { useHoverScramble } from "@/lib/scrambleText";
import { SoundEqualizer, TrishulEmblem } from "./HeaderBar";
import resumePdf from "@assets/Resume (Abhishek Verma).pdf";

interface SidebarMenuProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (hash: string) => void;
  onOpenTalk: () => void;
}

const INDEX_LINKS = [
  { code: "Page001", title: "Home", href: "#top", featured: true },
  { code: "Page002", title: "The Trishul", href: "#trishul", featured: false },
  { code: "Page003", title: "History", href: "#history", featured: false },
  { code: "Page004", title: "Work", href: "#work", featured: false },
  { code: "Page005", title: "Contact", href: "#contact", featured: false },
];

function SidebarRow({
  item,
  onSelect,
}: {
  item: (typeof INDEX_LINKS)[number];
  onSelect: (href: string) => void;
}) {
  const { playNavHover } = useSound();
  const { display, trigger } = useHoverScramble(item.title, 340);

  return (
    <a
      href={item.href}
      onMouseEnter={() => {
        trigger();
        playNavHover();
      }}
      onClick={(e) => {
        e.preventDefault();
        onSelect(item.href);
      }}
      data-cursor="GOTO"
      className="group flex items-center gap-5 py-2.5 transition"
    >
      <span className="w-16 font-mono text-[11px] tracking-[0.14em] text-[#7a7d85]">
        {item.code}
      </span>
      {item.featured ? (
        <span className="inline-flex items-center gap-3 rounded-md bg-[#d9302a] px-4 py-1.5 font-sans text-3xl font-bold tracking-tight text-[#f6f5f2] transition group-hover:bg-[#f0643a] md:text-5xl">
          {display}
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#f6f5f2]/85">
            KAILASH
          </span>
        </span>
      ) : (
        <span className="font-sans text-3xl font-semibold tracking-tight text-[#ecebe7] transition-transform duration-300 group-hover:translate-x-2 group-hover:text-[#d9302a] md:text-5xl">
          {display}
        </span>
      )}
    </a>
  );
}

export function SidebarMenu({ open, onClose, onNavigate, onOpenTalk }: SidebarMenuProps) {
  const { playHover } = useSound();

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            className="fixed inset-0 bg-[#121316]/65 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.nav
            id="menu"
            aria-label="Site Index"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.42, ease: [0.2, 0.7, 0.1, 1] }}
            className="relative z-10 flex h-full w-full max-w-[820px] rounded-r-2xl bg-[#121316] text-[#ecebe7] shadow-2xl"
          >
            <div data-lenis-prevent className="panel-scroll flex flex-1 flex-col justify-between overflow-y-auto overscroll-contain px-6 py-8 md:px-12 md:py-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TrishulEmblem className="h-7 w-7" />
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d9302a]" />
                    <span>DISCOVER</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#ecebe7] md:hidden"
                  aria-label="Close sidebar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="my-6 space-y-1">
                {INDEX_LINKS.map((item) => (
                  <SidebarRow
                    key={item.href}
                    item={item}
                    onSelect={(href) => {
                      onClose();
                      onNavigate(href);
                    }}
                  />
                ))}
              </div>

              <div className="border-t border-white/10 pt-6">
                <div className="grid gap-6 sm:grid-cols-12">
                  <div className="flex items-start gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85] sm:col-span-3">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#d9302a]" />
                    <span>CONNECT</span>
                  </div>

                  <div className="space-y-2.5 font-mono text-xs uppercase tracking-[0.16em] sm:col-span-9">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenTalk();
                      }}
                      onMouseEnter={playHover}
                      className="block text-left text-[#ecebe7] transition hover:text-[#d9302a]"
                    >
                      LET&apos;S TALK
                    </button>
                    <a
                      href={PORTFOLIO_PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={playHover}
                      className="flex items-center gap-1 text-[#ecebe7]/80 transition hover:text-[#d9302a]"
                    >
                      GITHUB <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={PORTFOLIO_PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={playHover}
                      className="flex items-center gap-1 text-[#ecebe7]/80 transition hover:text-[#d9302a]"
                    >
                      LINKEDIN <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={`mailto:${PORTFOLIO_PROFILE.email}`}
                      onMouseEnter={playHover}
                      className="flex items-center gap-1 text-[#ecebe7]/80 transition hover:text-[#d9302a]"
                    >
                      EMAIL <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <div className="pt-2">
                      <a
                        href={resumePdf}
                        download="Abhishek_Verma_Resume.pdf"
                        onMouseEnter={playHover}
                        className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2 text-[11px] text-[#ecebe7] transition hover:border-[#d9302a] hover:bg-[#d9302a]"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        DOWNLOAD RÉSUMÉ
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] tracking-[0.18em] text-[#7a7d85]">
                  <span>{PORTFOLIO_PROFILE.tagline.toUpperCase()}</span>
                  <span>© {new Date().getFullYear()} {PORTFOLIO_PROFILE.owner.toUpperCase()}</span>
                </div>
              </div>
            </div>

            {/* Vertical Rail */}
            <div className="hidden w-16 flex-col items-center justify-between border-l border-white/10 px-2 py-6 md:flex">
              <button
                type="button"
                onClick={onClose}
                onMouseEnter={playHover}
                data-cursor="CLOSE"
                aria-label="Close navigation sidebar"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-[#ecebe7] transition hover:border-[#d9302a] hover:text-[#d9302a]"
              >
                <X className="h-4 w-4" />
              </button>

              <SoundEqualizer compact dark />
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );
}
