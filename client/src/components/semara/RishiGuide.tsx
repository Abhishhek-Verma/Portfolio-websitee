import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { useSound } from "@/context/SoundContext";

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

const QUICK_PROMPTS = [
  "What has he built?",
  "His stack?",
  "Welwart internship?",
  "How do I reach him?",
];

const LINK_REGEX =
  /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|(?:https?:\/\/)?(?:github\.com|linkedin\.com)\/[^\s)]+)/gi;

function renderLinkedText(text: string) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  LINK_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = LINK_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start));
    }

    const clean = raw.replace(/[.,;!?]+$/, "");
    const trailing = raw.slice(clean.length);
    const isEmail = clean.includes("@");
    const href = isEmail
      ? `mailto:${clean}`
      : clean.startsWith("http")
        ? clean
        : `https://${clean}`;

    parts.push(
      <a
        key={`${start}-${clean}`}
        href={href}
        target={isEmail ? undefined : "_blank"}
        rel={isEmail ? undefined : "noopener noreferrer"}
        data-cursor={isEmail ? "MAIL" : "OPEN LINK"}
        className="font-medium text-[#d9302a] underline decoration-[#d9302a]/45 underline-offset-2 transition hover:text-[#121316]"
      >
        {clean}
      </a>,
    );

    if (trailing) parts.push(trailing);
    lastIndex = start + raw.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function RishiGuide() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: "assistant",
      text: "Welcome, traveler. You are visiting Abhishek Verma's engineering portfolio. Ask me about the systems he has built, his stack, or how to reach him.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const { playHover, playTransmit } = useSound();

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [turns, loading, open]);

  const askRishi = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setTurns((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await res.json()) as { reply?: string };
      playTransmit();
      setTurns((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || "The archive is quiet right now.",
        },
      ]);
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Signal interrupted. Write directly to abhishekatkiet@gmail.com.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-3 right-4 z-40 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="The Rishi Assistant"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="mb-2 flex w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-[#1d1e22]/20 bg-[#f6f5f2]/95 text-[#1d1e22] shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-[#1d1e22]/12 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#d9302a]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em]">
                  THE RISHI
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Rishi dialog"
                className="flex h-6 w-6 items-center justify-center rounded-sm bg-[#121316] text-[#ecebe7] transition hover:bg-[#d9302a]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Scrollable Chat History isolated from Lenis with visible slim scrollbar */}
            <div
              data-lenis-prevent
              className="panel-scroll max-h-72 space-y-3 overflow-y-auto overscroll-contain p-4 pr-3 text-xs leading-relaxed"
            >
              {turns.map((turn, idx) => (
                <div
                  key={idx}
                  className={`whitespace-pre-line rounded-lg px-3.5 py-2.5 ${
                    turn.role === "user"
                      ? "ml-8 bg-[#121316] text-[#ecebe7]"
                      : "mr-2 border border-[#1d1e22]/12 bg-[#ecebe7] text-[#1d1e22]"
                  }`}
                >
                  {turn.role === "assistant" ? renderLinkedText(turn.text) : turn.text}
                </div>
              ))}
              {loading && (
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d9302a]">
                  CONSULTING ARCHIVES...
                </p>
              )}
              <div ref={endRef} />
            </div>

            <div className="grid grid-cols-2 gap-1.5 border-t border-[#1d1e22]/10 px-4 py-2.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void askRishi(q)}
                  className="rounded-md border border-[#1d1e22]/15 bg-[#ecebe7] px-2.5 py-1.5 text-left font-sans text-[11px] font-medium text-[#1d1e22] transition hover:border-[#d9302a] hover:text-[#d9302a]"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askRishi(input);
              }}
              className="flex items-center gap-2 border-t border-[#1d1e22]/12 bg-[#f6f5f2] px-3 py-2.5"
            >
              <input
                id="rishi-guide-input"
                name="rishiQuery"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Abhishek..."
                className="flex-1 bg-transparent text-xs text-[#1d1e22] outline-none placeholder:text-[#7a7d85]"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Ask Rishi"
                className="flex h-7 w-7 items-center justify-center rounded-sm bg-[#121316] text-[#ecebe7] transition hover:bg-[#d9302a]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          playHover();
        }}
        onMouseEnter={playHover}
        data-cursor="ASK THE RISHI"
        aria-label="Open The Rishi guide"
        className="group relative flex items-end gap-2 transition-transform duration-300 hover:-translate-y-1"
      >
        <span className="mb-3 hidden rounded-sm bg-[#121316] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#ecebe7] shadow-md sm:inline">
          {open ? "CLOSE" : "THE RISHI"}
        </span>
        <div className="h-20 w-20 overflow-hidden rounded-full border border-[#1d1e22]/15 bg-[#ecebe7] p-0.5 shadow-lg md:h-24 md:w-24">
          <img
            src="/assets/rishi-sage.jpg"
            alt="The Rishi companion"
            className="h-full w-full scale-110 object-cover object-top mix-blend-multiply"
          />
        </div>
      </button>
    </div>
  );
}
