"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SITE } from "@/lib/content";
import { scrollToTarget } from "@/lib/scrollTo";
import HeroKey from "./HeroKey";

const EXPO = [0.16, 1, 0.3, 1];

/** Waits for the preloader curtain before running the intro. */
function useSiteReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const on = () => setReady(true);
    if (window.__kksLoaded) { on(); return; }
    window.addEventListener("kks:loaded", on);
    const fallback = setTimeout(on, 8000); // never leave the hero empty
    return () => { window.removeEventListener("kks:loaded", on); clearTimeout(fallback); };
  }, []);
  return ready;
}

/** One object, one name, one sentence. */
export default function HeroSection() {
  const ready = useSiteReady();
  const rise = (delay) => ({
    initial: { y: 22, opacity: 0 },
    animate: ready ? { y: 0, opacity: 1 } : {},
    transition: { delay, duration: 1, ease: EXPO },
  });

  return (
    <section className="kks-hero" data-parallax-exit="true" data-header="dark">
      <HeroKey ready={ready} />

      <motion.div className="kks-hero-say" {...rise(1)}>
        <p>Software developer in India. I build web apps, from the database to the button you press.</p>
        <a href="#work" data-cursor="Explore" onClick={(e) => { e.preventDefault(); scrollToTarget("#work"); }}>See my work</a>
      </motion.div>

      <h1 className="kks-hero-name" aria-label={SITE.name}>
        {SITE.name.split(" ").map((word, i) => (
          <span key={word} aria-hidden="true">
            <motion.span
              initial={{ y: "115%" }}
              animate={ready ? { y: "0%" } : {}}
              transition={{ delay: 0.25 + i * 0.1, duration: 1.3, ease: EXPO }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </h1>
    </section>
  );
}
