# Limpeza de conectores e plugins na conta claude.ai — 07/11/2026

Estes itens pertencem à **conta claude.ai** e não ao PC. O Claude Code não os consegue apagar: se forem apagados localmente, voltam na sincronização seguinte.
Quem os remove é o João, em claude.ai:
- **Conectores:** Definições › Conectores › (conector) › Desligar/Remover.
- **Plugins:** Personalizar › Plugins › (plugin) › Desinstalar.

Atenção: a remoção vale para **todos** os projetos (incluindo o AQUANAUTIX). Por isso a lista está dividida em três grupos.

## 1. Seguro remover (sem relação com nenhum projeto teu)

**Plugins (financeiro, biotecnologia, vendas, jurídico, RH):** claude-for-financial-advisors, carta-cap-table, carta-crm, carta-investors, blackrock-advisor-center-plugin, lseg, daloopa, sp-global, bigdata-com, finance, netsuite-ai-companion, netsuite-finance-analyst, bio-research, maven-bio, legal, gc-ai, human-resources, sales, hubspot-sales, apollo, zoominfo, common-room, vibe-prospecting, activecampaign (falha), customer-support, intercom, servicenow-sdk, informatica-for-claude-platform, atlan, datadog (falha), data (falha), zoom-plugin (falha 401), cloudinary (falha), browser-use (falha), unity, twilio-developer-kit, fastly-agent-toolkit, monday-crm, learn-with-coursera, unstructured-foundation, cowork-plugin-management, enterprise-search, operations, product-tracking-skills, adspirer-ads-agent, cellcog, nimble, brightdata-plugin, exa, tinyfish, b12-claude-plugin, base44, sanity-plugin, qodo, qodo-standards, stackhawk-hawkscan (corre scans de segurança sozinho), megapowers (duplica superpowers), small-business (Shopify, QuickBooks, Stripe… e duplica Gmail, Calendar e Drive).

**Conectores:** Vanguard Advisor Tools, Lawve AI, General Legal, Clinical Trials, Maryland Community Compass, Etherscan, TEXT TO QUANT, PaperOffice, Brek, SlickTrip, AccuWeather, TomTom Maps, Apollo.io, Vibe Prospecting, HubSpot, Speko, Perspective AI, Brightdeck, Trimble SketchUp, PayPal, Windsor.ai, Supermetrics, Website Generator by B12, Wix, Microsoft Learn, Cloudflare Developer Platform (o próprio conector diz que está obsoleto).

## 2. Duplicados (fica só um)

| Remover | Fica | Porquê |
|---|---|---|
| Metricool | Buffer | decisão de 04/11 (Buffer grátis) |
| AI Producer by OpusClip **ou** OpusClip | um deles, ou nenhum | dois conectores do mesmo serviço pago |
| plugin `airtable` | conector Airtable | iguais |
| plugin `wix` | — (ver grupo 1) | — |
| plugin `adobe-for-creativity` | conector Adobe for creativity | iguais |
| plugin `zapier` | conector Zapier | iguais |
| plugin `productivity` (Notion, Asana, Linear, monday) | conectores próprios | duplicados, a pedir autenticação |
| plugin `vercel` | conector Vercel | já desativado no PC |

## 3. Confirma antes (podes usar no AQUANAUTIX ou noutro projeto)

Supabase, Railway, Netlify, Vercel, Sentry, Replit, Lovable, WorkOS, Linear, Asana, monday.com, GitBook, Airtable, Padlet, Gamma, Slack, Miro, Figma, Semrush, Make, Zapier, Higgsfield, HyperFrames (HeyGen), plugins `prisma`, `figma`, `design`, `design-superpowers`, `engineering`, `product-management`, `marketing`, `brand-voice`, `searchfit-seo`, `postiz`, `desktop-commander`, `gitkraken`, `tesserai`, `21st`, `animatedwebs`, `modern-web-guidance`, `wix`.

## 4. Manter (usados neste projeto)

Notion, Context7, Canva, Adobe for creativity, ElevenLabs, vidIQ, Unsplash, Google Drive, Dropbox, Gmail, Google Calendar, Google Docs/Sheets/Slides, Buffer, Blender (extensão), plugins `remotion`, `playwright`, `pdf-viewer`, `social-media-skills`, `superpowers`, `canva`, `active-memory`.

## Feito no PC (07/11/2026)
- Plugin local `vercel` desativado em `~/.claude/settings.json`.
- Skill `video-formats` retirada (link, pasta em `~/.agents/skills` e entrada no `skills-lock.json`).
- Cópias de tudo em `C:\Users\Joaop\.claude\backups\limpeza-2026-11-07\`.
