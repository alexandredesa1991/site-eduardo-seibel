import {about, buildWhatsAppUrl, professional} from '../content';
import {useReveals} from '../hooks/useReveals';

function InstagramIcon({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function AboutEngineer() {
  const rootRef = useReveals<HTMLElement>();

  return (
    <section
      id="sobre"
      ref={rootRef}
      aria-labelledby="sobre-title"
      className="relative border-t border-white/10 bg-void-2 px-4 py-24 sm:px-6 sm:py-32 md:px-[6vw]"
    >
      <div className="mx-auto grid max-w-[1360px] gap-12 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left / Media & verified feedback column */}
        <div data-reveal className="space-y-6 lg:col-span-6">
          <div className="rounded-[20px] border border-white/10 bg-void p-3 sm:p-4">
            <div className="relative aspect-[1196/736] overflow-hidden rounded-[12px] bg-void-2">
              <img
                src={about.portrait.src}
                alt={about.portrait.alt}
                width={1196}
                height={736}
                loading="lazy"
                decoding="async"
                className="size-full object-cover object-center"
              />
              {/* Subtle architectural corner brackets framing the real photograph */}
              <div
                aria-hidden="true"
                className="brackets pointer-events-none absolute inset-3 text-brass/40"
              />
            </div>

            <div className="mt-3 space-y-2 rounded-[10px] border border-white/8 bg-void-2/75 px-4 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-brass uppercase">
                    {professional.crea}
                  </p>
                  <p className="mt-0.5 font-sans text-[0.9375rem] font-medium text-white">
                    {professional.fullName}
                  </p>
                </div>
                <span className="rounded-[4px] border border-white/10 bg-surface/70 px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.12em] text-regolith/85 uppercase">
                  {professional.city}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2 font-mono text-[0.625rem] tracking-[0.1em] text-dust uppercase">
                <span>{professional.address}</span>
                <span className="text-dust/75">{professional.coordinates}</span>
              </div>
            </div>
          </div>

          {/* Verified public feedback stacked neatly below the portrait */}
          {about.testimonials.length > 0 && (
            <div data-reveal style={{transitionDelay: '180ms'}} className="space-y-4">
              {about.testimonials.map((item) => (
                <figure
                  key={item.author}
                  className="rounded-[16px] border border-brass/25 bg-void/85 p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-brass uppercase">
                      Depoimento público verificado
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-serif text-2xl leading-none text-brass/60"
                    >
                      ”
                    </span>
                  </div>
                  <blockquote className="mt-3 text-[1rem] leading-[1.6] text-regolith">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.6875rem] tracking-[0.12em] text-dust uppercase">
                    <span className="text-white">{item.author}</span>
                    <span aria-hidden="true" className="text-white/25">
                      ·
                    </span>
                    <span>{item.context}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>

        {/* Right / Editorial text & credentials column */}
        <div className="lg:col-span-6">
          <div data-reveal>
            <p className="font-mono text-label text-brass uppercase">{about.eyebrow}</p>
            <h2 id="sobre-title" className="mt-4 font-display text-display text-white">
              {about.headingBefore}
              <em className="font-serif font-normal italic text-brass">{about.headingSerif}</em>
              {about.headingAfter}
            </h2>
          </div>

          {about.quote && (
            <blockquote
              data-reveal
              style={{transitionDelay: '70ms'}}
              className="mt-7 border-l-2 border-brass pl-5 font-serif text-[1.45rem] leading-[1.35] italic text-white/95 sm:text-[1.7rem]"
            >
              “{about.quote}”
            </blockquote>
          )}

          <div
            data-reveal
            style={{transitionDelay: '120ms'}}
            className="mt-6 max-w-[60ch] space-y-4 text-body text-regolith/80"
          >
            {about.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {/* Structured credentials grid */}
          <dl
            data-reveal
            style={{transitionDelay: '170ms'}}
            className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {about.credentials.map((cred) => (
              <div
                key={cred.label}
                className="rounded-[12px] border border-white/10 bg-void/75 px-4 py-3.5"
              >
                <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                  {cred.label}
                </dt>
                <dd className="mt-1.5 text-[0.9375rem] font-medium text-white">{cred.value}</dd>
              </div>
            ))}
          </dl>

          {/* Direct channels — Instagram & WhatsApp */}
          <div data-reveal style={{transitionDelay: '210ms'}} className="mt-7 flex flex-wrap gap-3">
            <a
              href={professional.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/15 bg-void/70 px-5 py-3 font-mono text-label text-regolith uppercase transition-colors duration-200 hover:border-brass hover:text-white"
            >
              <InstagramIcon className="size-4 text-brass" />
              <span>{professional.instagram}</span>
              <span className="text-dust transition-colors group-hover:text-brass">↗</span>
            </a>

            <a
              href={buildWhatsAppUrl(professional.floatingMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex flex-wrap items-center gap-2.5 rounded-full border border-brass/35 bg-brass/[0.08] px-5 py-3 font-mono text-label tabular-nums text-white uppercase transition-colors duration-200 hover:border-brass hover:bg-brass/15"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-brass" />
              <span>
                {professional.whatsappDisplay.replace(/\s*\[.*?\]\s*/g, '').trim() ||
                  'WhatsApp Direto'}
              </span>
              <span className="text-brass">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
