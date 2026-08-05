"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ChevronRight } from "lucide-react";
import Wordmark, { STEP } from "@/components/Wordmark";
import SectionMenu from "@/components/SectionMenu";
import SoundToggle from "@/components/SoundToggle";
import { musicWanted, prewarm, setEnabled, unlockSfx } from "@/lib/audio";

const HERO_SCALE = 2;

export default function Stage() {
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(prewarm, []);

  useGSAP(
    () => {
      const bar = header.current;
      if (!bar) return;

      const soft = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const box = bar.getBoundingClientRect();
      const drop = window.innerHeight / 2 - (box.top + box.height / 2);

      const assemble = soft ? 0.6 : 1.35;
      const step = soft ? 0.016 : 0.04;

      gsap.set(bar, { y: drop, scale: soft ? 1.5 : HERO_SCALE, opacity: 1 });

      gsap
        .timeline()
        .fromTo(
          ".wordmark__layer",
          {
            opacity: 0,
            x: (i: number) => (i + 1) * 9,
            y: (i: number) => (i + 1) * 9,
          },
          {
            opacity: 1,
            x: (i: number) => (i + 1) * STEP,
            y: (i: number) => (i + 1) * STEP,
            duration: assemble,
            ease: "expo.out",
            stagger: { each: step, from: "end" },
          },
        )
        .fromTo(
          ".wordmark__face",
          { opacity: 0, scale: soft ? 1 : 1.12 },
          { opacity: 1, scale: 1, duration: assemble * 0.85, ease: "expo.out" },
          0.2,
        )
        .fromTo(
          ".gate",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, ease: "expo.out" },
          "-=0.35",
        );
    },
    { scope: root },
  );

  const enter = () => {
    if (entered) return;
    setEntered(true);

    unlockSfx();
    if (musicWanted()) void setEnabled(true);

    const soft = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap
      .timeline()
      .to(".gate", {
        opacity: 0,
        y: -14,
        duration: soft ? 0.25 : 0.5,
        ease: "power2.in",
      })
      .to(
        header.current,
        {
          y: 0,
          scale: 1,
          duration: soft ? 0.6 : 1.6,
          ease: "power2.inOut",
          onComplete: () => setReady(true),
        },
        soft ? "-=0.1" : "-=0.3",
      )
      .fromTo(
        ".sound-toggle",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
        "-=0.25",
      );
  };

  return (
    <div ref={root}>
      <header className="page-header" ref={header}>
        <Wordmark />
      </header>

      <div className="gate" data-gone={entered || undefined}>
        <button className="gate__enter" type="button" onClick={enter}>
          Enter
          <ChevronRight size={22} strokeWidth={2.4} />
        </button>
      </div>

      <SoundToggle />

      <SectionMenu start={ready} />
    </div>
  );
}
