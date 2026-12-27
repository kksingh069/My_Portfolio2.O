"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ArrowUpRight, ArrowRight, X } from "@phosphor-icons/react";
import WorkCover from "./WorkCover";
import "./drawer.css";

const EASE = [0.16, 1, 0.3, 1];

/** Real image when the project has one, generated cover otherwise */
export function ProjectMedia({ project }) {
  if (project.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.image} alt="" className="kks-media-img" />;
  }
  return <WorkCover kind={project.cover} title={project.title} />;
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } },
};
const rise = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.8, ease: EASE } },
};

/**
 * ProjectDrawer — one quiet page about a project, that slides in from the right.
 * Opens over the page (portal to <body>, so the smooth-scroll transform
 * can't trap it), pauses page scrolling, closes on Esc / backdrop / ✕,
 * and lets you step to the next project without closing.
 */
export default function ProjectDrawer({ projects, activeId, onClose, onChange }) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const project = projects.find((p) => p.id === activeId) || null;
  const idx = project ? projects.indexOf(project) : -1;
  const next = idx >= 0 ? projects[(idx + 1) % projects.length] : null;

  useEffect(() => setMounted(true), []);

  // Pause the page scroll + keyboard handling while open
  useEffect(() => {
    if (!project) return;
    const smoother = ScrollSmoother.get();
    smoother?.paused(true);
    document.documentElement.classList.add("kks-drawer-open");
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => closeRef.current?.focus(), 300);
    return () => {
      smoother?.paused(false);
      document.documentElement.classList.remove("kks-drawer-open");
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [project, onClose]);

  // Back to the top of the panel when switching projects
  useEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [activeId]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {project && (
        <div className="kks-drawer-root" key="drawer">
          <motion.div
            className="kks-drawer-backdrop"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.1 } }}
            transition={{ duration: 0.5 }}
          />

          <motion.aside
            className="kks-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} — project details`}
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%", transition: { duration: 0.55, ease: [0.7, 0, 0.84, 0] } }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <button ref={closeRef} type="button" className="kks-drawer-close" onClick={onClose} aria-label="Close project" data-cursor="Close">
              <X size={20} />
            </button>

            <div ref={panelRef} className="kks-drawer-scroll" data-lenis-prevent>
              <AnimatePresence mode="wait">
                <motion.div
                  key={project.id}
                  variants={stagger}
                  initial="hidden"
                  animate="show"
                  exit={{ opacity: 0, y: -16, transition: { duration: 0.25 } }}
                >
                  <motion.p className="kks-drawer-name" variants={rise}>
                    {project.title} <span>{project.kind}</span>
                  </motion.p>
                  <motion.h3 className="kks-drawer-idea" variants={rise}>{project.idea}</motion.h3>

                  <motion.div className="kks-drawer-media" variants={rise}>
                    <img className="kks-media-img" src={project.screen} alt={`${project.title}, the real app`} />
                  </motion.div>

                  <motion.p className="kks-drawer-summary" variants={rise}>{project.summary}</motion.p>
                  <motion.ul className="kks-drawer-list" variants={rise}>
                    {project.highlights.map((h) => <li key={h}>{h}</li>)}
                  </motion.ul>
                  <motion.h4 className="kks-drawer-hard" variants={rise}>The hard part</motion.h4>
                  <motion.p className="kks-drawer-story" variants={rise}>{project.hard}</motion.p>
                  <motion.p className="kks-drawer-made" variants={rise}>
                    {project.role}. Made with {project.tags.join(", ")}, {project.year}.
                  </motion.p>

                  <motion.div className="kks-drawer-links" variants={rise}>
                    {project.live && (
                      <a href={project.live} target="_blank" rel="noopener noreferrer">
                        Visit live site <ArrowUpRight size={16} />
                      </a>
                    )}
                    {project.code && (
                      <a href={project.code} target="_blank" rel="noopener noreferrer">
                        Source code <ArrowUpRight size={16} />
                      </a>
                    )}
                  </motion.div>

                  {next && next.id !== project.id && (
                    <motion.button
                      type="button"
                      className="kks-drawer-next"
                      variants={rise}
                      onClick={() => onChange(next.id)}
                      data-cursor="Next"
                    >
                      <span>Next</span>
                      {next.title}
                      <ArrowRight size={26} />
                    </motion.button>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
