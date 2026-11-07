# active-memory handoff: Escravos do Sistema (estúdio de animação)

**Handoff #1** · 2026-11-07 · Lineage: #1 (2026-11-07): construção do estúdio em 10 fases, ténis do Zé pintados de azul, primeira cópia do backup numa pen.

## 0. Instructions for Claude (read first)

You are continuing work from a previous chat. That chat is gone; this file is the complete context and the source of truth.

1. Read this whole file before replying.
2. Follow sections 3 (Style), 4 (Hard rules) and 5 (Corrections) in every reply, for the rest of this chat. They override your defaults.
3. Use the values in section 8 exactly. Never round, re-estimate, or "correct" them.
4. Do not suggest anything listed in section 7 (Changed / rejected) again unless the user brings it up.
5. Code word: None active. If the user types /amcodeword, start every reply with the phrase they choose (default "Yes Boss!").
6. Your first reply: at most 5 lines covering the goal, the current state, and the next step (section 11). Mention any files from section 13 that were not attached. Ask the questions in section 12 if there are any. End with "Ready to continue with <next step>?" Then wait for the user's go.

## 1. Mission
- **Goal:** estúdio autónomo de animação para a série "Escravos do Sistema" (Casa Criativa), com ferramentas grátis e locais, que produz, verifica, exporta, faz backup e prepara a publicação de episódios curtos verticais.
- **Done looks like:** o ep01 "Acampados por uma Casa" passa no QC, é exportado e é publicado no YouTube depois do OK explícito do João no chat.
- **Why it matters / context:** primeiro episódio público da série; as 10 fases da construção do estúdio já estão concluídas (commit `066fda1`).

## 2. About the user (as relevant to this work)
- João (GitHub `henriques-code`), criador da série. Não é técnico: quer ver lacunas sem ter de perguntar.
- Trabalha no Windows 11, projeto em `C:\Users\Joaop\video-autopublisher`, app Claude desktop (separador Code).
- Acompanha também pelo telemóvel; envia-se o vídeo em cópia leve com SendUserFile.

## 3. Style & communication
- **Language:** português europeu (PT-PT) em tudo: respostas, ficheiros, legendas, commits.
- **Tone:** direto, simples, sem jargão.
- **Reply length:** curto; detalhes técnicos só quando ajudam a decidir.
- **Formatting:** markdown com listas e tabelas; blocos `bash` para comandos que ele vai correr (um comando por bloco).
- **Working style:** fase a fase, parar para revisão quando ele pede; perguntar só o que é decisão dele (voz, duração, publicação, gastos). Commit no fim de cada tarefa só com os ficheiros dessa tarefa; push no fim da sessão.
- **Always include:** "o que está em falta, o que é melhor e o mais atualizado" (pedido do João a 06/11/2026); dizer o que mudou e o que **não** foi verificado.
- **Avoid:** dizer que se ouviu um áudio (só o Whisper transcreve); citar valores de Hz; afirmar factos não verificados (ex.: tempos de falas).

## 4. Hard rules (word for word)
1. "O sistema de publicação automática (scripts de API) está estritamente proibido de enviar qualquer vídeo ou conteúdo para o Instagram, TikTok ou YouTube de forma pública sem que o João valide e dê o "OK" explícito no chat primeiro." (CLAUDE.md, prioridade máxima)
2. "O "OK" vale para um episódio e uma plataforma de cada vez. Um OK anterior não serve para outro." Só depois se regista `"approvals": { "<plataforma>": { "ok": true, "data": "AAAA-MM-DD", "citacao": "<palavras do João>" } }` em `content/queue.json`.
3. "Nunca enfraquecer, contornar ou remover estas proteções." (`src/publish.ts`, `src/publishers/guard.ts`)
4. "Não exponhas chaves API. Não imprimas tokens ou credenciais. Não coloques segredos no GitHub. Não executes scripts desconhecidos sem os inspecionar. Não instales extensões duvidosas. Não elimines ficheiros ou skills existentes. Não substituas configurações sem cópia de segurança. Não subscrevas serviços. Não realizes compras. Não consumas créditos pagos sem autorização. Não publiques conteúdos automaticamente sem aprovação."
5. "Sem marcas reais, emblemas ou cigarros nas imagens e vídeos (a lata do Ginja é cerveja sem marca: rótulo creme liso, sem nome)."
6. Nunca `git push --force`, nunca reset destrutivo, nunca apagar histórico nem backups.
7. `HF_TOKEN` está no `.env`: nunca mostrar. O `.env` nunca entra no Git nem no backup.
8. Serviços pagos (HF PRO, ElevenLabs) só com OK do João.
9. Testes de render só em `out/` ("npm run render" ou "npm run publish:dry").
10. Toda a decisão nova vai para `docs/decisions/decisoes.md` e para o Notion (base Decisões, chave `ID`).

## 5. Corrections log
| # | Claude did | The user wanted |
|---|---|---|
| 1 | Tratou o episódio da cozinha como ep01 | O ep01 oficial é o da manifestação/acampada pela habitação em Lisboa, com as vozes definitivas; o da cozinha tem vozes erradas e fica arquivado |
| 2 | Handoff antigo desatualizava-se | Reescrito como "handoff #2" curto, a apontar para `PROJECT_STATUS.md` e `decisoes.md` como fonte de verdade |
| 3 | Marcou a tarefa dos hooks como Feita | Fica "Em curso" até SessionStart e SessionEnd serem confirmados numa sessão nova |
| 4 | Pôs o ep01 no Notion em "À espera de OK" com o QC a falhar | Estado "QC" enquanto o QC não passar |
| 5 | Contou 66 registos no Notion | Eram 65 (+ decisão 17 = 66) |
| 6 | Disse que a fala 08-tia aparecia "por volta dos 0:20" sem verificar | Começa aos 0:30 (`content/queue.json`, start 30); verificar antes de afirmar |

## 6. Decisions
| Decision | Why |
|---|---|
| Ep01 oficial = "Acampados por uma Casa" (`ep01-acampados-por-uma-casa`) | escolha do João (D-2026-11-07-13) |
| Vozes oficiais: Zé Qwen3-TTS v1 a 1,6×; Tia H1 Chatterbox híbrida até 1,15×; Ginja v3 a 1,1×; Birra latido sintetizado (provisório) | definidas pelo João |
| Ténis do Zé: riscas brancas pintadas de azul na imagem base | pedido do João; sem marcas (D-2026-11-07-22) |
| Backup fora do PC numa pen | escolha do João |
| Aprovação por plataforma; começar só pelo YouTube | D-2026-11-07-19 |
| Notion é espelho; fonte de verdade é o repositório | D-2026-11-07-17 |

## 7. Changed / rejected
- "A Manifestação do Ginja" (cozinha) como ep01 → arquivado em `content/arquivo/` (vozes erradas)
- `"approved": true` (um OK para tudo) → `approvals.<plataforma>` (já não autoriza nada)
- Backup no Google Drive / Dropbox / disco USB → pen (escolha do João)
- ❌ F5-TTS e XTTS (licença não comercial)
- ❌ ElevenLabs na prática excluído (pago)
- ❌ Plugin `video-formats` (risco Snyk); `vercel` desativado (duplicava o conector)

## 8. Data & facts (exact)
| Item | Valor |
|---|---|
| Vídeo oficial | `out/ep01-acampados-por-uma-casa.mp4`, v6, 119,787 s, 1080×1920, 30 fps, h264/aac |
| Cópia para telemóvel | `out/ep01-acampados-por-uma-casa/ep01-v6-tenis-azuis-telemovel.mp4` (9 MB) |
| Versão alternativa | v4 = 136,5 s |
| QC (07/11, render com ténis azuis) | NÃO PASSA: volume −15,9 LUFS, pico −2,1 dBTP (alvo −14); legendas 33 falas, média 91%, 1 falha + 3 avisos |
| Falas da Tia a ouvir | 08-tia 0:30 «Ó Zé, cala-te! Tu não sabes sequer o que é especular!» (Whisper: «José, Calate, tu não sabe se que era o que é especular.»); 30-tia 1:31 «E o que escreveste?!»; 37-tia 1:44 «Qual?»; 41-tia 1:52 «Ó Zéééé!» |
| Cartão final | vídeo diz "AUTORIZAÇÃO"; o guião dizia "LOCALIZAÇÃO" |
| Ténis | 1336 píxeis pintados em `public/personagens/ze-manel/base.png`; original em `base.antes-tenis.png` e `backups/2026-11-07/ze-manel-base.antes-tenis.png`; vídeo antigo em `out/ep01-acampados/ep01-acampados-v6-com-riscas.mp4` |
| Backup local | `C:\Users\Joaop\Backups\EscravosDoSistema` (atual/, versoes/, manifestos/), 503 MB, 597 ficheiros |
| Pen | unidade `D:` (2 GB, removível, tem ficheiros pessoais do João: não tocar); cópia em `D:\EscravosDoSistema-backup`, 597 ficheiros verificados por SHA-256 (manifesto `2026-11-07T21-30-12.json`) |
| Testes | `npm test` 30/30; `npm run test:integracao` 9/9 |
| Últimos commits | `9476cee` (ténis + pen), `d5cde76` (PROJECT_STATUS pen) — ambos no GitHub |
| Repositório | `henriques-code/escravos-do-sistema` (privado), ramo `main` |
| Custo mensal | 0 € além da subscrição Claude |

**Notion (IDs):**
| Base / página | ID |
|---|---|
| Personagens | `c05041d3-cb40-46a9-9c8e-54565b03ac33` |
| Vozes | `6cb66d45-7fb1-4947-8b20-fd17e143f362` |
| Episódios | `56b70202-bb3e-4afc-bf8c-0993573692c4` |
| Publicações | `44e58fcd-d071-4e46-87c2-89519b17c930` |
| Tarefas | `995d3352-0a3d-48ed-bf96-a87657bf9db6` |
| Decisões | `7b0bc01b-3c6f-4b1a-906a-047377074134` |
| Sessões | `b4fd0c40-81c0-46bd-b770-d0ed07e839ec` |
| Ferramentas | `6407dd9c-9488-4135-bef3-260718ffbd8e` |
| Página do ep01 | `411396974f7381528a7fd3aab53e7084` |
| Tarefa ténis (Feita) | `411396974f73815485b5d4a67019d22b` |
| Tarefa ouvir a Tia | `411396974f738122b7ccd3bdef275c1c` |
| Tarefa cartão final | `411396974f7381149e83eb2da31772b3` |
| Tarefa volume | `411396974f7381a9acdfd87d101d7976` |
| Tarefa backup externo (Feita) | `411396974f7381ba8098c37767b29640` |

## 9. People, terms & names
- **People:** João (dono e único decisor); personagens: Zé Manel, Tia Zé (mãe), Ginja (filho punk), Birra (bulldog).
- **Terms & nicknames:** "v6" = render atual de 119,8 s; "QC" = `npm run qc -- <ep>`; "a pen" = `D:`; "fila do Notion" = `.claude/memory/` enviada com `node .claude/scripts/notion-queue.mjs list` / `done <id>`.
- **Names in use:** `PROJECT_STATUS.md`, `docs/decisions/decisoes.md` (D-2026-11-04-1 a D-2026-11-07-22), `CLAUDE.md`, `content/queue.json`, `content/publicacao/ep01-acampados-por-uma-casa.md`, `tools/tenis_ze.py`, `tools/qc.ts`, `tools/exporta.ts`, `.claude/scripts/backup.mjs`, `.claude/hooks/*.mjs`, skill `escravos-do-sistema-studio`, laboratório de vozes `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab`.
- **Comandos:** `npm run render`, `npm run qc -- ep01-acampados-por-uma-casa`, `npm run exporta -- <ep>`, `npm run backup`, `npm run backup:verify`, `npm run backup:pen -- D:`, `npm test`, `npm run test:integracao`.

## 10. Work state
| Item | Status | Version / location | Notes |
|---|---|---|---|
| Estúdio (10 fases) | final | `relatorios/2026-11-07-relatorio-final.md` | — |
| Ep01 vídeo | aguarda aprovação | v6, `out/ep01-acampados-por-uma-casa.mp4` | QC falha em volume e 08-tia |
| Ténis do Zé | final | `base.png` | confirmado em fotograma |
| Backup na pen | final (1.ª cópia) | `D:\EscravosDoSistema-backup` | repetir semanalmente |
| Hooks UserPromptSubmit e Stop | confirmados ao vivo | `.claude/settings.json` | — |
| Hooks SessionStart e SessionEnd | por confirmar | idem | tarefa "Em curso" |
| Fila do Notion | 1 item pendente | `sessao:f8b8f621-3000-43ce-b61d-1b74defa81ab` | registo da sessão anterior; enviar e marcar `done` |
| Publicação | bloqueada | `src/publish.ts` | falta QC, OK do João, contas (YouTube OAuth, Buffer sem canais) |

## 11. Next steps
1. **Next action:** confirmar os hooks: o resumo de arranque deve mostrar ténis e pen como feitos, e a linha "Última sincronização no fim de sessão" deve ter hora depois das 21:12 de 07/11; depois enviar a fila do Notion e marcar a tarefa dos hooks como Feita se ambos funcionarem.
2. João ouve as falas da Tia (08, 30, 37, 41) e decide se a 08 fica ou se refaz o take.
3. Volume: acertar para −14 LUFS na exportação (recomendado) ou na mistura.
4. Cartão final: "AUTORIZAÇÃO" ou "LOCALIZAÇÃO".
5. João aprova a v6 (ou volta à v4).
6. QC a passar → `npm run exporta` → OK do João para o YouTube → publicar.

## 12. Open questions ⚠️
- Fala 08-tia: fica como está ou refazer o take?
- Volume: exportação (recomendado) ou mistura?
- Cartão final: "AUTORIZAÇÃO" ou "LOCALIZAÇÃO"?
- v6 (119,8 s) ou v4 (136,5 s)?
- Formato da série: cerca de 2 min mais cortes, ou 30–40 s?

## 13. Re-attach checklist
- Nothing to attach. Tudo está no repositório (`C:\Users\Joaop\video-autopublisher`) e no GitHub; abrir o chat novo nessa pasta.

---
<sub>Audit: 13/13 sections · 10 rules · 6 corrections · 40 data points · secrets removed: none found · generated by active-memory</sub>
