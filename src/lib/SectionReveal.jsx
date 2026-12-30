"use client";
import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SectionReveal() {
  useLayoutEffect(() => {
    // useLayoutEffect runs before paint — set initial hidden state immediately
    // so there is zero flash before GSAP takes over.
    const sections = gsap.utils.toArray("main section");

    const ctx = gsap.context(() => {
      sections.forEach((el) => {
        // ── Fade-away: section fades out as its bottom leaves the viewport ──
        // Sections marked data-no-fade (pinned / full-bleed bands) keep full opacity
        if (!el.hasAttribute("data-no-fade")) {
          gsap.to(el, {
            autoAlpha: 0,
            ease: "power1.in",
            scrollTrigger: {
              trigger: el,
              start: "bottom 18%",
              end: "bottom -8%",
              scrub: 1.8,
            },
          });
        }
      });
    });

    return () => ctx.revert();
  }, []);

  return null;
}
