import { useEffect, useRef, useState } from "react";
import { useSound } from "@/context/SoundContext";

export function CustomCursor() {
  const { unlocked, unlockSound } = useSound();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("CLICK TO ENABLE SOUND");
  const [isPointerFine, setIsPointerFine] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [inNativeZone, setInNativeZone] = useState(false);
  const [flipLeft, setFlipLeft] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => {
      setIsPointerFine(mq.matches);
      if (mq.matches) {
        document.body.classList.add("has-custom-cursor");
      } else {
        document.body.classList.remove("has-custom-cursor");
      }
    };
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  useEffect(() => {
    if (unlocked && label === "CLICK TO ENABLE SOUND") {
      setLabel("");
    }
  }, [unlocked, label]);

  useEffect(() => {
    if (!isPointerFine) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setFlipLeft(mouseX > window.innerWidth - 190);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest("header, [data-native-cursor]")) {
        setInNativeZone(true);
        return;
      }
      setInNativeZone(false);

      const tagged = target?.closest<HTMLElement>("[data-cursor]");
      if (tagged) {
        setHovering(true);
        setLabel(tagged.dataset.cursor || "");
      } else if (target?.closest("a, button, input[type='range'], [role='button']")) {
        setHovering(true);
        setLabel(unlocked ? "" : "CLICK TO ENABLE SOUND");
      } else {
        setHovering(false);
        setLabel(unlocked ? "" : "CLICK TO ENABLE SOUND");
      }
    };

    const onFirstClick = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      // Do not race with the SoundEqualizer button's own onClick toggle
      if (target?.closest("[data-sound-toggle]")) return;
      unlockSound();
    };

    const loop = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("pointerdown", onFirstClick, { once: true });
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("pointerdown", onFirstClick);
      cancelAnimationFrame(raf);
    };
  }, [isPointerFine, unlockSound, unlocked]);

  if (!isPointerFine || inNativeZone) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] -ml-4 -mt-4 flex items-center"
      >
        <div
          className={`h-8 w-8 rounded-full border transition-all duration-200 ${
            hovering
              ? "scale-125 border-[#d9302a] bg-[#d9302a]/10"
              : "scale-100 border-[#1d1e22]/45"
          }`}
        />
        {label && (
          <span
            className={`whitespace-nowrap rounded-sm bg-[#1d1e22] px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#f6f5f2] shadow-md ${
              flipLeft ? "absolute right-10" : "ml-2.5"
            }`}
          >
            {label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[91] -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#d9302a]"
      />
    </>
  );
}
