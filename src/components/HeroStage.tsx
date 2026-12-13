import {useEffect, useRef, type MouseEvent} from 'react';
import {hero, professional} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp, smoothstep, easeOutCubic, lerp, pinProgress, range} from '../lib/math';
import {onFrame, scrollToHash} from '../lib/scroll';

/**
 * Architectural Construction Reveal Stage (400svh).
 *
 * Three pixel-locked visual states of the exact same residence share one camera transform
 * inside a single rAF loop (zero mid-scroll React state):
 *
 *   p = 0.00         FIRST PAINT — 01 TERRENO & PROJETO:
 *                    Demarcated topographic lot + luminous architectural CAD blueprint wireframe,
 *                    paired with the headline "Somos construção e movimento." and CTAs.
 *   p = 0.14 – 0.50  SWEEP 1 — 02 ESTRUTURA & OBRA:
 *                    A luminous vertical brass drafting scanline sweeps 0% → 100% across the frame,
 *                    solidifying the blueprint wireframe into raw unfinished reinforced concrete
 *                    while Stage 02 narrative card enters on the left.
 *   p = 0.52 – 0.86  SWEEP 2 — 03 OBRA PRONTA:
 *                    A second luminous brass scanline sweeps 0% → 100%, lighting up the dark raw
 *                    concrete shell into the warm dusk-lit finished luxury residence while Stage 03
 *                    narrative card enters with a direct quote CTA.
 *   p = 0.88 – 1.00  CLEAN HANDOFF:
 *                    Smooth fade into solid #07101A void directly into the ProjectsReel.
 */

const STAGE_VH = 400;

const FIT = 'absolute inset-0 size-full object-cover object-[62%_52%] md:object-center';

type Mote = {x: number; y: number; r: number; s: number; a: number; brass: boolean};

function handleAnchor(e: MouseEvent<HTMLAnchorElement>) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
}

export function HeroStage() {
  const rootRef = useRef<HTMLElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const stage2LayerRef = useRef<HTMLDivElement>(null);
  const stage3LayerRef = useRef<HTMLDivElement>(null);
  const scan1Ref = useRef<HTMLDivElement>(null);
  const scan2Ref = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const card1Ref = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);
  const card1BarRef = useRef<HTMLSpanElement>(null);
  const card2BarRef = useRef<HTMLSpanElement>(null);
  const card3BarRef = useRef<HTMLSpanElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const elevRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const phaseLabelRef = useRef<HTMLSpanElement>(null);
  const arcTrackRef = useRef<SVGPathElement>(null);
  const arcDotRef = useRef<SVGCircleElement>(null);
  const stageNodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  // Resize subtle golden dust canvas cleanly on viewport changes.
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
    const motes: Mote[] = Array.from({length: 56}, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.35,
      s: 0.25 + rand() * 0.7,
      a: 0.12 + rand() * 0.3,
      brass: rand() > 0.35,
    }));

    let lastP = -1;
    let lastTime = 0;
    let activeStageIndex = -1;

    const applyProgress = (p: number) => {
      const isReduced = reducedRef.current;

      // Under reduced motion, show the finished residence cleanly at top without scroll wipes.
      if (isReduced) {
        if (cameraRef.current) cameraRef.current.style.transform = 'translate3d(0, 0, 0) scale(1)';
        if (stage2LayerRef.current) stage2LayerRef.current.style.clipPath = 'inset(0 0% 0 0)';
        if (stage3LayerRef.current) stage3LayerRef.current.style.clipPath = 'inset(0 0% 0 0)';
        if (scan1Ref.current) scan1Ref.current.style.opacity = '0';
        if (scan2Ref.current) scan2Ref.current.style.opacity = '0';
        if (copyRef.current) {
          copyRef.current.style.opacity = '1';
          copyRef.current.style.transform = 'none';
          copyRef.current.style.pointerEvents = 'auto';
        }
        if (card1Ref.current) card1Ref.current.style.opacity = '0';
        if (card2Ref.current) card2Ref.current.style.opacity = '0';
        if (card3Ref.current) card3Ref.current.style.opacity = '0';
        return;
      }

      // 1) Continuous architectural camera push-in (shared across all 3 pixel-locked stages).
      const camK = easeOutCubic(range(p, 0, 0.96));
      const scale = lerp(1.0, 1.11, camK);
      const yVh = lerp(1.0, -2.2, camK);
      if (cameraRef.current) {
        cameraRef.current.style.transform = `translate3d(0, ${yVh.toFixed(3)}vh, 0) scale(${scale.toFixed(4)})`;
      }

      // 2) Live Left-to-Right Brass Scanline Wipes:
      //    Sweep 1 (p = 0.14 → 0.50): Terreno & Blueprint → Estrutura em Concreto
      //    Sweep 2 (p = 0.52 → 0.88): Estrutura em Concreto → Obra Pronta Iluminada
      const wipe1 = smoothstep(range(p, 0.34, 0.60));
      const wipe2 = smoothstep(range(p, 0.64, 0.90));

      if (stage2LayerRef.current) {
        stage2LayerRef.current.style.clipPath = `inset(0 ${((1 - wipe1) * 100).toFixed(2)}% 0 0)`;
      }
      if (stage3LayerRef.current) {
        stage3LayerRef.current.style.clipPath = `inset(0 ${((1 - wipe2) * 100).toFixed(2)}% 0 0)`;
      }

      // Luminous brass scanline 1 (visible only while actively sweeping across the building; fades before right edge)
      if (scan1Ref.current) {
        const vis1 =
          range(p, 0.34, 0.37) * (1 - range(p, 0.55, 0.59));
        scan1Ref.current.style.opacity = String(clamp(vis1));
        scan1Ref.current.style.left = `${(wipe1 * 100).toFixed(2)}%`;
      }

      // Luminous brass scanline 2 (visible only while actively illuminating the finished house; fades before right edge)
      if (scan2Ref.current) {
        const vis2 =
          range(p, 0.64, 0.67) * (1 - range(p, 0.85, 0.89));
        scan2Ref.current.style.opacity = String(clamp(vis2));
        scan2Ref.current.style.left = `${(wipe2 * 100).toFixed(2)}%`;
      }

      // 3) Main Hero Copy + Engineer Portrait Card (100% crisp at y=0, lifts out smoothly as Sweep 1 starts)
      const copyOut = easeOutCubic(range(p, 0.04, 0.14));
      if (copyRef.current) {
        copyRef.current.style.opacity = String(1 - copyOut);
        copyRef.current.style.transform = `translate3d(0, ${(-copyOut * 6.5).toFixed(2)}vh, 0)`;
        copyRef.current.style.pointerEvents = copyOut > 0.6 ? 'none' : 'auto';
      }

      // Protective reading scrim softens once headline lifts, while keeping the finished house 100% visible through unpin (NO blank dark curtain!)
      if (scrimRef.current) {
        scrimRef.current.style.opacity = String(lerp(1, 0.34, copyOut));
      }

      // 3b) Stage 01 Narrative Card (Terreno & Projeto) — dwells on the blueprint before Sweep 1
      const phase1Progress = smoothstep(range(p, 0.12, 0.34));
      const c1In = easeOutCubic(range(p, 0.12, 0.18));
      const c1Out = easeOutCubic(range(p, 0.32, 0.37));
      const c1Alpha = clamp(c1In * (1 - c1Out));
      if (card1Ref.current) {
        card1Ref.current.style.opacity = String(c1Alpha);
        card1Ref.current.style.transform = `translate3d(0, ${(lerp(20, 0, c1In) - c1Out * 16).toFixed(1)}px, 0)`;
        card1Ref.current.style.pointerEvents = c1Alpha > 0.5 ? 'auto' : 'none';
      }
      if (card1BarRef.current) {
        card1BarRef.current.style.transform = `scaleX(${phase1Progress.toFixed(4)})`;
      }

      // 4) Stage 02 Narrative Card (Estrutura & Obra) — active during Sweep 1
      const c2In = easeOutCubic(range(p, 0.38, 0.45));
      const c2Out = easeOutCubic(range(p, 0.60, 0.65));
      const c2Alpha = clamp(c2In * (1 - c2Out));
      if (card2Ref.current) {
        card2Ref.current.style.opacity = String(c2Alpha);
        card2Ref.current.style.transform = `translate3d(0, ${(lerp(20, 0, c2In) - c2Out * 16).toFixed(1)}px, 0)`;
        card2Ref.current.style.pointerEvents = c2Alpha > 0.5 ? 'auto' : 'none';
      }
      if (card2BarRef.current) {
        card2BarRef.current.style.transform = `scaleX(${wipe1.toFixed(4)})`;
      }

      // 5) Stage 03 Narrative Card (Obra Pronta) — holds cleanly all the way to natural unpin into ProjectsReel
      const c3In = easeOutCubic(range(p, 0.66, 0.74));
      if (card3Ref.current) {
        card3Ref.current.style.opacity = String(c3In);
        card3Ref.current.style.transform = `translate3d(0, ${lerp(20, 0, c3In).toFixed(1)}px, 0)`;
        card3Ref.current.style.pointerEvents = c3In > 0.5 ? 'auto' : 'none';
      }
      if (card3BarRef.current) {
        card3BarRef.current.style.transform = `scaleX(${wipe2.toFixed(4)})`;
      }

      // 6) Technical HUD + vertical brass arc progress (stays legible until natural unpin)
      if (hudRef.current) {
        hudRef.current.style.opacity = '1';
      }

      const arcK = range(p, 0, 0.88);
      if (arcTrackRef.current) {
        arcTrackRef.current.style.strokeDashoffset = String(1 - arcK);
        if (arcDotRef.current) {
          const total = arcTrackRef.current.getTotalLength();
          const pt = arcTrackRef.current.getPointAtLength(total * arcK);
          arcDotRef.current.setAttribute('cx', pt.x.toFixed(1));
          arcDotRef.current.setAttribute('cy', pt.y.toFixed(1));
        }
      }

      if (elevRef.current) {
        const meters = arcK * 12.6;
        elevRef.current.textContent = `+${meters.toFixed(2)}m`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(arcK * 100)}%`;
      }

      const stageIdx = p < 0.36 ? 0 : p < 0.64 ? 1 : 2;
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
      if (canvas && ctx) {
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
          ctx.globalAlpha = m.a;
          ctx.beginPath();
          const py = ((m.y - p * 0.25) % 1 + 1) % 1;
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

  const stage1 = hero.stagesPreview[0];
  const stage2 = hero.stagesPreview[1];
  const stage3 = hero.stagesPreview[2];

  return (
    <section
      id="top"
      ref={rootRef}
      aria-label="Seibel Engenharia — Do Terreno à Obra Pronta"
      className="relative bg-void"
      style={{height: `${STAGE_VH}svh`}}
    >
      <div className="sticky top-0 h-screen-s overflow-hidden bg-void">
        {/* Unified camera container keeping all 3 architectural states 100% pixel-locked */}
        <div
          ref={cameraRef}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          {/* STAGE 01: Terreno demarcado + Projeto em Blueprint Wireframe */}
          <picture className="absolute inset-0 block size-full">
            <source media="(max-width: 767px)" srcSet="./layers/m/stage1-terreno.webp" />
            <img
              src="./layers/d/stage1-terreno.webp"
              alt=""
              aria-hidden="true"
              className={FIT}
              decoding="async"
              fetchPriority="high"
            />
          </picture>

          {/* STAGE 02: Estrutura & Obra em concreto armado (revealed by Sweep 1) */}
          <div
            ref={stage2LayerRef}
            className="absolute inset-0 will-change-[clip-path]"
            style={{clipPath: 'inset(0 100% 0 0)'}}
          >
            <picture className="absolute inset-0 block size-full">
              <source media="(max-width: 767px)" srcSet="./layers/m/stage2-obra.webp" />
              <img
                src="./layers/d/stage2-obra.webp"
                alt=""
                aria-hidden="true"
                className={FIT}
                decoding="async"
              />
            </picture>
          </div>

          {/* STAGE 03: Obra Pronta iluminada ao entardecer (revealed by Sweep 2) */}
          <div
            ref={stage3LayerRef}
            className="absolute inset-0 will-change-[clip-path]"
            style={{clipPath: 'inset(0 100% 0 0)'}}
          >
            <picture className="absolute inset-0 block size-full">
              <source media="(max-width: 767px)" srcSet="./layers/m/stage3-pronta.webp" />
              <img
                src="./layers/d/stage3-pronta.webp"
                alt=""
                aria-hidden="true"
                className={FIT}
                decoding="async"
              />
            </picture>
          </div>
        </div>

        {/* Luminous Brass Vertical Scanline — Sweep 1 (Terreno → Estrutura) */}
        <div
          ref={scan1Ref}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2"
          style={{opacity: 0, left: '0%'}}
        >
          <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-transparent via-brass to-transparent shadow-[0_0_24px_4px_rgba(201,163,91,0.55)]" />
          <div className="absolute inset-y-0 -left-12 w-24 bg-gradient-to-r from-transparent via-brass/18 to-transparent" />
          <span className="absolute top-[20%] left-3 whitespace-nowrap rounded-[4px] border border-brass/50 bg-void/85 px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.16em] text-brass uppercase backdrop-blur-sm">
            02 · ESTRUTURA
          </span>
        </div>

        {/* Luminous Brass Vertical Scanline — Sweep 2 (Estrutura → Obra Pronta) */}
        <div
          ref={scan2Ref}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2"
          style={{opacity: 0, left: '0%'}}
        >
          <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-transparent via-[#F0D395] to-transparent shadow-[0_0_28px_5px_rgba(232,193,112,0.65)]" />
          <div className="absolute inset-y-0 -left-14 w-28 bg-gradient-to-r from-transparent via-[#E8C170]/22 to-transparent" />
          <span className="absolute top-[20%] left-3 whitespace-nowrap rounded-[4px] border border-brass/60 bg-void/85 px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.16em] text-white uppercase backdrop-blur-sm">
            03 · OBRA PRONTA
          </span>
        </div>

        {/* Golden & silver atmospheric drafting dust */}
        <canvas
          ref={dustRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        />

        {/* Directional reading vignette — keeps headline 100% legible at p=0 without hiding the transformation */}
        <div
          ref={scrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(7,16,26,0.9) 0%, rgba(7,16,26,0.62) 40%, rgba(7,16,26,0.16) 76%, rgba(7,16,26,0.42) 100%), linear-gradient(180deg, rgba(7,16,26,0.58) 0%, transparent 24%, transparent 74%, rgba(7,16,26,0.88) 100%)',
          }}
        />

        {/* Editorial Hero Cover — Strong protagonism for Seibel Engenharia & Eng. Eduardo Seibel at y=0 */}
        <div
          ref={copyRef}
          className="relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-center px-5 pt-16 pb-14 sm:px-8 md:px-[5vw] lg:pt-20 lg:pr-[245px] lg:pb-16 xl:pr-[290px]"
        >
          <div className="grid items-center gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-9">
            {/* Left column: Prominent Seibel Engenharia identity, headline & CTAs */}
            <div className="lg:col-span-6">
              {/* Desktop prominent logo badge (mobile header already displays the full logo right above) */}
              <div className="hidden items-center gap-3 rounded-[10px] border border-brass/35 bg-void/78 px-3.5 py-2.5 backdrop-blur-md lg:inline-flex">
                <img
                  src="./media/logo-seibel-horizontal.webp"
                  alt="Seibel Engenharia — Projetos e Consultoria"
                  width={960}
                  height={254}
                  decoding="async"
                  fetchPriority="high"
                  className="h-8 w-auto object-contain xl:h-9"
                />
                <span aria-hidden="true" className="h-6 w-px bg-white/15" />
                <span className="font-mono text-[0.625rem] tracking-[0.16em] text-brass uppercase">
                  {professional.crea}
                </span>
              </div>

              {/* Compact mobile CREA eyebrow */}
              <p className="inline-flex items-center gap-2 rounded-[4px] border border-brass/35 bg-void/75 px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.15em] text-brass uppercase backdrop-blur-sm lg:hidden">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brass" />
                {professional.crea} · {professional.city}
              </p>

              <h1 className="mt-3 font-display text-[clamp(1.65rem,4.1vw,3.95rem)] leading-[1.03] tracking-[-0.02em] text-white [text-shadow:0_8px_36px_rgb(7_16_26/0.85)] lg:mt-5">
                {hero.titleBefore}
                <em className="font-serif text-[1.18em] font-medium tracking-normal text-brass italic">
                  {hero.titleSerif}
                </em>
                {hero.titleAfter}
              </h1>

              <p className="mt-2.5 max-w-xl text-[0.875rem] leading-[1.55] text-regolith/90 sm:text-[0.95rem] lg:mt-4 lg:text-lead">
                {hero.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:mt-6">
                <a
                  href={hero.primaryCta.href}
                  onClick={handleAnchor}
                  className="inline-flex items-center gap-2 rounded-full bg-brass px-4 py-2.5 font-mono text-[0.625rem] tracking-[0.14em] font-medium text-void uppercase transition-colors duration-200 hover:bg-white sm:px-6 sm:py-3.5 sm:text-label"
                >
                  {hero.primaryCta.label}
                  <span aria-hidden="true">↓</span>
                </a>
                <a
                  href={hero.secondaryCta.href}
                  onClick={handleAnchor}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-void/65 px-4 py-2.5 font-mono text-[0.625rem] tracking-[0.14em] text-white uppercase backdrop-blur-sm transition-colors duration-200 hover:border-brass hover:text-brass sm:px-6 sm:py-3.5 sm:text-label"
                >
                  {hero.secondaryCta.label}
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>

            {/* Right column: Commanding Editorial Portrait Card of Eng. Civil Eduardo Seibel */}
            <div className="lg:col-span-6">
              <a
                href="#sobre"
                onClick={handleAnchor}
                className="group block overflow-hidden rounded-[18px] border border-brass/35 bg-void/82 p-2 shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md transition-colors duration-300 hover:border-brass/70 sm:rounded-[20px] sm:p-3"
              >
                <div className="relative aspect-[16/9] overflow-hidden rounded-[11px] bg-void-2 lg:aspect-[1196/736] lg:rounded-[13px]">
                  <img
                    src="./media/eduardo-seibel-sobre.webp"
                    alt="Engenheiro Civil Eduardo Seibel analisando planta técnica da Seibel Engenharia"
                    width={1196}
                    height={736}
                    decoding="async"
                    fetchPriority="high"
                    className="size-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="brackets pointer-events-none absolute inset-2.5 text-brass/45"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-[4px] border border-brass/40 bg-void/80 px-2 py-0.5 font-mono text-[0.56rem] tracking-[0.15em] text-brass uppercase backdrop-blur-sm sm:top-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[0.6rem]">
                    Responsável Técnico
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-white/10 bg-void-2/85 px-3 py-2 sm:mt-2.5 sm:px-4 sm:py-3">
                  <div>
                    <p className="font-display text-[0.875rem] tracking-[0.05em] text-white sm:text-[1rem]">
                      Eng. Civil {professional.fullName}
                    </p>
                    <p className="mt-0.5 font-mono text-[0.58rem] tracking-[0.13em] text-brass uppercase sm:text-[0.625rem]">
                      {professional.brandName} · {professional.crea}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-void/70 px-2.5 py-1 font-mono text-[0.56rem] tracking-[0.13em] text-regolith uppercase transition-colors group-hover:border-brass group-hover:text-brass sm:px-3 sm:py-1.5 sm:text-[0.6rem]">
                    Perfil →
                  </span>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Phase 01 Floating Editorial Card — Terreno & Projeto */}
        <div
          ref={card1Ref}
          className="pointer-events-none absolute inset-x-4 bottom-[4.5rem] z-20 max-w-md sm:inset-x-8 md:left-[5vw] md:bottom-20"
          style={{opacity: 0}}
        >
          <div className="rounded-[16px] border border-brass/30 bg-void/82 p-5 backdrop-blur-md sm:p-6">
            <p className="font-mono text-[0.625rem] tracking-[0.18em] text-brass uppercase">
              {stage1.badge}
            </p>
            <h2 className="mt-2 font-display text-[1.125rem] leading-snug text-white sm:text-[1.35rem]">
              {stage1.title}
            </h2>
            <p className="mt-2.5 text-[0.875rem] leading-relaxed text-regolith/80">
              {stage1.body}
            </p>
            <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <span
                ref={card1BarRef}
                className="block h-full w-full origin-left bg-brass"
                style={{transform: 'scaleX(0)'}}
              />
            </div>
          </div>
        </div>

        {/* Phase 02 Floating Editorial Card — Estrutura & Obra */}
        <div
          ref={card2Ref}
          className="pointer-events-none absolute inset-x-4 bottom-[4.5rem] z-20 max-w-md sm:inset-x-8 md:left-[5vw] md:bottom-20"
          style={{opacity: 0}}
        >
          <div className="rounded-[16px] border border-brass/30 bg-void/82 p-5 backdrop-blur-md sm:p-6">
            <p className="font-mono text-[0.625rem] tracking-[0.18em] text-brass uppercase">
              {stage2.badge}
            </p>
            <h2 className="mt-2 font-display text-[1.125rem] leading-snug text-white sm:text-[1.35rem]">
              {stage2.title}
            </h2>
            <p className="mt-2.5 text-[0.875rem] leading-relaxed text-regolith/80">
              {stage2.body}
            </p>
            <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <span
                ref={card2BarRef}
                className="block h-full w-full origin-left bg-brass"
                style={{transform: 'scaleX(0)'}}
              />
            </div>
          </div>
        </div>

        {/* Phase 03 Floating Editorial Card — Obra Pronta */}
        <div
          ref={card3Ref}
          className="pointer-events-none absolute inset-x-4 bottom-[4.5rem] z-20 max-w-md sm:inset-x-8 md:left-[5vw] md:bottom-20"
          style={{opacity: 0}}
        >
          <div className="rounded-[16px] border border-brass/45 bg-void/84 p-5 backdrop-blur-md sm:p-6">
            <p className="font-mono text-[0.625rem] tracking-[0.18em] text-brass uppercase">
              {stage3.badge}
            </p>
            <h2 className="mt-2 font-display text-[1.125rem] leading-snug text-white sm:text-[1.35rem]">
              {stage3.title}
            </h2>
            <p className="mt-2.5 text-[0.875rem] leading-relaxed text-regolith/85">
              {stage3.body}
            </p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/10">
                <span
                  ref={card3BarRef}
                  className="block h-full w-full origin-left bg-brass"
                  style={{transform: 'scaleX(0)'}}
                />
              </div>
              <a
                href="#orcamento"
                onClick={handleAnchor}
                className="shrink-0 font-mono text-[0.625rem] tracking-[0.14em] text-brass uppercase transition-colors hover:text-white"
              >
                Orçamento →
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

          {/* Right-edge protective scrim for vertical stage arc legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-6 -right-6 hidden w-[28vw] max-w-[380px] bg-gradient-to-l from-void/85 via-void/45 to-transparent lg:block"
          />

          {/* Right-side vertical brass arc preview (01 TERRENO -> 02 ESTRUTURA -> 03 OBRA PRONTA) */}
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
                  className="transition-opacity duration-300 [text-shadow:0_2px_14px_rgba(7,16,26,0.95)] data-[active=false]:opacity-60 data-[active=true]:opacity-100 data-[done=true]:opacity-85"
                >
                  <span className="block font-mono text-[0.6875rem] tracking-[0.18em] text-brass">
                    {stage.code}
                  </span>
                  <span className="mt-0.5 block font-display text-[0.75rem] tracking-[0.18em] text-white uppercase">
                    {stage.label}
                  </span>
                </div>
              ))}
            </div>

            <svg viewBox="0 0 42 260" className="h-[240px] w-[42px] overflow-visible">
              <path
                d="M 8 16 Q 36 130 8 244"
                fill="none"
                stroke="#DCE5EE"
                strokeOpacity="0.18"
                strokeWidth="1.25"
                strokeDasharray="3 5"
              />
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
              <circle cx="8" cy="16" r="3" fill="#07101A" stroke="#C9A35B" strokeWidth="1.5" />
              <circle cx="22" cy="130" r="3" fill="#07101A" stroke="#C9A35B" strokeWidth="1.5" />
              <circle cx="8" cy="244" r="3" fill="#07101A" stroke="#C9A35B" strokeWidth="1.5" />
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
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 font-mono text-[0.625rem] tracking-[0.12em] text-regolith/75 uppercase sm:inset-x-4 sm:bottom-4 sm:tracking-[0.14em] md:text-[0.6875rem]">
            <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1">
              <span className="truncate sm:hidden">{professional.city}</span>
              <span className="hidden sm:inline">{hero.site}</span>
              <span className="hidden text-brass/90 sm:inline">
                Cota{' '}
                <span ref={elevRef} className="tabular-nums text-white">
                  +0.00m
                </span>
              </span>
              <span className="hidden text-dust md:inline">
                Evolução{' '}
                <span ref={pctRef} className="tabular-nums text-brass">
                  0%
                </span>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 text-right sm:gap-3">
              <span ref={phaseLabelRef} className="whitespace-nowrap text-brass">
                01 · TERRENO
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-regolith/85">
                <span className="hidden md:inline">{hero.veilPrompt}</span>
                <span className="md:hidden">Role</span>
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
