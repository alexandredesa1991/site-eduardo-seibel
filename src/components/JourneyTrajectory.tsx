import {useEffect, useRef} from 'react';
import {trajectory} from '../content';
import {clamp, easeOutCubic, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Architectural 4-Leg Trajectory Drawn on Scroll (520svh mobile · 380svh desktop).
 *
 * Four structural engineering milestones ink themselves sequentially in brushed brass
 * (#C9A35B) as the visitor scrolls, with a luminous reticle node riding along
 * `getPointAtLength()`, a tabular progress percentage ticking 0% → 100%, and the
 * active phase panel updating cleanly without mid-scroll React re-renders.
 */

// Section height: 520svh on mobile (more scroll per phase), 380svh on desktop.
// Start drawing a bit later so Fase 01 has a real dwell once the section pins —
// on mobile, touch momentum used to skip past it straight into Fase 02.
const WINDOW: [number, number] = [0.22, 0.95];

interface LegGeometry {
  d: string;
  start: [number, number];
  end: [number, number];
  label: string;
}

const LEGS: LegGeometry[] = [
  {
    // Leg 01: Diagnóstico & Viabilidade (terreno -> levantamento)
    d: 'M 90 278 C 170 278, 215 162, 345 162',
    start: [90, 278],
    end: [345, 162],
    label: '01 DIAGNÓSTICO',
  },
  {
    // Leg 02: Projetos & Compatibilização (compatibilização multidisciplinar)
    d: 'M 345 162 C 455 162, 495 256, 615 244',
    start: [345, 162],
    end: [615, 244],
    label: '02 PROJETOS',
  },
  {
    // Leg 03: Acompanhamento & Execução (elevação estrutural no canteiro)
    d: 'M 615 244 C 735 232, 775 110, 895 110',
    start: [615, 244],
    end: [895, 110],
    label: '03 EXECUÇÃO',
  },
  {
    // Leg 04: Entrega Técnica (conformidade final e entrega)
    d: 'M 895 110 C 985 110, 1025 148, 1110 82',
    start: [895, 110],
    end: [1110, 82],
    label: '04 ENTREGA',
  },
];

const NODES: [number, number][] = [
  [90, 278],
  [345, 162],
  [615, 244],
  [895, 110],
  [1110, 82],
];

export function JourneyTrajectory() {
  const rootRef = useRef<HTMLElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const riderRef = useRef<SVGGElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const phaseCounterRef = useRef<HTMLSpanElement>(null);
  const pillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stepPhaseRef = useRef<HTMLParagraphElement>(null);
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const stepBodyRef = useRef<HTMLParagraphElement>(null);
  const stepMetricRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;
    let currentStep = -1;

    const apply = (p: number) => {
      const totalNorm = range(p, WINDOW[0], WINDOW[1]);
      const u = totalNorm * LEGS.length;
      const active = clamp(Math.floor(u), 0, LEGS.length - 1);

      LEGS.forEach((_, i) => {
        const path = pathRefs.current[i];
        if (!path) return;
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);

        if (i === active && riderRef.current) {
          const totalLen = path.getTotalLength();
          const pt = path.getPointAtLength(totalLen * k);
          riderRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
        }
      });

      // Light up milestone nodes as the drawn trajectory reaches each anchor.
      nodeRefs.current.forEach((circle, idx) => {
        if (!circle) return;
        const reached = idx === 0 || u >= idx - 0.05;
        circle.setAttribute('fill', reached ? '#C9A35B' : '#0C1926');
        circle.setAttribute('stroke', reached ? '#DCE5EE' : 'rgba(220,229,238,0.35)');
      });

      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(totalNorm * 100)}%`;
      }

      if (active !== currentStep) {
        currentStep = active;
        const leg = trajectory.legs[active];
        if (leg) {
          if (phaseCounterRef.current) phaseCounterRef.current.textContent = `${leg.step} / 0${trajectory.legs.length}`;
          if (stepPhaseRef.current) stepPhaseRef.current.textContent = `${leg.phase} · ${leg.step}`;
          if (stepTitleRef.current) stepTitleRef.current.textContent = leg.title;
          if (stepBodyRef.current) stepBodyRef.current.textContent = leg.body;
          if (stepMetricRef.current) stepMetricRef.current.textContent = leg.metric;
        }
        pillRefs.current.forEach((pill, i) => {
          if (!pill) return;
          pill.dataset.state = i < active ? 'done' : i === active ? 'active' : 'pending';
        });
      }
    };

    apply(0);

    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;
      apply(p);
    });
  }, []);

  const firstLeg = trajectory.legs[0];

  return (
    <section
      ref={rootRef}
      id="etapas"
      aria-labelledby="etapas-title"
      className="relative h-[520svh] border-t border-white/10 bg-void md:h-[380svh]"
    >
      <div className="blueprint-grid sticky top-0 flex h-screen-s flex-col justify-between overflow-hidden px-4 pt-20 pb-6 sm:px-6 md:px-[5vw] md:pt-24 md:pb-10">
        {/* Soft vignette to focus attention on the drafted brass trajectory */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#07101A_92%)]"
        />

        {/* Top header + live percentage telemetry */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-label text-brass uppercase">{trajectory.eyebrow}</p>
            <h2 id="etapas-title" className="mt-2.5 font-display text-display text-white">
              {trajectory.headingBefore}
              <em className="font-serif text-[1.16em] font-medium tracking-normal text-brass italic">
                {trajectory.headingSerif}
              </em>
              {trajectory.headingAfter}
            </h2>
            <p className="mt-2.5 max-w-xl text-body text-dust max-sm:hidden">
              {trajectory.subtitle}
            </p>
          </div>

          <div
            aria-live="off"
            className="flex items-center gap-6 self-start rounded-[8px] border border-white/10 bg-void-2/80 px-4 py-2.5 backdrop-blur-sm md:self-auto"
          >
            <div>
              <span className="block font-mono text-[0.625rem] tracking-[0.16em] text-dust uppercase">
                Avanço técnico
              </span>
              <span
                ref={pctRef}
                className="tabular-nums font-display text-[1.375rem] leading-none text-brass md:text-[1.625rem]"
              >
                0%
              </span>
            </div>
            <div className="h-8 w-px bg-white/10" aria-hidden="true" />
            <div>
              <span className="block font-mono text-[0.625rem] tracking-[0.16em] text-dust uppercase">
                Etapa ativa
              </span>
              <span
                ref={phaseCounterRef}
                className="tabular-nums font-mono text-[0.875rem] text-white"
              >
                01 / 04
              </span>
            </div>
          </div>
        </div>

        {/* Center SVG trajectory canvas */}
        <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1320px] items-center justify-center py-2">
          <svg
            viewBox="0 0 1200 365"
            role="img"
            aria-label="Linha técnica em quatro etapas: Diagnóstico, Projetos, Execução e Entrega Técnica."
            className="h-auto max-h-[42svh] w-full overflow-visible"
          >
            <defs>
              <filter id="brass-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Architectural datum reference lines */}
            <g stroke="#6BA3D6" strokeOpacity="0.16" strokeWidth="1.25">
              <line x1="60" y1="278" x2="1140" y2="278" strokeDasharray="2 6" />
              <line x1="60" y1="162" x2="1140" y2="162" strokeDasharray="2 8" />
              <line x1="60" y1="82" x2="1140" y2="82" strokeDasharray="2 6" />
              {NODES.map(([nx, ny], i) => (
                <line
                  key={`v-${i}`}
                  x1={nx}
                  y1={ny + 14}
                  x2={nx}
                  y2={316}
                  strokeDasharray="2 4"
                />
              ))}
            </g>

            {/* Ghost dashed full path */}
            <g
              fill="none"
              stroke="#DCE5EE"
              strokeOpacity="0.2"
              strokeWidth="2.25"
              strokeDasharray="5 8"
            >
              {LEGS.map((leg) => (
                <path key={`ghost-${leg.label}`} d={leg.d} />
              ))}
            </g>

            {/* Active brass drawn legs */}
            <g fill="none" stroke="#C9A35B" strokeWidth="3.5" strokeLinecap="round">
              {LEGS.map((leg, i) => (
                <path
                  key={leg.label}
                  ref={(el) => {
                    pathRefs.current[i] = el;
                  }}
                  d={leg.d}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1}
                />
              ))}
            </g>

            {/* Milestone structural anchors */}
            {NODES.map(([nx, ny], i) => (
              <g key={`node-${i}`}>
                <circle
                  cx={nx}
                  cy={ny}
                  r="13"
                  fill="none"
                  stroke="#C9A35B"
                  strokeOpacity="0.3"
                  strokeWidth="1.25"
                />
                <circle
                  ref={(el) => {
                    nodeRefs.current[i] = el;
                  }}
                  cx={nx}
                  cy={ny}
                  r="5.5"
                  fill={i === 0 ? '#C9A35B' : '#0C1926'}
                  stroke={i === 0 ? '#DCE5EE' : 'rgba(220,229,238,0.45)'}
                  strokeWidth="2"
                />
                {i < LEGS.length && (
                  <text
                    x={nx}
                    y={346}
                    textAnchor="middle"
                    fill="#DCE5EE"
                    fillOpacity="0.88"
                    fontSize="18"
                    fontWeight="500"
                    fontFamily="IBM Plex Mono, monospace"
                    letterSpacing="1.8"
                  >
                    {LEGS[i].label}
                  </text>
                )}
              </g>
            ))}

            {/* Glowing reticle node riding the active drawn leg */}
            <g ref={riderRef} transform="translate(90 278)" filter="url(#brass-glow)">
              <circle r="15" fill="#C9A35B" opacity="0.26" />
              <circle r="7" fill="#C9A35B" />
              <circle r="3" fill="#FFFFFF" />
            </g>
          </svg>
        </div>

        {/* Active phase details card */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <div
            aria-live="polite"
            className="rounded-[12px] border border-white/10 bg-void-2/90 p-5 backdrop-blur-md md:p-7"
          >
            {/* 4-leg step bar */}
            <div className="mb-4 grid grid-cols-4 gap-2" aria-hidden="true">
              {trajectory.legs.map((leg, i) => (
                <span
                  key={leg.step}
                  ref={(el) => {
                    pillRefs.current[i] = el;
                  }}
                  data-state={i === 0 ? 'active' : 'pending'}
                  className="h-1 rounded-full bg-white/10 transition-colors duration-300 data-[state=active]:bg-brass data-[state=done]:bg-brass/55"
                />
              ))}
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
              <div className="max-w-3xl">
                <p
                  ref={stepPhaseRef}
                  className="font-mono text-label text-brass uppercase"
                >
                  {firstLeg.phase} · {firstLeg.step}
                </p>
                <h3
                  ref={stepTitleRef}
                  className="mt-1.5 font-display text-[1.125rem] tracking-[0.04em] text-white uppercase md:text-[1.375rem]"
                >
                  {firstLeg.title}
                </h3>
                <p
                  ref={stepBodyRef}
                  className="mt-2 text-body text-regolith/80"
                >
                  {firstLeg.body}
                </p>
              </div>

              <span
                ref={stepMetricRef}
                className="self-start rounded-[4px] border border-brass/30 bg-brass/10 px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.14em] text-brass uppercase md:shrink-0 md:self-center"
              >
                {firstLeg.metric}
              </span>
            </div>
          </div>

          {/* Complete accessible list of all 4 phases for screen readers and no-JS fallback */}
          <ol className="sr-only">
            {trajectory.legs.map((leg) => (
              <li key={leg.step}>
                {leg.phase}: {leg.title} — {leg.body} ({leg.metric})
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
