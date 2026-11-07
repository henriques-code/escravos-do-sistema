---
name: animation-continuity
description: Controlo de continuidade e de qualidade da série "Escravos do Sistema" - confirma que personagens, roupas, adereços, cenários, vozes e legendas não mudam indevidamente entre episódios, e que o vídeo cumpre as regras técnicas (1080x1920, 30 fps, loudness, sem marcas reais). Usar antes de mostrar um episódio ao João para revisão e sempre que se geram poses ou imagens novas.
---

# Continuidade e controlo de qualidade

Referência visual: `portuguese-family-bible` + imagens em `Documents\Casa Criativa animação\01-Personagens` e `public/personagens/`.

## 1. Continuidade visual (por personagem em cena)
- [ ] Silhueta, cabeça e proporções iguais às referências aprovadas.
- [ ] Roupa base correta (Zé: fio de ouro, peúgas berrantes · Tia Zé: avental roxo **ou** vermelho com águia genérica · Ginja: crista vermelha, colete de ganga com picos, t-shirt caveira, lata de cerveja sem marca · Birra: coleira preta, medalha de osso).
- [ ] Uma mudança de roupa só é válida se o guião a pede e o João a aprovou; registar no episódio.
- [ ] Mesma versão de avental da Tia Zé ao longo de todo o episódio.
- [ ] Cenário igual entre cenas do mesmo local (ex.: cozinha `scenery/Kitchen.tsx`).

## 2. Marcas e moderação
- [ ] Nenhum logótipo, emblema ou marca real reconhecível (ténis do Zé e do Ginja: pendentes de correção).
- [ ] Sem cigarros. Bebida só cerveja sem marca (rótulo liso).

> As verificações técnicas (formato, duração, volume, silêncios, legendas = fala) foram centralizadas na skill `video-quality-control`. As secções 3 e 4 ficam aqui como lembrete rápido; em caso de diferença, vale a `video-quality-control`.

## 3. Áudio e voz
- [ ] Cada personagem usa a voz registada em `content/vozes.json`; nenhuma troca a meio.
- [ ] Loudness: medir com `ffmpeg -i out/X.mp4 -af loudnorm=print_format=summary -f null -`; alvo ≈ −14 LUFS integrado, pico < −1 dBTP.
- [ ] Sem silêncios longos (> 0,7 s) fora de pausas cómicas intencionais (`silencedetect`).

## 4. Técnica do vídeo
- [ ] `ffprobe`: 1080×1920, 30 fps, H.264 + AAC, 30–40 s.
- [ ] Gancho visível nos primeiros 3 s.
- [ ] Legendas iguais ao guião, PT-PT, etiqueta do orador, dentro das zonas seguras (evitar ~15% inferiores e a faixa direita dos botões).
- [ ] Lip sync: a boca abre quando há fala e fecha nos silêncios.

## Relatório
Escrever em `relatorios/qc-epNN.md`: cada item ✅ / ❌ com nota, e lista de correções. Ser honesto sobre o que foi verificado com ferramenta e o que foi só visto a olho. Nunca marcar o episódio como aprovado.
