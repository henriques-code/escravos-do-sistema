# Testes de integração — 2026-11-07

Episódio de teste: as 4 primeiras cenas do ep01 (sem música), renderizado de raiz. Nada foi publicado; os ficheiros de teste foram apagados no fim.

**Resultado: TUDO PASSA** (9/9)

| Passo | Resultado | Tempo | Detalhe |
|---|---|---|---|
| 1. Render Remotion | ✅ | 31 s | out\teste-integracao.mp4 (31.7 MB, cenas até 22.08 s) |
| 2. QC automático (com Whisper) | ✅ | 13 s | veredito NÃO PASSA; formato=passa, duracao=passa, plataformas=passa, volume=falha, silencios=passa, visual=manual, gancho=manual, fala=passa, ptpt=passa, musica=passa, metadados=passa |
| 3. Exportação respeita o QC | ✅ | 4 s | recusou sem --forcar e exportou com --forcar (marcado no manifesto); 4 ficheiros, forcado=true |
| 4. Plano de publicação e guard | ✅ | 0 s | sem OK: saltar; com OK: saltar (a exportação foi forçada sem QC: exportar de novo depois de o QC passar); guard bloqueia público e Instagram sem OK. Nada foi enviado. |
| 5. Backup e verificação de integridade | ✅ | 1 s | backup 2026-11-07T20-38-58: 592 ficheiros (2 copiados, 1 versões antigas guardadas, 590 iguais) em C:/Users/Joaop/Backups/EscravosDoSistema · OK: 592 ficheiros íntegros (manifesto 2026-11-07T20-38-58.json) |
| 6. Hooks (arranque e pedido) no projeto real | ✅ | 0 s | o arranque mostra Agora e Git; o pedido de publicação traz as decisões e o lembrete |
| 7. Testes unitários | ✅ | 6 s | 29 a passar, 0 a falhar |
| 8. Typecheck | ✅ | 2 s | sem erros |
| 9. Git: segredos e sincronização | ✅ | 0 s | sem .env nem tokens no Git; por enviar/receber: 0/0; 5 ficheiro(s) por commitar |

Comando: `npm run test:integracao`.

## Verificações feitas pelo Claude fora do script (07/11/2026)

| Verificação | Resultado | Detalhe |
|---|---|---|
| Notion › Decisões = `docs/decisions/decisoes.md` | ✅ | 30 no ficheiro, 30 no Notion, os mesmos IDs, sem duplicados (SQL) |
| Notion › Tarefas, Publicações, Episódios: IDs únicos | ✅ | 15 tarefas, 4 publicações, 2 episódios; nenhum ID repetido |
| Notion espelha a fila | ✅ | "Aprovação (queue.json)" vazia = `approvals: {}`; nada publicado |
| Coerência do estado do ep01 no Notion | ⚠️→✅ | estava "À espera de OK" com QC "Não passa"; corrigido para "QC" |
| Hooks numa sessão real | 🟡 parcial | UserPromptSubmit e Stop vistos a funcionar nesta sessão; SessionStart e SessionEnd só testados com JSON de teste (9 testes): confirmar ao abrir uma sessão nova |

## O que estes testes não cobrem
- **Publicar a sério:** nenhum envio foi feito (só com o OK do João). O caminho "aprovado + QC a passar → publicar" está coberto pelos testes unitários do plano (`tests/publicacao.test.ts`), não por um envio real.
- **O episódio de teste falha no volume** (só tem vozes, sem música). Isso serviu para provar que a exportação recusa e que uma exportação forçada não pode ser publicada.
- **Revisão visual e ouvir as vozes** continuam a ser feitas por pessoas (o Claude revê fotogramas; o João ouve).
