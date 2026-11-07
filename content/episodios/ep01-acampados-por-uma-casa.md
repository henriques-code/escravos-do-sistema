# Ep. 01 — Acampados por uma Casa

> **EP01 OFICIAL** (escolha do João). Estado a 07/11/2026: versão **v6**, **119,8 s** (119,787 s), 1080×1920, 30 fps, em `out/ep01-acampados-por-uma-casa.mp4` (cópia: `out/ep01-acampados/ep01-acampados-v6.mp4` e `-v6-telemovel.mp4`). `approved: false`: nada publicado.
> - Vozes oficiais: Zé = Qwen v1, Tia Zé = H1 híbrida, Ginja = v3 híbrido (as três escolhidas pelo João; ver `content/vozes.json`). Birra = latido sintetizado (provisório).
> - Corte para 120 s (07/11): saíram as falas 07-ze, 20-ze, 21-ginja, 22-ze, 23-birra e 35-tia (fila anterior em `backups/2026-11-07/queue.antes-corte120.json`). Os seis WAV ficam em `public/audio/ep01-acampados/` sem uso. Fica por confirmar se o João aprova a v6.
> - Música: `tools/musica.py` com risada sintetizada depois do cartão final.
> - O texto abaixo descreve a v4 (136,5 s). Os números de duração e o "candidato" do Ginja já não estão atualizados.

Guião do João (06/11/2026), que substitui "A Manifestação do Ginja" como ep01.
Local: acampada pela habitação numa praça de Lisboa (cenário "Acampada" do Rossio).
Fila: `content/queue.json`, id `ep01-acampados-por-uma-casa`, sem aprovações (`"approvals": {}`).
Vozes (06/11, v4): as três oficiais/candidatas, todas sem eco (WPE, `tts-lab/tira_eco.py --wpe`) e ao mesmo volume:
- Zé: Qwen v1 clonado (`ze_episodio.py` + `corta_falas.py`), a 1,6×.
- Tia Zé: H1 escolhida (`hibrido_episodio.py ... tia refs/tia-qwen-v8-wpe.wav`), a 1,15×.
- Ginja: candidato v3 híbrido (`hibrido_episodio.py ... ginja refs/ginja-qwen-v3-sem-eco.wav ... 0.6 0.4`), a 1,1×.
Takes refeitos com outras sementes quando o Whisper ouviu mal: Tia 16/19/30, Ginja 04/10/39.
Comando: `python tools/voices.py ep01-acampados-por-uma-casa --rate 0.76 --gap 0.1 --pausa-max 0.12 --ficheiros ze=<lab>/saidas/ep01-ze/falas-sem-eco@1.6 --ficheiros tia=<lab>/saidas/ep01-tia-v2/falas@1.15 --ficheiros ginja=<lab>/saidas/ep01-ginja/falas@1.1`, depois `python tools/musica.py`.
Duração: 136,5 s.

## Folha de realização

| Cena | Falas (ids) | Plano | O que acontece no ecrã |
|---|---|---|---|
| 1 — A chegada | 01–05 | geral → médios, grande plano do Zé no "futebol" | A família entra a andar pela direita; as tralhas (geleira, televisão antiga, sacos, mantas, cadeiras, saco da tenda) chegam com o Zé. Lugar de estacionamento pintado no chão e placa azul "P". |
| 2 — O cartaz do Ginja | 06–11 | médios, grandes planos do Zé | O cartaz do Ginja aparece no punho: "QUEREMOS CASAS PARA VIVER, NÃO CASAS PARA ESPECULAR!". A Tia Zé bate o pé no "cala-te". |
| 3 — A tenda de luxo | 12–18 | geral na tenda, médios | Som "fuuu!" e a tenda T3 abre de repente (cúpula enorme + cúpula pequena); a Tia Zé é empurrada para trás. No "vista para o Tejo" aparece a placa "T3 · VISTA PARA O TEJO". O Birra vai para a porta da tenda, dá três voltas e deita-se (cena muda de 3,4 s). |
| 4 — A grande reivindicação | 19–24 | grande plano da Tia Zé, médios | Cartaz da Tia Zé: "UMA CASA SEM VENDER UM RIM!". O Birra ladra e abana-se à porta da tenda. |
| 5 — A mensagem do senhorio | 25–33 | inserto do telemóvel, grandes planos | Telemóvel a vibrar ("BZZZ!", notificação do Senhorio); conversa com a mensagem do senhorio e a resposta do Zé a escrever-se letra a letra. Pausa muda de 1,4 s na cara da Tia Zé antes do "Tu não tens remédio!". App de mensagens genérica, sem logótipo. |
| 6 — O final | 34–42 | geral, médios, grande plano do Zé | Anoitece (céu de estrelas e lua, janelas acesas, lanterna à porta da tenda). O Birra dorme ("Zzz"). No "Ó Zé!" o Birra acorda, ladra e a placa da tenda cai. |
| Fim | 43 | cartão | Corte para preto: "EM LISBOA, ATÉ PARA ACAMPAR É PRECISO TER LOCALIZAÇÃO." (5 s). |

## Feito a 06/11 (com os recortes oficiais, sem desenhar personagens novas)
- Poses por adereços e cortes 2.5D: sacos pendurados nos punhos do Zé e na mão da Tia na chegada; o cartaz do Ginja
  escreve-se letra a letra enquanto ele o lê; telemóvel no punho do Zé (ecrã aceso) nas cenas do senhorio;
  à noite os três sentados em cadeiras de praia (as pernas ficam tapadas pela cadeira); o Birra deitado numa almofada.
- Figurantes desenhados ao fundo (12, desfocados pela distância) com cartazes: RENDAS JUSTAS, CASAS PARA VIVER,
  NÃO AOS DESPEJOS, HABITAÇÃO DIGNA, CASA SIM, LUXO NÃO.
- Música original sintetizada (`tools/musica.py`, sem direitos de terceiros): dia com baixo, ukulele, assobio e
  escovas; noite com caixinha de música e grilos; "tchan-tchan" no cartão final; baixa 11 dB quando alguém fala.

## O que ainda falta
- Poses verdadeiras (sentado, a carregar, Birra deitado, telemóvel na mão) precisam de imagens novas no gerador
  onde as personagens foram feitas: o truque dos adereços serve para o teste.
- OK do João à voz do Ginja (v3 híbrido).

## Correções
- 06/11: a mão levantada da Tia estava cortada (o cigarro tinha sido apagado com um retângulo que levou as pontas dos dedos). `tools/mao_tia.py` repõe a mão a partir do original e apaga só o cigarro; cópia em `public/personagens/tia-ze/base.antes-mao.png`.
