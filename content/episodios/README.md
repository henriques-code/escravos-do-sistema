# Episódios — Escravos do Sistema

| Nº | ID | Título | Local | Estado | Vozes |
|---|---|---|---|---|---|
| **01** | `ep01-acampados-por-uma-casa` | Acampados por uma Casa | Acampada pela habitação, Praça do Rossio (Lisboa) | **Oficial**. v6, 119,8 s, à espera do OK do João | oficiais |
| — | `ep01-a-manifestacao-do-ginja` | A Manifestação do Ginja | Cozinha | **Arquivado** (piloto). Fora da fila | provisórias, não usar |

## Personagens e vozes definitivas
Usar sempre estas personagens e vozes; mudá-las só com uma decisão registada em `docs/decisions/decisoes.md`.

| Personagem | Imagem oficial | Voz oficial | Ritmo no episódio |
|---|---|---|---|
| Zé Manel (pai) | `public/personagens/ze-manel/base.png` | Qwen3-TTS, clone de `refs/ze-v1-limpo.wav` ("Zé v1") | 1,6× (falas sem eco) |
| Tia Zé (mãe) | `public/personagens/tia-ze/base.png` (mão corrigida) | Chatterbox pt-PT "H1" híbrida | 1,15× no máximo |
| Ginja (filho) | `public/personagens/ginja/base.png` | Chatterbox pt-PT "Ginja v3" híbrido | 1,1× |
| Birra (buldogue) | `public/personagens/birra/base.png` | latido sintetizado (`tools/voices.py`), provisório | — |

Laboratório das vozes: `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab` (refs em `refs/`, falas em `saidas/`). Parâmetros: `content/vozes.json`. Bíblia: `.claude/skills/portuguese-family-bible`.

## Por decidir
- Aprovar a v6 de 119,8 s (corte de 07/11) ou voltar à v4 de 136,5 s.
- A bíblia diz 30–40 s por episódio, mas o ep01 tem cerca de 2 min: manter o formato longo e tirar shorts dele, ou encurtar?
