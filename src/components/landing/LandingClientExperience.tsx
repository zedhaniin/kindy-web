"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { LandingFeatureBento } from "@/components/landing/LandingFeatureBento";
import { LandingHero } from "@/components/landing/LandingHero";
import {
  LandingAboutSections,
  LandingClosingAndFaq,
} from "@/components/landing/LandingInfoSections";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import type { MoodType } from "@/db/schema";

export interface LandingHabitItem {
  id: string;
  title: string;
  done: boolean;
  bg: string;
}

export interface LandingTaskItem {
  id: string;
  title: string;
  done: boolean;
}

const INITIAL_HABITS: LandingHabitItem[] = [
  {
    id: "h1",
    title: "Minum air bangun tidur",
    done: true,
    bg: "bg-[#C6E8F8]",
  },
  {
    id: "h2",
    title: "Makan siang teratur",
    done: true,
    bg: "bg-[#FEE88C]",
  },
  {
    id: "h3",
    title: "Gerak santai 10 menit",
    done: false,
    bg: "bg-[#C6E8D6]",
  },
  {
    id: "h4",
    title: "Kurangi layar sebelum tidur",
    done: false,
    bg: "bg-[#FBF7F0]",
  },
];

const INITIAL_TASKS: LandingTaskItem[] = [
  { id: "t1", title: "Berdoa & cek habit pagi", done: true },
  { id: "t2", title: "Fokus belajar 15 menit", done: false },
  { id: "t3", title: "Beresin meja sebelum istirahat", done: false },
];

export function LandingClientExperience({
  isLoggedIn,
}: {
  isLoggedIn: boolean;
}) {
  // Cross-section synced state
  const [sharedMood, setSharedMood] = useState<MoodType>("happy");

  const [habits, setHabits] = useState<LandingHabitItem[]>(INITIAL_HABITS);
  const [waterGlasses, setWaterGlasses] = useState(5);
  const [tasks, setTasks] = useState<LandingTaskItem[]>(INITIAL_TASKS);
  const [focusSec, setFocusSec] = useState(15 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  // Active carousel slide (0..6)
  const [carouselSlide, setCarouselSlide] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: true,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Hero 3-Screen parallax drift on scroll
      gsap.to("[data-gsap-hero-screens]", {
        y: -26,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-gsap-hero-band]",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Hero Butter Chips reveal
      gsap.from("[data-gsap-chips-band] > *", {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-gsap-chips-band]",
          start: "top 85%",
          once: true,
        },
      });

      // Carousel section transition
      gsap.from("[data-gsap-carousel-head]", {
        y: 30,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#carousel-fitur",
          start: "top 84%",
          once: true,
        },
      });

      gsap.from("[data-gsap-carousel-stage]", {
        y: 44,
        scale: 0.95,
        opacity: 0,
        duration: 0.8,
        delay: 0.08,
        ease: "back.out(1.2)",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#carousel-fitur",
          start: "top 82%",
          once: true,
        },
      });

      // Giant Sky-Blue Kindy Mascot Dome section wipe & parallax pills
      gsap.from("[data-gsap-sky-dome]", {
        y: 42,
        ease: "none",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#cerita",
          start: "top 95%",
          end: "top 38%",
          scrub: 0.7,
        },
      });

      gsap.from("[data-gsap-dome-item]", {
        y: 28,
        scale: 0.93,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "back.out(1.45)",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#cerita",
          start: "top 78%",
          once: true,
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-gsap-dome-pill]").forEach((pill, i) => {
        // Continuous gentle sine bobbing + soft rotation
        gsap.to(pill, {
          y: i % 2 === 0 ? -10 : 10,
          rotation: i % 2 === 0 ? 3.5 : -3.5,
          duration: 2.3 + i * 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // Subtle scroll drift layered via wrapper/x
        gsap.to(pill, {
          x: i % 2 === 0 ? -14 : 14,
          ease: "none",
          scrollTrigger: {
            trigger: "#cerita",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.75,
          },
        });
      });

      // Editorial Story reveal + metric counters
      gsap.from("[data-gsap-editorial-item]", {
        y: 30,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-gsap-editorial]",
          start: "top 84%",
          once: true,
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-gsap-stat]").forEach((stat) => {
        const target = Number(stat.dataset.target ?? "0");
        const counter = { val: 0 };
        gsap.fromTo(
          counter,
          { val: 0 },
          {
            val: target,
            duration: 1.0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: "[data-gsap-stats-strip]",
              start: "top 86%",
              once: true,
            },
            onUpdate: () => {
              stat.textContent = String(Math.round(counter.val));
            },
          }
        );
      });

      // FAQ section reveal
      gsap.from("[data-gsap-faq-item]", {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "#faq",
          start: "top 84%",
          once: true,
        },
      });

      // Closing Giant Butter Smile Dome rise & stagger
      gsap.from("[data-gsap-footer-dome]", {
        y: 44,
        ease: "none",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-gsap-footer]",
          start: "top 95%",
          end: "top 52%",
          scrub: 0.7,
        },
      });

      gsap.from("[data-gsap-footer-item]", {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-gsap-footer]",
          start: "top 80%",
          once: true,
        },
      });
    }, rootRef);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 160);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!focusRunning) return;
    const t = window.setInterval(() => {
      setFocusSec((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          return 15 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [focusRunning]);

  const handleSelectMood = useCallback((mood: MoodType) => {
    setSharedMood(mood);
  }, []);

  const handleToggleHabit = useCallback((id: string) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h))
    );
  }, []);

  const handleAdjustWater = useCallback((delta = 1) => {
    setWaterGlasses((prev) => Math.max(0, Math.min(8, prev + delta)));
  }, []);

  const handleToggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }, []);

  const handleJumpToSlide = useCallback((slideIndex: number) => {
    setCarouselSlide(slideIndex);
    if (lenisRef.current) {
      lenisRef.current.scrollTo("#carousel-fitur", {
        offset: -12,
        duration: 1.0,
      });
      return;
    }
    const el = document.getElementById("carousel-fitur");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleScrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.05 });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div
      ref={rootRef}
      id="top"
      className="kindy-light-lock relative min-h-screen w-full overflow-x-clip bg-[#FBF7F0] text-[#0F2033]"
      style={{ backgroundImage: "none" }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:border-2 focus:border-[#0F2033] focus:bg-[#FEE88C] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#0F2033]"
      >
        Lewati ke konten utama
      </a>

      <LandingNavbar isLoggedIn={isLoggedIn} onScrollToTop={handleScrollToTop} />

      <main id="main-content">
        <LandingHero
          isLoggedIn={isLoggedIn}
          sharedMood={sharedMood}
          waterGlasses={waterGlasses}
          focusSec={focusSec}
          onJumpToSlide={handleJumpToSlide}
        />

        <LandingFeatureBento
          activeSlide={carouselSlide}
          onChangeSlide={setCarouselSlide}
          sharedMood={sharedMood}
          habits={habits}
          waterGlasses={waterGlasses}
          tasks={tasks}
          focusSec={focusSec}
          focusRunning={focusRunning}
          onSelectMood={handleSelectMood}
          onToggleHabit={handleToggleHabit}
          onAdjustWater={handleAdjustWater}
          onToggleTask={handleToggleTask}
          onToggleFocus={() => setFocusRunning((r) => !r)}
          onResetFocus={() => {
            setFocusRunning(false);
            setFocusSec(15 * 60);
          }}
        />

        <LandingAboutSections sharedMood={sharedMood} />

        <LandingClosingAndFaq
          isLoggedIn={isLoggedIn}
          sharedMood={sharedMood}
        />
      </main>
    </div>
  );
}
