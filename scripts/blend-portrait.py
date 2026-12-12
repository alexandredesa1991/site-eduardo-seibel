#!/usr/bin/env python3
"""
blend-portrait.py — Calibração tonal de parede + suavização invisível de bordas
para integrar retratos editoriais diretamente ao fundo de seções claras ou escuras,
sem artefatos de chroma-key (ideal para cabelos cacheados, fios soltos e roupas claras).

Dependência única: Pillow (`pip install pillow`).

Exemplos:
  # Hero sobre papel claro (#F2ECE2)
  python3 scripts/blend-portrait.py foto_hero.jpg public/media/hero-paper.webp \
    --mode light --color '#F2ECE2' --left 0.14 --right 0.14 --top 0.12 --bottom 0

  # Card claro (#FBF8F3)
  python3 scripts/blend-portrait.py foto_app.jpg public/media/feature-paper.webp \
    --mode light --color '#FBF8F3' --left 0.16 --right 0.12 --top 0.12 --bottom 0

  # Seção Sobre sobre areia (#E8DFD1)
  python3 scripts/blend-portrait.py foto_sobre.jpg public/media/sobre-sand.webp \
    --mode light --color '#E8DFD1' --left 0.14 --right 0.14 --top 0.12 --bottom 0

  # Cards do carrossel escuro (#101B16)
  python3 scripts/blend-portrait.py foto_reel.jpg public/media/reel-01.webp \
    --mode dark --color '#101B16' --left 0.10 --right 0.10 --top 0.10 --bottom 0.14
"""

import argparse
import os
import statistics
import sys
from PIL import Image


def parse_hex_color(value: str) -> tuple[int, int, int]:
    cleaned = value.strip().lstrip("#")
    if len(cleaned) != 6:
        raise argparse.ArgumentTypeError(f"Cor hexadecimal inválida: {value} (use #RRGGBB)")
    try:
        return (int(cleaned[0:2], 16), int(cleaned[2:4], 16), int(cleaned[4:6], 16))
    except ValueError as exc:
        raise argparse.ArgumentTypeError(f"Cor hexadecimal inválida: {value}") from exc


def smoothstep(t: float) -> float:
    if t <= 0.0:
        return 0.0
    if t >= 1.0:
        return 1.0
    return t * t * (3.0 - 2.0 * t)


def sample_border_wall(
    px, width: int, height: int, mode: str
) -> tuple[float, float, float]:
    """Amostra a cor média (mediana) da parede nos cantos superiores e laterais."""
    samples_r: list[int] = []
    samples_g: list[int] = []
    samples_b: list[int] = []

    step_x = max(1, width // 60)
    step_y = max(1, height // 60)

    # Faixa superior (primeiros 6%) + cantos laterais superiores (6% de cada lado, até 40% altura)
    top_band = max(4, int(height * 0.06))
    side_band = max(4, int(width * 0.06))
    side_max_y = int(height * 0.40)

    coords = []
    for y in range(2, top_band, step_y):
        for x in range(2, width - 2, step_x):
            coords.append((x, y))
    for y in range(top_band, side_max_y, step_y):
        for x in range(2, side_band, step_x):
            coords.append((x, y))
        for x in range(width - side_band, width - 2, step_x):
            coords.append((x, y))

    for x, y in coords:
        r, g, b, _ = px[x, y]
        lum = (r + g + b) / 3.0
        sat = max(r, g, b) - min(r, g, b)
        if mode == "light":
            if lum > 150 and sat < 45:
                samples_r.append(r)
                samples_g.append(g)
                samples_b.append(b)
        else:
            if lum < 90 and sat < 40:
                samples_r.append(r)
                samples_g.append(g)
                samples_b.append(b)

    if not samples_r:
        # Fallback: usa cantos extremos diretamente
        corners = [(4, 4), (width - 5, 4), (4, top_band), (width - 5, top_band)]
        for x, y in corners:
            r, g, b, _ = px[x, y]
            samples_r.append(r)
            samples_g.append(g)
            samples_b.append(b)

    return (
        statistics.median(samples_r),
        statistics.median(samples_g),
        statistics.median(samples_b),
    )


def blend_portrait(
    input_path: str,
    output_path: str,
    mode: str,
    target_rgb: tuple[int, int, int],
    left: float,
    right: float,
    top: float,
    bottom: float,
    quality: int,
    max_width: int | None,
) -> None:
    im = Image.open(input_path).convert("RGBA")

    if max_width and im.width > max_width:
        ratio = max_width / im.width
        im = im.resize((max_width, int(round(im.height * ratio))), Image.Resampling.LANCZOS)

    w, h = im.size
    px = im.load()

    wall_r, wall_g, wall_b = sample_border_wall(px, w, h, mode)
    tr, tg, tb = target_rgb

    # Delta aditivo (nunca multiplicativo, para evitar estouro em branco #FFFFFF)
    dr = tr - wall_r
    dg = tg - wall_g
    db = tb - wall_b

    left_px = max(1.0, w * left) if left > 0 else 0.0
    right_px = max(1.0, w * right) if right > 0 else 0.0
    top_px = max(1.0, h * top) if top > 0 else 0.0
    bottom_px = max(1.0, h * bottom) if bottom > 0 else 0.0

    for y in range(h):
        # Fator de suavização vertical (smoothstep)
        vy = 1.0
        if top_px > 0 and y < top_px:
            vy = min(vy, smoothstep(y / top_px))
        if bottom_px > 0 and (h - 1 - y) < bottom_px:
            vy = min(vy, smoothstep((h - 1 - y) / bottom_px))

        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue

            # 1. Calibração tonal suave apenas em pixels de parede neutra
            lum = (r + g + b) / 3.0
            sat = max(r, g, b) - min(r, g, b)
            dist = abs(r - wall_r) + abs(g - wall_g) + abs(b - wall_b)

            if mode == "light":
                lum_gate = smoothstep((lum - 145.0) / 55.0)
                sat_gate = 1.0 - smoothstep((sat - 16.0) / 34.0)
                dist_gate = 1.0 - smoothstep((dist - 24.0) / 72.0)
                wall_w = lum_gate * sat_gate * dist_gate
                if wall_w > 0.001:
                    nr = min(tr, max(0, int(round(r + dr * wall_w))))
                    ng = min(tg, max(0, int(round(g + dg * wall_w))))
                    nb = min(tb, max(0, int(round(b + db * wall_w))))
                else:
                    nr, ng, nb = r, g, b
            else:
                lum_gate = 1.0 - smoothstep((lum - 48.0) / 52.0)
                sat_gate = 1.0 - smoothstep((sat - 18.0) / 34.0)
                dist_gate = 1.0 - smoothstep((dist - 22.0) / 68.0)
                wall_w = lum_gate * sat_gate * dist_gate
                if wall_w > 0.001:
                    nr = max(0, min(255, int(round(r + dr * wall_w))))
                    ng = max(0, min(255, int(round(g + dg * wall_w))))
                    nb = max(0, min(255, int(round(b + db * wall_w))))
                else:
                    nr, ng, nb = r, g, b

            # 2. Suavização (feathering) nas margens externas para emenda 100% invisível
            vx = 1.0
            if left_px > 0 and x < left_px:
                vx = min(vx, smoothstep(x / left_px))
            if right_px > 0 and (w - 1 - x) < right_px:
                vx = min(vx, smoothstep((w - 1 - x) / right_px))

            edge = vx * vy
            if edge < 1.0:
                if mode == "light":
                    # Na faixa externa, puxa levemente o alpha para fundir no background CSS
                    na = int(round(a * edge))
                    # Nas bordas muito próximas de 0, empurra RGB para target para zero halo
                    if edge < 0.35:
                        k = 1.0 - (edge / 0.35)
                        nr = int(round(nr + (tr - nr) * k))
                        ng = int(round(ng + (tg - ng) * k))
                        nb = int(round(nb + (tb - nb) * k))
                    px[x, y] = (nr, ng, nb, na)
                else:
                    # No modo escuro, funde diretamente para a cor de fundo #101B16 (opaco)
                    nr = int(round(tr + (nr - tr) * edge))
                    ng = int(round(tg + (ng - tg) * edge))
                    nb = int(round(tb + (nb - tb) * edge))
                    px[x, y] = (nr, ng, nb, a)
            else:
                px[x, y] = (nr, ng, nb, a)

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    ext = os.path.splitext(output_path)[1].lower()
    if ext == ".webp":
        im.save(output_path, format="WEBP", quality=quality, method=6)
    elif ext in (".jpg", ".jpeg"):
        bg = Image.new("RGB", (w, h), target_rgb)
        bg.paste(im, mask=im.split()[3])
        bg.save(output_path, format="JPEG", quality=quality, optimize=True)
    else:
        im.save(output_path, format="PNG", optimize=True)

    print(
        f"OK: {output_path} ({w}x{h}) | parede detectada=({wall_r:.0f},{wall_g:.0f},{wall_b:.0f}) "
        f"-> alvo={target_rgb} | modo={mode}"
    )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Calibra a parede e suaviza bordas de retratos editoriais para emenda invisível."
    )
    parser.add_argument("input", help="Imagem de entrada (.jpg, .png, .webp)")
    parser.add_argument("output", help="Imagem de saída (.webp, .png, .jpg)")
    parser.add_argument(
        "--mode",
        choices=("light", "dark"),
        default="light",
        help="Tipo de fundo da seção (padrão: light)",
    )
    parser.add_argument(
        "--color",
        type=parse_hex_color,
        default=parse_hex_color("#F2ECE2"),
        help="Cor hexadecimal do fundo alvo, ex.: #F2ECE2, #FBF8F3, #E8DFD1, #101B16",
    )
    parser.add_argument("--left", type=float, default=0.14, help="Feather esquerdo (0..0.4)")
    parser.add_argument("--right", type=float, default=0.14, help="Feather direito (0..0.4)")
    parser.add_argument("--top", type=float, default=0.12, help="Feather superior (0..0.4)")
    parser.add_argument(
        "--bottom",
        type=float,
        default=None,
        help="Feather inferior (padrão: 0 em light, 0.14 em dark)",
    )
    parser.add_argument("--quality", type=int, default=88, help="Qualidade WebP/JPEG (padrão: 88)")
    parser.add_argument(
        "--max-width",
        type=int,
        default=1280,
        help="Largura máxima em pixels (0 para manter original; padrão: 1280)",
    )

    args = parser.parse_args()
    bottom = args.bottom if args.bottom is not None else (0.0 if args.mode == "light" else 0.14)
    max_width = args.max_width if args.max_width and args.max_width > 0 else None

    blend_portrait(
        input_path=args.input,
        output_path=args.output,
        mode=args.mode,
        target_rgb=args.color,
        left=args.left,
        right=args.right,
        top=args.top,
        bottom=bottom,
        quality=args.quality,
        max_width=max_width,
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
