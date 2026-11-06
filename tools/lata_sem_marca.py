"""Tira a marca do rótulo da lata do Ginja: fica uma lata de cerveja genérica, sem nome.

Uso:  python tools/lata_sem_marca.py [public/personagens/ginja/base.png]

Pinta por cima das letras com a cor creme do próprio rótulo (sombreado coluna a coluna),
sem tocar nos dedos que seguram a lata. O tools/cutout.py chama isto depois de recortar o Ginja.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
# Zona das letras no rótulo oval, em píxeis do base.png recortado (472x719).
LABEL = {"cx": 410.5, "cy": 340.0, "rx": 21.5, "ry": 22.5}


def blank_label(img: Image.Image, cx: float, cy: float, rx: float, ry: float) -> Image.Image:
    rgba = np.asarray(img.convert("RGBA")).astype(np.float32)
    rgb = rgba[..., :3]
    h, w = rgb.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    inside = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    skin = (r - b > 60) & (r > 140)  # dedos: laranja-rosado, nunca se pintam
    paint = inside & ~skin & (rgba[..., 3] > 200)
    cream = inside & ~skin & (r > 170) & (g > 160) & (b > 130) & (np.abs(r - b) < 70)

    # Cor do rótulo por coluna (mantém o sombreado da lata, mais escura nas bordas).
    fill = rgb.copy()
    for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
        col = cream[:, x]
        if col.sum() >= 3:
            fill[:, x] = np.median(rgb[col, x], axis=0)
        else:
            fill[:, x] = np.median(rgb[cream], axis=0)
    out = rgb.copy()
    out[paint] = fill[paint]

    # Suaviza só a zona pintada para não ficar às riscas.
    soft = np.asarray(Image.fromarray(out.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
    out[paint] = soft[paint]
    rgba[..., :3] = out
    return Image.fromarray(rgba.astype(np.uint8), "RGBA")


def main() -> None:
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "public" / "personagens" / "ginja" / "base.png"
    img = blank_label(Image.open(path), **LABEL)
    img.save(path, optimize=True)
    print(f"Lata sem marca -> {path}")


if __name__ == "__main__":
    main()
