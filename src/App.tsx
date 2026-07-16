import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { compareManifest } from "./compare";
import {
  createManifest,
  replaceHornEdition,
  type ComparisonResult,
  type WorkManifest,
} from "./model";

type Phase = "ready" | "scanning" | "mismatch" | "repairing" | "aligned";

const routeY = [102, 182, 262, 342, 422];
const landmarks = [
  { id: "A", x: 330, measure: 1 },
  { id: "B", x: 510, measure: 17 },
  { id: "C", x: 700, measure: 33 },
  { id: "D", x: 1080, measure: 49 },
];
const segmentXs = Array.from({ length: 8 }, (_, index) => 734 + index * 20);

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function TrackSleepers({ y, from = 190, to = 1140 }: { y: number; from?: number; to?: number }) {
  const count = Math.max(0, Math.floor((to - from) / 28));
  return (
    <g className="sleepers" aria-hidden="true">
      {Array.from({ length: count + 1 }, (_, index) => (
        <line
          key={`${y}-${index}`}
          x1={from + index * 28}
          x2={from + index * 28}
          y1={y - 6}
          y2={y + 6}
        />
      ))}
    </g>
  );
}

function RoutingField({
  phase,
  manifest,
}: {
  phase: Phase;
  manifest: WorkManifest;
}) {
  const revealsFault = phase === "mismatch" || phase === "repairing";
  const restored = phase === "repairing" || phase === "aligned";
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const field = scrollRef.current;
    if (!field || phase !== "mismatch" || field.scrollWidth <= field.clientWidth) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const faultCenter = 760;
    field.scrollTo({
      left: Math.max(0, faultCenter - field.clientWidth / 2),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [phase]);

  return (
    <div ref={scrollRef} className="routing-scroll" aria-label="Structural route comparison">
      <svg
        className={`routing-field phase-${phase}`}
        viewBox="0 0 1200 540"
        role="img"
        aria-labelledby="routing-title routing-description"
      >
        <title id="routing-title">Five ensemble-part structural routes</title>
        <desc id="routing-description">
          Four parts match the reference edition. Horn in F initially omits an eight-bar
          repeat after rehearsal mark C and is restored by selecting edition 2001-R.
        </desc>

        <defs>
          <pattern id="microGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" className="micro-grid-line" />
          </pattern>
          <filter id="roughShadow" x="-30%" y="-50%" width="160%" height="200%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodOpacity="0.15" />
          </filter>
        </defs>

        <rect className="field-ground" x="0" y="0" width="1200" height="540" />
        <rect className="micro-grid" x="180" y="52" width="960" height="420" />

        <g className="landmarks" aria-hidden="true">
          {landmarks.map((landmark) => (
            <g key={landmark.id}>
              <line x1={landmark.x} x2={landmark.x} y1="54" y2="474" />
              <text className="landmark-id" x={landmark.x} y="32">
                {landmark.id}
              </text>
              <text className="landmark-measure" x={landmark.x} y="49">
                M.{landmark.measure}
              </text>
            </g>
          ))}
        </g>

        {manifest.parts.map((part, index) => {
          const y = routeY[index];
          const isHorn = part.id === "horn-f";
          const edition = part.currentEdition.id;

          return (
            <g className={`part-route ${isHorn ? "horn-route" : ""}`} key={part.id}>
              <text className="part-name" x="18" y={y - 5}>
                {part.name}
              </text>
              <text className="edition-id" x="18" y={y + 16}>
                {part.currentEdition.source.toUpperCase()} · {edition}
              </text>

              {!isHorn || !revealsFault ? (
                <>
                  <TrackSleepers y={y} />
                  <line className="route-rail" x1="190" x2="1140" y1={y} y2={y} />
                </>
              ) : (
                <>
                  <TrackSleepers y={y} from={190} to={720} />
                  <line className="route-rail fault-rail" x1="190" x2="720" y1={y} y2={y} />

                  <g className={`void-zone ${restored ? "is-restoring" : ""}`}>
                    <rect x="727" y={y - 34} width="168" height="88" rx="0" />
                    <text x="811" y={y - 8}>REPEAT ABSENT AT C</text>
                    <text className="void-count" x="811" y={y + 16}>8 BARS MISSING</text>
                    <g className="void-ticks">
                      {segmentXs.map((x, tickIndex) => (
                        <line key={x} x1={x} x2={x} y1={y + 29} y2={y + 43} />
                      ))}
                    </g>
                  </g>

                  <g className={`restored-segments ${restored ? "is-visible" : ""}`}>
                    {segmentXs.map((x, segmentIndex) => (
                      <g
                        key={x}
                        style={{ "--segment-index": segmentIndex } as CSSProperties}
                      >
                        <rect x={x} y={y - 8} width="16" height="16" />
                        <line x1={x + 8} x2={x + 8} y1={y - 11} y2={y + 11} />
                      </g>
                    ))}
                  </g>

                  <g className={`route-suffix ${restored ? "is-aligned" : ""}`}>
                    <TrackSleepers y={y} from={900} to={1140} />
                    <line className="route-rail fault-rail" x1="900" x2="1140" y1={y} y2={y} />
                  </g>
                </>
              )}
            </g>
          );
        })}

        {phase === "scanning" && (
          <g className="scan-head" aria-hidden="true">
            <line x1="0" x2="0" y1="58" y2="472" />
            <circle cx="0" cy="422" r="7" />
          </g>
        )}

        {phase === "aligned" && (
          <g className="registration-flash" aria-hidden="true">
            <line x1="190" x2="1140" y1="492" y2="492" />
          </g>
        )}
      </svg>
    </div>
  );
}

function EditionLever({
  value,
  disabled,
  onChange,
  onCommit,
}: {
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
  onCommit: (value: number) => void;
}) {
  const angle = -38 + value * 0.76;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "End" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onChange(100);
      onCommit(100);
    }
    if (event.key === "Home") {
      event.preventDefault();
      onChange(0);
    }
  };

  return (
    <div
      className={`lever-assembly ${disabled ? "is-disabled" : ""}`}
      style={{ "--lever-angle": `${angle}deg`, "--lever-progress": `${value}%` } as CSSProperties}
    >
      <div className="edition-choice current-choice">
        <span>Current</span>
        <strong>1987-F</strong>
        <small>Repeat omitted</small>
      </div>

      <div className="lever-stage">
        <div className="lever-scale" aria-hidden="true">
          <span />
          <span className="detent" />
          <span />
        </div>
        <div className="lever-visual" aria-hidden="true">
          <div className="lever-arm" />
          <div className="lever-handle" />
          <div className="lever-pivot" />
        </div>
        <input
          className="lever-input"
          type="range"
          min="0"
          max="100"
          step="1"
          value={value}
          disabled={disabled}
          aria-label="Switch Horn in F edition from 1987-F to 2001-R"
          aria-valuetext={value >= 70 ? "2001-R reference edition" : "1987-F current edition"}
          onChange={(event) => {
            const raw = Number(event.currentTarget.value);
            const resisted = raw > 45 && raw < 57 ? 50 : raw;
            onChange(resisted);
          }}
          onPointerUp={(event) => onCommit(Number(event.currentTarget.value))}
          onKeyDown={handleKeyDown}
        />
        <p>Pull past the register point to replace the edition.</p>
      </div>

      <div className="edition-choice reference-choice">
        <span>Reference</span>
        <strong>2001-R</strong>
        <small>Includes C repeat</small>
      </div>
    </div>
  );
}

export default function App() {
  const [manifest, setManifest] = useState(createManifest);
  const [phase, setPhase] = useState<Phase>("ready");
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [lever, setLever] = useState(0);
  const timerRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  const currentHorn = useMemo(
    () => manifest.parts.find((part) => part.id === "horn-f")!,
    [manifest],
  );

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const runCheck = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setResult(null);
    setLever(0);
    setPhase("scanning");
    const nextResult = compareManifest(manifest);

    timerRef.current = window.setTimeout(
      () => {
        setResult(nextResult);
        setPhase(nextResult.status === "mismatch" ? "mismatch" : "aligned");
      },
      reducedMotion ? 180 : 1650,
    );
  };

  const commitEdition = (value: number) => {
    if (phase !== "mismatch") return;
    if (value < 70) {
      setLever(0);
      return;
    }

    setLever(100);
    setPhase("repairing");
    const repairedManifest = replaceHornEdition(manifest);

    timerRef.current = window.setTimeout(
      () => {
        setManifest(repairedManifest);
        setResult(compareManifest(repairedManifest));
        setPhase("aligned");
      },
      reducedMotion ? 120 : 1150,
    );
  };

  const reset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setManifest(createManifest());
    setResult(null);
    setLever(0);
    setPhase("ready");
  };

  const statusCopy = {
    ready: ["Ready before Bar One", "Five parts loaded · one reference selected"],
    scanning: ["Running structural check", "Comparing landmarks, repeats, cuts and measure counts"],
    mismatch: ["One route breaks at C", "Horn in F · 1987-F · downstream offset −8 bars"],
    repairing: ["Restoring the missing time", "Switching Horn in F to City Archive · 2001-R"],
    aligned: ["All parts arrive together", "8 bars restored at C · structural check complete"],
  }[phase];

  return (
    <main className={`app phase-${phase}`}>
      <header className="masthead">
        <div>
          <p className="day-label">Day 03 · Ensemble edition readiness</p>
          <h1>Before Bar One</h1>
        </div>
        <div className="work-identity">
          <span>Northline Suite</span>
          <strong>II — Crossing</strong>
        </div>
        <div className="honesty-mark">
          <span aria-hidden="true">LOCAL / 05</span>
          <p>Synthetic structural rehearsal data</p>
        </div>
      </header>

      <section className="product-surface" aria-live="polite">
        <div className="surface-heading">
          <div>
            <span className="section-number">01</span>
            <p>Edition routing field</p>
          </div>
          <p className="mobile-guidance">Scroll horizontally to inspect the full route field →</p>
          <div className="reference-mark">
            Reference <strong>City Archive · 2001-R</strong>
          </div>
        </div>

        <RoutingField phase={phase} manifest={manifest} />

        <div className="status-line">
          <div className={`status-beacon status-${phase}`} aria-hidden="true">
            <span />
          </div>
          <div className="status-copy">
            <p>{statusCopy[0]}</p>
            <span>{statusCopy[1]}</span>
          </div>
          {phase === "mismatch" && result && (
            <div className="fault-evidence">
              <span>First divergence</span>
              <strong>{result.firstDivergence}</strong>
              <span>Missing segment</span>
              <strong>{result.missingSegment?.bars} bars</strong>
            </div>
          )}
          {phase === "aligned" && (
            <div className="aligned-stamp">
              <span>Registered</span>
              <strong>Before Bar One</strong>
            </div>
          )}
        </div>
      </section>

      <section className={`control-bench ${phase === "mismatch" || phase === "repairing" ? "is-open" : ""}`}>
        {phase === "mismatch" || phase === "repairing" ? (
          <EditionLever
            value={lever}
            disabled={phase === "repairing"}
            onChange={setLever}
            onCommit={commitEdition}
          />
        ) : (
          <div className="primary-bench">
            <div>
              <span className="bench-index">02 / Check</span>
              <p>
                {phase === "aligned"
                  ? "The reference route now holds through D."
                  : `Horn in F is loaded from ${currentHorn.currentEdition.source} · ${currentHorn.currentEdition.id}.`}
              </p>
            </div>
            <button
              className="primary-action"
              type="button"
              onClick={phase === "aligned" ? reset : runCheck}
              disabled={phase === "scanning"}
            >
              <span>{phase === "aligned" ? "Reset demonstration" : "Run structural check"}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </section>

      <footer className="limitation-line">
        <span>Structural comparison only</span>
        <p>Compares supplied edition metadata. No notation, PDF, audio analysis or external catalogue.</p>
        <span>Local fixture · v0.1</span>
      </footer>
    </main>
  );
}
