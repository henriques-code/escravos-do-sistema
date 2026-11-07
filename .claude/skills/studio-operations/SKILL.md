---
name: studio-operations
description: Operações do estúdio "Escravos do Sistema" - memória entre conversas (PROJECT_STATUS.md, decisões), sincronização com o Notion, commits e push no GitHub com verificação de segredos, e backups com recuperação. Usar no fim de cada tarefa, quando o João pedir para guardar, sincronizar, fazer commit/push, atualizar o Notion, fazer backup ou recuperar algo, e quando o arranque da sessão indicar itens pendentes.
---

# Operações: memória, Notion, GitHub e backups

## Objetivo
O estado do estúdio fica sempre registado e sincronizado, sem duplicações e sem expor segredos. Nunca se declara uma sincronização sem a resposta real do serviço.

## 1. Memória
| Ficheiro | Para quê | Quem atualiza |
|---|---|---|
| `PROJECT_STATUS.md` | estado atual, curto (episódios, pendentes, bloqueios) | no fim de cada tarefa relevante |
| `docs/decisions/decisoes.md` | decisões (uma linha: `ID \| data \| área \| decisão \| porquê`) | quando o João decide algo; nunca apagar |
| `content/episodios/README.md` | episódios, personagens e vozes definitivas | quando muda um episódio ou uma voz |
| `.claude/memory/` | estado das máquinas (fila do Notion, checkpoints); fora do Git | hooks (Fase 4) |

Antes de começar uma tarefa: ler `PROJECT_STATUS.md` e procurar em `decisoes.md` pela área, para não repetir trabalho já feito nem contrariar uma decisão.

## 2. Notion
- Mapa de páginas e IDs: `escravos-do-sistema-studio/references/notion.md`.
- O Notion é a fonte do **estado editorial**. As **aprovações** vivem no `content/queue.json`: o Notion só as espelha.
- **Idempotência:** cada registo tem um `ID` (ID do episódio, `<ep>:<plataforma>:<formato>`, `D-AAAA-MM-DD-n`, ID da sessão). Procurar primeiro pelo ID; atualizar se existe, criar se não.
- **Fila local** (a partir da Fase 4): `.claude/memory/notion-queue.jsonl`. Enviar cada item pelo MCP do Notion e marcá-lo como feito só depois da resposta de sucesso. Se o Notion falhar, deixar o item na fila e avisar.

## 3. GitHub (`henriques-code/escravos-do-sistema`, privado)
Fluxo no fim de cada tarefa:
1. `git status --short`: separar os ficheiros **desta tarefa** das alterações preexistentes (do João ou de sessões anteriores).
2. Só `git add -- <ficheiros desta tarefa>`. Nunca `git add .` nem `-A`.
3. Verificar segredos no que vai entrar:
   `git diff --cached | grep -nEi 'hf_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|(token|secret|api[_-]?key|password)\s*[=:]\s*[A-Za-z0-9_\-]{12,}'` → tem de dar vazio. O `.env` nunca entra.
4. `npx tsc` sem erros se houve mudanças em `src/`.
5. Commit em PT-PT a descrever o quê e porquê, terminado com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Se entrarem alterações preexistentes, dizê-lo na mensagem.
6. **Push no fim da sessão** (ou quando o João pedir): `git push origin main` e confirmar com `git fetch && git rev-list --left-right --count main...origin/main` → `0 0`.

Nunca: `--force`, `reset --hard`, reescrever histórico, apagar ramos, fazer push de uma versão com o `tsc` a falhar, juntar alterações externas sem validar.

## 4. Backups e recuperação
- Media (áudio, capas, referências, renders) não vão para o Git (D-2026-11-07-3, aplicada a 07/11).
- `npm run backup`: incremental, nunca apaga, guarda as versões antigas e escreve o manifesto SHA-256 em `C:\Users\Joaop\Backups\EscravosDoSistema`. `npm run backup:verify`: integridade. `node .claude/scripts/backup.mjs restore <origem/caminho>`: restaura para uma pasta nova. Guia completo: `docs/guias/backup-e-recuperacao.md`.
- Fazer backup depois de gerar vozes ou renders novos, e sempre que o arranque da sessão o lembrar.
- Antes de alterar uma configuração ou um ficheiro de dados (`queue.json`, `vozes.json`, `settings.json`), copiar para `backups/<data>/` com um nome que diga o porquê.
- **Recuperar:** código → `git log` / `git show <commit>:<ficheiro>`; dados → `backups/<data>/`; media → pasta de backup e verificar com o manifesto.

## Erros
| Problema | Ação |
|---|---|
| Push recusado (remoto à frente) | `git fetch`, ver o que é com `git log main..origin/main`, juntar só depois de validar; nunca forçar |
| Sem internet / GitHub em baixo | manter os commits locais e registar no `PROJECT_STATUS.md` que falta o push |
| Notion indisponível | deixar na fila local e avisar; não dizer que sincronizou |
| Possível segredo no diff | parar, retirar o ficheiro do commit e avisar o João (sem mostrar o valor) |
