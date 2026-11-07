# Registo de decisões — Escravos do Sistema

Fonte única de decisões (Git). O Notion › 11 Histórico é um espelho. Uma linha por decisão; nunca apagar, só acrescentar ou marcar como substituída.
Formato: `ID | data | área | decisão | porquê`.

## Anteriores (do handoff de 06/11/2026)
- D-2026-11-04-1 | 04/11 | série | O nome mantém-se "Escravos do Sistema" | pedido do João
- D-2026-11-04-2 | 04/11 | git | Repositório próprio e privado `henriques-code/escravos-do-sistema` | separar do AQUANAUTIX
- D-2026-11-04-3 | 04/11 | publicação | Agendador: Buffer (plano grátis) | melhor opção gratuita
- D-2026-11-04-4 | 04/11 | lip sync | Rhubarb por omissão em `tools/voices.py` | mais formas de boca
- D-2026-11-05-1 | 05/11 | vozes | Zé = Qwen v1 (`refs/ze-v1-limpo.wav`) | escolha do João
- D-2026-11-06-1 | 06/11 | vozes | Tia Zé = H1 híbrida (Chatterbox pt-PT + pronúncia Piper tugão + timbre ref v8 sem eco), no episódio a 1,15× no máximo | "Usa a H1"; mais rápido soa acelerado
- D-2026-11-06-2 | 06/11 | vozes | Ginja = v3 híbrido (`refs/ginja-qwen-v3-sem-eco.wav`) | "Sim, fica"
- D-2026-11-06-3 | 06/11 | áudio | Eco tirado com WPE em refs e falas | pedido do João
- D-2026-11-06-4 | 06/11 | animação | Poses por adereços e cortes 2.5D, sem desenhar personagens novas | manter imagens oficiais
- D-2026-11-06-5 | 06/11 | música | Música original sintetizada (`tools/musica.py`), ducking −11 dB | sem direitos de terceiros
- D-2026-11-06-6 | 06/11 | imagem | Lata do Ginja sem marca (rótulo creme liso) | sem marcas reais

## 07/11/2026 — auditoria e arquitetura
- D-2026-11-07-1 | 07/11 | publicação | Mantém-se o OK do João por episódio e por plataforma; `CLAUDE.md` e `guard.ts` intactos | regra crítica do projeto
- D-2026-11-07-2 | 07/11 | git | Commit pelo Claude no fim de cada tarefa (só ficheiros próprios); push no fim da sessão, nunca `--force` | autonomia sem ruído no histórico
- D-2026-11-07-3 | 07/11 | git | `public/audio` e renders saem do Git (sem reescrever histórico), com backup local; sem Git LFS | repositório leve
- D-2026-11-07-4 | 07/11 | skills | 9 skills no total (5 existentes + 4 novas), sem duplicados | evitar skills gigantes e repetidas
- D-2026-11-07-5 | 07/11 | notion | Criar ANIMAÇÃO › ESCRAVOS DO SISTEMA de raiz; não mexer em "Casa Criativa Studio – Sistema" (2025) | começar limpo
- D-2026-11-07-6 | 07/11 | vozes | Excluir F5-TTS e XTTS v2 | licenças não comerciais
- D-2026-11-07-7 | 07/11 | agentes | 3 subagentes (argumentista, auditor-de-qualidade, gestor-de-publicacao) | evitar escritas concorrentes
- D-2026-11-07-8 | 07/11 | dados | A aprovação de publicação vive no `content/queue.json` local; o Notion só espelha | é o que o guard lê
- D-2026-11-07-9 | 07/11 | notion | Página de topo "Animação para Redes Sociais" › "Escravos do Sistema" › 12 secções (substitui o nome "ANIMAÇÃO" de D-2026-11-07-5) | pedido do João
- D-2026-11-07-10 | 07/11 | git | A pasta pessoal deixa de ser repositório: `C:\Users\Joaop\.git` renomeado para `.git-aquanautix-antigo-2026-11-07` (só tinha 1 commit local com README; o AQUANAUTIX no GitHub não foi tocado) | separar o projeto do AQUANAUTIX e evitar enviar credenciais
- D-2026-11-07-11 | 07/11 | ferramentas | Desativado o plugin local `vercel` (duplica o conector Vercel) e retirada a skill `video-formats` (risco Snyk; duplica as skills de formatos). Cópias em `~/.claude/backups/limpeza-2026-11-07/` | limpar duplicados
- D-2026-11-07-12 | 07/11 | ferramentas | Os conectores e plugins da conta claude.ai só se removem em claude.ai (Definições › Conectores e Personalizar › Plugins); o Claude Code não os consegue apagar | limite técnico
- D-2026-11-07-13 | 07/11 | episódios | O ep01 oficial é "Acampados por uma Casa" (acampada pela habitação no Rossio, vozes oficiais). "A Manifestação do Ginja" (cozinha, vozes provisórias) fica arquivado: saiu da fila para `content/arquivo/` e o áudio e o render ficam guardados sem uso | escolha do João; evitar confusão
- D-2026-11-07-14 | 07/11 | skills | Fase 3: criadas `escravos-do-sistema-studio`, `voice-studio-ptpt`, `video-quality-control` e `studio-operations`; `social-publisher` alargada (SEO, cortes); `episode-director` deixa as vozes Piper e o limite de 30–40 s; as verificações técnicas passam da `animation-continuity` para a `video-quality-control`. Agentes: `argumentista`, `auditor-de-qualidade`, `gestor-de-publicacao`. Templates em `.claude/templates/` | consolidar sem duplicar
- D-2026-11-07-15 | 07/11 | ferramentas | Fase 4: hooks do projeto em `.claude/settings.json` (SessionStart, UserPromptSubmit, Stop, SessionEnd), em Node, que somam aos hooks globais do gimbras; memória local em `.claude/memory/` (fora do Git); fila do Notion enviada pelo Claude através do MCP; push automático só no fim da sessão, só no main e só com o typecheck a passar e sem segredos; testes com `npm test` | memória entre conversas sem duplicações nem riscos
- D-2026-11-07-16 | 07/11 | git | Fase 5: `public/audio/`, capas (`content/canal/*.png|webp`) e referências (`content/personagens/referencias/`) saem do Git (`git rm --cached`, histórico intacto) e ficam protegidas pelo backup local incremental `npm run backup` (projeto, renders oficiais, tts-lab e documentos da série), com verificação SHA-256 e restauro para uma pasta nova. A cópia fora do PC fica por decidir pelo João | repositório leve sem perder media
- D-2026-11-07-17 | 07/11 | notion | Fase 6: 8 bases de dados nas secções da página "Escravos do Sistema" (Personagens, Vozes, Episódios, Publicações, Tarefas, Decisões, Sessões, Ferramentas), relações nos dois sentidos e chave `ID` em todas; preenchidas a partir do repositório; IDs e procedimento sem duplicados em `.claude/skills/escravos-do-sistema-studio/references/notion.md` | Notion como fonte do estado editorial
- D-2026-11-07-18 | 07/11 | ferramentas | Fase 7: QC automático (`npm run qc -- <ep>`: formato, duração, limites das plataformas, volume, silêncios, fala = legenda com Whisper local, PT-PT, música, metadados, fotogramas para revisão visual) e exportações (`npm run exporta -- <ep>`: final com faststart, cópia para telemóvel, SRT, capa e manifesto SHA-256; recusa sem QC a passar). Falas de 1–2 palavras não chumbam sozinhas; uma fala só passa por revisão quando o João a ouve e confirma (`<ep>.qc-revisto.json`) | nada sai sem provas medidas
- D-2026-11-07-19 | 07/11 | publicação | Fase 8: aprovação por plataforma (`approvals.<plataforma>` com ok, data e citação do João; o antigo `approved` já não autoriza); `publish.ts` só publica a partir da exportação com QC a passar, nunca re-renderiza, regista cada sucesso em `publicado.<plataforma>` e não marca nada em caso de erro; textos do ep01 em `content/publicacao/`; calendário no Notion (vistas Calendário e Por estado). Recomendação: começar só pelo YouTube | reforça a regra crítica e corrige o bug que marcava como publicado mesmo com falhas
- D-2026-11-07-20 | 07/11 | ferramentas | Fase 9: teste de integração `npm run test:integracao` (render real de um episódio de teste → QC com Whisper → exportação → plano de publicação e guard → backup e verificação → hooks → testes unitários → typecheck → Git) com relatório em `relatorios/`; correr antes de mudanças grandes e antes da primeira publicação | provar o sistema de ponta a ponta sem publicar
- D-2026-11-07-21 | 07/11 | ferramentas | Fase 10: documentação final (`README.md` novo, `docs/guias/operacao.md` com instalação, configuração, produção e resolução de problemas, `HF_TOKEN` no `.env.example`) e relatório final dos 17 pontos em `relatorios/2026-11-07-relatorio-final.md`. A fila do Notion foi provada de ponta a ponta (hook Stop → fila → Notion → feito) | estúdio entregue com provas; publicação bloqueada só pelo QC do ep01, pelo OK do João e pelas contas das plataformas
- D-2026-11-07-22 | 07/11 | animação | Ténis do Zé: as três riscas brancas foram pintadas de azul na imagem base (`tools/tenis_ze.py`; original guardado em `public/personagens/ze-manel/base.antes-tenis.png` e `backups/2026-11-07/`). Backup fora do PC numa pen: `npm run backup:pen -- <letra>:` copia só o que falta e verifica o SHA-256 na própria pen, sem nunca apagar | pedido do João; sem marcas reais nas imagens
