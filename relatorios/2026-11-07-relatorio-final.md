# Relatório final — construção do estúdio Escravos do Sistema

07/11/2026 · Fases 1 a 10 · Repositório `henriques-code/escravos-do-sistema` (privado) · 12 commits nesta construção (de `904f876` ao da fase 10), todos no GitHub.

Estados: **CONCLUÍDO** · **PARCIAL** · **PENDENTE** · **BLOQUEADO** (depende de algo externo ou de uma decisão do João).

## Resumo
O estúdio já organiza, produz, verifica, exporta, faz backup, guarda memória entre conversas e prepara a publicação, com provas medidas em cada passo. **Ainda não publica**, por três razões: o ep01 não passa no QC (ténis do Zé com aspeto de marca, volume, uma fala por ouvir e o cartão final por confirmar); falta o OK do João; e faltam as contas e auditorias das plataformas.

## 1–17

| # | Elemento | Estado | O quê / onde | Prova |
|---|---|---|---|---|
| 1 | Skills instaladas | CONCLUÍDO | Plugin `remotion@remotion` (13 skills); skills do utilizador: `character-consistency`, `ffmpeg-skill`, `hook-anatomy`, `trend-radar`, `platform-fluency`, `content-autopsy`, `voice-matching`, `video-prompt-director`. Nenhuma skill externa nova: não fazia falta | `relatorios/2026-11-07-auditoria-fase1.md` |
| 2 | Skills criadas | CONCLUÍDO | 9 no projeto (`.claude/skills/`): 4 novas (`escravos-do-sistema-studio`, `voice-studio-ptpt`, `video-quality-control`, `studio-operations`) e 4 ajustadas. Os 18 nomes pedidos ficaram consolidados nestas 9, sem duplicados | todas carregadas nesta sessão; frontmatter validado; D-2026-11-07-14 |
| 3 | Plugins instalados | CONCLUÍDO (PC) · PENDENTE (conta) | Nenhum novo; `vercel` desativado (duplicava o conector); `video-formats` retirada (risco Snyk). Cópias em `~/.claude/backups/limpeza-2026-11-07/`. Os cerca de 100 plugins da conta claude.ai só se removem lá | `docs/guias/limpeza-conectores-claude-ai.md`; D-11, D-12 |
| 4 | Conectores ativos | PARCIAL | Usados: Notion ✅, Buffer ✅ (0 canais), Context7, Canva, Adobe, vidIQ, Google Drive, Dropbox; ElevenLabs só com OK. Muitos sem relação com o projeto, por remover em claude.ai | estado dos conectores verificado nesta sessão |
| 5 | MCP servers configurados | CONCLUÍDO | Utilizador: `buffer`. Conectores claude.ai: Notion (escrita e leitura testadas). Extensão Blender ligada, mas sem o Blender aberto | Notion: 8 bases criadas e consultadas por SQL |
| 6 | Agentes criados | CONCLUÍDO (uso real por fazer) | `.claude/agents/argumentista.md`, `auditor-de-qualidade.md`, `gestor-de-publicacao.md`, com limites de escrita | apareceram na lista de agentes da sessão; ainda não foram usados numa tarefa real |
| 7 | Hooks implementados | PARCIAL | `.claude/settings.json`: SessionStart, UserPromptSubmit, Stop, SessionEnd (`.claude/hooks/`), que se somam aos do gimbras | 9 testes; **UserPromptSubmit e Stop vistos a funcionar a sério** (6 checkpoints reais; item da fila enviado ao Notion e marcado como feito); SessionStart e SessionEnd por confirmar numa sessão nova |
| 8 | Estrutura de pastas | CONCLUÍDO | Mapeada sobre a existente, sem mover nada (`ARQUITETURA.md` §2): `docs/`, `tests/`, `.claude/{skills,agents,hooks,scripts,templates,memory}`, `content/{publicacao,arquivo}` | `README.md` |
| 9 | Estado do GitHub | CONCLUÍDO | Privado; `main` = `origin/main`; media fora do Git (histórico intacto); sem `.env` nem tokens (`git grep`); a pasta pessoal deixou de ser repositório (AQUANAUTIX separado) | teste de integração, passo 9; D-10, D-16 |
| 10 | Estado do Notion | CONCLUÍDO | "Animação para Redes Sociais" › "Escravos do Sistema" › 12 secções; 8 bases ligadas (Personagens, Vozes, Episódios, Publicações, Tarefas, Decisões, Sessões, Ferramentas); vistas Calendário e Por estado | SQL: 30 decisões = ficheiro; nenhum ID repetido; mapa em `references/notion.md` |
| 11 | Pipeline de produção | PARCIAL | Guião → cenas → vozes oficiais → lip sync Rhubarb → música original → render Remotion → QC → exportação → aprovação → publicação → backup (`docs/guias/operacao.md` §3) | render real no teste de integração; **ep01 com QC NÃO PASSA**; vozes ainda com escolha manual de takes; sem 3D real (Blender não instalado; o pipeline é 2.5D) |
| 12 | Sistema de publicação | BLOQUEADO (externo) | Código pronto e testado: aprovação por plataforma (`approvals`), publica só a partir da exportação com QC, não publica duas vezes, `guard.ts` reforçado; textos do ep01 em `content/publicacao/` | 6 testes; plano real: "youtube: saltar — falta o OK do João". Faltam: OAuth e auditoria (YouTube/TikTok), conta profissional e app (Instagram), publicador do Facebook, canais no Buffer |
| 13 | Testes efetuados | CONCLUÍDO | 29 unitários (hooks, backup, QC, publicação) + integração 9/9 | `npm test`; `relatorios/2026-11-07-testes-integracao.md` |
| 14 | Ferramentas grátis em uso | CONCLUÍDO | Remotion (uso individual), FFmpeg, Node, Python, faster-whisper, Rhubarb (MIT), Chatterbox (MIT), Piper, Qwen3-TTS (quota grátis do ZeroGPU), Notion (grátis), GitHub (privado grátis), Buffer (grátis) | Notion › 🔧 Ferramentas (15 registos) |
| 15 | Custos previstos | — | **0 € por mês além da subscrição Claude já existente.** Opcionais, só com OK: HF PRO (se a quota do Zé não chegar), ElevenLabs (excluído na prática), licença de empresa do Remotion (só acima de 3 pessoas). F5-TTS e XTTS excluídos por licença não comercial | D-2026-11-07-6 |
| 16 | Bloqueado por autenticação ou limites externos | BLOQUEADO | YouTube: OAuth e auditoria da API (sem ela, só privado). TikTok: auditoria (só `SELF_ONLY`). Instagram: conta profissional e revisão da app (sem modo privado). Facebook: por implementar. Buffer: ligar canais. Limpeza de conectores na conta claude.ai. Integração Notion opcional (`NOTION_TOKEN`) | `docs/guias/publicacao-plataformas.md` (com fontes) |
| 17 | Próximas tarefas prioritárias | PENDENTE | ver abaixo | Notion › ✅ Tarefas (15) |

## Próximas tarefas (por ordem)
1. **Ténis do Zé** (três riscas brancas): imagem nova ou pintar os ténis na imagem base. Bloqueia a publicação.
2. **Ouvir a fala 08-tia** (e as 30, 37 e 41): está bem, ou refazer o take?
3. **Volume do ep01** (−15,9 LUFS): acertar para −14 na exportação (recomendado) ou na mistura.
4. **Cartão final:** "AUTORIZAÇÃO" ou "LOCALIZAÇÃO"?
5. **Aprovar a v6** (119,8 s) ou voltar à v4.
6. Depois: QC → exportação → OK do João para o YouTube → publicar (à mão no YouTube Studio ou no Buffer, até haver auditoria da API).
7. Abrir uma sessão nova para confirmar os hooks SessionStart e SessionEnd.
8. Backup fora do PC (disco USB, Google Drive ou Dropbox).
9. Formato da série (cerca de 2 min mais cortes, ou 30–40 s) e o ep02 com o agente `argumentista`.

## Documentação
`README.md` · `CLAUDE.md` · `PROJECT_STATUS.md` · `handoff-escravos-do-sistema.md` (#2) · `docs/architecture/ARQUITETURA.md` · `docs/decisions/decisoes.md` (D-01 a D-21) · `docs/guias/{operacao,backup-e-recuperacao,publicacao-plataformas,limpeza-conectores-claude-ai}.md` · `relatorios/2026-11-07-*`
