# Escravos do Sistema — estúdio de animação

Série de animação 2.5D em português europeu (Casa Criativa), comédia social para YouTube Shorts, TikTok, Instagram Reels e Facebook. Produzida com [Remotion](https://www.remotion.dev/), vozes PT-PT locais e um estúdio automatizado com o Claude Code.

> **Regra crítica:** nada é publicado sem o OK do João no chat, **por episódio e por plataforma** (ver [CLAUDE.md](CLAUDE.md)).

## Comece por aqui
| Para | Ver |
|---|---|
| Estado atual e pendentes | [PROJECT_STATUS.md](PROJECT_STATUS.md) |
| Decisões (fonte única) | [docs/decisions/decisoes.md](docs/decisions/decisoes.md) |
| Episódios, personagens e vozes oficiais | [content/episodios/README.md](content/episodios/README.md) |
| Como funciona o estúdio | [docs/architecture/ARQUITETURA.md](docs/architecture/ARQUITETURA.md) |
| Instalar, usar e resolver problemas | [docs/guias/operacao.md](docs/guias/operacao.md) |
| Publicar | [docs/guias/publicacao-plataformas.md](docs/guias/publicacao-plataformas.md) |
| Backups e recuperação | [docs/guias/backup-e-recuperacao.md](docs/guias/backup-e-recuperacao.md) |
| Relatório final da construção do estúdio | [relatorios/2026-11-07-relatorio-final.md](relatorios/2026-11-07-relatorio-final.md) |

## Comandos
| Comando | O que faz |
|---|---|
| `npm run studio` | Abre o Remotion Studio para ver e editar |
| `npm run render` | Renderiza o 1.º episódio da fila para `out/<id>.mp4` (não publica) |
| `npm run qc -- <id>` | Controlo de qualidade automático → `out/<id>/qc/qc.md` |
| `npm run exporta -- <id>` | Versões finais em `out/<id>/final/` (recusa sem QC a passar) |
| `npm run publish:dry` | Renderiza a fila e mostra o plano de publicação, sem publicar |
| `npm run publish:queue` | Publica só as plataformas aprovadas, a partir da exportação |
| `npm run schedule` | Corre a fila num horário (`PUBLISH_CRON`) |
| `npm run backup` / `backup:verify` | Backup local incremental / verificação SHA-256 |
| `npm test` | Testes unitários (hooks, backup, QC, publicação) |
| `npm run test:integracao` | Teste de ponta a ponta com um episódio de teste (sem publicar) |
| `npm run typecheck` | Verificação de tipos |

## Estrutura
```
CLAUDE.md, PROJECT_STATUS.md     regras e estado
.claude/  skills/ agents/ hooks/ scripts/ templates/ settings.json   (memory/ fora do Git)
content/  episodios/ publicacao/ personagens/ canal/ arquivo/ queue.json vozes.json
public/   personagens/ cenarios/ audio/ (fora do Git)        assets do render
src/      remotion/ (vídeo)  publishers/ (YouTube, TikTok, Instagram + guard)  lib/ (QC, plano)
tools/    voices.py musica.py qc.ts exporta.ts transcreve.py …
tests/    unitários e integração
docs/     architecture/ decisions/ guias/
relatorios/  auditorias, QC, testes, relatório final
out/      renders (fora do Git)
```

Credenciais só no `.env` (fora do Git; ver `.env.example`).
