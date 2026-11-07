# Estado do projeto — Escravos do Sistema

Atualizado: 07/11/2026. Manter curto: o hook de arranque lê as secções "Agora" e "Pendentes do João".

## Agora
- **Ep01 oficial:** "Acampados por uma Casa" (`ep01-acampados-por-uma-casa`). v6, 119,8 s, 1080×1920. sem aprovações (`approvals: {}`). Nada publicado. Textos de publicação prontos (`content/publicacao/`).
- **Arquivado:** "A Manifestação do Ginja" (piloto da cozinha), fora da fila.
- **Vozes oficiais:** Zé Qwen v1 · Tia Zé H1 · Ginja v3 · Birra latido (provisório).
- **Construção do estúdio:** **as 10 fases estão concluídas** (relatório final: `relatorios/2026-11-07-relatorio-final.md`). A seguir: resolver os pendentes do ep01 e publicar o 1.º episódio no YouTube.

## Pendentes do João
- ~~Ténis do Zé com três riscas brancas~~ **resolvido a 07/11:** riscas pintadas de azul na imagem base (`tools/tenis_ze.py`, original em `base.antes-tenis.png`); render novo da v6 sem riscas. O QC continua a não passar só pelo volume e pela fala 08-tia.
- Ouvir a fala 08-tia (o Whisper ouviu "tu não sabe se que era") e as 30, 37 e 41.
- Volume do ep01: −15,9 LUFS (alvo −14). Acertar na exportação ou na mistura?
- Cartão final: o vídeo diz "AUTORIZAÇÃO"; o guião dizia "LOCALIZAÇÃO". Qual fica?
- Aprovar a v6 (119,8 s) ou voltar à v4 (136,5 s).
- Formato da série: episódios de cerca de 2 min mais shorts, ou 30–40 s?
- Remover em claude.ai os conectores e plugins da lista `docs/guias/limpeza-conectores-claude-ai.md`.
- Ligar o YouTube, o TikTok e o Instagram ao Buffer.
- ~~Backup fora do PC~~ **feito a 07/11:** primeira cópia na pen (D:\EscravosDoSistema-backup, 597 ficheiros verificados por SHA-256). Repetir uma vez por semana e depois de cada episódio: `npm run backup` e `npm run backup:pen -- D:`.

## Próximas fases
| Fase | Estado |
|---|---|
| 1 Auditoria | concluída |
| 2 Arquitetura | concluída |
| 3 Skills, agentes, templates | concluída |
| 4 Hooks e memória | concluída; UserPromptSubmit e Stop vistos a funcionar; SessionStart e SessionEnd por confirmar numa sessão nova |
| 5 GitHub (media fora do Git, backups) | concluída (backup 07/11: 578 ficheiros verificados) |
| 6 Notion (bases de dados) | concluída (8 bases, 66 registos com a decisão 17) |
| 7 Produção (QC automático, exportações) | concluída (QC do ep01: NÃO PASSA, ver relatorios/2026-11-07-qc-ep01.md) |
| 8 Redes sociais (metadados, calendário, aprovação por plataforma) | concluída (ver docs/guias/publicacao-plataformas.md) |
| 9 Testes de integração | concluída (9/9, relatorios/2026-11-07-testes-integracao.md) |
| 10 Operação e relatório final | concluída |

## Onde está o resto
Episódios e vozes: `content/episodios/README.md` · Decisões: `docs/decisions/decisoes.md` · Notion: "Animação para Redes Sociais" › "Escravos do Sistema"
