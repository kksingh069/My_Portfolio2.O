"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ArrowUpRight, EnvelopeSimple, WhatsappLogo, X } from "@phosphor-icons/react";
import { SITE } from "@/lib/content";
import { LIMITS, checkTalk, cleanTalk } from "@/lib/talkRules";
import "./talk.css";

const EASE = [0.16, 1, 0.3, 1];
const EMPTY = { name: "", email: "", what: "", why: "" };
const FIELDS = [
  { key: "name", ask: "who is asking?", autoComplete: "name" },
  { key: "email", ask: "where do I reply?", type: "email", autoComplete: "email" },
  { key: "what", ask: "what do you want to build, or fix?", rows: 3 },
  { key: "why", ask: "why does it matter? (optional)", rows: 2 },
];

/** Opens the box from anywhere on the page. */
export const openTalk = () => window.dispatchEvent(new Event("kks:talk"));

/** The form, written like a function call: talk({ name, email, what, why }) */
function TalkForm({ onSent }) {
  const [values, setValues] = useState(EMPTY);
  const [wrong, setWrong] = useState({});
  const [state, setState] = useState("ready"); // ready, sending, failed
  const formRef = useRef(null);

  const change = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setWrong((w) => ({ ...w, [key]: undefined }));
  };
  const show = (problems) => {
    setWrong(problems);
    formRef.current.elements[Object.keys(problems)[0]]?.focus();
  };

  const send = async (e) => {
    e.preventDefault();
    if (state === "sending") return;
    const talk = cleanTalk(values);
    const problems = checkTalk(talk);
    if (Object.keys(problems).length) return show(problems);
    setState("sending");
    try {
      const res = await fetch("/api/talk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...talk, website: formRef.current.elements.website.value }),
      });
      if (res.ok) return onSent(talk);
      const { wrong: problemsThere } = await res.json().catch(() => ({}));
      setState(problemsThere ? "ready" : "failed");
      if (problemsThere) show(problemsThere);
    } catch {
      setState("failed");
    }
  };

  // If our email fails, their words are not lost: they open in their own mail app
  const byHand = `mailto:${SITE.email}?subject=${encodeURIComponent(`${values.name} wants to talk`)}&body=${encodeURIComponent(
    [values.what, values.why && `Why: ${values.why}`].filter(Boolean).join("\n\n")
  )}`;

  return (
    <form ref={formRef} className="kks-talk-form" onSubmit={send} noValidate>
      <p className="kks-talk-code" aria-hidden="true"><b>talk</b>{"({"}</p>
      {FIELDS.map(({ key, ask, rows, ...input }) => {
        const Field = rows ? "textarea" : "input";
        return (
          <div className={`kks-talk-field${wrong[key] ? " is-wrong" : ""}`} key={key}>
            <label htmlFor={`talk-${key}`}>
              <span className="kks-talk-key">{key}:</span>
              <span className="kks-talk-ask" id={`talk-${key}-ask`} role={wrong[key] ? "alert" : undefined}>
                <span aria-hidden="true">{"// "}</span>{wrong[key] || ask}
              </span>
            </label>
            <Field
              id={`talk-${key}`}
              name={key}
              rows={rows}
              value={values[key]}
              maxLength={LIMITS[key]}
              aria-invalid={Boolean(wrong[key])}
              onChange={(e) => change(key, e.target.value)}
              {...input}
            />
          </div>
        );
      })}
      <input className="kks-talk-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="kks-talk-end">
        <p className="kks-talk-code" aria-hidden="true">{"})"}</p>
        <button type="submit" className="kks-talk-send" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
      {state === "failed" && (
        <p className="kks-talk-failed" role="alert">
          The message didn&apos;t go through. <a href={byHand}>Send it from your own email</a>, your words are already in it.
        </p>
      )}
    </form>
  );
}

/** "Let's talk": a box in the middle of the screen. Closes on Esc, the cross or a click outside. */
export default function TalkModal({ whatsapp }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const show = () => { setSent(null); setOpen(true); };
    window.addEventListener("kks:talk", show);
    return () => window.removeEventListener("kks:talk", show);
  }, []);

  // While it is open: the page stands still, and Tab stays inside the box
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement;
    const smoother = ScrollSmoother.get();
    const root = document.documentElement;
    smoother?.paused(true);
    root.classList.add("kks-drawer-open", "kks-talk-open");
    boxRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const all = [...boxRef.current.querySelectorAll("a, button:not(:disabled), input:not([tabindex='-1']), textarea")];
      const edge = e.shiftKey ? all[0] : all.at(-1);
      if (document.activeElement === edge || (e.shiftKey && document.activeElement === boxRef.current)) {
        e.preventDefault();
        (e.shiftKey ? all.at(-1) : all[0]).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.classList.remove("kks-drawer-open", "kks-talk-open");
      smoother?.paused(false);
      before?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="kks-talk-root"
          onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 0.35 }}
        >
          <motion.div
            ref={boxRef}
            className="kks-talk"
            role="dialog"
            aria-modal="true"
            aria-labelledby="talk-title"
            tabIndex={-1}
            initial={{ y: 48, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 24, scale: 0.98, transition: { duration: 0.25 } }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="kks-talk-side">
              <h2 id="talk-title">Let&apos;s talk</h2>
              <div className="kks-talk-direct">
                <p>Or reach me directly</p>
                <a href={`mailto:${SITE.email}`}>
                  <EnvelopeSimple size={20} /><span>{SITE.email}</span><ArrowUpRight size={15} weight="bold" />
                </a>
                {whatsapp && (
                  <a href="/whatsapp" target="_blank" rel="noopener noreferrer">
                    <WhatsappLogo size={20} /><span>WhatsApp</span><ArrowUpRight size={15} weight="bold" />
                  </a>
                )}
              </div>
            </div>

            <div className="kks-talk-main">
              {sent ? (
                <div className="kks-talk-sent" role="status">
                  <p className="kks-talk-code" aria-hidden="true">{"// 200 OK"}</p>
                  <h3>Message sent.</h3>
                  <p>Thank you, {sent.name}. I&apos;ll reply to {sent.email}.</p>
                  <button type="button" className="kks-talk-send" onClick={() => setOpen(false)}>Back to the site</button>
                </div>
              ) : (
                <TalkForm onSent={setSent} />
              )}
            </div>

            <button type="button" className="kks-talk-close" onClick={() => setOpen(false)} aria-label="Close">
              <X size={20} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
