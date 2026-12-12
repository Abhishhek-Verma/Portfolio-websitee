import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useScrambleText } from "@/lib/scrambleText";
import { preloadTrishulModel, subscribeTrishulProgress } from "@/lib/trishulLoader";

export function Preloader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const titleText = useScrambleText("ABHISHEK VERMA // PORTFOLIO", true, 700);

  useEffect(() => {
    let done = false;
    const minWaitDone = { value: false };
    const modelDone = { value: false };

    const tryFinish = () => {
      if (done) return;
      if (minWaitDone.value && modelDone.value) {
        done = true;
        setProgress(100);
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 220);
      }
    };

    const unsub = subscribeTrishulProgress((pct) => {
      setProgress((prev) => Math.max(prev, Math.round(pct * 0.9 + (minWaitDone.value ? 10 : 0))));
    });

    // Preload real 37MB Trishul GLB completely during preloader so 3D view is instant & smooth
    preloadTrishulModel()
      .then(() => {
        modelDone.value = true;
        tryFinish();
      })
      .catch(() => {
        modelDone.value = true;
        tryFinish();
      });

    const timer = window.setTimeout(() => {
      minWaitDone.value = true;
      tryFinish();
    }, 900);

    // Safety cap at 6s in case of slow network
    const safety = window.setTimeout(() => {
      modelDone.value = true;
      minWaitDone.value = true;
      tryFinish();
    }, 6000);

    return () => {
      unsub();
      window.clearTimeout(timer);
      window.clearTimeout(safety);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#ecebe7] px-6 text-[#1d1e22]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.2, 0.7, 0.1, 1] } }}
        >
          <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-[#d9302a] text-[#f6f5f2] shadow-lg">
            <svg viewBox="0 0 36 36" className="h-10 w-10">
              <path
                d="M18 6 L18 30 M11 10 C11 16 13.5 18.5 18 18.5 C22.5 18.5 25 16 25 10 M14.5 23 L21.5 23"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-[#7a7d85]">
              <span>{titleText}</span>
              <span className="font-semibold text-[#d9302a]">{String(progress).padStart(3, "0")}%</span>
            </div>

            <div className="h-[2px] w-full overflow-hidden bg-[#1d1e22]/15">
              <div
                className="h-full bg-[#d9302a] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7a7d85]">
              {progress < 100
                ? "Loading 3D Trishul & Piano Audio..."
                : "Observatory Ready."}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
