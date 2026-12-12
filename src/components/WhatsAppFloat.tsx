import {useEffect, useRef} from 'react';
import {buildWhatsAppUrl, professional} from '../content';
import {onFrame} from '../lib/scroll';

interface WhatsAppFloatProps {
  onOpenQuote?: () => void;
}

function WhatsAppIcon({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M20.5 11.75a8.5 8.5 0 0 1-12.56 7.46L3.5 20.5l1.34-4.29A8.5 8.5 0 1 1 20.5 11.75Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 8.75c-.22-.46-.45-.47-.66-.48h-.56c-.2 0-.52.08-.79.37-.27.3-1.03 1.01-1.03 2.46s1.05 2.86 1.2 3.05c.15.2 2.03 3.24 5.02 4.41 2.48.98 2.98.78 3.52.73.54-.05 1.73-.71 1.98-1.4.24-.69.24-1.28.17-1.4-.07-.12-.27-.2-.56-.34-.29-.15-1.73-.86-2-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.15-.17.2-.34.22-.63.07-.3-.15-1.25-.46-2.37-1.46-.88-.78-1.47-1.74-1.64-2.04-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.49.1-.2.05-.37-.02-.52-.08-.15-.65-1.59-.9-2.16Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Unobtrusive floating WhatsApp pill driven directly from the single rAF scroll
 * loop (zero mid-scroll React state). Stays hidden while the Hero HUD, the
 * QuoteReserve form (`#orcamento`), or the Footer are in view so it never
 * overlaps telemetry, form controls, or colophon text.
 */
export function WhatsAppFloat({onOpenQuote}: WhatsAppFloatProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);

  const href = buildWhatsAppUrl(professional.floatingMessage);
  const cleanPhone = professional.whatsappDisplay.replace(/\s*\[.*?\]\s*/g, '').trim();

  useEffect(() => {
    let lastVisible: boolean | null = null;

    const applyVisibility = () => {
      const wrapper = wrapperRef.current;
      const link = linkRef.current;
      if (!wrapper || !link) return;

      const vh = window.innerHeight || 1;
      const heroEl = document.getElementById('top');
      const quoteEl = document.getElementById('orcamento');
      const footerEl = document.querySelector('footer');

      const inHero = heroEl
        ? heroEl.getBoundingClientRect().bottom > vh * 1.05
        : window.scrollY < 450;

      const inQuote = quoteEl
        ? quoteEl.getBoundingClientRect().top < vh * 0.92 && quoteEl.getBoundingClientRect().bottom > 0
        : false;

      const inFooter = footerEl
        ? footerEl.getBoundingClientRect().top < vh && footerEl.getBoundingClientRect().bottom > 0
        : false;

      const visible = !inHero && !inQuote && !inFooter;
      if (visible === lastVisible) return;
      lastVisible = visible;

      wrapper.dataset.visible = visible ? 'true' : 'false';
      wrapper.setAttribute('aria-hidden', String(!visible));
      link.tabIndex = visible ? 0 : -1;
    };

    applyVisibility();
    return onFrame(applyVisibility);
  }, []);

  return (
    <div
      ref={wrapperRef}
      data-visible="false"
      aria-hidden="true"
      className="pointer-events-none fixed right-4 bottom-4 z-40 translate-y-2 opacity-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[visible=true]:pointer-events-auto data-[visible=true]:translate-y-0 data-[visible=true]:opacity-100 motion-reduce:transition-none sm:right-5 sm:bottom-5"
      style={{paddingBottom: 'env(safe-area-inset-bottom, 0px)'}}
    >
      <a
        ref={linkRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        onClick={() => onOpenQuote?.()}
        title={`WhatsApp Seibel Engenharia · ${cleanPhone}`}
        aria-label={`Solicitar orçamento via WhatsApp ${cleanPhone}`}
        className="group inline-flex items-center gap-2.5 rounded-full border border-brass/45 bg-void-2/95 px-4 py-3 text-white shadow-[0_14px_36px_-12px_rgba(0,0,0,0.75)] backdrop-blur-md transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-brass hover:bg-surface motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <WhatsAppIcon className="size-4 shrink-0 text-brass" />
        <span className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase">
          <span className="sm:hidden">WhatsApp</span>
          <span className="hidden sm:inline">Orçamento WhatsApp</span>
        </span>
      </a>
    </div>
  );
}
