"use client";
// The hero: a giant name, one blue cable going through its letters, and a red button at the end.
// A press sends a light down the cable and throws the three projects on the table.
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { PROJECTS, SITE } from "@/lib/content";
import { scrollToTarget } from "@/lib/scrollTo";
import WorkCover from "@/components/works/WorkCover";
import CABLE from "./cable.json"; // where the cable runs, in percent of the stage's width

const [FIRST, MIDDLE, LAST] = SITE.name.split(" ");
const LINES = { wide: [FIRST, `${MIDDLE} ${LAST}`], tall: [FIRST, MIDDLE, LAST] };
// A path is 1000 long for its dashes: GSAP rounds them to whole numbers.
const NEAR = 6; // a letter this close to the cable jumps when the light passes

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

/** One layer of the cable. The back one lies under the letters, the front one over them. */
function Cable({ side, shape }) {
  const { line, frame: [x, y, w, h], front, height } = CABLE[shape];
  const id = `${side}-${shape}`;
  return (
    <svg className={`kks-hero-cable kks-hero-cable--${side}`} viewBox={`0 0 100 ${height}`} aria-hidden="true">
      <mask id={`draw-${id}`} maskUnits="userSpaceOnUse" x="-50" y="-50" width="250" height="350">
        <path className="kks-hero-draw" d={line} pathLength="1000" />
      </mask>
      <clipPath id={`front-${id}`}>{front.map(([a, b, c, d]) => <rect key={a} x={a} y={b} width={c} height={d} />)}</clipPath>
      <g className="kks-hero-masked" mask={`url(#draw-${id})`}>
        <image href={`/hero/cable-${shape}-${side}.webp`} x={x} y={y} width={w} height={h} />
      </g>
      <g clipPath={side === "front" ? `url(#front-${id})` : undefined}>
        <path className="kks-hero-light" d={line} pathLength="1000" />
      </g>
    </svg>
  );
}

export default function HeroSection() {
  const ready = useSiteReady();
  const root = useRef(null);
  const [shape, setShape] = useState("wide");
  const [down, setDown] = useState(false);
  const [open, setOpen] = useState(false);
  const cards = useMemo(() => PROJECTS.slice(0, 3), []);
  const lightRef = useRef(() => {});

  useEffect(() => {
    const media = matchMedia("(max-aspect-ratio: 1/1)");
    const pick = () => setShape(media.matches ? "tall" : "wide");
    pick();
    media.addEventListener("change", pick);
    return () => media.removeEventListener("change", pick);
  }, []);

  // The intro, then a light through the cable now and then.
  useEffect(() => {
    if (!ready) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let idle;
    const ctx = gsap.context((self) => {
      const all = (q) => self.selector(q);
      const letters = all(".kks-hero-letter");

      // How far along the cable each letter is: the light reaches it then.
      const stage = root.current.querySelector(".kks-hero-stage").getBoundingClientRect();
      const { points } = CABLE[shape];
      const stops = letters.map((el) => {
        const r = el.getBoundingClientRect();
        const x = ((r.left + r.width / 2 - stage.left) / stage.width) * 100;
        const y = ((r.top + r.height / 2 - stage.top) / stage.width) * 100;
        let best = NEAR;
        let at = null;
        points.forEach(([px, py], i) => {
          const d = Math.hypot(px - x, py - y);
          if (d < best) { best = d; at = i / (points.length - 1); }
        });
        return at;
      });

      const jump = (tl, start, time, back) => stops.forEach((at, i) => {
        if (at === null) return;
        tl.to(letters[i], { yPercent: -9, color: "#2b4bff", duration: 0.16, ease: "power2.out" }, start + (back ? 1 - at : at) * time)
          .to(letters[i], { yPercent: 0, color: "#0a0a0a", duration: 0.7, ease: "elastic.out(1, 0.4)" }, ">");
      });

      lightRef.current = (back = false) => {
        if (still) return;
        const tl = gsap.timeline();
        tl.fromTo(".kks-hero-light", { strokeDashoffset: back ? -1000 : 60, opacity: 1 }, { strokeDashoffset: back ? 60 : -1000, duration: 1.1, ease: "none" })
          .set(".kks-hero-light", { opacity: 0 });
        jump(tl, 0, 1.1, back);
      };

      const finish = () => { all(".kks-hero-masked").forEach((g) => g.removeAttribute("mask")); };
      if (still) {
        gsap.set([letters, ".kks-hero-button", ".kks-hero-late"], { opacity: 1 });
        finish();
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(letters, { yPercent: 60, rotate: 8, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: 0.9, stagger: 0.03, ease: "expo.out" }, 0)
        .fromTo(".kks-hero-draw", { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.5, ease: "none", onComplete: finish }, 0.75);
      jump(tl, 0.75, 1.5);
      tl.fromTo(".kks-hero-button", { scale: 0, opacity: 1 }, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.55)" }, 2.05)
        .fromTo(".kks-hero-late", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }, 2.3);

      idle = setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) lightRef.current(); }, 7000);

      // Letters and cable slide a little against each other, so you feel the space between them.
      const name = gsap.quickTo(".kks-hero-name", "x", { duration: 0.9, ease: "power3" });
      const cable = gsap.quickTo(".kks-hero-cable", "x", { duration: 0.9, ease: "power3" });
      const move = (e) => {
        if (e.pointerType !== "mouse" || scrollY > innerHeight) return;
        const at = e.clientX / innerWidth - 0.5;
        name(at * -9);
        cable(at * 7);
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    }, root);
    return () => { clearInterval(idle); ctx.revert(); };
  }, [ready, shape]);

  // The cards fly out of the button and back into it.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = root.current;
    const b = el.querySelector(".kks-hero-button").getBoundingClientRect();
    el.querySelectorAll(".kks-hero-card").forEach((card, i) => {
      gsap.killTweensOf(card);
      gsap.set(card, { clearProps: "transform" });
      const r = card.getBoundingClientRect();
      const home = { x: b.left + b.width / 2 - r.left - r.width / 2, y: b.top + b.height / 2 - r.top - r.height / 2, scale: 0.1, rotate: 140 };
      const table = { x: 0, y: 0, scale: 1, rotate: [-9, 4, 12][i] };
      if (open) gsap.fromTo(card, { ...home, autoAlpha: 1 }, { ...table, duration: 0.95, delay: 0.08 + i * 0.08, ease: "back.out(1.5)" });
      else gsap.fromTo(card, table, { ...home, autoAlpha: 0, duration: 0.45, delay: i * 0.04, ease: "power3.in" });
    });
  }, [open, shape]);

  const press = () => { setOpen((o) => !o); lightRef.current(true); };
  const go = (e) => { e.preventDefault(); scrollToTarget("#work"); };

  return (
    <section ref={root} className="kks-hero" data-shape={shape} data-parallax-exit="true" data-header="light">
      <div className="kks-hero-stage" style={{ "--h": CABLE[shape].height }}>
        <Cable side="back" shape={shape} />

        <h1 className="kks-hero-name" aria-label={SITE.name}>
          {LINES[shape].map((line) => (
            <span key={line} className="kks-hero-line" aria-hidden="true">
              {[...line].map((c, i) => <span key={i} className="kks-hero-letter">{c}</span>)}
            </span>
          ))}
        </h1>

        <Cable side="front" shape={shape} />

        <button
          type="button"
          className="kks-hero-button"
          aria-label={open ? "Put the projects away" : "Show my projects"}
          aria-expanded={open}
          data-cursor="Press"
          data-down={down || undefined}
          onPointerDown={() => setDown(true)}
          onPointerUp={() => setDown(false)}
          onPointerLeave={() => setDown(false)}
          onClick={press}
        >
          <i /><i />
        </button>
        <span className="kks-hero-hint kks-hero-late" aria-hidden="true"><span data-gone={open || undefined}>press it</span></span>

        <div className="kks-hero-say kks-hero-late">
          <p>Software developer in India. I build web apps, from the database to the button you press.</p>
          <a href="#work" data-cursor="Explore" onClick={go}>See my work</a>
        </div>

        {cards.map((p) => (
          <a key={p.id} className="kks-hero-card" href="#work" tabIndex={open ? 0 : -1} data-cursor="Open" onClick={go}>
            <span className="kks-hero-card-art">
              {p.image ? <img src={p.image} alt="" /> : <WorkCover kind={p.cover} title={p.title} />}
            </span>
            <b>{p.title}</b>
          </a>
        ))}
      </div>
    </section>
  );
}
