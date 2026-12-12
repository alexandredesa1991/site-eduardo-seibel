# Pipeline de Retratos Editoriais — Seibel Engenharia (`blend-portrait.py`)

Este guia documenta a produção e integração de retratos fotográficos do **Eng. Civil Eduardo Seibel (CREA-ES 053434/D)** diretamente sobre as superfícies azul-noite arquitetônicas da **Seibel Engenharia** (`#07101A` e `#0C1926`), com iluminação de recorte em latão quente (`#C9A35B`) e emenda 100% invisível — sem recorte artificial (*chroma-key*) e sem halos nos ombros ou cabelo.

---

## Regra de ouro (por que NÃO usar recorte ou fundo verde)

Recortes automáticos ou *chroma-key* verde geram contornos duros com aparência de "adesivo" e deixam halos claros sobre fundos escuros profundos como `#07101A` e `#0C1926`.

O pipeline validado em produção usa **2 etapas**:
1. **Fotografar ou adaptar o retrato original do Eduardo sobre um fundo de estúdio escuro contínuo** calibrado próximo ao azul-noite arquitetônico (`#0C1926` ou `#07101A`), com luz principal suave e *rim light* sutil em tom latão/âmbar quente (`#C9A35B`).
2. **Processar via `scripts/blend-portrait.py` em `--mode dark`**, que mede o fundo real da foto, aplica calibração tonal aditiva apenas nas áreas neutras escuras e suaviza (*smoothstep*) as bordas externas diretamente para o hexadecimal exato do CSS.

---

## Cores-alvo do sistema visual Seibel Engenharia

| Uso no site | Superfície CSS | Hex exato | Proporção | Arquivo final sugerido |
|---|---|---|---|---|
| **Retrato Seção Sobre (principal)** | `--surface-elevated` | `#0C1926` | `4:5` | `public/media/eduardo-sobre.webp` |
| **Retrato de Destaque / Fundo Profundo** | `--ground` | `#07101A` | `4:5` ou `3:4` | `public/media/eduardo-hero.webp` |
| **Card Editorial no Reel (se incluir retrato)** | `--ground` | `#07101A` | `3:4` | `public/media/reel-consultoria.webp` |

> **Paleta de apoio de luz e vestuário:**
> - **Fundo profundo:** `#07101A` (azul-noite arquitetônico)
> - **Superfície elevada (card Sobre):** `#0C1926` (navy grafite técnico)
> - **Luz de recorte / destaque:** `#C9A35B` (latão arquitetônico escovado / âmbar quente)
> - **Luz principal (key light):** branco frio limpo `#DCE5EE` (5200K–5600K) para leitura precisa de pele e traços
> - **Vestuário recomendado:** camisa social estruturada azul-marinho, grafite ou off-white fosco, blazer escuro de corte limpo ou polo técnica minimalista (evitar estampas chamativas ou branco estourado).

---

## Passo 1 · Prompts prontos para geração / adaptação de retrato (Nano Banana / Gemini Image)

Envie uma **foto real e bem iluminada do Eng. Eduardo Seibel como imagem de referência** e utilize o prompt correspondente à superfície onde a foto será inserida.

### 1. Retrato Principal — Seção Sobre (Fundo `#0C1926`, proporção `4:5`)

```text
High-end Swiss architectural editorial studio portrait preserving the EXACT face,
identity, expression, hair, skin tone, and natural posture of the civil engineer
in the reference photo.
Confident, approachable, poised half-body portrait wearing tailored dark charcoal
or deep navy architectural attire (subtle matte texture, crisp collar).
Place him centered against a completely seamless, flat, evenly lit deep midnight
navy-slate studio backdrop with exact uniform color #0C1926 (no wall corners,
no background objects, no harsh vignette, no text or watermarks).
Clean soft directional editorial key light (5400K) sculpting the face naturally,
paired with a delicate warm brushed-brass rim light (#C9A35B tone) grazing one
shoulder and hairline to separate the silhouette subtly from the #0C1926 backdrop.
Leave generous empty #0C1926 margin at the top, left, and right edges; crop cleanly
at the mid-torso touching the bottom edge.
Shot on medium-format 85mm lens, crisp eye focus, authentic skin texture, 4:5 vertical framing.
```

### 2. Retrato Institucional — Superfície Profunda / Hero ou Contato (Fundo `#07101A`, proporção `4:5`)

```text
High-end architectural leadership studio portrait preserving the EXACT face,
identity, hair, and calm authoritative expression of the civil engineer in the
reference photo.
Three-quarter studio pose wearing dark architectural slate blazer over a clean
dark knit or crisp matte shirt.
Completely seamless, flat, evenly lit ultra-deep midnight navy studio backdrop
with exact uniform color #07101A (no furniture, no clutter, no gradients on edges).
Refined low-key editorial lighting: soft cool-neutral key light (#DCE5EE quality)
for natural skin tones and subtle warm golden-brass edge rim light (#C9A35B)
separating shoulders and hair cleanly against #07101A.
Generous clean #07101A breathing room on top and both sides so the image blends
seamlessly into a dark navy webpage. Ultra-sharp photographic realism, 4:5 portrait.
```

### 3. Retrato Técnico Editorial — Opcional para Card de Consultoria / Obra (Fundo `#07101A`, proporção `3:4`)

```text
Moody editorial portrait of the civil engineer preserving the EXACT face, hair,
and identity from the reference photo, holding a rolled architectural blueprint
tube or precision dark metal scale ruler naturally at chest level.
Seamless deep midnight navy studio background with exact uniform color #07101A
(completely uniform dark perimeter on top, left, right, and lower corners).
Architectural studio lighting: controlled soft frontal key light and restrained
warm brass-amber rim lighting (#C9A35B) creating sculptural depth without washing
out the #07101A background.
Generous empty #07101A margin around the subject, 3:4 vertical framing, zero text,
zero logos, zero watermarks.
```

---

## Passo 2 · Calibração exata com `scripts/blend-portrait.py`

Com **Python 3 + Pillow** instalados (`pip install pillow`), salve a foto gerada ou fotografada em uma pasta temporária (ex.: `raw/`) e execute os comandos abaixo a partir da raiz do repositório:

```bash
# 1. Retrato principal da seção Sobre (superfície #0C1926)
python3 scripts/blend-portrait.py raw/eduardo-sobre.jpg public/media/eduardo-sobre.webp \
  --mode dark --color '#0C1926' \
  --left 0.12 --right 0.12 --top 0.12 --bottom 0.16 \
  --max-width 1000 --quality 88

# 2. Retrato institucional sobre fundo profundo (#07101A)
python3 scripts/blend-portrait.py raw/eduardo-hero.jpg public/media/eduardo-hero.webp \
  --mode dark --color '#07101A' \
  --left 0.12 --right 0.12 --top 0.12 --bottom 0.16 \
  --max-width 1000 --quality 88

# 3. Retrato opcional no carrossel 3:4 (fundo #07101A)
python3 scripts/blend-portrait.py raw/eduardo-consultoria.jpg public/media/reel-consultoria.webp \
  --mode dark --color '#07101A' \
  --left 0.10 --right 0.10 --top 0.10 --bottom 0.16 \
  --max-width 840 --quality 86
```

### Ajuste fino dos parâmetros

- Se a foto cortar exatamente na linha da cintura sem degradê inferior (encaixada na base do card), use `--bottom 0`.
- Se o retrato flutuar dentro do container ou tiver sombra na parte inferior, mantenha `--bottom 0.14` a `0.18` para dissolver a base perfeitamente no `#0C1926` / `#07101A`.
- Se a parede da foto original estiver levemente mais clara que `#0C1926`, aumente `--left 0.15 --right 0.15 --top 0.15` para garantir transição imperceptível.

---

## Passo 3 · Ativação no site

Após gerar `public/media/eduardo-sobre.webp`:

1. Substitua a referência `./media/eduardo-placeholder.svg` (ou `/media/eduardo-placeholder.svg`) pela nova imagem `./media/eduardo-sobre.webp` no componente/conteúdo da seção Sobre.
2. Rode `npm run build` e verifique visualmente no desktop (`1440px`) e mobile (`390px`) se não existe nenhuma linha visível entre o fundo da foto e o card `#0C1926`.
