# Publicação nas plataformas — regras, limites e fluxo

Atualizado a 07/11/2026. As regras das plataformas mudam: confirmar antes da primeira publicação real.

## Fluxo (cada passo tem uma porta)
1. Render → `npm run qc -- <ep>` (tem de dar **PASSA**, mais a revisão visual).
2. `npm run exporta -- <ep>`: recusa sem QC a passar e escreve `out/<ep>/final/manifesto.json`.
3. Textos por plataforma: `content/publicacao/<ep>.md` (skill `social-publisher`); calendário no Notion › 📅 Publicações.
4. **OK do João no chat**, para esse episódio e essa plataforma. Só então se regista em `content/queue.json`:
   `"approvals": { "youtube": { "ok": true, "data": "AAAA-MM-DD", "citacao": "<palavras do João>" } }`.
5. `npm run publish:queue` publica só as plataformas aprovadas, a partir do ficheiro exportado (nunca re-renderiza). Cada sucesso fica em `publicado.<plataforma>`; uma falha não marca nada como publicado.
6. Registar o URL no Notion (Publicações) e no `.md` do episódio.

Proteções no código (testadas em `tests/publicacao.test.ts`):
- `guard.ts`: sem aprovação completa (ok, data e citação), só YouTube `private` e TikTok `SELF_ONLY`; Instagram nunca. O antigo `"approved": true` já não autoriza.
- `publish-plan.ts`: não publica sem exportação, com QC a falhar ou anterior ao render, com exportação forçada, com duração acima do limite, nem duas vezes.

## Plataformas

| Plataforma | Como | Limitações conhecidas | O que falta (João) |
|---|---|---|---|
| **YouTube Shorts** | YouTube Data API v3, `videos.insert` (`src/publishers/youtube.ts`) | Projetos de API **não verificados** criados depois de 28/07/2020 só conseguem vídeos **privados** até passarem uma auditoria da Google. Quota diária: o custo do upload por chamada tem números diferentes nas fontes (100 chamadas/dia vs 1600 unidades); confirmar na Cloud Console | projeto Google Cloud, OAuth (refresh token no `.env`), pedir a auditoria se quiser publicar em público pela API |
| **TikTok** | Content Posting API, Direct Post (`src/publishers/tiktok.ts`) | Clientes **não auditados** só publicam em privado (`SELF_ONLY`), com erro `unaudited_client_can_only_post_to_private_accounts` se tentarem mais; limite de poucos utilizadores por dia antes da auditoria | app em developers.tiktok.com, scope `video.publish`, auditoria |
| **Instagram Reels** | Instagram Graph API, Content Publishing (`src/publishers/instagram.ts`) | Só contas **profissionais** (Business/Creator); permissões `instagram_content_publish` ou `instagram_business_content_publish`; limite de posts por 24 h (a página atual da Meta diz 100, páginas antigas dizem 50: consultar `content_publishing_limit` da conta); o vídeo é processado de forma assíncrona; **sem modo privado** | conta profissional ligada a uma página de Facebook, app Meta com as permissões revistas |
| **Facebook Reels** | Pages API (por implementar) | precisa de uma página de Facebook e de `pages_manage_posts` | decidir se vale a pena |
| **Buffer** (agendador) | MCP Buffer, plano grátis | 3 canais e 10 posts em fila por canal; autenticado, mas com **0 canais ligados** | ligar os canais na app do Buffer |

Recomendação: começar só pelo **YouTube** (o que já está na fila). Até haver auditorias, o caminho mais simples para publicar em público é o João carregar no botão "Publicar" no YouTube Studio ou no Buffer, depois do OK, com os textos e o ficheiro de `out/<ep>/final/`.

## Fontes consultadas a 07/11/2026
- YouTube: [videos.insert (Google)](https://Developers.Google.com/youtube/v3/docs/videos/insert), [videos (Google)](https://developers.google.com/youtube/v3/docs/videos?authuser=7), [nota sobre a quota](https://singhamandeep.com/?p=1570)
- TikTok: [Direct Post (TikTok)](https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post), [Photo Post (TikTok)](https://developers.tiktok.com/docs/en/content-posting-api-reference-photo-post), [Postiz: TikTok](https://docs.postiz.com/self-host/providers/tiktok)
- Instagram: [Content Publishing (Meta)](https://developers.facebook.com/documentation/instagram-platform/content-publishing), [content_publishing_limit (Meta)](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit), [Blotato: limites](https://www.blotato.com/blog/instagram-posting-api)
