"""Arranja a mão levantada da Tia Zé no recorte (public/personagens/tia-ze/base.png).
O cigarro foi apagado com um retângulo que levou também as pontas dos dedos ("mão cortada").
Aqui repõe-se a mão inteira a partir da imagem original e apaga-se só o cigarro e o fumo:
- o corpo do cigarro, que está por cima do fundo, apaga-se por um polígono que não toca nos dedos;
- a ponta que fica entre os dedos apaga-se só onde os píxeis são brancos/cinzentos (o papel do cigarro).
Regra do projeto: nunca cigarros. Medido numa grelha ampliada da imagem original.

Uso: python tools/mao_tia.py   (a cópia de segurança base.antes-mao.png é feita na primeira vez)"""
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from cutout import SRC, chroma_key  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
BASE = ROOT / "public" / "personagens" / "tia-ze" / "base.png"
BACKUP = BASE.with_name("base.antes-mao.png")
OX, OY = 402, 2  # canto do recorte na imagem original (medido por correspondência de píxeis)

# coordenadas na imagem original
RESTORE = (402, 80, 476, 246)  # caixa da mão e do fumo, reposta a partir do original
SMOKE = [(380, 80), (430, 80), (430, 190), (380, 190)]
CIGARETTE = [(397, 190), (404, 185), (432, 200), (432, 213.5), (424, 213.5), (396, 199)]
CIG_END_BOX = (428, 200, 444, 219)  # aqui só sai o que for papel branco/cinzento

if not BACKUP.exists():
    shutil.copy(BASE, BACKUP)
base = Image.open(BACKUP).convert("RGBA")
src = chroma_key(Image.open(SRC / "Tia-Ze" / "Tia-Ze-frente-avental-roxo.png"))
x1, y1, x2, y2 = RESTORE
base.paste(src.crop(RESTORE), (x1 - OX, y1 - OY))

mask = Image.new("L", base.size, 0)
draw = ImageDraw.Draw(mask)
for poly in (SMOKE, CIGARETTE):
    draw.polygon([(x - OX, y - OY) for x, y in poly], fill=255)
arr = np.asarray(base).copy()
arr[np.asarray(mask) > 0, 3] = 0

bx1, by1, bx2, by2 = (CIG_END_BOX[0] - OX, CIG_END_BOX[1] - OY, CIG_END_BOX[2] - OX, CIG_END_BOX[3] - OY)
box = arr[by1:by2, bx1:bx2].astype(int)
rgb = box[..., :3]
paper = (rgb.min(axis=2) > 165) & (rgb.max(axis=2) - rgb.min(axis=2) < 50)
box[paper, 3] = 0
arr[by1:by2, bx1:bx2] = box.astype(np.uint8)

Image.fromarray(arr, "RGBA").save(BASE, optimize=True)
print(f"mão da Tia arranjada ({int(paper.sum())} píxeis de papel tirados entre os dedos); cópia em {BACKUP.name}")
