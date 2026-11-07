---
name: episode-director
description: Transforma um guião aprovado da série "Escravos do Sistema" num episódio produzível - cenas com tempos, falas, ações, poses, cenário e áudio - e no item correspondente de content/queue.json para o Remotion renderizar em out/. Usar depois de o guião ser aprovado, quando o João pedir para "montar", "realizar", "produzir" ou "renderizar" um episódio.
---

# Realizador de episódios

Pré-requisitos: guião aprovado (skill `ptpt-comedy-writer`) e a skill `portuguese-family-bible`.
Nunca mexer em `"approvals"` (ver CLAUDE.md: só o João aprova, episódio a episódio, plataforma a plataforma).

## Passos
1. **Lista de cenas**: uma cena por fala. Para cada uma: `id` (`01-ze`, `02-ginja`…), speaker, direção de voz, texto, ação (`bark2`, `canOpen` ou nenhuma), pose necessária.
2. **Verificar recursos** em `public/personagens/<personagem>/` (base, jaw, eye-0/1, braços). Se faltar uma pose, listar o que falta em vez de inventar.
3. **Áudio**: um ficheiro por cena em `public/audio/<ep>/NN-speaker.wav`, com as **vozes oficiais** (Zé Qwen v1, Tia H1, Ginja v3). O procedimento completo está na skill `voice-studio-ptpt`.
   Voz paga (ElevenLabs) só com autorização do João. As vozes Piper provisórias já não se usam nos episódios.
4. **Tempos**: medir a duração real de cada WAV (`ffprobe`) e encadear `start`/`end` sem buracos. A duração-alvo vem do guião: o formato (30–40 s ou cerca de 2 min) está por decidir, ver `content/episodios/README.md`.
5. **Lip sync**: preencher `lipsync` por cena (0/1/2 por frame) com o Rhubarb (fonético):
   - áudio gerado pelo Piper: `python tools/voices.py <id>` (gera áudio, tempos e lip sync);
   - áudio de outro motor (ElevenLabs) já em `public/audio/`: `python tools/voices.py <id> --so-lipsync` (não toca no áudio nem nos tempos).
   Rhubarb em `C:\Users\Joaop\CasaCriativa-Vozes\rhubarb\rhubarb.exe` (v1.14.0, MIT).
6. **Item da fila** em `content/queue.json` com o esquema de `src/remotion/scenes.ts` (title, description, tags, platforms, props.scenes…) e `"approved": false`.
7. **Render de teste**: `npm run publish:dry` (só cria o MP4 em `out/`). Validar com `ffprobe`: 1080×1920, 30 fps, duração.
8. **Folha de realização** no fim do `.md` do episódio: plano por cena (plano médio / grande plano / reação), entrada e saída das personagens, efeitos sonoros, cartão de título.

## Indicações de realização (padrões)
- Plano 1 é sempre o gancho: personagem a falar já em tensão, sem introdução.
- Reações: cortar para o Birra ou para quem ouve no remate.
- Legendas: 1–2 linhas, dentro das zonas seguras, etiqueta ZÉ / TIA ZÉ / GINJA.
- Formato horizontal (futuro): manter as cenas independentes da resolução; só muda a composição em `Root.tsx`.

Depois do render, passar a `animation-continuity` (revisão) e só então a `social-publisher`.
