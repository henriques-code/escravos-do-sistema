# Auditoria do estúdio — Fase 1 — 07/11/2026

Âmbito: só inspeção. Nada foi instalado, editado ou commitado durante a auditoria.
Complementa `relatorios/2026-11-04-auditoria-estudio.md` (só se regista aqui o que mudou ou é novo).

## Sistema
| Item | Valor | Impacto |
|---|---|---|
| Portátil | Lenovo 83HS, Windows 11 Home build 26300 | — |
| CPU / RAM | i5-13420H (8 núcleos / 12 threads) / 31,7 GB | razoável |
| GPU | só Intel UHD integrada, **sem NVIDIA/CUDA** | TTS locais só em CPU (lento); Blender só Eevee/Cycles CPU; Stable Diffusion, ComfyUI e mocap por IA não são práticos |
| Disco C: | 662 GB livres | bom |

## Claude Code
- Versão 2.1.319. Plugins locais: `remotion@remotion`, `vercel` (irrelevante).
- Dezenas de plugins sincronizados do claude.ai sem relação com o projeto (financeiro, bio, Carta, Zoom, vendas…); vários falham sempre (zoom 401, datadog, vanguard, cloudinary…).
- Skills do projeto: `portuguese-family-bible`, `ptpt-comedy-writer`, `episode-director`, `animation-continuity`, `social-publisher`.
- Skills do utilizador: `character-consistency`, `ffmpeg-skill`, `hook-anatomy`, `trend-radar`, `platform-fluency`, `video-formats` (Snyk médio), `content-autopsy`, `voice-matching`, `video-prompt-director`.
- Agentes: nenhum. Hooks: só os globais (`UserPromptSubmit`, `Stop`, `Notification` → `HUD2050/gimbras/cc_hook.py`). O projeto não tem `.claude/settings.json`.
- MCP global: `buffer`.

## Git / GitHub
- `gh` 2.100.0, sessão `henriques-code`. Remoto `henriques-code/escravos-do-sistema` **privado**; `main` = `origin/main` (último push 06/11 20:18). Ramo extra `trabalho-2026-11-06`.
- Alterações preexistentes por commitar (não feitas nesta auditoria): `content/queue.json`, `public/audio/ep01-acampados/musica.wav`, `tools/musica.py`; por seguir: `backups/2026-11-07/`, `content/canal/`, `content/personagens/`.
- `.env` ignorado; sem credenciais versionadas. Repositório com 37 MB e 66 ficheiros de `public/` (WAV e PNG), incluindo `musica.wav` de 10 MB.
- Risco externo: `C:\Users\Joaop` é um repositório Git (remoto AQUANAUTIX).
- `tsc` sem erros. Não há testes automáticos.

## Produção
| Ferramenta | Estado |
|---|---|
| Remotion 4.0.540, FFmpeg 9.0.2, Node 24.14.1, Python 3.14.7 | ✅ |
| faster-whisper, numpy, pillow (Python global) | ✅ |
| Rhubarb 1.14.0 (`CasaCriativa-Vozes\rhubarb`, MIT) | ✅ ligado ao `tools/voices.py` |
| Piper tugão, Chatterbox, Applio (venvs no `tts-lab`) | ✅ instalados; licença do modelo tugão por confirmar |
| Qwen3-TTS | via HF ZeroGPU (~10 gerações/dia) — **não é local** |
| Blender | **não encontrado** nos caminhos habituais; a extensão MCP Blender do Claude está ligada, mas não responde (`localhost:9876`) porque o Blender não está aberto com o add-on |
| rembg, OpenCV, ImageMagick, sox, n8n, Docker | em falta |

Licenças de TTS: F5-TTS (pesos CC-BY-NC) e XTTS v2 (licença Coqui não comercial) **não servem para monetizar**; Chatterbox é MIT.

## Notion e publicação
- Notion ligado: workspace "Casa Criativa" (conta `jphcasa.criativa@gmail.com`). Não existe "ANIMAÇÃO" nem "ESCRAVOS DO SISTEMA". Existe a página antiga "Casa Criativa Studio – Sistema" (2025).
- Buffer autenticado (plano grátis: 3 canais, 10 posts em fila) com **0 canais ligados**.
- Fila: 2 episódios, ambos `approved: false`, só YouTube.

## Classificação
- **A. Essencial:** resolver os 3 conflitos; hooks de memória compatíveis com o gimbras; `PROJECT_STATUS.md`; skill central e consolidação; media fora do Git; estrutura Notion; canais no Buffer (João); QC automático.
- **B. Recomendado:** Blender só se houver 3D real; rembg num venv; desativar plugins irrelevantes; resolver o repo Git da pasta pessoal; bocas A–H; testes simples.
- **C. Desnecessário:** F5-TTS e XTTS; mocap e ComfyUI locais; Make/n8n por agora; 12 subagentes; OpusClip, Higgsfield, HeyGen.

## Decisões do João (07/11/2026) — "Sim, avança"
1. Publicação: mantém-se o OK por episódio e por plataforma (`CLAUDE.md` e `guard.ts` intactos).
2. Git: commit no fim de cada tarefa; push no fim da sessão.
3. Media: `public/audio` e renders saem do Git, com backup local (sem Git LFS).
4. Skills: cerca de 8 consolidadas, sem duplicar as existentes.
5. Notion: criar ANIMAÇÃO → ESCRAVOS DO SISTEMA de raiz; não mexer na página de 2025.
