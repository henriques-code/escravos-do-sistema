# video-autopublisher

Gera vídeos verticais (1080x1920) com [Remotion](https://www.remotion.dev/) e publica-os no YouTube Shorts, TikTok e Instagram Reels.

## Estrutura

```
src/
  remotion/        Composições Remotion (o "template" do vídeo)
    index.ts       Ponto de entrada (registerRoot)
    Root.tsx       Lista de composições
    ShortVideo.tsx Vídeo de exemplo
  publishers/      Um ficheiro por plataforma
    youtube.ts     YouTube Data API v3
    tiktok.ts      TikTok Content Posting API
    instagram.ts   Instagram Graph API (Reels, upload resumível)
  lib/config.ts    Leitura de variáveis de ambiente
  render.ts        Renderiza uma composição para out/*.mp4
  publish.ts       Processa content/queue.json: renderiza e publica
  scheduler.ts     Corre a fila num horário (cron)
content/queue.json Fila de vídeos a publicar
out/               Vídeos renderizados (ignorado pelo git)
```

## Comandos

| Comando | O que faz |
|---|---|
| `npm run studio` | Abre o Remotion Studio no browser para editar o vídeo |
| `npm run render` | Renderiza um vídeo de teste para `out/teste.mp4` |
| `npm run publish:dry` | Renderiza a fila sem publicar |
| `npm run publish:queue` | Renderiza e publica a fila |
| `npm run schedule` | Publica automaticamente segundo `PUBLISH_CRON` |
| `npm run typecheck` | Verifica os tipos TypeScript |

## Configuração

1. `cp .env.example .env` e preenche as credenciais.
2. **YouTube**: cria um projeto no Google Cloud, ativa a *YouTube Data API v3*, cria credenciais OAuth e obtém um *refresh token* com o scope `youtube.upload`.
3. **TikTok**: cria uma app em developers.tiktok.com com a *Content Posting API* (scope `video.publish`). Até a app ser auditada, os vídeos só podem ser `SELF_ONLY` (privados).
4. **Instagram**: precisa de conta Business ou Creator e de uma app Meta com `instagram_content_publish`.
