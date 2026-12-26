"use client";

import { useEffect, useRef, useState } from "react";
import { PROJECTS, SITE } from "@/lib/content";
import { scrollToTarget } from "@/lib/scrollTo";
import Desk from "./Desk";

const PER_LETTER = 85; // ms
const codeOf = (letter) => (letter === " " ? "Space" : `Key${letter.toUpperCase()}`);
const newest = PROJECTS[0];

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

/** A desk seen from above. The keyboard types the name, then it is the visitor's. */
export default function HeroSection() {
  const ready = useSiteReady();
  const tap = useRef(null);
  const [typed, setTyped] = useState(0);
  const done = typed >= SITE.name.length;

  useEffect(() => {
    if (!ready || done) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => {
      if (still) return setTyped(SITE.name.length);
      tap.current?.(codeOf(SITE.name[typed]));
      setTyped(typed + 1);
    }, still ? 0 : typed ? PER_LETTER : 350);
    return () => clearTimeout(timer);
  }, [ready, typed, done]);

  const go = (e) => { e.preventDefault(); scrollToTarget("#work"); };

  return (
    <section className="kks-hero" data-parallax-exit="true" data-header="dark" data-typed={done || undefined}>
      <Desk play={tap} />

      <h1 className="kks-hero-name" aria-label={SITE.name}>
        {[...SITE.name].map((letter, i) => <span key={i} aria-hidden="true" data-on={i < typed || undefined}>{letter}</span>)}
      </h1>

      <div className="kks-hero-say">
        <p>Software developer in India. I build web apps, from the database to the button you press.</p>
        <a href="#work" data-cursor="Explore" onClick={go}>See my work</a>
      </div>

      <p className="kks-hero-hint">
        <span className="kks-hero-hint--keys">Go on, type something</span>
        <span className="kks-hero-hint--touch">Tap the keys</span>
      </p>

      <a className="kks-hero-new" href="#work" data-cursor="Open" onClick={go}>
        <img src={newest.image} alt="" />
        <span>Newest: {newest.title}</span>
      </a>
    </section>
  );
}
