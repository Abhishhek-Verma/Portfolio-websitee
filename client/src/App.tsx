import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SoundProvider, useSound } from "@/context/SoundContext";
import { Preloader } from "@/components/semara/Preloader";
import { PageFrame } from "@/components/semara/PageFrame";
import { CustomCursor } from "@/components/semara/CustomCursor";
import { HeaderBar } from "@/components/semara/HeaderBar";
import { SidebarMenu } from "@/components/semara/SidebarMenu";
import { ContactDrawer } from "@/components/semara/ContactDrawer";
import { HeroSection } from "@/components/semara/HeroSection";
import { TrishulSection } from "@/components/semara/TrishulSection";
import { ChronicleSection } from "@/components/semara/ChronicleSection";
import { WorkSection } from "@/components/semara/WorkSection";
import { FooterSection } from "@/components/semara/FooterSection";
import { RishiGuide } from "@/components/semara/RishiGuide";

gsap.registerPlugin(ScrollTrigger);

function PortfolioShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [talkOpen, setTalkOpen] = useState(false);
  const [booted, setBooted] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const { playMenuOpen, playMenuClose } = useSound();

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.config({ force3D: true });
    ScrollTrigger.config({ ignoreMobileResize: true });

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (booted) {
      ScrollTrigger.refresh();
    }
  }, [booted]);

  // Pause Lenis background scroll & support Escape closing when Sidebar or Contact drawer is open
  useEffect(() => {
    const anyDrawerOpen = sidebarOpen || talkOpen;
    if (anyDrawerOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }

    if (!anyDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (sidebarOpen) {
          setSidebarOpen(false);
          playMenuClose();
        }
        if (talkOpen) {
          setTalkOpen(false);
          playMenuClose();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playMenuClose, sidebarOpen, talkOpen]);

  const navigateTo = useCallback((hash: string) => {
    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      if (next) playMenuOpen();
      else playMenuClose();
      return next;
    });
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
    playMenuClose();
  };

  const openTalk = () => {
    setTalkOpen(true);
    playMenuOpen();
  };

  const closeTalk = () => {
    setTalkOpen(false);
    playMenuClose();
  };

  return (
    <div className="min-h-screen bg-[#ecebe7] text-[#1d1e22]">
      <Preloader onComplete={() => setBooted(true)} />
      <PageFrame />
      <CustomCursor />

      <HeaderBar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        onOpenTalk={openTalk}
        onNavigate={navigateTo}
      />

      <SidebarMenu
        open={sidebarOpen}
        onClose={closeSidebar}
        onNavigate={navigateTo}
        onOpenTalk={openTalk}
      />

      <ContactDrawer open={talkOpen} onClose={closeTalk} />

      <main>
        <HeroSection onNavigate={navigateTo} onOpenTalk={openTalk} />
        <TrishulSection onSkip={() => navigateTo("#history")} />
        <ChronicleSection />
        <WorkSection />
      </main>

      <FooterSection onOpenTalk={openTalk} onNavigate={navigateTo} />
      <RishiGuide />
    </div>
  );
}

export default function App() {
  return (
    <SoundProvider>
      <PortfolioShell />
    </SoundProvider>
  );
}
