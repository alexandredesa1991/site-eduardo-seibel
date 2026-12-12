import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {buildWhatsAppUrl, footerNote, nav, professional} from '../content';
import {useFitText} from '../hooks/useFitText';
import {onFrame, pauseScroll, scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToHash(hash);
}

/**
 * Geometric architectural monogram "SE" inspired by Seibel Engenharia's structural mark.
 * Precision square geometry in currentColor with brushed brass drafting accent.
 */
export function SeibelMonogram({className = 'size-8'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Structural outer corner frame */}
      <path
        d="M3 11V3h8M29 3h8v8M37 29v8h-8M11 37H3v-8"
        stroke="var(--color-brass)"
        strokeWidth="1.5"
        strokeOpacity="0.85"
      />
      {/* Subtle architectural axis hairline */}
      <rect
        x="5.5"
        y="5.5"
        width="29"
        height="29"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      {/* Engineered geometric "S" */}
      <path
        d="M19 12.5h-7.5v7h6.5v8H11"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Engineered geometric "E" */}
      <path
        d="M29 12.5h-6.8v15H29M22.2 20h5.4"
        stroke="var(--color-brass)"
        strokeWidth="2.15"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // Subtle dark blur on scroll — direct DOM toggle inside the single rAF loop (zero mid-scroll React state).
  useEffect(() => {
    let scrolled = false;
    return onFrame(() => {
      const next = window.scrollY > 28;
      if (next === scrolled) return;
      scrolled = next;
      const el = barRef.current;
      if (!el) return;
      el.dataset.scrolled = next ? 'true' : 'false';
    });
  }, []);

  // Pause Lenis and support Escape key while the mobile drawer is open.
  useEffect(() => {
    pauseScroll(open);
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      pauseScroll(false);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 text-white">
      <div
        ref={barRef}
        data-scrolled="false"
        className="border-b border-transparent bg-transparent transition-[background-color,border-color,backdrop-filter] duration-300 data-[scrolled=true]:border-white/10 data-[scrolled=true]:bg-void/85 data-[scrolled=true]:backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3.5 sm:px-6 md:px-[4vw] md:py-4">
          <a
            href="#top"
            onClick={(e) => go(e, () => setOpen(false))}
            className="group flex items-center gap-3"
            aria-label={`${professional.brandName} — voltar ao topo`}
          >
            <SeibelMonogram className="size-8 shrink-0 text-white transition-transform duration-300 group-hover:scale-105 md:size-9" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-[0.75rem] tracking-[0.22em] text-white uppercase sm:text-[0.8125rem]">
                {professional.wordmark}
              </span>
              <span className="mt-1 hidden font-mono text-[0.625rem] tracking-[0.16em] text-dust uppercase sm:block">
                {professional.crea}
              </span>
            </span>
          </a>

          <nav aria-label="Navegação principal" className="hidden items-center gap-7 lg:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => go(e)}
                className="font-mono text-label text-regolith/75 uppercase transition-colors duration-200 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#orcamento"
              onClick={(e) => go(e)}
              className="rounded-full border border-brass/75 bg-brass/10 px-5 py-2 font-mono text-label text-brass uppercase transition-colors duration-200 hover:border-brass hover:bg-brass hover:text-void"
            >
              Orçamento
            </a>
          </nav>

          <div className="flex items-center gap-3 lg:hidden">
            <a
              href="#orcamento"
              onClick={(e) => go(e, () => setOpen(false))}
              className="hidden rounded-full border border-brass/70 px-4 py-1.5 font-mono text-[0.625rem] tracking-[0.14em] text-brass uppercase sm:inline-block"
            >
              Orçamento
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              aria-label={open ? 'Fechar menu' : 'Abrir menu'}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-void-2/70 px-3.5 py-2 font-mono text-[0.6875rem] tracking-[0.16em] text-white uppercase backdrop-blur-sm"
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full transition-colors ${open ? 'bg-brass' : 'bg-white/60'}`}
              />
              {open ? 'Fechar' : 'Menu'}
            </button>
          </div>
        </div>
      </div>

      {/* Accessible mobile navigation drawer */}
      <div
        id="mobile-drawer"
        inert={!open}
        className={`fixed inset-0 -z-10 flex flex-col justify-between bg-void/96 px-6 pt-28 pb-10 backdrop-blur-xl transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <nav aria-label="Menu móvel" className="flex flex-col gap-5">
          {nav.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => go(e, () => setOpen(false))}
              className="flex items-baseline gap-4 border-b border-white/10 pb-4 font-display text-[1.35rem] tracking-[0.1em] text-white uppercase transition-colors hover:text-brass"
            >
              <span className="font-mono text-label text-brass">0{i + 1}</span>
              {item.label}
            </a>
          ))}
          <a
            href="#orcamento"
            onClick={(e) => go(e, () => setOpen(false))}
            className="mt-4 inline-flex items-center justify-center rounded-full bg-brass px-6 py-3.5 font-mono text-label font-medium text-void uppercase"
          >
            Solicitar orçamento
          </a>
        </nav>

        <div className="space-y-1.5 border-t border-white/10 pt-5 font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
          <p className="text-regolith">{professional.shortName} · {professional.crea}</p>
          <p>{professional.address}</p>
          <div className="flex flex-wrap gap-4 pt-1">
            <a
              href={buildWhatsAppUrl(professional.floatingMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brass hover:text-white"
            >
              WhatsApp {professional.whatsappDisplay} ↗
            </a>
            <a
              href={professional.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-regolith/80 hover:text-brass"
            >
              {professional.instagram} ↗
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const wordmarkRef = useFitText<HTMLSpanElement>();

  return (
    <footer className="relative border-t border-white/10 bg-void pt-14 pb-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-[4vw]">
        {/* Architectural metadata strip */}
        <div className="flex flex-col gap-6 pb-10 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-3.5">
            <SeibelMonogram className="mt-0.5 size-9 shrink-0 text-white" />
            <div>
              <p className="font-display text-[0.875rem] tracking-[0.18em] text-white uppercase">
                {professional.brandName}
              </p>
              <p className="mt-1 font-mono text-label text-dust uppercase">
                {professional.shortName} · {professional.crea}
              </p>
              <p className="mt-1.5 text-[0.875rem] text-regolith/80">{professional.address}</p>
              <p className="mt-0.5 text-[0.8125rem] text-dust">{professional.regionCoverage}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-label text-regolith/70 uppercase">
            <a
              href={buildWhatsAppUrl(professional.floatingMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brass transition-colors hover:text-white"
            >
              WhatsApp {professional.whatsappDisplay} ↗
            </a>
            <a
              href={professional.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-brass"
            >
              {professional.instagram} ↗
            </a>
            <a
              href="#servicos"
              onClick={(e) => go(e)}
              className="transition-colors hover:text-white"
            >
              Serviços
            </a>
            <a
              href="#orcamento"
              onClick={(e) => go(e)}
              className="transition-colors hover:text-white"
            >
              Orçamento
            </a>
            <a
              href="#top"
              onClick={(e) => go(e)}
              className="text-brass transition-colors hover:text-white"
            >
              Topo ↑
            </a>
          </div>
        </div>

        {/* Measured edge-to-edge architectural wordmark */}
        <div
          className="overflow-hidden border-y border-white/10 py-6 md:py-8"
          aria-hidden="true"
        >
          <span
            ref={wordmarkRef}
            className="inline-block whitespace-nowrap font-display leading-[0.88] tracking-[0.06em] text-regolith/90 uppercase select-none"
          >
            {professional.wordmark}
          </span>
        </div>

        {/* Bottom colophon */}
        <div className="mt-6 flex flex-col gap-3 font-mono text-[0.6875rem] tracking-[0.12em] text-dust/80 uppercase md:flex-row md:items-center md:justify-between">
          <span>
            © {new Date().getFullYear()} {professional.brandName} · {professional.city}
          </span>
          <span className="text-dust/65 normal-case tracking-normal md:text-right">
            {footerNote}
          </span>
        </div>
      </div>
    </footer>
  );
}
