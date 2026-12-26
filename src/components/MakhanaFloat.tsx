"use client";

import { useEffect, useMemo, useState } from "react";
import { Particles, ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { Engine, ISourceOptions } from "@tsparticles/engine";
import { useTheme } from "./ThemeProvider";
import { useReducedMotion } from "framer-motion";

/** Loads the shapes and movement the particles need. Must stay the same function between renders. */
async function initEngine(engine: Engine): Promise<void> {
  await loadSlim(engine);
}

export function MakhanaFloat() {
  const [isDesktop, setIsDesktop] = useState(false);
  const { theme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const checkWidth = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  const options = useMemo<ISourceOptions>(() => ({
    background: { color: { value: "transparent" } },
    fullScreen: { enable: false },
    fpsLimit: 60,
    particles: {
      paint: { fill: { color: { value: theme === "dark" ? "#FAF5E9" : "#060b28" }, enable: true } },
      links: { enable: false },
      move: {
        direction: "top",
        enable: true,
        outModes: { default: "out" },
        random: true,
        speed: 0.3,
        straight: false,
      },
      number: {
        density: { enable: true, width: 1920, height: 1080 },
        value: 30, // sparse feeling
      },
      opacity: { value: { min: 0.1, max: 0.3 } },
      shape: { type: "circle" },
      size: { value: { min: 5, max: 20 } },
    },
    detectRetina: true,
  }), [theme]);

  // Off on phones, and for anyone who asks for less motion.
  if (!isDesktop || shouldReduceMotion) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[-1]" aria-hidden="true">
      <ParticlesProvider init={initEngine}>
        <Particles id="tsparticles" className="w-full h-full" options={options} />
      </ParticlesProvider>
    </div>
  );
}
