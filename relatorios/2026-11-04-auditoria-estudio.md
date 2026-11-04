# Auditoria do estúdio de animação — 04/11/2026

Âmbito: só inspeção e diagnóstico. **Não instalei, movi, apaguei nem alterei nada.** Os únicos ficheiros novos são este relatório e um MP4 de teste do FFmpeg na pasta temporária da sessão.

Legenda de estado: ✅ testado e a funcionar · 🟡 existe, mas não foi testado ou está incompleto · ❌ em falta ou avariado.

---

## 0. Ponto de partida (importante)

- **A pasta `Canal-Familia` não existe** em `C:\Users\Joaop` (procurei até 3 níveis).
- O projeto real já existe e tem outro nome: série **"Escravos do Sistema"** (marca Casa Criativa). Está dividido por três sítios:
  - Código e render: `C:\Users\Joaop\video-autopublisher` (Remotion + scripts de publicação com bloqueio).
  - Documentos, personagens e vozes: `C:\Users\Joaop\Documents\Casa Criativa animação`.
  - Vozes locais: `C:\Users\Joaop\CasaCriativa-Vozes` (Piper e Applio).
- As 4 personagens **já estão aprovadas e documentadas**: Zé Manel (pai), Tia Zé (mãe), Ginja (filho) e Birra (buldogue). A bíblia da série, as personagens, as vozes, o pipeline e as regras de publicação estão em `06-Documentos-do-projeto`.
- O episódio 1 ("A Manifestação do Ginja", 45 s) está renderizado em `out/ep01-a-manifestacao-do-ginja.mp4`, com `approved: false`. Nada foi publicado.

**Contradições a decidir:**
1. A bíblia diz "Escravos do Sistema" e comédia adulta sarcástica; o prompt mestre fala em "canal da família de bairro". É o mesmo canal ou um canal novo?
2. O prompt exige PT-PT exclusivo, mas a voz do Zé ("Açougueirão") e a da Tia Zé ("Lucinda") são **brasileiras** (confirmado no ElevenLabs).
3. A bíblia diz 30–40 s; o ep01 dura 45 s.

---

## A. Inventário atual (verificado)

| Ferramenta | Versão / estado | Teste feito |
|---|---|---|
| Claude Code | 2.1.318 | ✅ CLI responde |
| Node.js / npm | 24.14.1 / 11.11.0 | ✅ |
| Python | 3.14.7 (`C:\Python314`) | ✅ |
| Git | 2.56.0 (em `C:\Auquadex\cmd\git.exe`, caminho invulgar) | ✅ |
| GitHub CLI | 2.100.0, sessão `henriques-code` iniciada (repo, workflow) | ✅ `gh auth status` |
| FFmpeg / ffprobe | 9.0.2 full build (Gyan, winget) | ✅ gerei um MP4 1080×1920, 30 fps, H.264+AAC; filtros `loudnorm`, `subtitles`, `ass`, `drawtext` e `silencedetect` presentes |
| Remotion (no projeto) | 4.0.540, todos os pacotes na mesma versão | ✅ `remotion versions`; `tsc --noEmit` sem erros |
| faster-whisper | instalado | ✅ o import funciona (transcrição real **não** testada) |
| Pillow, numpy | instalados | ✅ import |
| rembg, opencv, edge-tts, requests | **em falta** no Python global | ❌ (podem estar num venv; não procurei) |
| Rhubarb Lip Sync | **não encontrado** no PC | ❌ o lip sync atual é por amplitude em `tools/voices.py` (3 bocas), não por Rhubarb |
| Piper pt_PT "tugão" | `CasaCriativa-Vozes\piper`, modelo `pt_PT-tugao-medium.onnx` | 🟡 existe; não o executei |
| Applio 3.7.1 | instalado, sem modelo de voz | 🟡 |
| uv | não está no PATH | — |

**Proteção de publicação**: `src/publishers/guard.ts` bloqueia o envio sem `approved: true`. Só deixa passar o modo privado (YouTube `private`, TikTok `SELF_ONLY`) e bloqueia sempre o Instagram. ✅ Confirmei-o lendo o código; não executei a publicação.

---

## B. Skills funcionais

Todas as skills abaixo têm `SKILL.md` com frontmatter válido (`---` + `name:`) e aparecem na lista de skills que o Claude Code carregou nesta sessão. Isto prova que são **descobertas**. Não prova que funcionam com material real: nenhuma foi usada num episódio ainda.

| Skill | Função | Localização | Origem | Estado | Invocar |
|---|---|---|---|---|---|
| character-consistency | Fichas de identidade para manter personagens consistentes em prompts | `~/.claude/skills/` (cópia) | nigo-studio/ai-film-skills (MIT) | 🟡 descoberta | `/character-consistency` |
| video-prompt-director | Prompts reference-to-video (Seedance) | `~/.claude/skills/` (cópia) | nigo-studio/ai-film-skills | 🟡 descoberta | `/video-prompt-director` |
| hook-anatomy | Ganchos dos primeiros segundos | `~/.agents/skills` + junção | scrollmark/social-skills | 🟡 | `/hook-anatomy` |
| trend-radar | Tendências | idem | scrollmark | 🟡 | `/trend-radar` |
| platform-fluency | Regras por plataforma | idem | scrollmark | 🟡 | `/platform-fluency` |
| video-formats | Gramáticas de formatos de vídeo | idem | scrollmark | 🟡 **Snyk Med Risk**: o SKILL.md sugere `pip install` a partir de um tarball do GitHub. Não executar | `/video-formats` |
| content-autopsy | Analisar vídeos que funcionaram | idem | scrollmark | 🟡 | `/content-autopsy` |
| voice-matching | Imitar o tom de voz de escrita | idem | scrollmark | 🟡 | `/voice-matching` |
| remotion-* (13) | best-practices, create, markup, captions, render, multimedia, studio, docs, etc. | `~/.agents/skills` + junções | remotion-dev/skills | 🟡 | `/remotion-markup`, etc. |
| ffmpeg-skill | 42 ferramentas FFmpeg (cortar, legendas, loudness, verificação) | `~/.claude/skills/ffmpeg-skill` | kajisho5/ffmpeg-skill 3.1.1 | 🟡 `doctor` OK segundo o handoff; não repeti | `/ffmpeg-skill` |
| postiz, active-memory, brand-voice, marketing:*, canva:*, adobe-for-creativity:* | Úteis para publicação e marca | plugins sincronizados do claude.ai | Anthropic e parceiros | 🟡 | via `/` |

**Plugins instalados (CLI):** `remotion@remotion` 4.0.540 ✅ ativo; `vercel` (precisa de `bun`, irrelevante aqui). Há mais 13 plugins sincronizados do claude.ai (prisma, zapier, small-business, megapowers, financial-advisors, etc.).
**Marketplaces:** `anthropic-plugin-directory`, `claude-plugins-official` e `remotion` (remotion-dev/claude-code-plugin) ✅.

---

## C. Skills em falta

| Skill | Justificação | Proposta |
|---|---|---|
| portuguese-family-bible | A informação existe mas está espalhada por 13 ficheiros `.md`; uma skill garante que todos os guiões a respeitam | Criar a partir dos documentos existentes, **sem inventar** |
| ptpt-comedy-writer | Nada no PC escreve humor PT-PT; as skills de social media são genéricas e em inglês | Criar (regras: gancho em 3 s, ~100 palavras, testar o remate primeiro) |
| episode-director | Transformar o guião no `queue.json` (cenas, falas, tempos, ações) | Criar; o formato já está definido em `src/remotion/scenes.ts` |
| animation-continuity | Rever poses, roupas e cenário face à bíblia; inclui a regra das marcas | Criar; complementa a `character-consistency` |
| social-publisher | Títulos, descrições, hashtags e checklist por plataforma; nunca publica | Criar, apoiada em `12-regras-de-publicacao.md` |
| Storyboard / guião genéricos | Existem skills comunitárias (ver E), mas sem repositório verificado | **Não instalar**; as 5 skills próprias cobrem a necessidade |

Os documentos já propunham 3 skills (`producao-episodio`, `guiao-comedia-pt`, `preparar-publicacao`). Sobrepõem-se às 5 do prompt mestre, por isso é preciso escolher um único conjunto de nomes.

---

## D. Conectores MCP

Distinção usada: **conector claude.ai** = integração da conta, também visível no Claude Code; **MCP local** = configurado no Claude Code; **plugin MCP** = vem dentro de um plugin.

| Conector | Tipo | Estado | Teste |
|---|---|---|---|
| ElevenLabs | conector claude.ai | ✅ ligado | Listei as vozes PT (só leitura, sem créditos). **Só há uma voz pt-PT: "Paulo PT"** (Lisboa, calma). Todas as outras são PT-BR |
| ElevenLabs (2) UE | conector claude.ai | ❌ precisa de autenticação | duplicado; dispensável |
| Buffer | MCP local (`mcp.buffer.com`) | ❌ precisa de autenticação (`/mcp`) | não testável sem autenticação |
| Metricool | conector claude.ai | 🟡 ligado, mas **sem nenhuma rede social associada** à marca | `getBrandSettings` devolveu esse aviso |
| GitHub | **não há MCP do GitHub**; existe o `gh` CLI com sessão iniciada e o plugin GitKraken (MCP git ligado) | ✅ via CLI | `gh auth status` |
| OpusClip / AI Producer | conector | ✅ ligado | não testado (pago, plano Pro para MCP) |
| HyperFrames (HeyGen) | conector | ✅ ligado; `heygen (2)` falha com 502 | não testado |
| Higgsfield | conector | ✅ ligado; créditos insuficientes (doc 11) | — |
| Canva, Adobe for Creativity | conector / plugin | Canva ✅; Adobe precisa de autenticação | — |
| Make, Zapier | conector | ✅ ligados | — |
| Dropbox, Google Drive | conector | ✅ ligados (armazenamento) | — |
| Hugging Face, vidIQ | conector | ❌ precisam de autenticação | — |
| TikTok (plugin small-business) | plugin MCP | ❌ precisa de autenticação; é a **API de anúncios**, não de publicação | — |

**Ruído:** cerca de 150 servidores MCP configurados, a maioria sem relação com o canal (financeiro, jurídico, biotecnologia, vendas). Vários falham sempre: zoom (401), datadog, vanguard, definite, invesco, 55ip, cloudinary-mediaflows, lawve, asana. Isto não estraga nada, mas gasta contexto e atrasa o arranque.

---

## E. Ferramentas recomendadas

| Área | Recomendação | Porquê | Custo |
|---|---|---|---|
| Lip sync | [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync/releases) | Já está no pipeline documentado, mas não está instalado; dá 6–9 formas de boca a partir do áudio, contra as 3 por amplitude de agora. Licença: confirmar o LICENSE.md (um espelho diz MIT) | grátis |
| Vozes PT-PT | ElevenLabs "Paulo PT" ou design de voz pt-PT (plano pago); Piper `tugão` como alternativa local | O PT-PT exclusivo exige trocar as vozes BR | ver H |
| Legendas | faster-whisper (já instalado) + `ffmpeg-skill caption` ou `remotion-captions` | Locais e grátis | grátis |
| Normalização de áudio | `ffmpeg loudnorm` (−14 LUFS para redes sociais) | Já disponível | grátis |
| Música e efeitos | Biblioteca de áudio do YouTube Studio; [Pixabay Music/SFX](https://pixabay.com/music/) (confirmar a licença por faixa); [Freesound](https://freesound.org) só com CC0 | Uso comercial | grátis |
| Agendamento | Buffer (já configurado, falta autenticar) **ou** Metricool (já ligado, falta associar redes). Escolher só um | Evitar duplicar | ambos têm plano grátis |
| Analytics | Metricool + YouTube Studio | Já ligado | grátis |
| Storyboard/guião (comunidade) | [claude-skillkit screenwriter](https://www.vibeindex.ai/skills/rfxlamia/claude-skillkit/screenwriter), [create-storyboard](https://claudskills.com/skills/create-storyboard/) | Só para referência: repositórios não verificados, por isso **não recomendo instalar** | — |

---

## F. Duplicações e problemas

1. **Remotion em duplicado:** 13 skills `remotion-*` (npx skills) **e** o plugin `remotion@remotion` com as mesmas 13 (`remotion:remotion-*`). Ficar só com uma das fontes (proposta: o plugin, que atualiza sozinho).
2. **Cópias das ai-film-skills:** o clone original em `C:\Users\Joaop\ai-film-skills` e as cópias em `~/.claude/skills`. O clone é redundante.
3. **⚠️ Risco de segurança no Git:** a pasta pessoal `C:\Users\Joaop` é um repositório Git com remote `henriques-code/AQUANAUTIX`, e o `video-autopublisher` está **dentro** dele (não tem repositório próprio). Um `git add .` na pasta pessoal podia enviar `.claude/.credentials.json`, `.claude.json` e outros ficheiros para o GitHub. Além disso, mistura a série com o AQUANAUTIX, o que contraria a regra 3 da série. O `.env` (com a `ELEVENLABS_API_KEY` preenchida) está protegido pelo `.gitignore` do projeto, mas só nesse caso.
4. **ElevenLabs (2)** e **heygen (2)** são duplicados que não funcionam.
5. O pacote Python **rembg não está instalado** no Python global, embora conste do pipeline de recorte.
6. O pipeline documentado (doc 09) diz "Python/PIL + ffmpeg", mas o projeto real usa Remotion. A documentação está desatualizada.
7. **Licenças das vozes:** a licença do modelo Piper `tugão` não está confirmada; no ElevenLabs, o plano grátis não permite uso comercial.
8. A `video-formats` tem risco médio (Snyk) e sugere um `pip install` remoto. Pode ficar instalada, mas não se deve correr esse comando.

---

## G. Plano de melhorias (nada executado: aguarda aprovação)

**Essencial**
1. Decidir o nome e a pasta do projeto (`Canal-Familia` novo ou o `video-autopublisher` atual).
2. Tirar o `video-autopublisher` do repositório da pasta pessoal: criar um repositório próprio e **privado**, e confirmar o `.gitignore` antes do primeiro commit.
3. Criar as 5 skills próprias em `<projeto>/.claude/skills/`, com o conteúdo vindo **apenas** dos documentos aprovados.
4. Instalar o Rhubarb (binário oficial do GitHub, depois de inspecionado) e ligá-lo ao `voices.py`.
5. Decidir as vozes PT-PT (ver H).

**Importante**
6. Remover as skills `remotion-*` duplicadas (ou o plugin): só remover depois de aprovado.
7. Escolher Buffer **ou** Metricool e ligar as contas (o João, via `/mcp` ou na app).
8. Criar o índice central de skills em `documentacao/skills.md` (este relatório já serve de rascunho).
9. Atualizar o doc 09 (pipeline) para o fluxo Remotion.

**Opcional**
10. Desativar os plugins sem relação com o canal (financial-advisors, bio-research, zoom, sales…) para reduzir ruído.
11. Apagar o clone `ai-film-skills` (depois de confirmado).
12. Instalar `rembg` num venv do projeto.

**Futuro**
13. Composição horizontal 1920×1080 no `Root.tsx` (a arquitetura de cenas já é independente da resolução).
14. Automação com Make e um webhook só para notificações (sem publicar).

---

## H. Estimativa de custos

| Item | Grátis | Pago |
|---|---|---|
| Claude Code, Remotion (uso individual), FFmpeg, faster-whisper, Rhubarb, Piper | ✅ | — |
| Remotion | grátis para pessoas singulares e empresas até 3 pessoas (confirmar com `/remotion-license`) | licença de empresa acima disso |
| ElevenLabs | plano grátis: sem licença comercial | plano Starter com licença comercial: confirmar o preço atual em elevenlabs.io/pricing antes de subscrever |
| Buffer / Metricool | planos grátis suficientes para 3 redes | — |
| OpusClip, Higgsfield, HeyGen | — | pagos; não são necessários para o pipeline atual |
| Música/SFX | Biblioteca de áudio do YouTube, Pixabay, Freesound CC0 | — |

Custo mínimo viável para monetizar: **só a licença comercial de voz** (ElevenLabs pago) ou **zero**, se a voz local Piper for aceitável e a licença do modelo o permitir.

---

## I. Prontidão do estúdio: **55%**

| Critério | Peso | Nota | Porquê |
|---|---|---|---|
| Personagens e bíblia | 15% | 75% | Aprovadas e com recortes; faltam poses e bocas (Tia Zé, Birra) e a correção dos ténis |
| Guião | 10% | 60% | Ep01 escrito; não há skill PT-PT nem banco de remates testados |
| Vozes | 15% | 25% | Duas vozes provisórias e BR; Ginja por escolher; licença comercial em aberto |
| Animação e lip sync | 15% | 60% | Rig 2.5D e piscar de olhos a funcionar; lip sync rudimentar, sem Rhubarb |
| Edição, legendas e render | 15% | 80% | Remotion e FFmpeg testados; o ep01 renderizou |
| Controlo de qualidade | 10% | 40% | Há checklist, mas não há QC automático (loudness, zonas seguras, marcas) |
| Publicação | 10% | 20% | Bloqueio de segurança ✅; credenciais vazias, Buffer por autenticar, Metricool sem redes |
| Analytics | 10% | 10% | Nada ligado com dados |

Média ponderada ≈ **54–55%**. Já se consegue **produzir** um episódio localmente (o ep01 prova-o), mas não um episódio **publicável e monetizável** em PT-PT.

---

## Índice central de skills (resumo)

Ver a tabela da secção B. As dependências principais são: `remotion-*` → Node e o projeto; `ffmpeg-skill` → FFmpeg e faster-whisper; `character-consistency` ↔ `animation-continuity` (por criar); `hook-anatomy` → `ptpt-comedy-writer` (por criar); `platform-fluency` → `social-publisher` (por criar).

---

## Decisões do João (04/11/2026) e ações feitas

| Decisão | Ação |
|---|---|
| Manter a série "Escravos do Sistema" | Projeto continua em `video-autopublisher`; não se cria `Canal-Familia` |
| Não trocar as vozes brasileiras | Vozes atuais mantidas; guiões continuam em PT-PT |
| Agendador: o melhor gratuito | **Buffer (grátis)**: 3 canais e 10 posts em fila por canal, sem limite mensal. O Metricool grátis limita a 20 posts/mês no total. Falta autenticar o Buffer com `/mcp` (só o João). O Metricool fica ligado, mas sem uso |
| Repositório privado próprio | ✅ criado `henriques-code/escravos-do-sistema` (PRIVATE); `.env`, `out/` e `node_modules/` confirmados fora do commit |

### Skills próprias criadas (`.claude/skills/` do projeto)
`portuguese-family-bible`, `ptpt-comedy-writer`, `episode-director`, `animation-continuity`, `social-publisher`.
Estado: 🟡 ficheiros criados com frontmatter válido; a descoberta pelo Claude Code só se confirma numa sessão nova aberta nesta pasta. Ainda não foram usadas num episódio.

### Rhubarb e limpeza (04/11/2026)
- Removidas as 13 skills `remotion-*` soltas (ficam no plugin `remotion@remotion`); `skills-lock.json` corrigido (cópia em `skills-lock.json.bak-2026-11-04`).
- Clone `ai-film-skills` enviado para a Reciclagem (cópias em `~/.claude/skills` idênticas).
- ✅ Rhubarb Lip Sync v1.14.0 (MIT; os dados de lip sync gerados pertencem ao João) em `C:\Users\Joaop\CasaCriativa-Vozes\rhubarb`. Testado: reconhecedor fonético em 0,8 s para 8 s de áudio.
- ✅ `tools/voices.py` passa a usar o Rhubarb por omissão (`--lipsync volume` repõe o método antigo) e tem `--so-lipsync` para recalcular só o lip sync sem regenerar o áudio. Ep01 recalculado; render de teste `out/ep01-rhubarb-preview.mp4` (1080×1920, 30 fps, 38,6 s) e comparação `out/ep01-comparacao-lipsync.mp4`.
- Limitação: as personagens só têm 3 bocas; mais formas desenhadas aproveitariam melhor o Rhubarb (A–H).
