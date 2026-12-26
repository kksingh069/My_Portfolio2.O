"use client";
// The desk behind the hero. It is two photos of the same keyboard: keys up, and keys down.
// A pressed key shows its own small piece of the second photo. Both were rendered in Blender.
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import KEYS from "./keys.json"; // the outline of every key, in percent of the photo

const TALL = "(max-aspect-ratio: 1/1)";
const shapeNow = () => (matchMedia(TALL).matches ? "tall" : "wide");
const outline = (points) => `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(",")})`;

// Is the point inside the outline? It is when a line from it crosses the edge an odd number of times.
const inside = (points, x, y) => points.reduce((odd, [ax, ay], i) => {
  const [bx, by] = points[(i + 1) % points.length];
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !odd : odd;
}, false);

/** `play` gets a function that taps a key by its code, like "KeyK". */
export default function Desk({ play }) {
  const photo = useRef(null);
  const [shape, setShape] = useState("wide");
  const [down, setDown] = useState([]);

  const press = useCallback((code) => setDown((all) => (all.includes(code) ? all : [...all, code])), []);
  const release = useCallback((code) => setDown((all) => all.filter((c) => c !== code)), []);

  useEffect(() => {
    play.current = (code) => { press(code); setTimeout(() => release(code), 110); };
  }, [play, press, release]);

  useEffect(() => {
    const media = matchMedia(TALL);
    const pick = () => {
      setShape(shapeNow());
      new Image().src = `/hero/desk-${shapeNow()}-down.webp`; // ready before the first press
    };
    pick();
    const seen = () => scrollY < innerHeight * 0.8;
    const onDown = (e) => {
      if (!seen() || e.ctrlKey || e.metaKey) return;
      if (e.code === "Space" && e.target === document.body) e.preventDefault(); // typing, not scrolling
      if (!e.repeat) press(e.code);
    };
    const onUp = (e) => release(e.code);
    const clear = () => setDown([]);

    // The photo moves a little against the pointer, like leaning over a real desk.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const x = gsap.quickTo(photo.current, "x", { duration: 1.1, ease: "power3" });
    const y = gsap.quickTo(photo.current, "y", { duration: 1.1, ease: "power3" });
    const lean = (e) => {
      if (still || e.pointerType !== "mouse" || !seen()) return;
      x((0.5 - e.clientX / innerWidth) * 22);
      y((0.5 - e.clientY / innerHeight) * 16);
    };

    media.addEventListener("change", pick);
    addEventListener("keydown", onDown);
    addEventListener("keyup", onUp);
    addEventListener("pointerup", clear);
    addEventListener("pointercancel", clear);
    addEventListener("blur", clear);
    addEventListener("pointermove", lean);
    return () => {
      media.removeEventListener("change", pick);
      removeEventListener("keydown", onDown);
      removeEventListener("keyup", onUp);
      removeEventListener("pointerup", clear);
      removeEventListener("pointercancel", clear);
      removeEventListener("blur", clear);
      removeEventListener("pointermove", lean);
    };
  }, [press, release]);

  const touch = (e) => {
    const box = photo.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100;
    const y = ((e.clientY - box.top) / box.height) * 100;
    const hit = Object.entries(KEYS[shape]).find(([, points]) => inside(points, x, y));
    if (hit) press(hit[0]);
  };

  return (
    <div className="kks-desk" aria-hidden="true" onPointerDown={touch}>
      <div ref={photo} className="kks-desk-photo">
        <picture>
          <source media={TALL} srcSet="/hero/desk-tall-up.webp" />
          <img src="/hero/desk-wide-up.webp" alt="" fetchPriority="high" draggable="false" />
        </picture>
        {down.map((code) => KEYS[shape][code] && <i key={code} style={{ clipPath: outline(KEYS[shape][code]) }} />)}
      </div>
    </div>
  );
}
