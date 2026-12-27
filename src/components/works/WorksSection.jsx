"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JOB, PROJECTS } from "@/lib/content";
import ProjectDrawer, { ProjectMedia } from "./ProjectDrawer";
import { CableLayer } from "@/components/cable/CableRun";
import "./works.css";

gsap.registerPlugin(ScrollTrigger);

/** A project folder: its papers rise and fan out when you point at it. */
function WorkCard({ project, onOpen }) {
  return (
    <a
      href={`#${project.id}`}
      className="kks-work-card"
      data-cursor="Open"
      onClick={(e) => { e.preventDefault(); onOpen(project.id); }}
      aria-haspopup="dialog"
    >
      <div className="kks-folder" data-colour={project.folder}>
        <span className="kks-folder-back" />
        <div className="kks-sheet kks-sheet--cover"><ProjectMedia project={project} /></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="kks-sheet kks-sheet--app"><img src={project.screen} alt="" loading="lazy" /></div>
        <div className="kks-sheet kks-sheet--note">{project.idea}</div>
        <div className="kks-folder-front">
          <h3 className="kks-work-title">{project.title}</h3>
          <span className="kks-folder-go" aria-hidden="true"><ArrowUpRight size={18} weight="bold" /></span>
        </div>
      </div>
      <p className="kks-work-kind">{project.kind}</p>
    </a>
  );
}

/**
 * Selected Work — each project is a folder with its papers inside.
 * The details are in the drawer.
 */
export default function WorksSection() {
  const sectionRef = useRef(null);
  const [activeId, setActiveId] = useState(null);
  const open = useCallback((id) => setActiveId(id), []);
  const close = useCallback(() => setActiveId(null), []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".kks-works-title-inner", {
        yPercent: 135,
        duration: 1.4,
        stagger: 0.12,
        ease: "power4.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%", once: true },
      });

      // The papers slide up into view. Without a mouse, a folder opens by itself mid-screen.
      const touch = matchMedia("(hover: none)").matches;
      gsap.utils.toArray(".kks-folder").forEach((folder) => {
        ScrollTrigger.create({ trigger: folder, start: "top 80%", once: true, onEnter: () => folder.classList.add("is-in") });
        if (touch) ScrollTrigger.create({ trigger: folder, start: "center 68%", end: "center 18%", toggleClass: "is-open" });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="kks-works-section" id="work" data-header="dark">
      <CableLayer />
      <span className="kks-crop kks-crop--tl" />
      <span className="kks-crop kks-crop--tr" />

      <header className="kks-works-header">
        <span className="kks-eyebrow">(03) — Selected Work</span>
        <h2 className="kks-works-title">
          <span className="kks-works-title-clip"><span className="kks-works-title-inner">Selected</span></span>
          <span className="kks-works-title-clip">
            <span className="kks-works-title-inner"><em>work</em><sup>({String(PROJECTS.length).padStart(2, "0")})</sup></span>
          </span>
        </h2>
        <p className="kks-works-sub">
          Three products I conceived, architected and launched independently, end to end.
        </p>
      </header>

      <div className="kks-works-grid">
        {PROJECTS.map((p) => <WorkCard key={p.id} project={p} onOpen={open} />)}
      </div>

      <div className="kks-works-job">
        <h3 className="kks-job-title">{JOB.title}</h3>
        <p className="kks-job-role">{JOB.role}</p>
        <ul className="kks-job-list">
          {JOB.projects.map((p) => (
            <li key={p.title}>
              <h4>{p.title}</h4>
              <p>{p.did}</p>
            </li>
          ))}
        </ul>
      </div>

      <ProjectDrawer projects={PROJECTS} activeId={activeId} onClose={close} onChange={setActiveId} />
    </section>
  );
}
