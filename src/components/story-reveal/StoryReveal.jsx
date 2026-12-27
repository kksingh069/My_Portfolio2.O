"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createSoftLight } from "./softLight";
import { CableLayer } from "@/components/cable/CableRun";
import { SKILLS } from "@/lib/content";
import "./story-reveal.css";

export default function StoryReveal() {
  const sectionRef = useRef(null);
  const lightRef = useRef(null);
  const softRef = useRef(null);

  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const border = { shown: 0 }; // the scroll opens it, once the panel fills the screen
    const draw = createSoftLight(softRef.current, [...lightRef.current.children]);
    let seen = false;
    const flat = () => document.documentElement.toggleAttribute("data-soft-ground", seen && border.shown > 0);
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; flat(); });
    view.observe(sectionRef.current);
    // Every second frame is enough for light this slow.
    const tick = (time, _, frame) => { if (seen && frame % 2 === 0) draw(still ? 0 : time, border.shown); };
    gsap.ticker.add(tick);

    const ctx = gsap.context(() => {
      // Create a timeline that pins the section and expands the image mask
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top", // Pin when section hits the top
          end: "+=385%",    // 150% to expand, then the light around the border, then the skills
          scrub: 1.0,       // Smooth scrubbing
          pin: true,
          anticipatePin: 1, // Prevent jitter on pin entry
        },
      });

      // Animate the clip-path to open up completely (0% inset on all sides)
      // Since z-index of image is higher than text, it will physically cover the text!
      tl.to(".kks-story-image-wrapper", {
        clipPath: "inset(0%)",
        ease: "none", // Linear ease is best for scroll-linked animations
      }, 0);

      // Subtly scale the image down to 1.0 as the mask opens for a parallax zoom effect
      tl.to(".kks-story-image", {
        scale: 1,
        ease: "none",
      }, 0);

      // Fully open: light runs around the border, from the bottom up both sides
      tl.to(border, { shown: 1, duration: 0.18, ease: "none", onUpdate: flat }, 0.5)
        // The words step up and the skills come in under them, tab by tab
        .to(".kks-story-statement .kks-story-mono", { autoAlpha: 0, duration: 0.08 }, 0.74)
        .to(".kks-story-big", { y: () => -innerHeight * 0.3, scale: 0.5, duration: 0.2, ease: "power2.inOut" }, 0.76)
        .from(".kks-skill-group", { "--line": 0, duration: 0.14, stagger: 0.03, ease: "power2.out" }, 0.86)
        .from(".kks-skill-group h3", { y: 20, autoAlpha: 0, duration: 0.1, stagger: 0.03, ease: "power2.out" }, 0.88)
        .from(".kks-skill-group li", { y: 26, autoAlpha: 0, duration: 0.08, stagger: 0.008, ease: "power2.out" }, 0.92)
        .to({}, { duration: 0.12 });

    }, sectionRef);

    return () => { gsap.ticker.remove(tick); view.disconnect(); ctx.revert(); };
  }, []);

  return (
    <section ref={sectionRef} className="kks-story-section" data-no-fade data-header="light">
      <CableLayer />
      <div className="kks-story-container">

        {/* Decorative Text */}
        <div className="kks-story-label-top">Est. 2023 — Build Log</div>
        <div className="kks-story-label-bottom">Keep scrolling</div>

        <div className="kks-story-title-left">Engineered</div>
        <div className="kks-story-title-right"><em>&amp;</em> Crafted</div>

        {/* The panel that expands to full-screen */}
        <div className="kks-story-image-wrapper" data-header="dark">
          <div className="kks-story-image kks-story-art" aria-hidden="true">
            <canvas ref={softRef} className="kks-story-soft" />
            <div className="kks-story-grid" />
            <div className="kks-story-statement">
              <span className="kks-story-mono">// where code meets craft</span>
              <span className="kks-story-big">Code <em>×</em> Craft</span>
              <span className="kks-story-mono kks-story-mono--right">clean · tested · live</span>
            </div>
          </div>
          <div className="kks-skills">
            {SKILLS.map((group) => (
              <div className="kks-skill-group" key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item} className={item.endsWith("*") ? "is-main" : undefined}>{item.replace("*", "")}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div ref={lightRef} className="kks-story-light" aria-hidden="true">
            <canvas /><canvas /><canvas /><canvas />
          </div>
        </div>

      </div>
    </section>
  );
}
