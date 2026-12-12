import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import { useSound } from "@/context/SoundContext";
import { PORTFOLIO_PROFILE } from "@/data/semaraData";
import { useHoverScramble } from "@/lib/scrambleText";
import { TrishulEmblem } from "./HeaderBar";

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const { playTransmit, playHover } = useSound();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const heading = useHoverScramble("Let's talk.", 360);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;

    setStatus("sending");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || "Portfolio Inquiry",
          message: message.trim(),
        }),
      });
      const data = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !data.success) {
        setStatus("error");
        setFeedback(data.message || "Please check all fields (message must be at least 10 characters).");
        return;
      }

      playTransmit();
      setStatus("sent");
      setFeedback(data.message || "Message received.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback(`Network error. Email directly: ${PORTFOLIO_PROFILE.email}`);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            className="fixed inset-0 bg-[#121316]/65 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            id="talk"
            aria-label="Contact Drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.42, ease: [0.2, 0.7, 0.1, 1] }}
            className="relative z-10 flex h-full w-full max-w-[600px] rounded-l-2xl bg-[#121316] text-[#ecebe7] shadow-2xl"
          >
            <div className="hidden w-14 flex-col items-center justify-between border-r border-white/10 py-8 sm:flex">
              <button
                type="button"
                onClick={onClose}
                onMouseEnter={playHover}
                data-cursor="CLOSE"
                aria-label="Close contact drawer"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#ecebe7] transition hover:border-[#d9302a] hover:text-[#d9302a]"
              >
                <X className="h-4 w-4" />
              </button>
              <TrishulEmblem className="h-6 w-6" />
            </div>

            <div data-lenis-prevent className="panel-scroll flex flex-1 flex-col justify-between overflow-y-auto overscroll-contain p-6 md:p-10">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7a7d85]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d9302a]" />
                    <span>WRITE</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#ecebe7] sm:hidden"
                    aria-label="Close contact drawer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h2
                  onMouseEnter={() => {
                    heading.trigger();
                    playHover();
                  }}
                  className="mt-3 font-sans text-4xl font-bold tracking-tight text-[#ecebe7] md:text-5xl"
                >
                  {heading.display}
                </h2>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                  <input
                    id="contact-website-hp"
                    name="website"
                    type="text"
                    aria-hidden="true"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                  />

                  <div className="grid gap-3 border-b border-white/15 pb-3 sm:grid-cols-12 sm:items-center">
                    <label htmlFor="contact-name" className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a7d85] sm:col-span-3">
                      <span className="mr-1.5 text-[#d9302a]">•</span>NAME
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="bg-transparent text-sm text-[#ecebe7] outline-none placeholder:text-[#7a7d85] sm:col-span-9"
                    />
                  </div>

                  <div className="grid gap-3 border-b border-white/15 pb-3 sm:grid-cols-12 sm:items-center">
                    <label htmlFor="contact-email" className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a7d85] sm:col-span-3">
                      <span className="mr-1.5 text-[#d9302a]">•</span>EMAIL
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="bg-transparent text-sm text-[#ecebe7] outline-none placeholder:text-[#7a7d85] sm:col-span-9"
                    />
                  </div>

                  <div className="grid gap-3 border-b border-white/15 pb-3 sm:grid-cols-12 sm:items-center">
                    <label htmlFor="contact-subject" className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a7d85] sm:col-span-3">
                      <span className="mr-1.5 text-[#d9302a]">•</span>TOPIC
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      minLength={2}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Role, system, or hello"
                      className="bg-transparent text-sm text-[#ecebe7] outline-none placeholder:text-[#7a7d85] sm:col-span-9"
                    />
                  </div>

                  <div className="grid gap-3 border-b border-white/15 pb-4 sm:grid-cols-12">
                    <label htmlFor="contact-message" className="pt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a7d85] sm:col-span-3">
                      <span className="mr-1.5 text-[#d9302a]">•</span>MESSAGE
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="A project, a role, or just hello"
                      className="resize-none bg-transparent text-sm text-[#ecebe7] outline-none placeholder:text-[#7a7d85] sm:col-span-9"
                    />
                  </div>

                  {feedback && (
                    <div
                      className={`flex items-center gap-2 rounded-md border px-3 py-2.5 font-mono text-xs ${
                        status === "sent"
                          ? "border-[#b98b45] bg-[#b98b45]/15 text-[#ecebe7]"
                          : "border-[#d9302a] bg-[#d9302a]/15 text-[#f0643a]"
                      }`}
                    >
                      {status === "sent" && <CheckCircle2 className="h-4 w-4 text-[#b98b45]" />}
                      <span>{feedback}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    onMouseEnter={playHover}
                    className="w-full rounded-md bg-[#ecebe7] py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#121316] transition hover:bg-[#d9302a] hover:text-[#f6f5f2] disabled:opacity-60"
                  >
                    {status === "sending" ? "SENDING..." : status === "sent" ? "SENT" : "SEND"}
                  </button>
                </form>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a7d85]">
                USED ONLY TO REPLY TO YOU · DIRECT:{" "}
                <a href={`mailto:${PORTFOLIO_PROFILE.email}`} className="text-[#ecebe7] hover:text-[#d9302a]">
                  {PORTFOLIO_PROFILE.email}
                </a>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
