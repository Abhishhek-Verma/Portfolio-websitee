import { useEffect, useState } from "react";
import { useSound } from "@/context/SoundContext";
import { PORTFOLIO_PROFILE } from "@/data/semaraData";
import { useHoverScramble } from "@/lib/scrambleText";

interface HeaderBarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenTalk: () => void;
  onNavigate: (hash: string) => void;
}

const NAV_ITEMS = [
  { label: "THE TRISHUL", href: "#trishul" },
  { label: "HISTORY", href: "#history" },
  { label: "WORK", href: "#work" },
  { label: "CONTACT", href: "#contact" },
];

export function TrishulEmblem({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill="#d9302a" />
      <path
        d="M18 7.5 L18 28.5 M11.5 11.5 C11.5 16.5 13.8 18.5 18 18.5 C22.2 18.5 24.5 16.5 24.5 11.5 M14.8 22.5 L21.2 22.5"
        fill="none"
        stroke="#f6f5f2"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SoundEqualizer({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const { enabled, toggleSound, playHover } = useSound();
  const durations = ["0.52s", "0.74s", "0.44s", "0.82s", "0.58s"];

  return (
    <button
      type="button"
      onClick={toggleSound}
      onMouseEnter={playHover}
      data-sound-toggle="true"
      aria-label={enabled ? "Mute Sitar instrumental and effects" : "Play Sitar instrumental and effects"}
      data-cursor={enabled ? "MUTE AUDIO" : "PLAY AUDIO"}
      className={`group flex items-center gap-2 rounded-md border px-2.5 py-2 transition ${
        dark
          ? "border-white/15 bg-white/5 text-[#ecebe7] hover:border-[#d9302a]"
          : "border-[#1d1e22]/15 bg-[#f6f5f2]/90 text-[#1d1e22] hover:border-[#d9302a]"
      }`}
    >
      <span className="flex h-3.5 items-end gap-[2.5px]">
        {durations.map((dur, idx) => (
          <i
            key={idx}
            className={`block w-[2px] rounded-full ${
              dark ? "bg-[#ecebe7]" : "bg-[#1d1e22]"
            } ${enabled ? "eq-bar bg-[#d9302a]" : "eq-bar--paused"}`}
            style={{
              height: "14px",
              animationDuration: dur,
              animationDelay: `${idx * 0.11}s`,
            }}
          />
        ))}
      </span>
      {!compact && (
        <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
          {enabled ? "SOUND ON" : "SOUND OFF"}
        </span>
      )}
    </button>
  );
}

function NavScrambleLink({
  label,
  href,
  onNavigate,
}: {
  label: string;
  href: string;
  onNavigate: (h: string) => void;
}) {
  const { playNavHover } = useSound();
  const { display, trigger } = useHoverScramble(label, 320);

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
      onMouseEnter={() => {
        trigger();
        playNavHover();
      }}
      className="group relative inline-flex items-center px-3 py-1.5 font-mono text-[11px] font-medium leading-none tracking-[0.16em] text-[#1d1e22] transition-colors duration-200 hover:text-white focus-visible:text-white"
    >
      {/* Skewed / cut rhombus orange-vermilion highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[#d9302a] to-[#ea580c] transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
        style={{
          clipPath: "polygon(7px 0%, 100% 0%, calc(100% - 7px) 100%, 0% 100%)",
        }}
      />
      <span className="relative z-10 whitespace-nowrap">{display}</span>
    </a>
  );
}

function LiveVersionStamp() {
  const { playHover } = useSound();
  const [stamp, setStamp] = useState(() => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    return `V_ ${now.getFullYear()}.${mm}`;
  });
  const { display, trigger } = useHoverScramble(stamp, 320);

  useEffect(() => {
    const updateStamp = () => {
      const now = new Date();
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      setStamp(`V_ ${now.getFullYear()}.${mm}`);
    };
    const id = window.setInterval(updateStamp, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span
      onMouseEnter={() => {
        trigger();
        playHover();
      }}
      className="hidden font-mono text-[10px] tracking-[0.22em] text-[#7a7d85] lg:inline"
    >
      {display}
    </span>
  );
}

export function HeaderBar({ sidebarOpen, onToggleSidebar, onOpenTalk, onNavigate }: HeaderBarProps) {
  const { playHover } = useSound();
  const talkScramble = useHoverScramble("LET'S TALK", 300);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-8 md:pt-5">
      <div className="mx-auto flex max-w-[1460px] items-center justify-between rounded-xl border border-[#1d1e22]/12 bg-[#ecebe7]/94 px-3 py-2.5 shadow-sm backdrop-blur-md md:px-5">
        {/* Left: Sidebar Toggle + Trishul Emblem + Name */}
        <div className="flex items-center gap-3 md:gap-4">
          <button
            type="button"
            onClick={onToggleSidebar}
            onMouseEnter={playHover}
            aria-expanded={sidebarOpen}
            aria-controls="menu"
            data-cursor={sidebarOpen ? "CLOSE INDEX" : "OPEN INDEX"}
            aria-label={sidebarOpen ? "Close navigation sidebar" : "Open navigation sidebar"}
            className="flex h-9 w-9 items-center justify-center rounded-sm text-[#1d1e22] transition hover:text-[#d9302a]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="3" y1="15" x2="15" y2="15" />
            </svg>
          </button>

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("#top");
            }}
            onMouseEnter={playHover}
            data-cursor="TOP"
            className="flex items-center gap-2.5"
            aria-label="Abhishek Verma Home"
          >
            <TrishulEmblem className="h-8 w-8 shrink-0" />
            <span className="whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#1d1e22] sm:text-[11px] sm:tracking-[0.18em]">
              ABHISHEK <span className="hidden min-[420px]:inline">VERMA</span>
            </span>
          </a>
        </div>

        {/* Center Auto-Dated Version */}
        <LiveVersionStamp />

        {/* Right: Hover-Decode Nav + CTA */}
        <div className="flex items-center gap-5 md:gap-7">
          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavScrambleLink
                key={item.href}
                label={item.label}
                href={item.href}
                onNavigate={onNavigate}
              />
            ))}
          </nav>

          <button
            type="button"
            onClick={onOpenTalk}
            onMouseEnter={() => {
              talkScramble.trigger();
              playHover();
            }}
            data-cursor="CONTACT"
            className="whitespace-nowrap rounded-md bg-[#1d1e22] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f6f5f2] transition hover:bg-[#d9302a]"
          >
            {talkScramble.display}
          </button>
        </div>
      </div>
    </header>
  );
}
