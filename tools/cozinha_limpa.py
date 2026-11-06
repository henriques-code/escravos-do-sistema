"""Prepara o fundo da cozinha nova a partir da imagem de referência do João:
apaga marcas e emblemas reais (ímanes com emblemas de clubes e bandeira, garrafas de cerveja com rótulo),
e redimensiona para 1080x1920. Uso: python cozinha_limpa.py entrada.jpg saida.png [previa.png]"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float64)
H, W, _ = im.shape
assert (W, H) == (768, 1376), f"imagem inesperada: {W}x{H}"

# Zonas a apagar, em coordenadas da imagem original 768x1376: (x0, y0, x1, y1)
FRIGORIFICO = [
    (216, 408, 398, 470),   # bandeira, emblemas de clubes (porta de cima, fila de cima)
    (226, 468, 296, 522),   # escudo à esquerda e íman quadrado
    (276, 446, 322, 490),   # emblema redondo
    (326, 460, 360, 492),   # íman redondo pequeno
    (346, 484, 396, 540),   # escudo vermelho e branco
    (444, 428, 496, 548),   # autocolantes pequenos da lateral direita (cima)
    (298, 598, 394, 708),   # ímanes com selos/emblemas ao lado do galo
    (444, 634, 494, 720),   # autocolantes pequenos da lateral direita (baixo)
]
GARRAFAS = (616, 698, 768, 862)  # quatro garrafas com rótulos de marcas
TACA_AZEITONAS = (684, 822, 744, 864)  # fica


def mask_of(boxes):
    m = np.zeros((H, W), bool)
    for x0, y0, x1, y1 in boxes:
        m[y0:y1, x0:x1] = True
    return m


def diffuse(img, mask, iters=3000):
    """Preenche a máscara com a solução suave (Laplace) a partir das bordas, e junta um pouco de grão."""
    out = img.copy()
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = max(ys.min() - 4, 0), min(ys.max() + 5, H), max(xs.min() - 4, 0), min(xs.max() + 5, W)
    sub, m = out[y0:y1, x0:x1], mask[y0:y1, x0:x1]
    k = np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]]) / 4.0
    for c in range(3):
        ch = sub[..., c]
        ch[m] = ch[~m].mean()
        for _ in range(iters):
            ch[m] = ndimage.convolve(ch, k, mode="nearest")[m]
    rng = np.random.default_rng(7)
    sub[m] += rng.normal(0, 2.0, (m.sum(), 3))
    out[y0:y1, x0:x1] = sub
    return out


# 1) Frigorífico: superfície lisa, a difusão fica limpa.
fm = mask_of(FRIGORIFICO)
im = diffuse(im, fm)

# 2) Garrafas: difusão simples. Esta zona fica tapada pelo Ginja sentado e pela toalha da mesa.
gm = mask_of([GARRAFAS]) & ~mask_of([TACA_AZEITONAS])
im = diffuse(im, gm)

out = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))
# 768x1376 -> 1080x1935 e corta 15 px (8 em cima, 7 em baixo) para dar 1080x1920
out = out.resize((1080, 1935), Image.LANCZOS).crop((0, 8, 1080, 1928))
out.save(dst)
print(f"{dst}: {out.size[0]}x{out.size[1]}")
if len(sys.argv) > 3:
    out.crop((250, 520, 1080, 1260)).save(sys.argv[3])
