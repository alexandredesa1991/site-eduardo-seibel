import {pillars} from '../content';
import {useReveals} from '../hooks/useReveals';
import {scrollToHash} from '../lib/scroll';

interface ServicePillarsProps {
  onSelectService?: (serviceName: string) => void;
}

/**
 * Architectural blueprint drafting marks — geometric compass, structural grid,
 * and precision angle arcs replacing decorative glows with technical linework.
 */
function DraftingMark({variant, featured}: {variant: number; featured?: boolean}) {
  const tone = featured ? 'text-brass/20' : 'text-white/10';
  const baseClass = `pointer-events-none absolute -top-6 -right-6 size-40 ${tone} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0`;

  if (variant === 0) {
    // Blueprint compass & concentric arc elevation
    return (
      <svg viewBox="0 0 160 160" fill="none" aria-hidden="true" className={baseClass}>
        <circle cx="80" cy="80" r="64" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="80" cy="80" r="44" stroke="currentColor" strokeWidth="1" />
        <path d="M80 8v144M8 80h144" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
        <path d="M80 80 L132 36" stroke="currentColor" strokeWidth="1" />
        <circle cx="80" cy="80" r="3" fill="currentColor" />
      </svg>
    );
  }

  if (variant === 1) {
    // Structural module grid & radial drafting arc (featured pillar)
    return (
      <svg viewBox="0 0 160 160" fill="none" aria-hidden="true" className={baseClass}>
        <rect x="24" y="24" width="112" height="112" stroke="currentColor" strokeWidth="0.9" />
        <rect x="46" y="46" width="68" height="68" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 4" />
        <path d="M24 80h112M80 24v112" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
        <path d="M24 136 A112 112 0 0 1 136 24" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="80" cy="80" r="18" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }

  // Precision protractor / angular axes
  return (
    <svg viewBox="0 0 160 160" fill="none" aria-hidden="true" className={baseClass}>
      <path d="M20 120 A60 60 0 0 1 140 120" stroke="currentColor" strokeWidth="1" />
      <path d="M40 120 A40 40 0 0 1 120 120" stroke="currentColor" strokeWidth="0.85" strokeDasharray="3 4" />
      <path d="M16 120h128M80 24v96M80 120L34 46M80 120L126 46" stroke="currentColor" strokeWidth="0.75" opacity="0.7" />
      <circle cx="80" cy="120" r="3.5" fill="currentColor" />
    </svg>
  );
}

export function ServicePillars({onSelectService}: ServicePillarsProps) {
  const rootRef = useReveals<HTMLElement>();

  const handleSelect = (serviceName: string) => {
    onSelectService?.(serviceName);
    scrollToHash('#orcamento');
  };

  return (
    <section
      id="servicos"
      ref={rootRef}
      aria-labelledby="servicos-title"
      className="relative border-t border-white/10 bg-void px-4 py-24 sm:px-6 sm:py-32 md:px-[6vw]"
    >
      <div className="mx-auto max-w-[1360px]">
        <div data-reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[44rem]">
            <p className="font-mono text-label text-brass uppercase">{pillars.eyebrow}</p>
            <h2 id="servicos-title" className="mt-4 font-display text-display text-white">
              {pillars.headingBefore}
              <em className="font-serif font-normal italic text-brass">{pillars.headingSerif}</em>
              {pillars.headingAfter}
            </h2>
          </div>
          {pillars.note && (
            <p className="max-w-[24rem] font-mono text-label text-dust uppercase md:text-right">
              {pillars.note}
            </p>
          )}
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3 lg:gap-7">
          {pillars.items.map((item, idx) => {
            const isFeatured = Boolean(item.featured);
            const isTagFeaturedLabel = item.tag.trim().toLowerCase() === 'mais procurado';

            return (
              <article
                key={item.id ?? item.name}
                data-reveal
                style={{transitionDelay: `${idx * 90}ms`}}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-[20px] p-7 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.2,0.7,0.1,1)] hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8 ${
                  isFeatured
                    ? 'bg-void-2 ring-1 ring-brass/60 shadow-[0_24px_64px_-34px_rgba(201,163,91,0.22)]'
                    : 'bg-void-2/75 ring-1 ring-white/10 hover:ring-white/20'
                }`}
              >
                <DraftingMark variant={idx % 3} featured={isFeatured} />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 rounded-[4px] border border-white/10 bg-surface/65 px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                      <span className="tabular-nums text-brass">{item.code}</span>
                      {!isTagFeaturedLabel && (
                        <>
                          <span aria-hidden="true" className="text-white/20">
                            /
                          </span>
                          <span>{item.tag}</span>
                        </>
                      )}
                      {isTagFeaturedLabel && (
                        <>
                          <span aria-hidden="true" className="text-white/20">
                            /
                          </span>
                          <span>Gestão técnica</span>
                        </>
                      )}
                    </div>

                    {isFeatured && (
                      <span className="rounded-[4px] border border-brass/40 bg-brass/15 px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.14em] text-brass uppercase">
                        Mais procurado
                      </span>
                    )}
                  </div>

                  <h3 className="mt-7 font-display text-[1.2rem] leading-[1.28] tracking-[0.02em] text-white sm:text-[1.325rem]">
                    {item.name}
                  </h3>

                  <p className="mt-3 text-body text-dust">{item.summary}</p>

                  <div className="my-6 h-px bg-white/10" aria-hidden="true" />

                  <ul className="space-y-3">
                    {item.lines.map((line) => (
                      <li key={line} className="flex items-start gap-3 text-[0.9375rem] leading-[1.55] text-regolith/90">
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-[1px] bg-brass"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 mt-9 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSelect(item.name)}
                    className={`group/btn inline-flex w-full cursor-pointer items-center justify-between rounded-full px-6 py-3.5 font-mono text-label uppercase transition-colors duration-200 ${
                      isFeatured
                        ? 'bg-brass font-medium text-void hover:bg-[#d8b672]'
                        : 'border border-white/15 bg-transparent text-white hover:border-brass hover:text-brass'
                    }`}
                  >
                    <span>{item.cta}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/btn:translate-x-1 motion-reduce:transition-none"
                    >
                      →
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
