"use client";
// How I use AI, told with one key: it turns in the dark as you scroll, the light around
// the screen grows, and a press shows what happens when a model does not answer.
import { Fragment, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ai.css";

gsap.registerPlugin(ScrollTrigger);

const TITLE = "AI that shows its work";
// What Career OS does when a model is busy, in the order it tries them.
const ANSWERS = ["Gemini answered.", "Gemini was busy. Groq answered.", "Gemini and Groq were busy. Ollama answered."];

const Letters = ({ text }) => text.split(" ").map((word, i) => (
  <Fragment key={i}>
    {i > 0 && " "}
    <span className="kks-ai-word">{[...word].map((c, j) => <span key={j} className="kks-ai-letter">{c}</span>)}</span>
  </Fragment>
));

export default function AiSection() {
  const root = useRef(null);
  const glow = useRef(null);
  const key = useRef(null);
  const scene = useRef(null);
  const [presses, setPresses] = useState(0);
  const [picture, setPicture] = useState(false); // no 3D here: a photo of the key

  useEffect(() => {
    let gone = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The scroll moves this pose at once; the 3D scene picks it up when it has loaded.
    const pose = { turnX: 1.12, turnY: 0.3, up: 0, size: 0.84, glow: 0.45 };
    const end = { turnX: 1.0, turnY: -0.42 + Math.PI * 2, up: -0.24, size: 0.68, glow: 1 };

    const ctx = gsap.context(() => {
      if (still) {
        Object.assign(pose, end);
        return;
      }
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "+=320%", pin: true, scrub: 0.8, anticipatePin: 1 } });
      tl.fromTo(".kks-ai-first .kks-ai-letter", { opacity: 0 }, { opacity: 1, stagger: 0.012, duration: 0.15 }, 0.05)
        .to(pose, { turnX: 1.12 + Math.PI, turnY: 0.9, duration: 1.1, ease: "sine.inOut" }, 0) // shows the hollow underside
        .to(pose, { turnX: end.turnX + Math.PI * 2, turnY: end.turnY, duration: 1.1, ease: "sine.inOut" }, 1.1)
        .to(".kks-ai-first .kks-ai-letter", { opacity: 0, stagger: 0.006, duration: 0.12 }, 1.15)
        .to(pose, { size: end.size, up: end.up, duration: 0.8, ease: "sine.inOut" }, 1.4)
        .to(pose, { glow: 1, duration: 1.4, ease: "power1.inOut" }, 0.1)
        .fromTo(".kks-ai-title .kks-ai-letter", { opacity: 0, filter: "blur(0.18em)", x: "0.25em" }, { opacity: 1, filter: "blur(0em)", x: 0, stagger: 0.035, duration: 0.25 }, 1.5)
        .fromTo(".kks-ai-late", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.25 }, 2.2)
        .to({}, { duration: 0.7 }); // time to look, and to press
    }, root);

    import("./aiScene").then(({ createAiScene }) => {
      if (gone) return;
      scene.current = createAiScene(glow.current, key.current, pose);
    }).catch(() => { if (!gone) setPicture(true); });

    return () => {
      gone = true;
      ctx.revert();
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  const press = () => {
    scene.current?.press();
    setPresses((n) => n + 1);
  };

  return (
    <section ref={root} id="ai" className="kks-ai" data-picture={picture || undefined} data-no-fade data-header="dark">
      <canvas ref={glow} className="kks-ai-glow" aria-hidden="true" />
      <canvas ref={key} className="kks-ai-key" aria-hidden="true" />

      <div className="kks-ai-first" aria-hidden="true">
        <p className="kks-ai-big"><Letters text="One key press." /></p>
        <p><Letters text="Behind it, one model answers, another waits as a backup, and every call is written down with its cost." /></p>
      </div>

      <h2 className="kks-ai-title" aria-label={TITLE}><span aria-hidden="true"><Letters text={TITLE} /></span></h2>
      <p className="kks-ai-made kks-ai-late">Built into <a href="#work">Career OS and Tracewise</a></p>

      <button type="button" className="kks-ai-press kks-ai-late" data-cursor="Press" onClick={press}><span>Press the key</span></button>
      <p className="kks-ai-say kks-ai-late" aria-live="polite">
        <span key={presses}>{presses ? ANSWERS[(presses - 1) % ANSWERS.length] : "If one model fails, the next one takes over."}</span>
        <small>A small demo of the real fallback</small>
      </p>
    </section>
  );
}
