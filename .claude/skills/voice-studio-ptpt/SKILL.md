---
name: voice-studio-ptpt
description: Estúdio de vozes PT-PT da série "Escravos do Sistema" - gerar as falas de um episódio com as vozes oficiais (Zé Qwen v1, Tia Zé H1, Ginja v3), tirar o eco, verificar com o Whisper, montar no episódio com tools/voices.py, lip sync Rhubarb e legendas sincronizadas com o que é dito. Usar quando for preciso gerar, refazer, corrigir ou verificar vozes, falas, lip sync ou a sincronia das legendas.
---

# Estúdio de vozes PT-PT

## Objetivo
Falas em português europeu, com as vozes **oficiais** e sem eco, ao mesmo volume, com lip sync e legendas que batem certo com o que é dito. Tudo grátis e local (exceto o Qwen do Zé, que usa a quota grátis do HF ZeroGPU).

## Regras
1. **Só vozes oficiais** (`content/vozes.json`, bíblia): Zé = Qwen v1, Tia Zé = H1 híbrida, Ginja = v3 híbrido, Birra = latido sintetizado. Trocar uma voz exige decisão do João, registada em `docs/decisions/decisoes.md`.
2. **Nunca PT-BR**, nunca serviços pagos (ElevenLabs, HF PRO) sem OK do João.
3. **Ritmos fixos:** Zé 1,6×, Tia 1,15× **no máximo** (mais rápido soa acelerado), Ginja 1,1×.
4. **Sem eco:** WPE em todas as falas.
5. **Não dizer que se ouviu** o áudio: dizer que o Whisper transcreveu. Não citar valores de Hz ao João (a medição falha em vozes aos gritos).
6. Nunca usar `tia_ptpt.py` (conversão Piper→Tia), porque sai ininteligível. Rejeitadas: Tia v1–v8 só Chatterbox, H2, Ginja Qwen v1/v2.

## Ferramentas
| Ferramenta | Onde | Python |
|---|---|---|
| Laboratório | `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab` (`<lab>`) | — |
| Zé: `ze_episodio.py` + `corta_falas.py` | `<lab>` | `sopro-venv` (gradio_client) / global (faster-whisper) |
| Tia e Ginja: `hibrido_episodio.py` | `<lab>` | `chatterbox-venv` (só CPU, sem quota) |
| Eco: `tira_eco.py` (`--medir` para medir) | `<lab>` | — |
| "s" final arrastado: `limpa_voz.py` | `<lab>` | — |
| Montagem no episódio, tempos e lip sync | `tools/voices.py` | global |
| Rhubarb 1.14.0 (MIT) | `C:\Users\Joaop\CasaCriativa-Vozes\rhubarb\rhubarb.exe` | — |
| Piper tugão (só como prompt de pronúncia) | `C:\Users\Joaop\CasaCriativa-Vozes\piper` (precisa de `PYTHONUTF8=1`) | — |

## Procedimento (episódio novo)
Entrada: item do episódio em `content/queue.json` com as cenas (`id`, `speaker`, `text`).
1. **Zé** (gasta quota ZeroGPU, cerca de 10 gerações por dia, junta 4 falas por pedido):
   `<lab>\sopro-venv\Scripts\python.exe ze_episodio.py <ep> saidas/<ep>-ze 4` e depois `python corta_falas.py saidas/<ep>-ze`. O `corta_falas` mostra o que o Whisper ouviu em cada fala. Tirar o eco de cada fala para `falas-sem-eco/`.
2. **Tia Zé:** `chatterbox-venv\Scripts\python.exe hibrido_episodio.py <ep> tia refs/tia-qwen-v8-wpe.wav saidas/<ep>-tia`
3. **Ginja:** `chatterbox-venv\Scripts\python.exe hibrido_episodio.py <ep> ginja refs/ginja-qwen-v3-sem-eco.wav saidas/<ep>-ginja 0.6 0.4`
4. **Refazer só as falas que o Whisper ouviu mal:** `SEEDS=11,23,42 IDS=16-tia,19-tia` com o mesmo comando (sai `<id>-s<semente>.wav`). Escolher o take e registar a semente no ficheiro do episódio.
5. **Montar no episódio** (escreve `public/audio/<ep>/`, tempos e lip sync no `queue.json`):
   ```
   python tools/voices.py <ep> --rate 0.76 --gap 0.1 --pausa-max 0.12 ^
     --ficheiros ze=<lab>/saidas/<ep>-ze/falas-sem-eco@1.6 ^
     --ficheiros tia=<lab>/saidas/<ep>-tia/falas@1.15 ^
     --ficheiros ginja=<lab>/saidas/<ep>-ginja/falas@1.1
   ```
   O volume da fala fica em RMS −14 dBFS (`level()` no `voices.py`). Só recalcular o lip sync: `python tools/voices.py <ep> --so-lipsync`.
6. **Se as durações das cenas mudarem:** reescalar `at`/`duration` dos `gestures` pela razão nova/antiga da cena e correr `python tools/musica.py <ep>`.
7. **Legendas:** o texto vem de `text` de cada cena (`Captions.tsx`). Verificar que o Whisper ouve o mesmo texto (ver `video-quality-control`).

## Saídas
`public/audio/<ep>/NN-speaker.wav`, tempos `start`/`end` e `lipsync` no `queue.json`, takes e sementes escolhidos no `.md` do episódio.

## Critérios de qualidade
- O Whisper transcreve cada fala sem palavras trocadas nem em falta.
- Sem eco audível: `tira_eco.py --medir` com voz seca (> 35 dB de queda).
- A Tia nunca acima de 1,15×; nenhuma voz soa acelerada.
- O "s" final não se arrasta (`limpa_voz.py` mantém 20 ms).
- O lip sync fecha a boca nos silêncios.

## Erros e o que fazer
| Problema | Ação |
|---|---|
| Quota ZeroGPU esgotada | Parar o Zé até ao dia seguinte (o `ze_episodio.py` retoma); não pagar HF PRO sem OK |
| O Whisper ouviu mal uma fala | Refazer essa fala com outras sementes (`SEEDS`/`IDS`) |
| Eco | `tira_eco.py --wpe` (já faz parte do `hibrido_episodio.py`) |
| "fazisss" (s final arrastado) | `limpa_voz.py entrada saida 20` |
| `UnicodeEncodeError` no Piper | `set PYTHONUTF8=1` |
| Voz soa brasileira | Não usar; voltar à referência oficial e avisar o João |
