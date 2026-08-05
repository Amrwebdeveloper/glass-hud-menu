"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useViewport } from "@/lib/viewport";
import { playHover } from "@/lib/audio";
import type { MarkId } from "@/components/three/CardMarks";

const CardScene = dynamic(
  () => import("@/components/three/CardMarks").then((m) => m.CardScene),
  { ssr: false },
);
const SceneCanvas = dynamic(
  () => import("@/components/three/CardMarks").then((m) => m.SceneCanvas),
  { ssr: false },
);

type Section = {
  id: string;
  title: string;
  sub: string;
  tagline: string;
  mark: MarkId;
  accent: string;
};

const TURQUOISE = "#3dfce0";
const YELLOW = "#f9fc3d";
const BLUE = "#7ee0ff";
const MAGENTA = "#fd3db5";
const VIOLET = "#9a6cff";

const SECTIONS: Section[] = [
  {
    id: "services",
    title: "Services",
    sub: "8 capabilities",
    tagline: "Everything an AI-first company should master.",
    mark: "crystal",
    accent: TURQUOISE,
  },
  {
    id: "products",
    title: "Products",
    sub: "4 products",
    tagline: "Built in-house, battle-tested in production.",
    mark: "stack",
    accent: YELLOW,
  },
  {
    id: "network",
    title: "Network",
    sub: "4 platforms",
    tagline: "Platforms we own and operate.",
    mark: "globe",
    accent: BLUE,
  },
  {
    id: "studios",
    title: "Studios",
    sub: "4 areas",
    tagline: "Where engineering meets play.",
    mark: "island",
    accent: MAGENTA,
  },
  {
    id: "contact",
    title: "Contact",
    sub: "Start a project",
    tagline: "Let's build something intelligent.",
    mark: "plane",
    accent: VIOLET,
  },
];

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;

const EASE = 0.14;
const MIN_THUMB = 56;

export default function SectionMenu({ start = true }: { start?: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  const target = useRef(0);
  const position = useRef(0);
  const nativeScroll = useRef(false);
  const painted = useRef(-1);

  const { width } = useViewport();
  const [live, setLive] = useState(false);

  const paintThumb = useCallback(() => {
    const view = viewRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!view || !track || !thumb) return;

    const max = view.scrollWidth - view.clientWidth;
    const trackWidth = track.clientWidth;

    if (max <= 1) {
      track.dataset.inert = "true";
      thumb.style.width = `${trackWidth}px`;
      thumb.style.transform = "translate3d(0,0,0)";
      return;
    }

    track.dataset.inert = "false";
    const thumbWidth = Math.max(
      trackWidth * (view.clientWidth / view.scrollWidth),
      MIN_THUMB,
    );
    const progress = view.scrollLeft / max;
    thumb.style.width = `${thumbWidth}px`;
    thumb.style.transform = `translate3d(${progress * (trackWidth - thumbWidth)}px,0,0)`;
    thumb.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const view = viewRef.current;
      if (view) {
        if (nativeScroll.current) {
          target.current = view.scrollLeft;
          position.current = view.scrollLeft;
        } else {
          const gap = target.current - position.current;
          if (Math.abs(gap) > 0.25) {
            position.current += gap * EASE;
            view.scrollLeft = position.current;
          } else if (gap !== 0) {
            position.current = target.current;
            view.scrollLeft = position.current;
          }
        }
        if (view.scrollLeft !== painted.current) {
          painted.current = view.scrollLeft;
          paintThumb();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paintThumb]);

  useEffect(() => {
    painted.current = -1;
    paintThumb();
  }, [width, paintThumb]);

  const maxScroll = () => {
    const view = viewRef.current;
    return view ? Math.max(view.scrollWidth - view.clientWidth, 0) : 0;
  };

  const scrollBy = useCallback((delta: number) => {
    nativeScroll.current = false;
    target.current = clamp(target.current + delta, 0, maxScroll());
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const onWheel = (e: WheelEvent) => {
      if (maxScroll() <= 0) return;
      const raw =
        Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (raw === 0) return;
      const unit =
        e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view.clientWidth : 1;
      e.preventDefault();
      scrollBy(raw * unit);
    };

    const onTouchStart = () => {
      nativeScroll.current = true;
    };

    view.addEventListener("wheel", onWheel, { passive: false });
    view.addEventListener("touchstart", onTouchStart, { passive: true });
    return () => {
      view.removeEventListener("wheel", onWheel);
      view.removeEventListener("touchstart", onTouchStart);
    };
  }, [scrollBy]);

  const step = () => {
    const card = viewRef.current?.querySelector<HTMLElement>(".hud-card");
    return card ? card.offsetWidth + 24 : 260;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollBy(step());
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollBy(-step());
    } else if (e.key === "Home") {
      e.preventDefault();
      target.current = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      target.current = maxScroll();
    }
  };

  const onThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const view = viewRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!view || !track || !thumb) return;
    const max = maxScroll();
    if (max <= 0) return;

    e.preventDefault();
    thumb.setPointerCapture(e.pointerId);
    thumb.dataset.dragging = "true";
    nativeScroll.current = false;

    const startX = e.clientX;
    const startScroll = view.scrollLeft;
    const span = Math.max(track.clientWidth - thumb.clientWidth, 1);

    const onMove = (ev: PointerEvent) => {
      const next = clamp(
        startScroll + ((ev.clientX - startX) / span) * max,
        0,
        max,
      );
      target.current = next;
      position.current = next;
      view.scrollLeft = next;
    };

    const onUp = () => {
      delete thumb.dataset.dragging;
      thumb.releasePointerCapture(e.pointerId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== trackRef.current) return;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;
    const max = maxScroll();
    if (max <= 0) return;
    const box = track.getBoundingClientRect();
    const span = Math.max(box.width - thumb.clientWidth, 1);
    nativeScroll.current = false;
    target.current = clamp(
      ((e.clientX - box.left - thumb.clientWidth / 2) / span) * max,
      0,
      max,
    );
  };

  useGSAP(
    () => {
      if (!start) return;
      const soft = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const stagger = soft ? 0.14 : 0.28;
      const cards = gsap.utils.toArray<HTMLElement>(".hud-card");

      gsap.fromTo(
        cards,
        { opacity: 0, y: soft ? 24 : 120 },
        {
          opacity: 1,
          y: 0,
          duration: soft ? 0.5 : 1.15,
          stagger,
          ease: "expo.out",
          delay: 0.25,
          onComplete: () => {
            cards.forEach((card) => card.classList.add("is-in"));
            gsap.set(cards, { clearProps: "opacity,transform" });
            setLive(true);
          },
        },
      );

      const rail = rootRef.current?.querySelector<HTMLElement>(".hud-rail");
      if (rail) {
        gsap.fromTo(
          rail,
          { opacity: 0, y: soft ? 0 : 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "expo.out",
            delay: 0.25 + SECTIONS.length * stagger,
            onComplete: () => {
              rail.classList.add("is-in");
              gsap.set(rail, { clearProps: "opacity" });
            },
          },
        );
      }
    },
    { scope: rootRef, dependencies: [start] },
  );

  return (
    <nav
      className="hud-menu"
      aria-label="Sections"
      ref={rootRef}
      data-live={live || undefined}
    >
      <SceneCanvas />

      <div
        className="hud-menu__view"
        id="hud-menu-view"
        ref={viewRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <ul className="hud-menu__track">
          {SECTIONS.map(({ id, title, sub, tagline, mark, accent }, i) => (
            <li className="hud-card" key={id}>
              <button
                className="hud-card__hit"
                type="button"
                aria-label={`${title} — ${sub}`}
                onPointerEnter={playHover}
              >
                <span className="hud-card__glass" aria-hidden="true" />
                <span className="hud-card__stage" aria-hidden="true" />
                <span className="hud-card__frame" aria-hidden="true" />
              </button>

              <div className="hud-card__art" aria-hidden="true">
                <CardScene mark={mark} accent={accent} />
              </div>

              <span className="hud-card__body" aria-hidden="true">
                <span className="hud-card__index">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="hud-card__title">{title}</span>
                <span className="hud-card__sub">{sub}</span>
                <span className="hud-card__tagline">{tagline}</span>
                <span className="hud-card__meta">
                  Enter
                  <ChevronRight size={15} strokeWidth={2.4} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="hud-rail">
        <button
          className="hud-rail__step"
          type="button"
          aria-label="Scroll left"
          onClick={() => scrollBy(-step())}
        >
          <ChevronLeft size={16} strokeWidth={2.4} />
        </button>

        <div
          className="hud-rail__track"
          ref={trackRef}
          onPointerDown={onTrackPointerDown}
        >
          <div
            className="hud-rail__thumb"
            ref={thumbRef}
            onPointerDown={onThumbPointerDown}
            role="scrollbar"
            aria-label="Section strip position"
            aria-controls="hud-menu-view"
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
            tabIndex={0}
            onKeyDown={onKeyDown}
          >
            <i />
            <i />
            <i />
          </div>
        </div>

        <button
          className="hud-rail__step"
          type="button"
          aria-label="Scroll right"
          onClick={() => scrollBy(step())}
        >
          <ChevronRight size={16} strokeWidth={2.4} />
        </button>
      </div>
    </nav>
  );
}
