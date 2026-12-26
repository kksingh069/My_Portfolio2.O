"use client";
// The 3D key in the hero. It goes down with any key of your keyboard, and shows its letter.
import { useEffect, useRef, useState } from "react";

const BACK_TO_K = 2600; // ms without a key press
const nameOf = (key) => (key.length === 1 && key !== " " ? key.toUpperCase() : { Enter: "enter", Escape: "esc", " ": "space", Tab: "tab" }[key]);

export default function HeroKey({ ready }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const readyRef = useRef(ready);
  const [state, setState] = useState("loading"); // "loading", "3d" or "picture"

  useEffect(() => {
    let gone = false;
    let timer;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("./heroScene").then(({ createHeroScene }) => {
      if (gone) return;
      sceneRef.current = createHeroScene(canvasRef.current, { still });
      setState("3d");
      if (readyRef.current) sceneRef.current.enter();
    }).catch(() => { if (!gone) setState("picture"); }); // no 3D here: a photo of the key

    const down = (e) => {
      const letter = nameOf(e.key);
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !letter || !sceneRef.current?.isSeen()) return;
      sceneRef.current.setLetter(letter);
      sceneRef.current.press();
      clearTimeout(timer);
      timer = setTimeout(() => sceneRef.current?.setLetter("K"), BACK_TO_K);
    };
    const up = () => sceneRef.current?.release();
    const move = (e) => {
      if (!still && e.pointerType === "mouse" && scrollY < innerHeight / 2) sceneRef.current?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointermove", move);
    return () => {
      gone = true;
      clearTimeout(timer);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointermove", move);
      sceneRef.current?.destroy();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    readyRef.current = ready;
    if (ready) sceneRef.current?.enter();
  }, [ready]);

  return (
    <>
      <div className="kks-hero-key" data-state={state} aria-hidden="true">
        <canvas ref={canvasRef} data-ready={(ready && state === "3d") || undefined} />
      </div>
      <button type="button" className="kks-hero-press" data-cursor="Press" onPointerDown={() => sceneRef.current?.press()}>
        <span className="kks-hero-hint kks-hero-hint--keys">Press any key</span>
        <span className="kks-hero-hint kks-hero-hint--touch">Tap the key</span>
      </button>
    </>
  );
}
