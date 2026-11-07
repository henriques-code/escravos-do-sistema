"""Separa as poses de uma folha com fundo verde em PNG transparentes numerados.

Uso:  python tools/poses_v2.py <folha.png|webp> [<folha2> ...]

Para cada folha cria `<pasta da folha>/recortes/<nome-da-folha>/NN.png` (uma pose por
ficheiro, ordenadas por linhas, de cima para baixo e da esquerda para a direita) e
`<nome-da-folha>-indice.png`: uma prova com os números, para dar nome a cada pose.
Não altera as folhas originais.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cutout import chroma_key  # noqa: E402

MIN_AREA = 0.004  # fração da folha; manchas mais pequenas são lixo (corações, gotas)


def separa(folha: Path) -> list[Path]:
    rgba = chroma_key(Image.open(folha))
    alpha = np.asarray(rgba.getchannel("A")) > 128
    # Junta peças da mesma pose (colher, dedos soltos) antes de separar.
    juntos = ndimage.binary_dilation(alpha, iterations=1)
    rotulos, n = ndimage.label(juntos)
    caixas = []
    area_min = MIN_AREA * alpha.size
    for i, fatia in enumerate(ndimage.find_objects(rotulos), start=1):
        if fatia is None:
            continue
        mascara = (rotulos[fatia] == i) & alpha[fatia]
        if mascara.sum() < area_min:
            continue
        caixas.append((fatia, i))

    # Ordena por linhas: agrupa pela altura do centro.
    alt = alpha.shape[0]
    def chave(c):
        f = c[0]
        cy = (f[0].start + f[0].stop) / 2
        return (round(cy / (alt / 6)), f[1].start)
    caixas.sort(key=chave)

    destino = folha.parent / "recortes" / folha.stem
    destino.mkdir(parents=True, exist_ok=True)
    saidas = []
    prova = Image.new("RGB", rgba.size, (90, 90, 90))
    prova.paste(rgba, (0, 0), rgba)
    desenho = ImageDraw.Draw(prova)
    for n_pose, (fatia, i) in enumerate(caixas, start=1):
        ys, xs = fatia
        corte = rgba.crop((xs.start, ys.start, xs.stop, ys.stop))
        a = np.asarray(corte.getchannel("A")).copy()
        a[rotulos[fatia] != i] = 0  # tira bocados de poses vizinhas
        corte.putalpha(Image.fromarray(a))
        corte = corte.crop(corte.getbbox())
        caminho = destino / f"{n_pose:02d}.png"
        corte.save(caminho)
        saidas.append(caminho)
        desenho.rectangle((xs.start, ys.start, xs.stop, ys.stop), outline=(255, 255, 0), width=3)
        desenho.rectangle((xs.start, ys.start, xs.start + 52, ys.start + 34), fill=(0, 0, 0))
        desenho.text((xs.start + 6, ys.start + 4), f"{n_pose:02d}", fill=(255, 255, 0), font_size=26)
    prova.save(folha.parent / "recortes" / f"{folha.stem}-indice.png")
    return saidas


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        p = Path(arg)
        res = separa(p)
        print(f"{p.name}: {len(res)} poses")
        for r in res:
            w, h = Image.open(r).size
            print(f"  {r.name} {w}x{h}")
