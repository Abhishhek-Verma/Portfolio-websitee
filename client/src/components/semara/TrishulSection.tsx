import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TRISHUL_PARTS } from "@/data/semaraData";
import { useSound } from "@/context/SoundContext";
import { useHoverScramble } from "@/lib/scrambleText";
import {
  enhanceTrishulMaterials,
  preloadTrishulModel,
  subscribeTrishulProgress,
} from "@/lib/trishulLoader";

gsap.registerPlugin(ScrollTrigger);

interface TrishulSectionProps {
  onSkip: () => void;
}

export function TrishulSection({ onSkip }: TrishulSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const calloutPinRef = useRef<HTMLDivElement>(null);
  const anchorsRef = useRef<THREE.Vector3[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadPct, setLoadPct] = useState<number>(0);
  const [modelReady, setModelReady] = useState(false);
  const activeIndexRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const { playBowlChime, playHover } = useSound();
  const titleHover = useHoverScramble("What I Build", 360);

  const selectPart = (idx: number) => {
    setActiveIndex(idx);
    activeIndexRef.current = idx;
    playBowlChime();
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          const nextIdx = Math.min(
            TRISHUL_PARTS.length - 1,
            Math.floor(self.progress * TRISHUL_PARTS.length),
          );
          if (nextIdx !== activeIndexRef.current) {
            activeIndexRef.current = nextIdx;
            setActiveIndex(nextIdx);
          }
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const scene = new THREE.Scene();
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(
      34,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      100,
    );
    camera.position.set(0, 0, 8.6);

    const ambient = new THREE.AmbientLight(0xffffff, 1.25);
    const keyLight = new THREE.DirectionalLight(0xfff7ec, 2.8);
    keyLight.position.set(4, 5, 6);
    const frontSpecular = new THREE.DirectionalLight(0xfffaf2, 2.2);
    frontSpecular.position.set(-2.5, 3.5, 7);
    const bladeRimLight = new THREE.SpotLight(0xffffff, 16, 22, Math.PI / 4, 0.5);
    bladeRimLight.position.set(-4.5, 2.5, 5);
    const warmAccent = new THREE.PointLight(0xd9302a, 3.4, 16);
    warmAccent.position.set(3, -3, 3);
    scene.add(ambient, keyLight, frontSpecular, bladeRimLight, warmAccent);

    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    const unsub = subscribeTrishulProgress((pct) => setLoadPct(pct));

    let mounted = true;
    preloadTrishulModel()
      .then((gltf) => {
        if (!mounted) return;
        const model = gltf.scene.clone(true);
        enhanceTrishulMaterials(model);

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.01);
        model.scale.setScalar(7.2 / maxDim);

        // Center AFTER scaling so orientWrapper sits cleanly at (0, 0, 0)
        const scaledBox = new THREE.Box3().setFromObject(model);
        model.position.sub(scaledBox.getCenter(new THREE.Vector3()));

        const orientWrapper = new THREE.Group();
        orientWrapper.add(model);
        if (size.z >= size.x && size.z >= size.y) {
          orientWrapper.rotation.y = Math.PI / 2;
        } else if (size.y >= size.x && size.y >= size.z) {
          orientWrapper.rotation.z = Math.PI / 2;
        }

        pivotGroup.add(orientWrapper);
        orientWrapper.updateMatrixWorld(true);
        const wBox = new THREE.Box3().setFromObject(orientWrapper);
        const wSize = wBox.getSize(new THREE.Vector3());
        // Exact 3D local anchors for the 4 Engineering Pillars along the Trishul
        anchorsRef.current = [
          new THREE.Vector3(wBox.min.x + wSize.x * 0.10, wBox.max.y * 0.38, 0), // 01 Full-Stack & APIs (upper prong)
          new THREE.Vector3(wBox.min.x + wSize.x * 0.03, 0, 0),                 // 02 Distributed Systems & Data (center spear)
          new THREE.Vector3(wBox.min.x + wSize.x * 0.30, 0, 0),                 // 03 Applied AI & RAG (Damaru)
          new THREE.Vector3(wBox.min.x + wSize.x * 0.78, 0, 0),                 // 04 Cloud, DevOps & Monitoring (shaft)
        ];
        setLoadPct(100);
        setModelReady(true);
      })
      .catch(() => {
        if (mounted) setModelReady(true);
      });

    let targetRotX = 0.26;
    let targetRotY = 0.22;
    let targetRotZ = -0.52;
    let targetCursorX = 0;
    let targetCursorY = 0;
    let targetCursorZ = 0;

    const onMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;

      targetRotY = 0.22 + nx * 1.35;
      targetRotX = 0.26 + ny * 0.9;
      targetRotZ = -0.52 + nx * -0.16;
      targetCursorX = nx * 0.65;
      targetCursorY = ny * -0.35;
      // Subtle 3D Z-depth lift so the Trishul comes toward the viewer as cursor approaches center
      targetCursorZ = Math.max(-0.15, 0.6 - Math.hypot(nx, ny) * 0.85);
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const onResize = () => {
      if (!renderer || !host) return;
      camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const startTime = performance.now();
    let prevTime = startTime;
    let isInView = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = entry?.isIntersecting ?? true;
      },
      { rootMargin: "250px 0px" },
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      if (!isInView) {
        prevTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
      prevTime = now;
      const t = (now - startTime) * 0.001;
      const p = scrollProgressRef.current;
      const damp = 1 - Math.exp(-6.5 * dt);

      // Smooth 3D cursor orbit + Z-depth pop-out + scroll glide
      const targetX = 0.35 - p * 0.7 + targetCursorX;
      pivotGroup.position.x += (targetX - pivotGroup.position.x) * damp;
      pivotGroup.position.y += (targetCursorY + Math.sin(t * 1.1) * 0.06 - pivotGroup.position.y) * damp;
      pivotGroup.position.z += (targetCursorZ - pivotGroup.position.z) * damp;

      pivotGroup.rotation.x += (targetRotX + Math.sin(t * 0.7) * 0.04 - pivotGroup.rotation.x) * damp;
      pivotGroup.rotation.y += (targetRotY - p * 0.45 - pivotGroup.rotation.y) * damp;
      pivotGroup.rotation.z += (targetRotZ - pivotGroup.rotation.z) * damp;

      renderer?.render(scene, camera);

      const anchor = anchorsRef.current[activeIndexRef.current];
      const pinEl = calloutPinRef.current;
      if (anchor && pinEl) {
        pivotGroup.updateMatrixWorld();
        const proj = anchor.clone().applyMatrix4(pivotGroup.matrixWorld).project(camera);
        const xPct = Math.max(8, Math.min(84, (proj.x * 0.5 + 0.5) * 100));
        const yPct = Math.max(22, Math.min(86, (-proj.y * 0.5 + 0.5) * 100));
        pinEl.style.left = `${xPct.toFixed(2)}%`;
        pinEl.style.top = `${yPct.toFixed(2)}%`;
      }
    };

    raf = requestAnimationFrame(animate);

    return () => {
      mounted = false;
      unsub();
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
      envTex.dispose();
      pmrem.dispose();
      renderer?.dispose();
      if (renderer && host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const current = TRISHUL_PARTS[activeIndex];

  return (
    <section
      id="trishul"
      ref={sectionRef}
      className="relative min-h-[190vh] border-t border-[#1d1e22]/15 bg-[#ecebe7] text-[#1d1e22]"
    >
      {/* Warm Ivory Spotlight Backdrop so Forged Dark Prongs & Rosewood Shaft Pop Clearly */}
      <div className="sticky top-0 flex min-h-screen w-full flex-col justify-between overflow-hidden px-6 pb-20 pt-24 md:px-12 md:pb-20 md:pt-28">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 52%, rgba(255, 255, 255, 0.85) 0%, rgba(236, 235, 231, 0.2) 55%, rgba(224, 221, 214, 0.45) 100%)",
          }}
        />

        {/* Subtle Flowing Vermilion & Gold Ink Waves */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-50">
          <svg viewBox="0 0 800 420" className="h-[60vh] w-[85vw] max-w-4xl">
            <path
              d="M60,260 C180,140 310,330 430,210 C550,90 660,280 750,180"
              fill="none"
              stroke="rgba(217, 48, 42, 0.14)"
              strokeWidth="44"
              strokeLinecap="round"
            />
            <path
              d="M90,180 C210,300 340,110 470,230 C590,340 690,150 760,230"
              fill="none"
              stroke="rgba(185, 139, 69, 0.18)"
              strokeWidth="22"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Clear Centered Outline TRISHUL Watermark */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[13vh] flex justify-center overflow-hidden px-4">
          <span
            className="select-none font-display text-[13vw] font-extrabold leading-none tracking-[0.04em]"
            style={{
              color: "rgba(29, 30, 34, 0.045)",
              WebkitTextStroke: "1.5px rgba(29, 30, 34, 0.16)",
            }}
          >
            TRISHUL
          </span>
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] gap-6 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <h2
              onMouseEnter={() => {
                titleHover.trigger();
                playHover();
              }}
              className="font-sans text-4xl font-bold tracking-tight text-[#1d1e22] md:text-5xl"
            >
              {titleHover.display}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#7a7d85]">
              Four core engineering pillars—from frontend and APIs to distributed data, applied AI, and cloud operations.
            </p>
          </div>

          <div className="md:col-span-7 md:flex md:justify-end">
            <div className="w-full max-w-md rounded-xl border border-[#1d1e22]/15 bg-[#f6f5f2]/95 p-5 shadow-lg backdrop-blur-md">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                <span className="font-semibold text-[#d9302a]">PILLAR {current.code} / 04</span>
                <span className="font-semibold text-[#b98b45]">{current.telemetry}</span>
              </div>
              <h3 className="mt-2 font-sans text-2xl font-bold text-[#1d1e22]">
                {current.name}
              </h3>
              <p className="font-serif text-base italic text-[#7a7d85]">
                {current.subtitle}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#1d1e22]/85 md:text-sm">
                {current.description}
              </p>
            </div>
          </div>
        </div>

        {/* High-Contrast 3D Trishul Stage */}
        <div className="relative z-10 my-auto h-[48vh] min-h-[340px] w-full">
          <div ref={canvasHostRef} className="h-full w-full" />

          {!modelReady && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="rounded-md border border-[#1d1e22]/20 bg-[#f6f5f2]/95 px-4 py-2 font-mono text-xs tracking-[0.2em] text-[#1d1e22] shadow-sm">
                LOADING 3D TRISHUL · {loadPct}%
              </div>
            </div>
          )}

          <div
            ref={calloutPinRef}
            className="pointer-events-none absolute hidden sm:block"
            style={{ left: current.calloutPos.x, top: current.calloutPos.y }}
          >
            <div className="relative -translate-x-1/2 -translate-y-1/2">
              {/* Badge + leader stem positioned cleanly ABOVE the Trishul so it never blocks the 3D view */}
              <div className="absolute bottom-full left-1/2 mb-1 flex -translate-x-1/2 flex-col items-center">
                <span className="whitespace-nowrap rounded-sm border border-[#1d1e22]/20 bg-[#121316]/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f6f5f2] shadow-md">
                  {current.code} · {current.name}
                </span>
                <span className="h-7 w-[1.5px] bg-[#d9302a]/80" />
              </div>
              <span className="relative flex h-4 w-4 items-center justify-center">
                <span className="callout-ping absolute inline-flex h-full w-full rounded-full bg-[#d9302a]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#d9302a]" />
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Segment Controls (pb-20 keeps them cleanly ABOVE fixed bottom-left Equalizer & FPS HUD) */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-[#1d1e22]/15 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {TRISHUL_PARTS.map((part, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => selectPart(idx)}
                  onMouseEnter={playHover}
                  data-cursor={`LOCK ${part.code}`}
                  className={`rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                    active
                      ? "bg-[#d9302a] font-semibold text-[#f6f5f2] shadow-sm"
                      : "border border-[#1d1e22]/20 bg-[#f6f5f2] text-[#1d1e22] hover:border-[#d9302a] hover:text-[#d9302a]"
                  }`}
                >
                  {part.code} · {part.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onSkip}
            onMouseEnter={playHover}
            data-cursor="SKIP"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1d1e22] transition hover:text-[#d9302a]"
          >
            SKIP ▸
          </button>
        </div>
      </div>
    </section>
  );
}
