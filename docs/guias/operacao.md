# Guia de operação do estúdio

Instalação, configuração, uso diário e resolução de problemas. Atualizado a 07/11/2026.

## 1. Instalação (PC novo ou reinstalação)
| Peça | Versão em uso | Onde | Notas |
|---|---|---|---|
| Node.js / npm | 24.14.1 / 11.11.0 | `C:\Program Files\nodejs` | `npm install` na pasta do projeto |
| Python | 3.14.7 | `C:\Python314` | `pip install faster-whisper numpy` (QC) |
| FFmpeg / ffprobe | 9.0.2 (Gyan, winget) | PATH | `winget install Gyan.FFmpeg` |
| Git / GitHub CLI | 2.56 / 2.100 | PATH | `gh auth login` (conta `henriques-code`) |
| Claude Code | 2.1.x | — | plugin `remotion@remotion` |
| Rhubarb Lip Sync | 1.14.0 (MIT) | `C:\Users\Joaop\CasaCriativa-Vozes\rhubarb` | lip sync no `tools/voices.py` |
| Laboratório de vozes | Piper tugão, Chatterbox (venv), Qwen3-TTS (HF) | `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab` | venvs `chatterbox-venv` e `sopro-venv` |

Depois de clonar o repositório:
1. `npm install`
2. Copiar `.env.example` para `.env` e preencher (nunca fazer commit do `.env`).
3. Repor o áudio a partir do backup: `node .claude/scripts/backup.mjs restore projeto/public/audio` e copiar a pasta restaurada para `public/audio`.
4. `npm test` e `npm run test:integracao` para confirmar que tudo funciona.

## 2. Configuração do Claude Code
| O quê | Onde | O que faz |
|---|---|---|
| Regras | `CLAUDE.md` | regra crítica de publicação, PT-PT, sem marcas, estúdio e memória |
| Skills (9) | `.claude/skills/` | ponto de entrada `escravos-do-sistema-studio`; bíblia, guião, realização, vozes, continuidade, QC, publicação, operações |
| Agentes (3) | `.claude/agents/` | `argumentista` (só escreve em `content/episodios/`), `auditor-de-qualidade` (só lê), `gestor-de-publicacao` (sem escrita) |
| Hooks (4) | `.claude/settings.json` + `.claude/hooks/` | arranque: estado; cada pedido: decisões da área; fim de cada resposta: checkpoint local; fim da sessão: push seguro. Somam-se aos hooks globais do gimbras |
| Memória local | `.claude/memory/` (fora do Git) | checkpoints, fila do Notion, logs |
| Templates | `.claude/templates/` | episódio, ficha de personagem, publicação |
| Conectores usados | Notion, Buffer, Context7, Canva, Adobe, ElevenLabs (só com OK), vidIQ, Google Drive, Dropbox | os outros podem ser removidos em claude.ai: `docs/guias/limpeza-conectores-claude-ai.md` |

Mapa do Notion (páginas e bases): `.claude/skills/escravos-do-sistema-studio/references/notion.md`.

## 3. Produzir um episódio
1. **Guião:** agente `argumentista` ou skill `ptpt-comedy-writer` → `content/episodios/<id>.md`. OK do João ao guião.
2. **Cenas na fila:** skill `episode-director` → item em `content/queue.json` (esquema em `src/remotion/scenes.ts`), com `"approvals": {}`.
3. **Vozes oficiais:** skill `voice-studio-ptpt` (Zé Qwen v1 a 1,6×, Tia H1 até 1,15×, Ginja v3 a 1,1×) → `python tools/voices.py <id> …` (tempos e lip sync).
4. **Música original:** `python tools/musica.py <id>`.
5. **Render:** `npm run render` (o 1.º da fila) ou `npm run publish:dry`.
6. **QC:** `npm run qc -- <id>`, mais a revisão visual dos fotogramas (skill `animation-continuity`). O João ouve as falas marcadas.
7. **Exportar:** `npm run exporta -- <id>`.
8. **Publicar:** textos com `social-publisher` → OK do João por plataforma → `approvals` → `npm run publish:queue` (ou publicar à mão no YouTube Studio ou no Buffer).
9. **Backup:** `npm run backup`.

## 4. Resolução de problemas
| Sintoma | Causa provável | Solução |
|---|---|---|
| QC: "transcrição falhou … metadata_errors" | PyAV incompatível com a leitura de ficheiros do faster-whisper | já resolvido em `tools/transcreve.py` (lê o WAV com `wave`); se voltar, atualizar `faster-whisper` |
| QC: volume fora de −14 LUFS | mistura baixa | acertar na exportação (por decidir) ou no `level()` do `voices.py` / `musica.py` e repetir o render |
| QC: fala abaixo de 70% | take mal pronunciado ou o Whisper a errar | o João ouve; se estiver bem, regista-se em `content/episodios/<id>.qc-revisto.json`; senão refazer com `SEEDS`/`IDS` |
| Exportação recusada | QC não passa ou é anterior ao render | corrigir, voltar a correr o QC e depois exportar |
| `publish:queue` diz "falta o OK" | sem `approvals.<plataforma>` completo | só o João autoriza (no chat) |
| Quota ZeroGPU esgotada (voz do Zé) | ~10 gerações por dia | esperar pelo dia seguinte; o `ze_episodio.py` retoma |
| `UnicodeEncodeError` no Piper | consola do Windows | `set PYTHONUTF8=1` |
| Push recusado no fim da sessão | remoto à frente, typecheck a falhar ou possível segredo | ver `.claude/memory/logs/` e o `estado.json`; corrigir; nunca `--force` |
| Arranque avisa "backup com mais de 3 dias" | — | `npm run backup` e `npm run backup:verify` |
| Notion com dados diferentes do repositório | a fonte é o repositório | atualizar pelo `ID` (procedimento em `references/notion.md`) |
| Blender MCP "Cannot connect … 9876" | o Blender não está aberto (nem instalado) | só é preciso para 3D, que não faz parte do pipeline atual |
