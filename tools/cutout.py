"""Recorta as personagens 3D (fundo verde) para PNG transparente e gera as camadas de animação.

Uso:  python tools/cutout.py [pasta-01-Personagens]

Saída:
  public/personagens/<id>/base.png         corpo inteiro recortado
  public/personagens/<id>/jaw.png          maxilar (desce para abrir a boca)
  public/personagens/<id>/mouth-half.png   boca meio aberta real (só Zé Manel)
  src/remotion/characters/rigs.ts          coordenadas das camadas (gerado)
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from lata_sem_marca import LABEL, blank_label

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
    r"C:\Users\Joaop\Documents\Casa Criativa animação\01-Personagens"
)
PUBLIC = ROOT / "public" / "personagens"
RIGS_TS = ROOT / "src" / "remotion" / "characters" / "rigs.ts"

# Coordenadas em píxeis da imagem original (1280x720), medidas à mão.
# seam = linha entre os lábios; jaw = polígono do maxilar; drop = quanto o maxilar desce na boca "open".
CHARACTERS = {
    "ze-manel": {
        "base": "Ze-Manel/Ze-Manel-boca-fechada.png",
        "mouth_half": "Ze-Manel/Ze-Manel-boca-meio-aberta.png",
        # Braços levantados, recortados até à manga para rodarem a partir do ombro.
        # `erase` é o mesmo polígono recuado ~8 px: fica uma faixa sobreposta junto à manga.
        "arms": [
            {
                "name": "arm-l",
                "poly": [(315, 35), (435, 35), (430, 145), (412, 152), (420, 190), (426, 235), (424, 272), (315, 272)],
                "erase": [(315, 35), (425, 35), (422, 145), (404, 152), (412, 190), (418, 235), (416, 272), (315, 272)],
                "pivot": (425, 215),
            },
            {
                "name": "arm-r",
                "poly": [(845, 85), (955, 85), (955, 305), (810, 305), (820, 262), (832, 226), (845, 195)],
                "erase": [(853, 85), (955, 85), (955, 305), (818, 305), (828, 262), (840, 226), (853, 195)],
                "pivot": (830, 230),
            },
        ],
    },
    "tia-ze": {
        "base": "Tia-Ze/Tia-Ze-frente-avental-roxo.png",
        # Regra 4 do projeto: sem cigarro. Apaga o cigarro e o fumo.
        "erase": [[(380, 80), (440, 80), (440, 222), (380, 222)]],
        "jaw": [(606, 191), (692, 182), (694, 240), (606, 242)],
        "seam": (646, 195),
        "mouth_rx": 26,
        "drop": 10,
    },
    "ginja": {
        "base": "Ginja/Ginja-v2-lata-BOCK-MOR.png",
        "blank_label": True,  # a imagem original tem a lata com nome; no vídeo fica sem marca
        "jaw": [(642, 126), (700, 124), (702, 190), (640, 190)],
        "seam": (670, 127),
        "mouth_rx": 19,
        "drop": 9,
    },
    "birra": {
        "base": "Birra/Birra-sentado-frente.png",
        "jaw": [(500, 262), (560, 270), (600, 258), (660, 262), (720, 282), (762, 292),
                (762, 345), (500, 345)],
        "seam": (630, 272),
        "mouth_rx": 95,
        "drop": 18,
    },
}

PAD = 12


def chroma_key(img: Image.Image) -> Image.Image:
    rgb = np.asarray(img.convert("RGB")).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    dominance = g - np.maximum(r, b)
    # Só pixels verdes *claros* são fundo; protege verdes escuros (ex.: faixa verde-escura da lata).
    alpha = 1.0 - np.clip((dominance - 20.0) / 40.0, 0.0, 1.0)
    alpha = np.where(g > 100, alpha, 1.0)

    # Tira o reflexo verde nas bordas (despill), só perto do recorte.
    edge = np.asarray(
        Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(7))
    ) < 250
    spill = edge & (g > np.maximum(r, b))
    rgb[..., 1] = np.where(spill, np.maximum(r, b), g)

    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def erase(img: Image.Image, polygons) -> None:
    mask = Image.new("L", img.size, 0)
    for poly in polygons:
        ImageDraw.Draw(mask).polygon(poly, fill=255)
    a = np.asarray(img.getchannel("A")).copy()
    a[np.asarray(mask) > 0] = 0
    img.putalpha(Image.fromarray(a))


def feathered_layer(src: Image.Image, mask: Image.Image, blur: float) -> tuple[Image.Image, tuple[int, int]]:
    """Recorta `src` pela máscara suavizada e devolve a camada e a sua posição."""
    soft = mask.filter(ImageFilter.GaussianBlur(blur))
    a = (np.asarray(src.getchannel("A")).astype(np.float32) * np.asarray(soft) / 255).astype(np.uint8)
    layer = src.copy()
    layer.putalpha(Image.fromarray(a))
    box = soft.getbbox()
    return layer.crop(box), (box[0], box[1])


def main() -> None:
    rigs = {}
    for cid, cfg in CHARACTERS.items():
        out_dir = PUBLIC / cid
        out_dir.mkdir(parents=True, exist_ok=True)

        base = chroma_key(Image.open(SRC / cfg["base"]))
        if "erase" in cfg:
            erase(base, cfg["erase"])

        # Recorta os braços antes de os apagar do corpo.
        arm_layers = []
        for arm in cfg.get("arms", []):
            mask = Image.new("L", base.size, 0)
            ImageDraw.Draw(mask).polygon(arm["poly"], fill=255)
            layer, pos = feathered_layer(base, mask, 1.5)
            arm_layers.append((arm, layer, pos))

        x0, y0, x1, y1 = base.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
        crop = (max(x0 - PAD, 0), max(y0 - PAD, 0), min(x1 + PAD, base.width), min(y1 + PAD, base.height))
        ox, oy = crop[0], crop[1]
        # O recorte inclui os braços (calculado antes de os apagar do corpo).
        base_body = base.copy()
        if arm_layers:
            erase(base_body, [arm["erase"] for arm in cfg["arms"]])
        base_body.crop(crop).save(out_dir / "base.png", optimize=True)
        if cfg.get("blank_label"):
            # Lata de cerveja sem marca: apaga o nome do rótulo (ver tools/lata_sem_marca.py).
            img = blank_label(Image.open(out_dir / "base.png"), **LABEL)
            img.save(out_dir / "base.png", optimize=True)
        rig = {"width": crop[2] - ox, "height": crop[3] - oy, "base": f"personagens/{cid}/base.png"}

        if arm_layers:
            rig["arms"] = []
            for arm, layer, (lx, ly) in arm_layers:
                layer.save(out_dir / f"{arm['name']}.png", optimize=True)
                px, py = arm["pivot"]
                rig["arms"].append({"src": f"personagens/{cid}/{arm['name']}.png", "x": lx - ox, "y": ly - oy,
                                    "w": layer.width, "h": layer.height, "px": px - ox, "py": py - oy})

        if "mouth_half" in cfg:
            other = chroma_key(Image.open(SRC / cfg["mouth_half"]))
            diff = np.abs(np.asarray(other.convert("RGB"), np.int16) - np.asarray(base.convert("RGB"), np.int16)).sum(axis=2)
            ys, xs = np.nonzero(diff > 60)
            # Ignora ruído espalhado: fica com a zona de diferença à volta da mediana (a boca).
            cx, cy = int(np.median(xs)), int(np.median(ys))
            near = (np.abs(xs - cx) < 90) & (np.abs(ys - cy) < 70)
            bx0, by0, bx1, by1 = xs[near].min(), ys[near].min(), xs[near].max(), ys[near].max()
            mask = Image.new("L", base.size, 0)
            ImageDraw.Draw(mask).ellipse((bx0 - 8, by0 - 8, bx1 + 8, by1 + 8), fill=255)
            layer, (lx, ly) = feathered_layer(other, mask, 4)
            layer.save(out_dir / "mouth-half.png", optimize=True)
            rig["mouthHalf"] = {"src": f"personagens/{cid}/mouth-half.png", "x": lx - ox, "y": ly - oy,
                                "w": layer.width, "h": layer.height}

        if "jaw" in cfg:
            mask = Image.new("L", base.size, 0)
            ImageDraw.Draw(mask).polygon(cfg["jaw"], fill=255)
            layer, (lx, ly) = feathered_layer(base, mask, 3)
            layer.save(out_dir / "jaw.png", optimize=True)
            sx, sy = cfg["seam"]
            rig["jaw"] = {"src": f"personagens/{cid}/jaw.png", "x": lx - ox, "y": ly - oy,
                          "w": layer.width, "h": layer.height}
            rig["seam"] = {"x": sx - ox, "y": sy - oy, "rx": cfg["mouth_rx"], "drop": cfg["drop"]}

        rigs[cid] = rig
        print(f"{cid}: {rig['width']}x{rig['height']} -> {out_dir}")

    RIGS_TS.parent.mkdir(parents=True, exist_ok=True)
    RIGS_TS.write_text(
        "// Gerado por tools/cutout.py. Não editar à mão.\n"
        'import type { Rig } from "./types";\n\n'
        f"export const RIGS = {json.dumps(rigs, indent=2)} satisfies Record<string, Rig>;\n",
        encoding="utf-8",
    )
    print(f"Rigs -> {RIGS_TS}")


if __name__ == "__main__":
    main()
