import {useEffect, useRef, type MouseEvent} from 'react';
import {hero} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp, easeOutCubic, lerp, pinProgress, range} from '../lib/math';
import {onFrame, scrollToHash} from '../lib/scroll';

/**
 * Architectural Blueprint → Structure Parallax Stage (420svh).
 *
 * Four layers cut from the same architectural viewport composition, stacked and pinned,
 * each moving at its own depth rate under a single rAF loop (zero mid-scroll React state):
 *
 *   p = 0.00      FIRST PAINT: Headline, subtitle, CTAs, HUD, and architectural
 *                 blueprint/residence visual are immediately visible & legible (no curtain).
 *   0.14 – 0.38   Hero copy block lifts away cleanly so the layered structure commands the frame.
 *   0.00 – 0.65   Blueprint recedes, concrete residence resolves forward, luminous structural
 *                 wireframe shifts in crisp parallax depth, and the right-hand brass arc
 *                 progresses from 01 PROJETO → 02 ESTRUTURA → 03 OBRA.
 *   0.70 – 1.00   Foreground structural beams climb with their solid #07101A apron,
 *                 handing off seamlessly to the next section with zero seam.
 */

const STAGE_VH = 420;

type LayerName = 'bg-blueprint' | 'residence-concrete' | 'structure-wireframe' | 'foreground-beams';
const ORDER: LayerName[] = [
  'bg-blueprint',
  'residence-concrete',
  'structure-wireframe',
  'foreground-beams',
];

const FIT = 'absolute inset-0 size-full object-cover object-[62%_50%] md:object-center';

type Mote = {x: number; y: number; r: number; s: number; a: number; brass: boolean};

function handleAnchor(e: MouseEvent<HTMLAnchorElement>) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
}

export function HeroStage() {
  const rootRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, HTMLDivElement>>>({});
  const dustRef = useRef<HTMLCanvasElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const elevRef = useRef<HTMLSpanElement>(null);
  const phaseLabelRef = useRef<HTMLSpanElement>(null);
  const arcTrackRef = useRef<SVGPathElement>(null);
  const arcDotRef = useRef<SVGCircleElement>(null);
  const stageNodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  // Resize golden dust canvas cleanly on viewport changes.
  useEffect(() => {
    const c = dustRef.current;
    if (!c) return;
    const sync = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = dustRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    let seed = 37;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const motes: Mote[] = Array.from({length: 72}, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.4,
      s: 0.25 + rand() * 0.75,
      a: 0.14 + rand() * 0.34,
      brass: rand() > 0.38,
    }));

    let lastP = -1;
    let lastTime = 0;
    let activeStageIndex = -1;

    const setLayer = (name: LayerName, yVh: number, scale = 1, opacity = 1, xPx = 0) => {
      const el = layerRefs.current[name];
      if (!el) return;
      el.style.transform = `translate3d(${xPx}px, ${yVh}vh, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
    };

    const applyProgress = (p: number) => {
      const mid = easeOutCubic(range(p, 0, 0.62));
      const exit = range(p, 0.72, 1);

      // 1) Architectural depth layers
      // Far blueprint plane glides gently upward and settles.
      setLayer('bg-blueprint', lerp(0, -5, p) - exit * 8, lerp(1.05, 1.0, mid), 1);

      // Concrete residence starts clearly visible at y=0 (0.84) and resolves to full dominance.
      const resReveal = easeOutCubic(range(p, 0, 0.45));
      setLayer(
        'residence-concrete',
        lerp(2.5, -2.5, mid) - exit * 20,
        lerp(1.0, 1.045, mid),
        lerp(0.84, 1, resReveal),
      );

      // Structural wireframe drifts in distinct vertical + micro-horizontal parallax against concrete.
      const wireFadeOut = range(p, 0.54, 0.76);
      setLayer(
        'structure-wireframe',
        lerp(0, -7.5, mid) - exit * 34,
        lerp(1.01, 1.07, mid),
        clamp(lerp(0.92, 1, range(p, 0, 0.25)) * (1 - wireFadeOut * 0.65)),
        lerp(0, 10, mid),
      );

      // Foreground beams rise gently through the middle beat, then sweep up with the solid void apron.
      const beamsEnter = easeOutCubic(range(p, 0.08, 0.56));
      setLayer(
        'foreground-beams',
        lerp(14, -4, beamsEnter) - exit * 96,
        lerp(1.04, 1.0, beamsEnter),
        clamp(lerp(0.55, 1, beamsEnter)),
      );

      // 2) Copy block + protective reading scrim (100% crisp at p=0; lifts cleanly on scroll).
      const copyOut = easeOutCubic(range(p, 0.12, 0.36));
      if (copyRef.current) {
        copyRef.current.style.opacity = String(1 - copyOut);
        copyRef.current.style.transform = `translate3d(0, ${-copyOut * 7}vh, 0)`;
        copyRef.current.style.pointerEvents = copyOut > 0.65 ? 'none' : 'auto';
      }
      if (scrimRef.current) {
        // Soften the left reading scrim once the headline lifts so the architecture fills the frame.
        scrimRef.current.style.opacity = String(lerp(1, 0.28, copyOut) * (1 - exit));
      }

      // 3) Technical HUD + vertical brass arc progress.
      const hudAlpha = 1 - range(p, 0.68, 0.84);
      if (hudRef.current) {
        hudRef.current.style.opacity = String(hudAlpha);
      }

      const arcK = easeOutCubic(range(p, 0, 0.76));
      if (arcTrackRef.current) {
        arcTrackRef.current.style.strokeDashoffset = String(1 - arcK);
        if (arcDotRef.current) {
          const total = arcTrackRef.current.getTotalLength();
          const pt = arcTrackRef.current.getPointAtLength(total * arcK);
          arcDotRef.current.setAttribute('cx', pt.x.toFixed(1));
          arcDotRef.current.setAttribute('cy', pt.y.toFixed(1));
        }
      }

      // Live elevation / structural progress readout (tabular-nums).
      if (elevRef.current) {
        const meters = arcK * 12.6;
        elevRef.current.textContent = `+${meters.toFixed(2)}m`;
      }

      const stageIdx = p < 0.28 ? 0 : p < 0.56 ? 1 : 2;
      if (stageIdx !== activeStageIndex) {
        activeStageIndex = stageIdx;
        const activeStage = hero.stagesPreview[stageIdx];
        if (phaseLabelRef.current && activeStage) {
          phaseLabelRef.current.textContent = `${activeStage.code} · ${activeStage.label}`;
        }
        stageNodeRefs.current.forEach((node, idx) => {
          if (!node) return;
          node.dataset.active = idx === stageIdx ? 'true' : 'false';
          node.dataset.done = idx < stageIdx ? 'true' : 'false';
        });
      }
    };

    // Paint p=0 immediately on mount before the first scroll event.
    applyProgress(0);

    return onFrame((time) => {
      const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;

      const root = rootRef.current;
      if (!root) return;
      const {p, rect} = pinProgress(root);
      if (rect.bottom < 0) return;

      // Subtle architectural golden dust drift while stage is visible.
      const dustAlpha = 1 - range(p, 0.68, 0.9);
      if (canvas && ctx && dustAlpha > 0.01) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const dpr = canvas.width / Math.max(1, w);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        for (const m of motes) {
          if (!reducedRef.current) {
            m.x += 0.004 * m.s * dt;
            m.y -= 0.005 * m.s * dt;
            if (m.x > 1) m.x -= 1;
            if (m.y < 0) m.y += 1;
          }
          ctx.fillStyle = m.brass ? '#C9A35B' : '#DCE5EE';
          ctx.globalAlpha = m.a * dustAlpha;
          ctx.beginPath();
          const py = ((m.y - p * 0.28) % 1 + 1) % 1;
          ctx.arc(m.x * w, py * h, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;
      applyProgress(p);
    });
  }, []);

  const renderLayer = (name: LayerName) => (
    <div
      key={name}
      ref={(el) => {
        if (el) layerRefs.current[name] = el;
      }}
      className="pointer-events-none absolute inset-0 will-change-transform"
    >
      <picture>
        <source media="(max-width: 767px)" srcSet={`./layers/m/${name}.webp`} />
        <img
          src={`./layers/d/${name}.webp`}
          alt=""
          aria-hidden="true"
          className={FIT}
          decoding="async"
          fetchPriority={name === 'bg-blueprint' ? 'high' : 'auto'}
        />
      </picture>
      {/* Solid #07101A ground apron beneath the foreground beams for a zero-seam handoff */}
      {name === 'foreground-beams' && (
        <div className="absolute inset-x-0 top-full h-[120vh] bg-void" />
      )}
    </div>
  );

  return (
    <section
      id="top"
      ref={rootRef}
      aria-label="Seibel Engenharia — Apresentação"
      className="relative bg-void"
      style={{height: `${STAGE_VH}svh`}}
    >
      <div className="sticky top-0 h-screen-s overflow-hidden bg-void">
        {/* Subtle blueprint drafting grid underlay before images settle */}
        <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />

        {/* Layered architectural parallax stack */}
        {ORDER.map((name) => renderLayer(name))}

        {/* Golden & silver atmospheric drafting dust */}
        <canvas
          ref={dustRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        />

        {/* Directional reading vignette — keeps headline 100% legible at p=0 without hiding the architecture */}
        <div
          ref={scrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(7,16,26,0.9) 0%, rgba(7,16,26,0.68) 42%, rgba(7,16,26,0.22) 76%, rgba(7,16,26,0.45) 100%), linear-gradient(180deg, rgba(7,16,26,0.58) 0%, transparent 26%, transparent 74%, rgba(7,16,26,0.86) 100%)',
          }}
        />

        {/* Editorial Hero Copy — Immediately visible & interactive at y=0 */}
        <div
          ref={copyRef}
          className="relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-center px-5 pt-16 pb-20 sm:px-8 md:px-[5vw] lg:pr-[24vw]"
        >
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2.5 rounded-[4px] border border-brass/35 bg-void/70 px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.16em] text-brass uppercase backdrop-blur-sm">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-brass" />
              {hero.eyebrow}
            </p>

            <h1 className="mt-6 font-display text-hero text-white [text-shadow:0_8px_36px_rgb(7_16_26/0.75)]">
              {hero.titleBefore}
              <em className="font-serif text-[1.18em] font-medium tracking-normal text-brass italic">
                {hero.titleSerif}
              </em>
              {hero.titleAfter}
            </h1>

            <p className="mt-5 max-w-xl text-lead text-regolith/85">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={hero.primaryCta.href}
                onClick={handleAnchor}
                className="inline-flex items-center gap-2.5 rounded-full bg-brass px-6 py-3.5 font-mono text-label font-medium text-void uppercase transition-colors duration-200 hover:bg-white"
              >
                {hero.primaryCta.label}
                <span aria-hidden="true">↓</span>
              </a>
              <a
                href={hero.secondaryCta.href}
                onClick={handleAnchor}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-void/55 px-6 py-3.5 font-mono text-label text-white uppercase backdrop-blur-sm transition-colors duration-200 hover:border-brass hover:text-brass"
              >
                {hero.secondaryCta.label}
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* Technical Architectural HUD & Vertical Right-Side Brass Stage Arc */}
        <div
          ref={hudRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-10 sm:inset-5 md:inset-6"
        >
          {/* Drafting corner brackets */}
          <div className="brackets absolute inset-0 text-regolith/25" />

          {/* Subtle right-edge dark scrim so the vertical stage arc reads crisply over the lit glass facade */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-6 -right-6 hidden w-[28vw] max-w-[380px] bg-gradient-to-l from-void/85 via-void/45 to-transparent lg:block"
          />

          {/* Right-side vertical brass arc preview (01 PROJETO -> 02 ESTRUTURA -> 03 OBRA) */}
          <div className="absolute top-1/2 right-4 hidden -translate-y-1/2 items-center gap-4 lg:flex xl:right-8">
            <div className="flex flex-col justify-between gap-16 py-3 text-right">
              {hero.stagesPreview.map((stage, i) => (
                <div
                  key={stage.code}
                  ref={(el) => {
                    stageNodeRefs.current[i] = el;
                  }}
                  data-active={i === 0 ? 'true' : 'false'}
                  data-done="false"
                  className="transition-opacity duration-300 [text-shadow:0_2px_14px_rgba(7,16,26,0.95)] data-[active=false]:opacity-65 data-[active=true]:opacity-100 data-[done=true]:opacity-85"
                >
                  <span className="block font-mono text-[0.6875rem] tracking-[0.18em] text-brass">
                    {stage.code}
                  </span>
                  <span className="mt-0.5 block font-display text-[0.75rem] tracking-[0.2em] text-white uppercase">
                    {stage.label}
                  </span>
                </div>
              ))}
            </div>

            <svg viewBox="0 0 42 260" className="h-[240px] w-[42px] overflow-visible">
              {/* Ghost brass arc */}
              <path
                d="M 8 16 Q 36 130 8 244"
                fill="none"
                stroke="#DCE5EE"
                strokeOpacity="0.18"
                strokeWidth="1.25"
                strokeDasharray="3 5"
              />
              {/* Active progress brass arc */}
              <path
                ref={arcTrackRef}
                d="M 8 16 Q 36 130 8 244"
                fill="none"
                stroke="#C9A35B"
                strokeWidth="2"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1}
              />
              {/* Stage tick dots */}
              <circle cx="8" cy="16" r="3" fill="#07101A" stroke="#C9A35B" strokeWidth="1.5" />
              <circle cx="22" cy="130" r="3" fill="#07101A" stroke="#C9A35B" strokeWidth="1.5" />
              <circle cx="8" cy="244" r="3" fill="#07101A" stroke="#C9A35B" strokeWidth="1.5" />
              {/* Live gliding reticle */}
              <circle
                ref={arcDotRef}
                cx="8"
                cy="16"
                r="5"
                fill="#C9A35B"
                stroke="#07101A"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Bottom architectural telemetry bar */}
          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-4 font-mono text-[0.625rem] tracking-[0.14em] text-regolith/70 uppercase sm:inset-x-4 sm:bottom-4 md:text-[0.6875rem]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span>{hero.site}</span>
              <span className="hidden text-brass/90 sm:inline">
                Cota{' '}
                <span ref={elevRef} className="tabular-nums text-white">
                  +0.00m
                </span>
              </span>
            </div>

            <div className="flex items-center gap-4 text-right">
              <span
                ref={phaseLabelRef}
                className="hidden text-brass md:inline"
              >
                01 · PROJETO
              </span>
              <span className="flex items-center gap-1.5 text-regolith/80">
                <span className="hidden sm:inline">{hero.veilPrompt}</span>
                <span className="sm:hidden">Role</span>
                <span className="inline-block animate-bounce text-brass motion-reduce:animate-none">
                  ↓
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
