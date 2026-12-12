# Seibel Engenharia — Eng. Civil Eduardo Seibel (`CREA-ES 053434/D`)

Site institucional e de apresentação comercial da **Seibel Engenharia — Projetos e Consultoria**, com arquitetura scroll-driven baseada em `SELENE` (Scrolltide): loop único `requestAnimationFrame` + `Lenis`, estágio hero em parallax de 4 camadas (`420svh`), reel horizontal guiado por rolagem (`340svh`), trajetória técnica SVG desenhada durante o scroll (`380svh`), seções editoriais de serviços, sobre, FAQ técnico e pré-orçamento estruturado para WhatsApp.

## Stack

- **Vite 6** + **React 19** + **TypeScript strict** (`tsc --noEmit`)
- **Tailwind CSS v4** (`@tailwindcss/vite`, tokens em `@theme` dentro de `src/index.css`)
- **Lenis** (`lerp: 0.09`) em loop único `rAF` (`src/lib/scroll.ts`), sem estado React durante a rolagem e com suporte completo a `prefers-reduced-motion`

## Como rodar localmente

```bash
npm install
npm run dev
```

Outros comandos úteis:

```bash
npm run lint    # Verificação estrita TypeScript (tsc --noEmit)
npm run build   # Build de produção em dist/
npm run preview # Preview local do build
npm run qa      # Captura automática de screenshots desktop + mobile + reduced-motion
```

## O que ajustar após aprovação do cliente

Todos os dados institucionais e contatos estão centralizados em **`src/content.ts`**:

1. **Endereço & WhatsApp (já configurados com dados reais)**:
   - WhatsApp: `(27) 99721-2395` (`5527997212395`)
   - Escritório: `Av. Vitória, 2º Andar — Centro, Nova Venécia - ES, 29830-000` (adicione o número da sala em `professional.address` quando confirmado).
2. **E-mail corporativo**: confirme ou atualize `professional.email` em `src/content.ts` (e marque `emailPlaceholder: false`).
3. **Retrato editorial do Eng. Eduardo Seibel**:
   - Substitua `public/media/eduardo-placeholder.svg` (ou salve a foto tratada em `public/media/eduardo-seibel.webp` e atualize `about.portrait.src` em `src/content.ts`, definindo `isPlaceholder: false`).
   - Consulte `docs/prompts-fotos.md` e `scripts/blend-portrait.py` para guia de captura e recorte integrado ao fundo `#07101A`.
4. **Portfólio real de obras e projetos**:
   - Substitua as 5 imagens ilustrativas em `public/media/reel-*.webp` (`reel-projetos.webp`, `reel-obras.webp`, `reel-comercial.webp`, `reel-residencial.webp`, `reel-consultoria.webp`) pelas fotos reais das obras da Seibel Engenharia.
   - Atualize `footerNote` em `src/content.ts` após substituir as imagens ilustrativas.
5. **Imagem de compartilhamento social (Open Graph)**:
   - Atualize `public/media/og.jpg` (`1200×630`) se desejar exibir a foto oficial ou obra-destaque nos links do WhatsApp e redes sociais.

## Deploy e empacotamento

- **Gerar pacote ZIP pronto para hospedagem estática (Hostinger, Netlify, Vercel, cPanel):**
  ```bash
  ./scripts/build-zip.sh
  ```
- **Publicar no GitHub Pages (branch `gh-pages`):**
  ```bash
  ./scripts/deploy-gh-pages.sh
  ```
