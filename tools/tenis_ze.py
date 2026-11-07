"""Pinta de azul as três riscas brancas dos ténis do Zé (pareciam de uma marca conhecida). Pedido do João a 07/11/2026.
1. Zona das riscas marcada à mão em cada ténis, limitada pela linha da sola e pelas peúgas (que ficam brancas).
2. Dentro da zona, tudo o que não é azul forte (riscas e a orla clara delas) passa a azul.
3. Preenchimento: média suave (desfocagem normalizada) do azul do ténis à volta, para manter a luz e a sombra.
Uso: python tools/tenis_ze.py [entrada] [saída]   (por omissão escreve por cima de base.png; a cópia fica em base.antes-tenis.png)"""
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "public/personagens/ze-manel/base.png"
DST = Path(sys.argv[2]) if len(sys.argv) > 2 else SRC
BACKUP = SRC.with_name("base.antes-tenis.png")
# Zonas das riscas (píxeis da imagem 651×720), medidas num mapa de píxeis claros a 07/11/2026.
# Ténis esquerdo: a sola começa na linha y = 688 − 0,5·(x − 134); as peúgas acabam em y ≈ 636.
# Ténis direito: sola do calcanhar à esquerda (x ≤ 438 a partir de y 670), sombra da sola abaixo da diagonal
# y = 671 + 0,9·(x − 437) e sola de baixo em y ≥ 689.
def zona_riscas(x, y):
    esquerdo = 140 <= x <= 200 and 640 <= y < 688 - 0.5 * (x - 134) - 2
    sola_direito = (y >= 670 and x <= 438) or (x <= 460 and y > 671 + 0.9 * (x - 437))
    direito = 432 <= x <= 480 and 645 <= y <= 688 and not sola_direito
    return esquerdo or direito


def box_blur(a, r):
    """Desfocagem por caixa (separável), 3 passagens ≈ gaussiana."""
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode="edge"), axis=ax)
            a = (np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)) / (2 * r + 1)
    return a


def main():
    if DST == SRC and not BACKUP.exists():
        shutil.copy2(SRC, BACKUP)
    im = np.array(Image.open(SRC).convert("RGBA")).astype(float)
    r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
    azul_forte = (a > 200) & (b > r + 70) & (b > g + 30)
    H, W = a.shape
    zona = np.zeros((H, W), dtype=bool)
    for y in range(620, 700):
        for x in range(130, 490):
            zona[y, x] = zona_riscas(x, y)
    # dentro da zona, tudo o que não é azul forte (riscas brancas e a orla clara delas) passa a azul
    mascara = zona & (a > 200) & ~azul_forte
    # alargar 1 px dentro da zona, para apagar o contorno escuro que ficava à volta de cada risca
    viz = mascara.copy()
    viz[1:] |= mascara[:-1]; viz[:-1] |= mascara[1:]; viz[:, 1:] |= mascara[:, :-1]; viz[:, :-1] |= mascara[:, 1:]
    mascara = viz & zona & (a > 200)
    valido = (azul_forte & ~mascara).astype(float)
    soma = box_blur(im[..., :3] * valido[..., None], 4)
    peso = box_blur(valido, 4)[..., None]
    preench = np.clip(soma / np.maximum(peso, 1e-6), 0, 255)
    im[mascara, :3] = preench[mascara]
    Image.fromarray(im.round().astype(np.uint8)).save(DST)
    print(f"{int(mascara.sum())} píxeis pintados de azul -> {DST}")


if __name__ == "__main__":
    main()
