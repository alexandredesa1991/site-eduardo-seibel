import {useEffect, useRef} from 'react';
import {reelIntro, reelItems} from '../content';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Sideways Scroll Reel (340svh).
 *
 * The section pins while the 5 engineering discipline cards glide horizontally
 * with the vertical scroll. The card nearest the focal axis stays in crisp focus
 * while adjacent cards subtly dim and scale back, and each photo drifts inside
 * its frame. Zero mid-scroll React state — every frame writes styles directly.
 */

const SECTION_VH = 340;

export function ProjectsReel() {
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const barDesktopRef = useRef<HTMLSpanElement>(null);
  const countDesktopRef = useRef<HTMLSpanElement>(null);
  const barMobileRef = useRef<HTMLSpanElement>(null);
  const countMobileRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;

    const render = (p: number) => {
      const track = trackRef.current;
      const viewport = viewportRef.current;
      if (!track || !viewport) return;

      const vw = window.innerWidth;
      const k = range(p, 0.04, 0.96);

      // Travel spans the exact horizontal overflow inside the isolated track viewport.
      const travel = Math.max(0, track.scrollWidth - viewport.clientWidth);
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      const vpRect = viewport.getBoundingClientRect();
      // Sweep focal axis smoothly from left card (01) to right card (05) so the last card lands crisp without blank trailing space.
      const focusX =
        vw >= 768
          ? vpRect.left + vpRect.width * (0.24 + k * 0.56)
          : vw * (0.42 + k * 0.16);
      let nearest = 0;
      let best = Infinity;

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const r = card.getBoundingClientRect();
        const off = (r.left + r.width / 2 - focusX) / Math.max(1, vpRect.width);
        const a = clamp(Math.abs(off) * 1.25);
        card.style.opacity = String(1 - a * 0.42);
        card.style.transform = `scale(${1 - a * 0.045})`;

        const img = imgRefs.current[i];
        if (img) {
          img.style.transform = `translate3d(${off * -38}px, 0, 0) scale(1.12)`;
        }

        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });

      const counterText = `0${nearest + 1}`;
      if (barDesktopRef.current) barDesktopRef.current.style.transform = `scaleX(${k})`;
      if (countDesktopRef.current) countDesktopRef.current.textContent = counterText;
      if (barMobileRef.current) barMobileRef.current.style.transform = `scaleX(${k})`;
      if (countMobileRef.current) countMobileRef.current.textContent = counterText;
    };

    render(0);

    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;
      render(p);
    });
  }, []);

  return (
    <section
      ref={rootRef}
      id="obras"
      aria-labelledby="obras-title"
      className="relative bg-void"
      style={{height: `${SECTION_VH}svh`}}
    >
      <div className="sticky top-0 flex h-screen-s flex-col justify-center overflow-hidden pt-16 md:flex-row md:items-center md:justify-start md:pt-0">
        {/* Left editorial intro column */}
        <div className="relative z-20 shrink-0 bg-void px-4 sm:px-6 md:w-[34vw] md:max-w-[490px] md:pr-8 md:pl-[5vw]">
          <p className="font-mono text-label text-brass uppercase">{reelIntro.eyebrow}</p>
          <h2 id="obras-title" className="mt-3 font-display text-display text-white">
            {reelIntro.headingBefore}
            <em className="font-serif text-[1.16em] font-medium tracking-normal text-brass italic">
              {reelIntro.headingSerif}
            </em>
            {reelIntro.headingAfter}
          </h2>
          <p className="mt-4 max-w-[26rem] text-body text-dust max-md:hidden">
            {reelIntro.body}
          </p>

          {/* Desktop live progress counter */}
          <div
            className="mt-8 hidden items-center gap-4 font-mono text-label text-dust uppercase md:flex"
            aria-hidden="true"
          >
            <span className="tabular-nums">
              <span ref={countDesktopRef} className="text-white">
                01
              </span>{' '}
              / 0{reelItems.length}
            </span>
            <span className="relative h-px w-36 bg-white/15">
              <span
                ref={barDesktopRef}
                className="absolute inset-0 origin-left bg-brass"
                style={{transform: 'scaleX(0)'}}
              />
            </span>
          </div>

          {/* Mobile compact counter */}
          <div
            className="mt-3 flex items-center gap-3 font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase md:hidden"
            aria-hidden="true"
          >
            <span className="tabular-nums">
              <span ref={countMobileRef} className="text-white">
                01
              </span>{' '}
              / 0{reelItems.length}
            </span>
            <span className="relative h-px w-24 bg-white/15">
              <span
                ref={barMobileRef}
                className="absolute inset-0 origin-left bg-brass"
                style={{transform: 'scaleX(0)'}}
              />
            </span>
          </div>
        </div>

        {/* Isolated sideways scrolling viewport — never overlaps the left intro column */}
        <div
          ref={viewportRef}
          className="relative mt-6 w-full min-w-0 overflow-hidden md:mt-0 md:flex-1 md:py-4"
        >
          {/* Soft left-edge fade mask on desktop so departing cards melt cleanly behind the intro column */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-12 bg-gradient-to-r from-void to-transparent md:block"
          />
          <ol
            ref={trackRef}
            className="flex w-max gap-5 pr-4 pl-4 will-change-transform sm:pr-6 sm:pl-6 md:gap-7 md:pr-[5vw] md:pl-8"
          >
            {reelItems.map((entry, i) => (
              <li
                key={entry.title}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="w-[74vw] shrink-0 origin-bottom sm:w-[48vw] md:w-[clamp(17rem,24vw,23rem)]"
              >
                <figure>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-void-2 ring-1 ring-white/10">
                    <img
                      ref={(el) => {
                        imgRefs.current[i] = el;
                      }}
                      src={entry.image}
                      alt={`${entry.title} — ${entry.body}`}
                      width={840}
                      height={1120}
                      decoding="async"
                      className="size-full object-cover will-change-transform"
                    />
                    {/* Subtle bottom gradient for badge legibility */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-void/85 to-transparent"
                    />
                    <span className="absolute top-3 left-3 rounded-[4px] border border-white/15 bg-void/75 px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-brass uppercase backdrop-blur-sm">
                      {entry.tag}
                    </span>
                    <span className="absolute right-3 bottom-3 rounded-[4px] bg-void/70 px-2 py-1 font-mono text-[0.625rem] tracking-[0.12em] text-regolith/80 uppercase backdrop-blur-sm">
                      {entry.spec}
                    </span>
                  </div>

                  <figcaption className="mt-4 flex gap-3.5">
                    <span className="font-mono text-label text-brass">0{i + 1}</span>
                    <span>
                      <span className="block font-display text-[0.9375rem] tracking-[0.06em] text-white uppercase">
                        {entry.title}
                      </span>
                      <span className="mt-1.5 block text-[0.875rem] leading-relaxed text-dust">
                        {entry.body}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
