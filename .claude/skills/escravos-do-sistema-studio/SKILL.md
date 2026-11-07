---
name: escravos-do-sistema-studio
description: Cérebro operacional do estúdio da série de animação "Escravos do Sistema" (Casa Criativa) - estado do projeto, regras, fontes de verdade, pipeline e que skill usar em cada etapa. Usar sempre que a conversa toca neste projeto (episódios, personagens, vozes, render, legendas, publicação, Notion, GitHub, backups, automações) e no início de qualquer tarefa no video-autopublisher, antes das outras skills.
---

# Estúdio Escravos do Sistema — ponto de entrada

Esta skill é curta de propósito: diz **onde está cada coisa** e **que skill usar**. Os detalhes estão nos ficheiros indicados, para ler só quando forem precisos.

## 1. Regras que nunca mudam
1. **Publicação:** nada vai para o YouTube, TikTok, Instagram ou Facebook de forma pública sem o OK do João no chat, **por episódio e por plataforma** (ver `CLAUDE.md`). Só depois desse OK se regista `approvals.<plataforma>` (ok, data, citação) em `content/queue.json`. Nunca enfraquecer `src/publish.ts` nem `src/publishers/guard.ts`. Testes só em `out/` (`npm run render`, `npm run publish:dry`).
2. **Português europeu** em tudo (respostas, código, comentários, ecrã). Nada de PT-BR.
3. **Sem marcas reais, emblemas ou cigarros.** A lata do Ginja é cerveja sem marca (rótulo creme liso).
4. **Grátis e local.** Serviços pagos (ElevenLabs, HF PRO, Higgsfield, OpusClip…) só com OK do João.
5. **Segredos:** nunca mostrar nem fazer commit do `.env`, de tokens ou de credenciais.
6. **Não destruir:** não apagar ficheiros, skills nem backups; cópia antes de mudar configurações.
7. **Não inventar resultados:** dizer o que foi verificado com ferramenta e o que não foi (por exemplo, o áudio nunca é "ouvido": só é transcrito pelo Whisper).

## 2. Onde está o estado atual
| O quê | Onde |
|---|---|
| Estado do projeto | `PROJECT_STATUS.md` (a partir da Fase 4); até lá, `content/episodios/README.md` e `handoff-escravos-do-sistema.md` |
| Episódios, personagens e vozes definitivas | `content/episodios/README.md` |
| Decisões (fonte única) | `docs/decisions/decisoes.md` |
| Arquitetura e fases do estúdio | `docs/architecture/ARQUITETURA.md` |
| Fila de publicação e aprovações | `content/queue.json` (é o que o `guard.ts` lê) |
| Vozes e como gerá-las | `content/vozes.json` + skill `voice-studio-ptpt` |
| Documentos originais da série | `C:\Users\Joaop\Documents\Casa Criativa animação\06-Documentos-do-projeto` |
| Laboratório de vozes | `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab` |
| Estado editorial no Notion | página "Animação para Redes Sociais" › "Escravos do Sistema" (ver `references/notion.md`) |
| Código | GitHub `henriques-code/escravos-do-sistema` (privado) |

Hoje: o ep01 oficial é **"Acampados por uma Casa"** (v6, 119,8 s, sem aprovações). "A Manifestação do Ginja" está arquivado. Confirmar sempre no ficheiro, porque isto muda.

## 3. Que skill usar
| Etapa | Skill |
|---|---|
| Personagens, aspeto, personalidade, vozes oficiais | `portuguese-family-bible` |
| Ideia, guião, falas, remates (PT-PT) | `ptpt-comedy-writer` (ou o agente `argumentista`) |
| Guião → cenas → fila → render | `episode-director` (+ plugin `remotion:*` para dúvidas de Remotion) |
| Gerar e verificar vozes, lip sync, legendas sincronizadas | `voice-studio-ptpt` |
| Continuidade visual, marcas, poses | `animation-continuity` (+ `character-consistency` para prompts de imagem) |
| Verificação técnica do vídeo antes de mostrar ou publicar | `video-quality-control` (ou o agente `auditor-de-qualidade`) |
| Títulos, descrições, hashtags, calendário, SEO, cortes | `social-publisher` (ou o agente `gestor-de-publicacao`) |
| Memória, Notion, GitHub, backups | `studio-operations` |
| Comandos de vídeo e áudio | `ffmpeg-skill` |

## 4. Pipeline (resumo)
Ideia → guião PT-PT → revisão → cenas no `queue.json` → vozes oficiais → lip sync (Rhubarb) → música original → render Remotion → legendas verificadas → QC → OK do João (por plataforma) → publicação → métricas → Notion. A tabela completa, com comandos e portas de qualidade, está na secção 7 de `docs/architecture/ARQUITETURA.md`.

## 5. Forma de trabalhar
- O estúdio constrói-se **por fases** (`ARQUITETURA.md`, secção 11). Parar no fim de cada fase e mostrar as provas.
- **Git:** commit no fim de cada tarefa, só com os ficheiros dessa tarefa. As alterações preexistentes do João não entram, ou entram identificadas como dele. Push no fim da sessão, nunca `--force`. Antes do push: `npx tsc` e verificação de segredos.
- **Decisões novas:** acrescentar uma linha a `docs/decisions/decisoes.md` (nunca apagar).
- **Respostas ao João:** diretas, sem jargão. Dizer o que mudou, o que não foi verificado e o que falta decidir. Perguntar só as decisões dele (voz, duração, publicação, gastos).

## Erros comuns
- Usar o handoff como verdade absoluta: está desatualizado em alguns valores (por exemplo, a duração). Confirmar no `queue.json` e com `ffprobe`.
- Confundir os dois episódios: o da cozinha é o piloto arquivado.
- Tratar o Notion como fonte das aprovações: não é, só espelha o `queue.json`.
