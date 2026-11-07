# Arquitetura do estúdio — Escravos do Sistema

Fase 2, 07/11/2026. Desenho do sistema; a implementação faz-se nas fases 3 a 10.
Base: auditoria em `relatorios/2026-11-07-auditoria-fase1.md` e decisões em `docs/decisions/decisoes.md`.

## 1. Princípios

1. **Não destruir.** Nada existente é movido, apagado ou renomeado. O que já funciona (Remotion, `tools/voices.py`, Rhubarb, `guard.ts`, 5 skills) fica no sítio.
2. **Publicação com OK humano.** A regra do `CLAUDE.md` mantém-se palavra por palavra. A automação prepara tudo e para no OK do João, por episódio e por plataforma.
3. **Uma fonte de verdade por tipo de dado.**
   | Dado | Fonte de verdade | Espelho |
   |---|---|---|
   | Código, configuração, textos do projeto | Git (`henriques-code/escravos-do-sistema`) | — |
   | Estado editorial e operacional (episódios, tarefas, calendário, métricas) | Notion | `PROJECT_STATUS.md` |
   | **Aprovação de publicação** | **`content/queue.json` local** (é o que o `guard.ts` lê) | Notion, só leitura |
   | Decisões | `docs/decisions/decisoes.md` (Git) | Notion › 11 Histórico |
   | Media pesados (áudio, renders) | disco local + backup | — (fora do Git) |
4. **Grátis e local primeiro.** Sem GPU dedicada: tudo o que é pesado corre em CPU ou fica fora.
5. **Idempotente.** Cada atualização automática tem uma chave (ID do episódio, SHA do commit, ID da sessão); repetir não duplica.
6. **Não declarar sem prova.** Uma sincronização só conta como feita depois da resposta real do serviço.

## 2. Estrutura de pastas

A pasta `video-autopublisher` é a raiz `ESCRAVOS-DO-SISTEMA`. O Remotion exige `public/` para os assets, por isso a estrutura lógica pedida é **mapeada** sobre a existente em vez de criar pastas duplicadas (`assets/`, `video/`, `production/` vazias confundiriam os scripts).

```
video-autopublisher/
├── CLAUDE.md                 regras (mantém-se na raiz; não criar .claude/CLAUDE.md duplicado)
├── PROJECT_STATUS.md         NOVO (F4) — estado atual, sempre atualizado
├── README.md                 atualizar (F10)
├── .claude/
│   ├── settings.json         NOVO (F4) — hooks e permissões do projeto
│   ├── skills/               5 existentes + 4 novas (F3)
│   ├── agents/               NOVO (F3) — 3 subagentes
│   ├── hooks/                NOVO (F4) — 4 scripts Node
│   ├── scripts/              NOVO — qc, backup, verificação de segredos, sync Notion
│   ├── memory/               NOVO (F4) — estado das máquinas (fila Notion, impressões digitais)
│   └── templates/            NOVO (F3) — episódio, ficha de personagem, publicação
├── docs/
│   ├── architecture/         este documento
│   ├── decisions/            registo único de decisões
│   └── guias/                instalação, vozes, publicação, recuperação (F10)
├── content/                  EDITORIAL (existente): episodios/, personagens/, canal/, queue.json, vozes.json
├── public/                   ASSETS de render (existente): personagens/, cenarios/, audio/ (áudio sai do Git)
├── src/                      Remotion + publicação (existente)
├── tools/                    scripts de produção (existente)
├── tests/                    NOVO (F9)
├── relatorios/               auditorias (existente)
├── backups/                  cópias pontuais de texto (existente)
└── out/                      renders (ignorado): out/<episódio>/{previews,final,shorts,legendas,qc}
```

Correspondência com a estrutura pedida: `assets/*` → `public/` e `content/personagens/referencias`; `production/scripts|storyboards|scenes` → `content/episodios/` + `props` no `queue.json`; `video/*` → `out/<episódio>/`; `publishing/queue|metadata` → `content/queue.json`; `automation/scripts` → `.claude/scripts/` + `tools/`; `automation/logs` → `.claude/memory/` (ignorado).

**Media fora do Git:** `git rm -r --cached public/audio` (os ficheiros ficam no disco; o histórico **não** é reescrito) e `public/audio/` passa ao `.gitignore`. As imagens das personagens e cenários (≤ 3 MB cada) ficam no Git, porque são referências aprovadas e pequenas.

**Backup (feito na F5):** `.claude/scripts/backup.mjs` (`npm run backup`), incremental, nunca apaga e guarda as versões antigas. Protege o projeto, os renders oficiais, o laboratório de vozes e os documentos da série em `C:\Users\Joaop\Backups\EscravosDoSistema\`, com manifesto SHA-256 (`npm run backup:verify`). Guia: `docs/guias/backup-e-recuperacao.md`. Exclui `.env`. O destino externo (disco USB, Google Drive ou Dropbox, já ligados como conectores) é uma decisão do João.

## 3. Skills (consolidação: 9 no total)

Mantêm-se as 5 existentes; criam-se 4. Os 18 nomes pedidos ficam cobertos assim:

| Skill | Estado | Cobre os pedidos |
|---|---|---|
| `escravos-do-sistema-studio` | NOVA — central, ativa-se com qualquer tema do projeto; curta, encaminha para as outras e para os docs | studio-project-manager, automation-orchestrator |
| `portuguese-family-bible` | existente | identidade, personagens, cenários |
| `animation-continuity` | existente | character-consistency (o nome já existe a nível de utilizador; não duplicar), 3d-animation-production |
| `ptpt-comedy-writer` | existente | episode-writer |
| `episode-director` | existente | storyboard-director, lip-sync-production, video-rendering-remotion (com o plugin Remotion) |
| `voice-studio-ptpt` | NOVA | voice-studio-ptpt, subtitles-and-audio-sync |
| `video-quality-control` | NOVA | video-quality-control |
| `social-publisher` | existente (alargar) | social-media-publisher, social-media-strategy, youtube-seo |
| `studio-operations` | NOVA | notion-project-manager, github-project-manager, backup-and-recovery, project-memory-manager |

Cada skill nova: `SKILL.md` curto (objetivo, regras, ferramentas, procedimento, entradas/saídas, critérios de qualidade, erros) e detalhe em ficheiros `references/` lidos só quando são precisos.

## 4. Subagentes (3)

Só três, com fronteiras de escrita que não se cruzam. O agente principal coordena e é o único que mexe em `queue.json`, Git e Notion.

| Agente | Escreve em | Não pode |
|---|---|---|
| `argumentista` | `content/episodios/` | tocar em código, fila ou aprovações |
| `auditor-de-qualidade` | nada (só lê e devolve relatório) | editar ficheiros |
| `gestor-de-publicacao` | rascunhos de título, descrição e hashtags devolvidos ao principal | publicar, mudar `approved` |

## 5. Memória e hooks

Os hooks do projeto ficam em `.claude/settings.json`, que **soma** aos globais do gimbras (não os substitui). Scripts em Node (já instalado), via `node "$CLAUDE_PROJECT_DIR/.claude/hooks/<nome>.mjs"`.

| Evento | Faz | Não faz |
|---|---|---|
| **SessionStart** | Injeta no contexto um resumo curto: topo do `PROJECT_STATUS.md`, `git status` (próprio vs preexistente), commits por enviar, itens pendentes na fila do Notion, perguntas em aberto | rede, escrita |
| **UserPromptSubmit** | Deteta a área (vozes, guião, render, publicação…) por palavras-chave e injeta até 5 decisões relevantes de `decisoes.md` | bloquear o pedido |
| **Stop** (fim de cada turno) | Calcula a impressão digital (HEAD + hash do diff); se mudou desde o último registo, acrescenta um checkpoint a `.claude/memory/sessoes/` e põe uma atualização na fila `notion-queue.jsonl` (chave = sessão + impressão digital); se nada mudou, não faz nada | commit, push, testes |
| **SessionEnd** | Último checkpoint (só se houver novo); se há commits locais por enviar: `npm run typecheck` → verificação de segredos no diff de saída → `git push` (nunca `--force`) → regista o resultado; em erro, mantém os commits e regista a falha | `git add` (nunca adiciona ficheiros sozinho) |

**Commits:** feitos pelo Claude no fim de cada tarefa, só com os ficheiros da própria tarefa (as alterações preexistentes do João ficam de fora e são assinaladas). O push acontece no SessionEnd.

**Notion a partir de hooks:** os hooks correm em shell e não chegam ao MCP do Notion. Por isso:
- **Agora:** os hooks só escrevem na fila local; o SessionStart diz quantos itens há; a skill `studio-operations` envia-os pelo MCP e marca cada um como feito só depois da resposta do Notion.
- **Opcional:** se o João criar uma integração interna do Notion (grátis) e puser `NOTION_TOKEN` no `.env`, `.claude/scripts/notion-sync.mjs` envia a fila diretamente pela API, sem depender da conversa.

## 6. Notion — centro de controlo

Criado a 07/11 (página privada no workspace "Casa Criativa"; as bases de dados entram na F6):

```
Animação para Redes Sociais
└── Escravos do Sistema
    ├── 01 Central de Comando      (visão geral, estado, objetivos, alertas; vistas das bases)
    ├── 02 Personagens             ▸ base 🎭 Personagens
    ├── 03 Episódios               ▸ base 🎬 Episódios
    ├── 04 Estúdio de Vozes        ▸ base 🎙️ Vozes
    ├── 05 Produção 3D/2.5D        (rig, cenários, problemas técnicos)
    ├── 06 Vídeo e Edição          (Remotion, formatos, música, exportações)
    ├── 07 Automações              (scripts, hooks, MCP, erros)
    ├── 08 Redes Sociais           ▸ base 📅 Publicações (calendário)
    ├── 09 Marketing e Crescimento
    ├── 10 GitHub e Documentação   ▸ base 🗂️ Sessões e commits
    ├── 11 Histórico e Memória     ▸ bases 🧭 Decisões e ✅ Tarefas
    └── 12 Custos e Recursos       ▸ base 🔧 Ferramentas
```

| Base | Chave única | Relações principais |
|---|---|---|
| 🎬 Episódios | `ID` (ex.: `ep01-acampados-por-uma-casa`) | Personagens, Publicações, Tarefas |
| 🎭 Personagens | `ID` (`ze`, `tia`, `ginja`, `birra`) | Vozes, Episódios |
| 🎙️ Vozes | `ID` (`ze-qwen-v1`…) | Personagem |
| 📅 Publicações | `ID` (`<episódio>:<plataforma>:<formato>`) | Episódio |
| ✅ Tarefas | `ID` | Episódio |
| 🧭 Decisões | `ID` (`D-2026-11-07-1`) | — |
| 🗂️ Sessões | `ID` da sessão | — |
| 🔧 Ferramentas | `ID` (nome) | — |

Sincronização: procurar pelo `ID` → atualizar se existe, criar se não. Estados de episódio: Ideia → Guião → Revisão PT-PT → Storyboard → Vozes → Animação → Render → QC → À espera de OK → Aprovado → Publicado. Um episódio só passa a "Aprovado" quando o `queue.json` o diz.

## 7. Pipeline de produção

| Etapa | Ferramenta / comando | Skill | Saída | Porta |
|---|---|---|---|---|
| Ideia, pesquisa | — | ptpt-comedy-writer | `content/episodios/<id>.md` | — |
| Guião cómico + revisão PT-PT | agente argumentista | ptpt-comedy-writer | idem | OK do João ao guião |
| Storyboard e cenas | `scenes.ts` (esquema zod) | episode-director | `props` no `queue.json` | `npm run typecheck` |
| Personagens e cenários | `tools/cutout.py`, imagens aprovadas | animation-continuity, bible | `public/personagens`, `public/cenarios` | sem marcas |
| Vozes | `tts-lab` + `tools/voices.py` | voice-studio-ptpt | `public/audio/<ep>/` | vozes aprovadas em `vozes.json` |
| Lip sync | Rhubarb via `voices.py` | voice-studio-ptpt | dados de boca nas cenas | — |
| Música | `tools/musica.py` (original) | episode-director | `musica.wav` | sem direitos de terceiros |
| Animação e render | Remotion, `npm run render` | episode-director | `out/<id>.mp4` | — |
| Legendas | `Captions.tsx` + transcrição Whisper | voice-studio-ptpt | legendas no vídeo + `.srt` | texto = falas ditas |
| QC | `.claude/scripts/qc` | video-quality-control | `out/<id>/qc.json` | **tem de passar** |
| Exportação | ffmpeg (variantes por plataforma, cópia telemóvel) | video-quality-control | `out/<id>/final/` | — |
| Aprovação | João no chat | — | `approvals` no `queue.json` | **OK por plataforma** |
| Publicação | `src/publish.ts` + `guard.ts` | social-publisher | URL | guard |
| Analytics | YouTube Analytics API, Buffer | social-publisher | Notion › Publicações | — |

**Shorts e clips:** itens da fila com `parent` (episódio de origem) e intervalo `from`/`to`, renderizados da mesma composição (mesma continuidade visual), cada um com aprovação própria.

## 8. Controlo de qualidade automático

| Verificação | Como | Auto |
|---|---|---|
| Reproduzível, codec H.264 + AAC | ffprobe | ✅ |
| 1080×1920, 30 fps | ffprobe | ✅ |
| Duração dentro do limite da plataforma | ffprobe vs tabela | ✅ |
| Volume −14 LUFS (±1), pico ≤ −1 dBTP | `ffmpeg loudnorm` (medição) | ✅ |
| Silêncios longos ou cortes de áudio | `silencedetect` | ✅ |
| Legendas = palavras ditas | Whisper vs texto das cenas (taxa de erro) | ✅ |
| Ortografia PT-PT e ausência de PT-BR | lista de termos + revisão | 🟡 |
| Sem marcas, emblemas, cigarros; personagens consistentes | fotogramas extraídos e revistos pelo auditor | 🟡 visual |
| Música com direitos | origem registada no episódio | ✅ |
| Thumbnail, descrição, hashtags presentes | esquema da fila | ✅ |

Um episódio nunca fica "Concluído" sem `qc.json` com tudo a passar.

## 9. Publicação — aprovação por plataforma

O `queue.json` tem hoje um único `approved` por episódio, o que não exprime "OK por plataforma". Proposta (F8, **reforça** a proteção e precisa do OK do João por mexer no `guard.ts`):

```json
"approvals": { "youtube": { "ok": true, "data": "2026-11-08", "citacao": "OK para o YouTube" } }
```

O `guard.ts` passa a exigir `approvals[plataforma].ok === true`; o `approved` antigo deixa de bastar sozinho. Sem aprovação, continua só o modo privado (YouTube `private`, TikTok `SELF_ONLY`) e nada no Instagram.

Limitações externas (a confirmar na F8): YouTube (quota diária, apps não verificadas ficam em privado), TikTok (`SELF_ONLY` até à auditoria da app), Instagram e Facebook (conta Business/Creator, página de Facebook, revisão da app). O Buffer está autenticado mas sem canais.

## 10. Bloqueios que só o João resolve

1. Ligar o YouTube, o TikTok e o Instagram ao Buffer (app ou site do Buffer).
2. (Opcional) Criar a integração interna do Notion para ter `NOTION_TOKEN`.
3. Verificação OAuth do Google, auditoria da app no TikTok, conta Business no Instagram.
4. Destino do backup externo.
5. Desativar os plugins irrelevantes no claude.ai.

## 11. Fases seguintes

| Fase | Entrega | Prova |
|---|---|---|
| 3 | 4 skills novas, 3 agentes, templates | descoberta numa sessão nova; leitura dos SKILL.md |
| 4 | hooks, `settings.json`, `PROJECT_STATUS.md`, fila Notion | execução manual de cada hook com JSON de teste; idempotência (2.ª execução não acrescenta nada) |
| 5 | áudio fora do Git, verificação de segredos, fluxo de commit/push | `git status`, push real confirmado com `git rev-list` |
| 6 | estrutura Notion | links das páginas e bases criadas |
| 7 | QC e variantes de exportação | `qc.json` do ep01 |
| 8 | metadados, calendário, aprovação por plataforma | dry-run e testes do guard |
| 9 | testes de integração | resultados reais |
| 10 | documentação e relatório final | ficheiros e evidências |
