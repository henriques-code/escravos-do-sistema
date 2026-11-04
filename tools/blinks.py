"""Gera as pálpebras (olho fechado) de cada personagem a partir do recorte base.png.

Para cada olho: deteta a esclera e a íris, tapa-as com a cor da pele/sombra à volta e
desenha uma linha de pestanas em baixo. O Remotion desliza esta peça por cima do olho
aberto (ver src/remotion/characters/CharacterPng.tsx) para fazer o piscar.

Uso: python tools/blinks.py [pasta_para_pre-visualizações]
Escreve public/personagens/<id>/eye-0.png, eye-1.png e src/remotion/characters/blinks.ts.
"""
import json
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "personagens"
OUT_TS = ROOT / "src" / "remotion" / "characters" / "blinks.ts"

# box = zona do olho no base.png (x0, y0, x1, y1); iris = centro da íris; r = raio da íris;
# ellipse (opcional) = (cx, cy, rx, ry) do globo ocular, quando a deteção por cor não chega.
EYES = {
    "ze-manel": [
        {"box": (246, 56, 338, 124), "iris": (292, 92), "r": 21, "ellipse": (289, 90, 38, 27)},
        {"box": (340, 66, 432, 136), "iris": (360, 100), "r": 21, "ellipse": (378, 100, 33, 28)},
    ],
    "tia-ze": [
        {"box": (174, 144, 228, 174), "iris": (203, 158), "r": 9},
        {"box": (240, 128, 274, 158), "iris": (252, 142), "r": 9},
    ],
    "ginja": [
        {"box": (228, 82, 272, 108), "iris": (241, 92), "r": 10},
        {"box": (290, 102, 324, 126), "iris": (303, 112), "r": 8},
    ],
}

LASH = (62, 30, 26)


def morph(mask: np.ndarray, size: int, grow: bool) -> np.ndarray:
    img = Image.fromarray((mask * 255).astype("uint8"))
    img = img.filter(ImageFilter.MaxFilter(size) if grow else ImageFilter.MinFilter(size))
    return np.array(img) > 127


def fill_holes(mask: np.ndarray) -> np.ndarray:
    """Tudo o que não se alcança a partir da borda, sem atravessar a máscara, é buraco."""
    h, w = mask.shape
    outside = np.zeros_like(mask)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if not mask[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if not mask[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not mask[ny, nx] and not outside[ny, nx]:
                outside[ny, nx] = True
                q.append((ny, nx))
    return ~outside


def component_at(mask: np.ndarray, seed: tuple[int, int]) -> np.ndarray:
    h, w = mask.shape
    sy, sx = seed
    if not mask[sy, sx]:
        raise RuntimeError("a íris não está dentro da máscara do olho")
    seen = np.zeros_like(mask)
    q = deque([(sy, sx)])
    seen[sy, sx] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                q.append((ny, nx))
    return seen


def make_lid(base: Image.Image, eye: dict) -> tuple[Image.Image, tuple[int, int, int, int], Image.Image]:
    x0, y0, x1, y1 = eye["box"]
    crop = base.crop((x0, y0, x1, y1))
    rgb = np.array(crop.convert("RGB")).astype(float)
    hsv = np.array(crop.convert("RGB").convert("HSV")).astype(float)
    sat, val = hsv[..., 1], hsv[..., 2]
    h, w = val.shape
    yy, xx = np.mgrid[0:h, 0:w]
    ix, iy = eye["iris"][0] - x0, eye["iris"][1] - y0
    dist = np.hypot(xx - ix, yy - iy)

    if "ellipse" in eye:
        ecx, ecy, erx, ery = eye["ellipse"]
        inside = ((xx - (ecx - x0)) / erx) ** 2 + ((yy - (ecy - y0)) / ery) ** 2 <= 1
        brow = (val < 105) & (dist > eye["r"] + 1) & (yy < iy)  # a sobrancelha fica por cima
        mask = inside & ~brow
        mask = morph(morph(mask, 3, False), 3, True)
        mask = component_at(mask, (iy, ix))
    else:
        sclera = (val > 185) & (sat < 80)
        iris = (dist <= eye["r"] + 2) & (val < 175)
        mask = sclera | iris
        mask = morph(morph(mask, 5, True), 5, False)
        mask = fill_holes(mask)
        mask = component_at(mask, (iy, ix))
        mask = morph(mask, 3, True)

    # Preenchimento: a pele à volta "escorre" para dentro do olho (difusão), com a textura
    # e as sombras certas, em vez de uma cor lisa. Só conta pele clara; sobrancelhas e órbita não.
    alpha_ok = np.array(crop)[..., 3] > 200
    known = ~morph(mask, 5, True) & alpha_ok & (val > 150) & (sat > 55) & (sat < 210)
    out = rgb.copy()
    out[~known] = rgb[known].mean(axis=0)
    for _ in range(600):
        pad = np.pad(out, ((1, 1), (1, 1), (0, 0)), mode="edge")
        avg = (pad[:-2, 1:-1] + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:]) / 4
        out[~known] = avg[~known]
    fill = out

    lid = np.zeros((h, w, 4), dtype="uint8")
    lid[..., :3] = fill.astype("uint8")
    feather = Image.fromarray((mask * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.8))
    lid[..., 3] = np.array(feather)
    img = Image.fromarray(lid, "RGBA")

    # Linha das pestanas: curva suave ajustada à base da máscara, desenhada a 4x.
    cols = np.where(mask.any(axis=0))[0]
    bottoms = np.array([np.where(mask[:, c])[0].max() for c in cols], dtype=float)
    coef = np.polyfit(cols, bottoms, 3 if len(cols) > 12 else 2)
    xs = np.linspace(cols.min(), cols.max() + 1, 60)
    ys = np.polyval(coef, xs) + 0.5
    ss = 4
    line = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(line).line([(float(a) * ss, float(b) * ss) for a, b in zip(xs, ys)], fill=255, width=int(2.2 * ss))
    line = line.resize((w, h), Image.LANCZOS)
    img.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (w, h), c) for c in LASH], line)))
    return img, (x0, y0, w, h), crop


def main() -> None:
    preview_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    manifest = {}
    for cid, eyes in EYES.items():
        base = Image.open(PUBLIC / cid / "base.png").convert("RGBA")
        entries = []
        preview = base.copy()
        for i, eye in enumerate(eyes):
            lid, (x, y, w, h), _ = make_lid(base, eye)
            name = f"eye-{i}.png"
            lid.save(PUBLIC / cid / name)
            entries.append({"src": f"personagens/{cid}/{name}", "x": x, "y": y, "w": w, "h": h})
            preview.alpha_composite(lid, (x, y))
        manifest[cid] = entries
        if preview_dir:
            bg = Image.new("RGBA", base.size, (200, 200, 200, 255))
            bg.alpha_composite(preview)
            xs = [e["box"][0] for e in eyes] + [e["box"][2] for e in eyes]
            ys = [e["box"][1] for e in eyes] + [e["box"][3] for e in eyes]
            c = bg.crop((min(xs) - 10, min(ys) - 10, max(xs) + 10, max(ys) + 10))
            c.resize((c.width * 4, c.height * 4), Image.LANCZOS).convert("RGB").save(preview_dir / f"blink-{cid}.png")

    ts = [
        "// Gerado por tools/blinks.py. Não editar à mão.",
        'import type { RigLayer } from "./types";',
        "",
        "export const BLINKS = " + json.dumps(manifest, indent=2) + " satisfies Record<string, RigLayer[]>;",
        "",
    ]
    OUT_TS.write_text("\n".join(ts), encoding="utf-8")
    print("ok:", ", ".join(f"{k}={len(v)}" for k, v in manifest.items()))


if __name__ == "__main__":
    main()
