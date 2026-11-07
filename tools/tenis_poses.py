"""Pinta de azul as riscas brancas dos ténis do Zé em qualquer pose (sem marcar zonas à mão).

Regra: só nos 25 % de baixo da imagem, em cada linha, um troço curto (até MAX_RUN píxeis) que
não é azul e fica entre dois azuis passa a azul: é uma risca ou o contorno dela. As peúgas e a
sola são largas ou não têm azul dos dois lados, por isso ficam como estão. O preenchimento é a
média do azul à volta.

Uso:  python tools/tenis_poses.py <pose.png> [...]   (guarda o original em <pose>.antes-tenis.png)
"""

import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tenis_ze import box_blur  # noqa: E402

MAX_RUN = 9


def pinta(caminho: Path) -> int:
    copia = caminho.with_name(caminho.stem + ".antes-tenis.png")
    if not copia.exists():
        shutil.copy2(caminho, copia)
    im = np.array(Image.open(copia).convert("RGBA")).astype(float)
    r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
    H = a.shape[0]
    # azul do ténis: saturado e não claro (a orla clara das riscas fica de fora e é pintada)
    azul = (a > 200) & (b > r + 60) & (b > g + 25) & (r < 90) & (g < 130)
    baixo = np.zeros_like(azul)
    baixo[int(H * 0.75):] = True
    # Corridas horizontais curtas (até MAX_RUN px) de píxeis não azuis entre dois azuis:
    # são as riscas e o contorno delas. Peúgas e sola são largas ou não têm azul dos dois lados.
    mascara = np.zeros_like(azul)
    for y in range(int(H * 0.75), H):
        xs = np.flatnonzero(azul[y])
        if len(xs) < 2:
            continue
        saltos = np.flatnonzero(np.diff(xs) > 1)
        for k in saltos:
            x0, x1 = xs[k] + 1, xs[k + 1]
            if x1 - x0 <= MAX_RUN and (a[y, x0:x1] > 200).all():
                mascara[y, x0:x1] = True
    valido = (azul & ~mascara).astype(float)
    soma = box_blur(im[..., :3] * valido[..., None], 4)
    peso = box_blur(valido, 4)[..., None]
    preench = np.clip(soma / np.maximum(peso, 1e-6), 0, 255)
    im[mascara, :3] = preench[mascara]
    Image.fromarray(im.round().astype(np.uint8)).save(caminho)
    return int(mascara.sum())


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        print(f"{Path(arg).name}: {pinta(Path(arg))} píxeis pintados")
