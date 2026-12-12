import {useEffect, useRef, useState, type FormEvent} from 'react';
import {buildWhatsAppUrl, pillars, professional, quoteSection} from '../content';
import {useReveals} from '../hooks/useReveals';

interface QuoteReserveProps {
  selectedService: string;
  onSelectService: (service: string) => void;
}

const CUSTOM_SERVICE_OPTION = 'Outro / Diagnóstico Técnico';
const SERVICE_OPTIONS = [...pillars.items.map((item) => item.name), CUSTOM_SERVICE_OPTION];
const DEFAULT_SERVICE = SERVICE_OPTIONS[0] ?? CUSTOM_SERVICE_OPTION;

export function QuoteReserve({selectedService, onSelectService}: QuoteReserveProps) {
  const rootRef = useReveals<HTMLElement>();
  const nameInputRef = useRef<HTMLInputElement>(null);

  const activeService = selectedService || DEFAULT_SERVICE;
  const cleanWhatsappDisplay =
    professional.whatsappDisplay.replace(/\s*\[.*?\]\s*/g, '').trim() ||
    'WhatsApp Direto · Seibel Engenharia';

  const [name, setName] = useState('');
  const [projectType, setProjectType] = useState(quoteSection.projectTypes[0] ?? 'Residencial Novo');
  const [city, setCity] = useState('Nova Venécia - ES');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Sync default selectedService upward once if empty so state stays consistent.
  useEffect(() => {
    if (!selectedService && DEFAULT_SERVICE) {
      onSelectService(DEFAULT_SERVICE);
    }
  }, [selectedService, onSelectService]);

  const buildFormattedMessage = () => {
    const lines = [
      `Olá, ${professional.shortName}! Vim pelo site da ${professional.brandName} e gostaria de solicitar um orçamento.`,
      '',
      `• Nome: ${name.trim()}`,
      `• Serviço desejado: ${activeService}`,
      `• Tipo de empreendimento: ${projectType}`,
      `• Cidade / UF: ${city.trim() || 'Não informada'}`,
    ];
    if (summary.trim()) {
      lines.push(`• Resumo da obra / terreno: ${summary.trim()}`);
    }
    return lines.join('\n');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError('Por favor, informe seu nome para prepararmos o atendimento.');
      nameInputRef.current?.focus();
      return;
    }

    setError(null);
    setCopied(false);
    const formatted = buildFormattedMessage();
    setSubmittedMessage(formatted);
    const url = buildWhatsAppUrl(formatted);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard API unavailable in restricted contexts; textarea preview stays selectable.
      setCopied(false);
    }
  };

  const submittedUrl = submittedMessage ? buildWhatsAppUrl(submittedMessage) : '';

  return (
    <section
      id="orcamento"
      ref={rootRef}
      aria-labelledby="orcamento-title"
      className="relative overflow-hidden border-t border-white/10 bg-void-2 px-4 py-24 sm:px-6 sm:py-32 md:px-[6vw]"
    >
      {/* Subtle architectural brass/blueprint horizon glow along the bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px]"
        style={{
          background:
            'radial-gradient(62% 58% at 50% 100%, rgba(201, 163, 91, 0.14), rgba(107, 163, 214, 0.05) 48%, transparent 74%)',
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-[1360px] gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
        {/* Left column — editorial heading + structured contact specs */}
        <div data-reveal className="lg:col-span-5">
          <p className="font-mono text-label text-brass uppercase">{quoteSection.eyebrow}</p>
          <h2 id="orcamento-title" className="mt-4 font-display text-display text-white">
            {quoteSection.headingBefore}
            <em className="font-serif font-normal italic text-brass">{quoteSection.headingSerif}</em>
            {quoteSection.headingAfter}
          </h2>
          <p className="mt-5 max-w-[46ch] text-body text-regolith/80">{quoteSection.body}</p>

          <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
            <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                Registro Técnico
              </dt>
              <dd className="font-mono text-[0.8125rem] text-brass">{professional.crea}</dd>
            </div>

            <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                Escritório
              </dt>
              <dd className="text-[0.9375rem] text-white sm:text-right">
                {professional.address}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                Atuação
              </dt>
              <dd className="text-[0.9375rem] text-regolith/90 sm:text-right">
                {professional.regionCoverage}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                WhatsApp
              </dt>
              <dd className="font-mono text-[0.875rem] tabular-nums text-white sm:text-right">
                <a
                  href={buildWhatsAppUrl(professional.floatingMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-brass"
                >
                  {cleanWhatsappDisplay} ↗
                </a>
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                Instagram
              </dt>
              <dd className="text-[0.9375rem] text-white sm:text-right">
                <a
                  href={professional.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-brass"
                >
                  {professional.instagram} ↗
                </a>
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                E-mail
              </dt>
              <dd className="break-all text-[0.9375rem] text-regolith/90 sm:text-right">
                {professional.email}
              </dd>
            </div>
          </dl>

          {quoteSection.responseNote && (
            <p className="mt-5 font-mono text-[0.75rem] leading-[1.55] tracking-[0.06em] text-dust">
              {quoteSection.responseNote}
            </p>
          )}
        </div>

        {/* Right column — interactive guided pre-quote form */}
        <div
          data-reveal
          style={{transitionDelay: '90ms'}}
          className="rounded-[20px] border border-white/10 bg-void/90 p-6 sm:p-8 lg:col-span-7 lg:p-10"
        >
          {submittedMessage ? (
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-brass/40 bg-brass/15 px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.14em] text-brass uppercase">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brass" />
                <span>Pré-orçamento estruturado</span>
              </div>

              <div>
                <h3 className="font-display text-[1.35rem] leading-[1.25] text-white">
                  Sua mensagem foi preparada para o WhatsApp.
                </h3>
                <p className="mt-2.5 text-body text-dust">
                  Caso a nova aba não tenha aberto automaticamente, utilize o botão abaixo ou copie o
                  resumo técnico para enviar diretamente ao engenheiro.
                </p>
              </div>

              <div className="rounded-[12px] border border-white/10 bg-void-2/90 p-4">
                <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-dust uppercase">
                  Resumo gerado
                </p>
                <pre className="mt-2.5 whitespace-pre-wrap font-sans text-[0.9rem] leading-[1.6] text-regolith">
                  {submittedMessage}
                </pre>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={submittedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brass px-6 py-3.5 font-mono text-label font-medium text-void uppercase transition-colors hover:bg-[#d8b672]"
                >
                  <span>Abrir no WhatsApp</span>
                  <span aria-hidden="true">↗</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3.5 font-mono text-label text-white uppercase transition-colors hover:border-brass hover:text-brass"
                >
                  <span>{copied ? 'Mensagem copiada ✓' : 'Copiar mensagem'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubmittedMessage(null)}
                  className="inline-flex cursor-pointer items-center justify-center px-3 py-2 font-mono text-label text-dust uppercase transition-colors hover:text-white"
                >
                  Editar dados
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-brass uppercase">
                    Briefing rápido
                  </p>
                  <p className="mt-1 text-[0.9375rem] text-regolith/90">
                    Preencha os dados essenciais para agilizarmos sua análise técnica.
                  </p>
                </div>
                <span className="hidden rounded-[4px] border border-white/10 bg-surface/65 px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.12em] text-dust uppercase sm:inline-block">
                  ~1 min
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="quote-name"
                    className="block font-mono text-[0.6875rem] tracking-[0.14em] text-regolith/80 uppercase"
                  >
                    Seu nome <span className="text-brass">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="quote-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Ex.: Mariana Souza"
                    aria-invalid={Boolean(error)}
                    className="mt-2 w-full rounded-[10px] border border-white/12 bg-void-2 px-4 py-3 text-[0.9375rem] text-white placeholder:text-dust/60 transition-colors focus:border-brass focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quote-city"
                    className="block font-mono text-[0.6875rem] tracking-[0.14em] text-regolith/80 uppercase"
                  >
                    Cidade / UF
                  </label>
                  <input
                    id="quote-city"
                    name="city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex.: Nova Venécia - ES"
                    className="mt-2 w-full rounded-[10px] border border-white/12 bg-void-2 px-4 py-3 text-[0.9375rem] text-white placeholder:text-dust/60 transition-colors focus:border-brass focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="quote-service"
                  className="block font-mono text-[0.6875rem] tracking-[0.14em] text-regolith/80 uppercase"
                >
                  Serviço desejado
                </label>
                <select
                  id="quote-service"
                  name="service"
                  value={activeService}
                  onChange={(e) => onSelectService(e.target.value)}
                  className="mt-2 w-full cursor-pointer rounded-[10px] border border-white/12 bg-void-2 px-4 py-3 text-[0.9375rem] text-white transition-colors focus:border-brass focus:outline-none"
                >
                  {SERVICE_OPTIONS.map((option) => (
                    <option key={option} value={option} className="bg-void text-white">
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset>
                <legend className="font-mono text-[0.6875rem] tracking-[0.14em] text-regolith/80 uppercase">
                  Tipo de empreendimento
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {quoteSection.projectTypes.map((type) => {
                    const active = projectType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setProjectType(type)}
                        className={`cursor-pointer rounded-[6px] border px-3.5 py-2 text-[0.8125rem] transition-colors duration-200 ${
                          active
                            ? 'border-brass bg-brass/15 text-white'
                            : 'border-white/12 bg-void-2/80 text-dust hover:border-white/25 hover:text-regolith'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="quote-summary"
                  className="block font-mono text-[0.6875rem] tracking-[0.14em] text-regolith/80 uppercase"
                >
                  Breve resumo da obra ou terreno
                </label>
                <textarea
                  id="quote-summary"
                  name="summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Ex.: Terreno de 360 m², construção residencial térrea de ~180 m², previsão de início no próximo semestre..."
                  className="mt-2 w-full resize-y rounded-[10px] border border-white/12 bg-void-2 px-4 py-3 text-[0.9375rem] text-white placeholder:text-dust/60 transition-colors focus:border-brass focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-[8px] border border-brass/50 bg-brass/10 px-4 py-2.5 text-[0.875rem] text-white"
                >
                  {error}
                </p>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  className="group inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-brass px-7 py-4 font-mono text-label font-medium text-void uppercase transition-colors duration-200 hover:bg-[#d8b672]"
                >
                  <span>Enviar pré-orçamento pelo WhatsApp</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                  >
                    →
                  </span>
                </button>
                {quoteSection.disclaimer && (
                  <p className="mt-3 text-center text-[0.75rem] leading-[1.5] text-dust">
                    {quoteSection.disclaimer}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
