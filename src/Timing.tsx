import { useLayoutEffect, useRef, useState } from "react";
import { scoreTiming, timingZones, type Game, type TimedMove } from "./engine";
import { tone } from "./sound";

// Only the rendered cursor can score. A delayed frame can't move the target past a tap.
let current: { read: () => object; advance: (ms: number) => void } | undefined;
export function timingState() {
  return current?.read();
}
export function advanceTiming(ms: number) {
  if (Number.isFinite(ms) && ms > 0) current?.advance(ms);
}

export function Timing({
  g,
  move,
  finish,
}: {
  g: Game;
  move: TimedMove;
  finish: (marks: number[]) => void;
}) {
  const [marks, setMarks] = useState<number[]>([]);
  const [feedback, show] = useState("");
  const stop = useRef<() => void>(() => {});
  const cursor = useRef<HTMLSpanElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const onFinish = useRef(finish);
  onFinish.current = finish;
  const run = move === "Run";
  const zones = timingZones(g, move);
  const zone = zones[marks.length];
  const score = scoreTiming(zones, marks);

  useLayoutEffect(() => {
    const button = control.current!;
    const marker = cursor.current!;
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "nearest" });
    const targets = timingZones(g, move);
    const slow =
      document.documentElement.classList.contains("reduced") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = (move === "Run" ? 1350 - marks.length * 90 : 1650) * (slow ? 1.6 : 1);
    // At low frame rates a tiny target could otherwise be skipped entirely.
    const maxStep = Math.min(60, (duration * targets[marks.length].radius) / 500);
    let elapsed = marks.length ? -240 : -480;
    let position = 0,
      finished = false,
      frame = 0,
      timer = 0;
    let last = performance.now();
    marker.style.left = "0%";
    show("");
    function tap() {
      if (finished || elapsed < 0) return;
      finished = true;
      cancelAnimationFrame(frame);
      const next = [...marks, position];
      const result = scoreTiming(targets, next);
      const hit = result.hits.at(-1);
      show(result.critical ? "Critical!" : !hit ? "Miss!" : move === "Run" ? "Clear!" : "Hit!");
      if (move === "Run") tone(hit ? [660, 990] : [220, 147]);
      if (result.done) {
        // Commit the whole turn immediately, before the outcome animation.
        onFinish.current(next);
      } else {
        timer = window.setTimeout(() => setMarks(next), 380);
      }
    }
    stop.current = tap;
    function advance(ms: number) {
      if (finished) return;
      elapsed += ms;
      position = Math.max(0, Math.min(1000, Math.round((elapsed * 1000) / duration)));
      marker.style.left = position / 10 + "%";
      if (position === 1000) tap();
    }
    function tick(now: number) {
      if (!document.hidden) advance(Math.max(0, Math.min(maxStep, now - last)));
      last = now;
      if (!finished) frame = requestAnimationFrame(tick);
    }
    current = {
      read: () => ({
        move,
        marks,
        position,
        ready: elapsed >= 0 && !finished,
        zone: targets[marks.length],
      }),
      advance,
    };
    frame = requestAnimationFrame(tick);
    return () => {
      current = undefined;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [g, move, marks]);

  return (
    <button
      ref={control}
      className="timing"
      aria-label={run ? "Tap to sprint" : "Tap to strike"}
      onPointerDown={(e) => {
        if (e.isPrimary && e.button === 0) stop.current();
      }}
      onClick={(e) => {
        if (e.detail === 0) stop.current();
      }}
      onKeyDown={(e) => {
        if (e.code === "Space" || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) stop.current();
        }
      }}
    >
      <span className="timing-title" role="status">
        {feedback || (run ? "Break away" : "Time your strike")}
        {run && (
          <span className="timing-steps" aria-label={score.count + " of 2 cleared"}>
            {zones.map((z, i) => (
              <i key={z.center} data-hit={score.hits[i]}>
                {score.hits[i] === undefined ? i + 1 : score.hits[i] ? "✓" : "×"}
              </i>
            ))}
          </span>
        )}
      </span>
      <span className="timing-help">
        {run ? "Hit green twice in three tries" : "Green hits · Gold deals maximum damage"}
      </span>
      <span className="timing-track">
        <span
          className="timing-zone"
          data-narrow={zone.radius <= 20}
          style={{ left: (zone.center - zone.radius) / 10 + "%", width: zone.radius / 5 + "%" }}
        />
        {!!zone.gold && (
          <span
            className="timing-gold"
            style={{ left: (zone.center - zone.gold) / 10 + "%", width: zone.gold / 5 + "%" }}
          >
            ◆
          </span>
        )}
        <span className="timing-cursor" ref={cursor} />
      </span>
      <span className="timing-tap">Tap anywhere on this panel or press Space</span>
    </button>
  );
}
