import {useState} from 'react';
import {faqSection} from '../content';
import {useReveals} from '../hooks/useReveals';
import {scrollToHash} from '../lib/scroll';

export function TechnicalFaq() {
  const rootRef = useReveals<HTMLElement>();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section
      id="faq"
      ref={rootRef}
      aria-labelledby="faq-title"
      className="relative border-t border-white/10 bg-void px-4 py-24 sm:px-6 sm:py-32 md:px-[6vw]"
    >
      <div className="mx-auto grid max-w-[1360px] gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Intro column */}
        <div data-reveal className="lg:col-span-4">
          <p className="font-mono text-label text-brass uppercase">{faqSection.eyebrow}</p>
          <h2 id="faq-title" className="mt-4 font-display text-display text-white">
            {faqSection.headingBefore}
            <em className="font-serif font-normal italic text-brass">{faqSection.headingSerif}</em>
            {faqSection.headingAfter}
          </h2>
          {faqSection.subtitle && (
            <p className="mt-5 text-body text-dust">{faqSection.subtitle}</p>
          )}

          <div className="mt-8 border-t border-white/10 pt-6">
            <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
              Precisa de orientação para o seu lote ou obra?
            </p>
            <button
              type="button"
              onClick={() => scrollToHash('#orcamento')}
              className="group mt-3 inline-flex cursor-pointer items-center gap-2 font-mono text-label text-brass uppercase transition-colors hover:text-white"
            >
              <span>Falar direto com o engenheiro</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            </button>
          </div>
        </div>

        {/* Accessible accordion list */}
        <div
          data-reveal
          style={{transitionDelay: '90ms'}}
          className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8"
        >
          {faqSection.items.map((item, index) => {
            const isOpen = openIndex === index;
            const buttonId = `faq-trigger-${item.id ?? index}`;
            const panelId = `faq-panel-${item.id ?? index}`;
            const num = item.code ?? String(index + 1).padStart(2, '0');

            return (
              <div key={item.id ?? item.question} className="py-1">
                <h3 className="m-0">
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                    className="group flex w-full cursor-pointer items-start justify-between gap-5 py-5 text-left transition-colors duration-200 hover:text-white focus-visible:outline-offset-2 sm:py-6"
                  >
                    <span className="flex items-baseline gap-4 sm:gap-5">
                      <span
                        className={`shrink-0 font-mono text-label tabular-nums transition-colors duration-200 ${
                          isOpen ? 'text-brass' : 'text-dust group-hover:text-regolith'
                        }`}
                      >
                        {num}
                      </span>
                      <span className="font-sans text-[1.03125rem] leading-[1.4] font-medium text-white sm:text-[1.125rem]">
                        {item.question}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`mt-1 flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                        isOpen
                          ? 'border-brass/60 bg-brass/10 text-brass'
                          : 'border-white/15 text-dust group-hover:border-white/30 group-hover:text-white'
                      }`}
                    >
                      <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
                        <path d="M3 8h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                        <path
                          d="M8 3v10"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          className={`origin-center transition-transform duration-300 ease-[cubic-bezier(0.2,0.7,0.1,1)] motion-reduce:transition-none ${
                            isOpen ? 'scale-y-0 opacity-0' : 'scale-y-100 opacity-100'
                          }`}
                        />
                      </svg>
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-6 pl-9 pr-4 text-body text-regolith/80 sm:pl-10 sm:pr-12">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
