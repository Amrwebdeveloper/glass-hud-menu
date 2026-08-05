"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

type BreakpointName = "xs" | keyof typeof BREAKPOINTS;

export type ViewportState = {
  width: number;
  height: number;
  breakpoint: BreakpointName;
  orientation: "portrait" | "landscape";
  dpr: number;
  pointer: "coarse" | "fine";
  hasHover: boolean;
  reducedMotion: boolean;
  isVisible: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  ready: boolean;
};

const INITIAL: ViewportState = {
  width: 1280,
  height: 800,
  breakpoint: "xl",
  orientation: "landscape",
  dpr: 1,
  pointer: "fine",
  hasHover: true,
  reducedMotion: false,
  isVisible: true,
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  ready: false,
};

function resolveBreakpoint(width: number): BreakpointName {
  if (width >= BREAKPOINTS["2xl"]) return "2xl";
  if (width >= BREAKPOINTS.xl) return "xl";
  if (width >= BREAKPOINTS.lg) return "lg";
  if (width >= BREAKPOINTS.md) return "md";
  if (width >= BREAKPOINTS.sm) return "sm";
  return "xs";
}

const ViewportContext = createContext<ViewportState>(INITIAL);

export function ViewportProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ViewportState>(INITIAL);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(pointer: coarse)");
    const hoverQuery = window.matchMedia("(hover: hover)");

    let frame = 0;

    const read = (): ViewportState => {
      const vv = window.visualViewport;
      const width = Math.round(vv?.width ?? window.innerWidth);
      const height = Math.round(vv?.height ?? window.innerHeight);

      return {
        width,
        height,
        breakpoint: resolveBreakpoint(width),
        orientation: width >= height ? "landscape" : "portrait",
        dpr: window.devicePixelRatio || 1,
        pointer: pointerQuery.matches ? "coarse" : "fine",
        hasHover: hoverQuery.matches,
        reducedMotion: motionQuery.matches,
        isVisible: document.visibilityState === "visible",
        isMobile: width < BREAKPOINTS.md,
        isTablet: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
        isDesktop: width >= BREAKPOINTS.lg,
        ready: true,
      };
    };

    const publishCssVars = (next: ViewportState) => {
      const root = document.documentElement.style;
      root.setProperty("--vw", `${next.width / 100}px`);
      root.setProperty("--vh", `${next.height / 100}px`);
      root.setProperty("--app-width", `${next.width}px`);
      root.setProperty("--app-height", `${next.height}px`);
    };

    const apply = () => {
      const next = read();
      publishCssVars(next);
      setState((prev) => {
        for (const key of Object.keys(next) as (keyof ViewportState)[]) {
          if (prev[key] !== next[key]) return next;
        }
        return prev;
      });
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        apply();
      });
    };

    apply();

    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("orientationchange", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);

    const vv = window.visualViewport;
    vv?.addEventListener("resize", schedule, { passive: true });
    vv?.addEventListener("scroll", schedule, { passive: true });

    const ro = new ResizeObserver(schedule);
    ro.observe(document.documentElement);

    motionQuery.addEventListener("change", schedule);
    pointerQuery.addEventListener("change", schedule);
    hoverQuery.addEventListener("change", schedule);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      document.removeEventListener("visibilitychange", schedule);
      vv?.removeEventListener("resize", schedule);
      vv?.removeEventListener("scroll", schedule);
      ro.disconnect();
      motionQuery.removeEventListener("change", schedule);
      pointerQuery.removeEventListener("change", schedule);
      hoverQuery.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <ViewportContext.Provider value={state}>
      {children}
    </ViewportContext.Provider>
  );
}

export function useViewport(): ViewportState {
  return useContext(ViewportContext);
}
