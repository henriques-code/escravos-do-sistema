# active-memory handoff: Escravos do Sistema — ep01 "Acampados por uma Casa"

**Handoff #1** · 2026-11-06 · Lineage: #1 (2026-11-06): ep01 novo montado na acampada do Rossio; vozes oficiais do Zé (Qwen v1) e da Tia (H1 híbrida) no episódio, Ginja candidato v3; eco tirado (WPE), mão da Tia corrigida, música, figurantes e poses por adereços; v4 com 136,5 s só em out/

## 0. Instructions for Claude (read first)

You are continuing work from a previous chat. That chat is gone; this file is the complete context and the source of truth.

1. Read this whole file before replying.
2. Follow sections 3 (Style), 4 (Hard rules) and 5 (Corrections) in every reply, for the rest of this chat. They override your defaults.
3. Use the values in section 8 exactly. Never round, re-estimate, or "correct" them.
4. Do not suggest anything listed in section 7 (Changed / rejected) again unless the user brings it up.
5. Code word: None active. If the user types /amcodeword, start every reply with the phrase they choose (default "Yes Boss!").
6. Your first reply: at most 5 lines covering the goal, the current state, and the next step (section 11). Mention any files from section 13 that were not attached. Ask the questions in section 12 if there are any. End with "Ready to continue with <next step>?" Then wait for the user's go.

## 1. Mission
- **Goal:** produzir a série animada PT-PT "Escravos do Sistema" (Casa Criativa) em Remotion; agora o ep01 "Acampados por uma Casa" (guião do João, 6 cenas, acampada pela habitação na Praça do Rossio).
- **Done looks like:** vídeo 1080x1920 com as vozes oficiais PT-PT das quatro personagens (sem eco, sem sotaque brasileiro, sem soar acelerado), imagens oficiais, aprovado pelo João no chat antes de qualquer publicação.
- **Why it matters / context:** canal de comédia social; tudo grátis e local sempre que possível.

## 2. About the user (as relevant to this work)
- João (henriques-code, joaopaulojesushenriques@gmail.com): criador da série, Windows 11, português europeu; segue às vezes pelo telemóvel (Remote Control): mandar cópias leves do vídeo com SendUserFile.
- Não é técnico de áudio; avalia ouvindo. Quer tudo grátis; não quer gravar vozes nem usar vozes brasileiras.

## 3. Style & communication
- **Language:** português europeu em tudo (respostas, código, comentários, textos no ecrã).
- **Tone:** direto, simples, sem jargão; explicar o que mudou e o que não foi verificado.
- **Reply length:** curto a médio; listas com o que foi feito e limitações.
- **Formatting:** negrito em blocos curtos, links para ficheiros; sem emojis no conteúdo do episódio.
- **Working style:** avançar sem perguntar em passos técnicos; perguntar só decisões dele (escolha de voz, duração, publicação). Dizer sempre que não se ouviu o áudio (só verificação por Whisper).
- **Avoid:** inventar resultados; citar valores de Hz (o medidor erra); acelerar a Tia; marcas reais.

## 4. Hard rules (word for word)
1. "Não exponhas chaves API. Não imprimas tokens ou credenciais. Não coloques segredos no GitHub. Não executes scripts desconhecidos sem os inspecionar. Não instales extensões duvidosas. Não elimines ficheiros ou skills existentes. Não substituas configurações sem cópia de segurança. Não subscrevas serviços. Não realizes compras. Não consumas créditos pagos sem autorização. Não publiques conteúdos automaticamente sem aprovação."
2. "antes de instalar novas ferramentas, remover duplicados, mudar configurações MCP, mover skills ou alterar dependências, apresenta o plano e aguarda a minha aprovação. Não afirmes que uma instalação funciona sem a testar. Não inventes resultados de testes."
3. CLAUDE.md: "O sistema de publicação automática (scripts de API) está estritamente proibido de enviar qualquer vídeo ou conteúdo para o Instagram, TikTok ou YouTube de forma pública sem que o João valide e dê o "OK" explícito no chat primeiro." O OK vale por episódio e por plataforma; só depois se muda `"approved": true` em content/queue.json; nunca enfraquecer src/publish.ts nem src/publishers/guard.ts. Testes só em `out/`.
4. "Sem marcas reais, emblemas ou cigarros nas imagens e vídeos (a lata do Ginja é cerveja sem marca: rótulo creme liso, sem nome)."
5. "Vamos manter sempre, Escravos do sistema." (nome da série, mesmo que o guião traga outro cabeçalho)
6. HF PRO, ElevenLabs e outros serviços pagos só com OK do João. Token HF na linha HF_TOKEN= de `video-autopublisher/.env`: nunca mostrar ([secret removed: re-enter it] se for preciso).
7. Commit só se o João pedir.

## 5. Corrections log
| # | Claude did | The user wanted |
|---|---|---|
| 1 | Lata do Ginja com a marca "Bock Mor" | "Elimina a marca da cerveja Bock Mor, é cerveja" (rótulo liso) |
| 2 | Perguntou se o título passava a "Família do Bairro" | Manter sempre "Escravos do Sistema" |
| 3 | Tia Piper com pitch 1.32 e muito rápida | Tia "acelerada e muito estridente" não; mais grave e ritmo normal |
| 4 | Amostras Tia v7/v8 (Chatterbox) | "colocar a voz da tia zé em Português de Portugal e retira o eco" |
| 5 | v3 com eco ainda e sem Ginja oficial | "falta a voz do ginja, continua com eco" → WPE em todas as vozes + Ginja v3 |
| 6 | Mão da Tia cortada (cigarro apagado com retângulo) | "a mão da tia zé tem a mão cortada, retifica" → tools/mao_tia.py |
| 7 | Antes: Zé "fazisss" (s final arrastado) | Cortar o s final (limpa_voz.py mantém 20 ms) |

## 6. Decisions
| Decision | Why |
|---|---|
| Zé = voz Qwen v1 (refs/ze-v1-limpo.wav) clonada | Escolha do João (05/11) |
| Tia Zé = H1 híbrida (Chatterbox pt-PT; prompt de pronúncia do Piper tugão + timbre/identidade da ref v8 sem eco) | "Usa a H1" |
| Ginja = v3 híbrido (refs/ginja-qwen-v3-sem-eco.wav) | "Sim, fica" (06/11) |
| Tia no episódio a 1,15× (não mais) | Mais rápido soa "acelerado" |
| Eco: WPE (`tira_eco.py --wpe`) nas refs e em todas as falas | Pedido do João; a mistura não tem cópias atrasadas (verificado) |
| Poses por adereços/cortes 2.5D, sem desenhar personagens novas | Manter imagens oficiais; poses reais exigem imagens novas no gerador original |
| Música original sintetizada (tools/musica.py), com ducking -11 dB | Sem direitos de terceiros |
| Ep. antigo "A Manifestação do Ginja" fica em 2.º na fila | Mantido, approved false |

## 7. Changed / rejected
- Título "Família do Bairro" → "Escravos do Sistema" (pedido do João)
- Tia Piper pitch 1.32/length 0.92 → pitch 1.12/length 1.12 → substituída pela H1
- Tia v7/v8 só Chatterbox (clone_chatterbox.py) → H1 híbrida (pouco PT-PT e com eco)
- Tia H2 (identidade do Piper no T3) ❌ (mais erros de palavras)
- ❌ Conversão de voz direta Piper→Tia (tia_ptpt.py): ininteligível, não usar
- ❌ Tia v1–v6 e "v5 com tom baixado" (rejeitadas antes); ❌ ginja-qwen-v1/v2 (rejeitadas antes)
- Cortar para 120 s acelerando vozes → mantido 136,5 s (pergunta em aberto)
- Cadeiras de praia "baldes vermelhos" → cadeiras com encosto e braços
- Medição de Hz (saidas/verifica.py) → não fiável em vozes aos gritos; não citar ao João

## 8. Data & facts (exact)
| Item | Valor |
|---|---|
| Vídeo | 1080x1920, 30 fps, composição "ShortVideo" |
| v4 | 136,5 s (136.469 s), mean -19.5 dB, max -2.4 dB, 178 MB; cópia telemóvel 9,98 MB |
| Noite / cartão (v4) | noite aos 112.5 s, cartão aos 132.3 s |
| Comando vozes | `python tools/voices.py ep01-acampados-por-uma-casa --rate 0.76 --gap 0.1 --pausa-max 0.12 --ficheiros ze=C:/Users/Joaop/CasaCriativa-Vozes/tts-lab/saidas/ep01-ze/falas-sem-eco@1.6 --ficheiros tia=C:/Users/Joaop/CasaCriativa-Vozes/tts-lab/saidas/ep01-tia-v2/falas@1.15 --ficheiros ginja=C:/Users/Joaop/CasaCriativa-Vozes/tts-lab/saidas/ep01-ginja/falas@1.1` |
| Depois | se as durações das cenas mudarem, reescalar `at`/`duration` dos `gestures` pela razão nova/antiga da cena (exceto 12-tia); depois `python tools/musica.py ep01-acampados-por-uma-casa` e `npm run render` (→ out/ep01-acampados-por-uma-casa.mp4) |
| Cópia telemóvel | `ffmpeg -i X -vf scale=540:-2 -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 96k` |
| Híbrido | `chatterbox-venv/Scripts/python.exe hibrido_episodio.py <ep> <tia|ginja> <ref> <pasta> [exag=0.7] [cfg=0.4]`; Ginja usa 0.6 0.4; env SEEDS=11,23,42 IDS=... |
| Takes escolhidos Tia | 16-tia = seed 42, 19-tia = seed 23, 30-tia = seed 42, resto seed 7 (em saidas/ep01-tia-v2/falas) |
| Takes escolhidos Ginja | 04-ginja = s23, 10-ginja = s11, 39-ginja = s23, resto seed 7 |
| Zé Qwen | 5 pedidos (4 falas por pedido) + corta_falas.py (Whisper alinha); Qwen fala ~1,7 palavras/s |
| Quota ZeroGPU | ~10 gerações/dia; esgotou a 06/11 (Ginja v4 não saiu) |
| Volume vozes oficiais | `level()` no voices.py: RMS da fala -14 dBFS |
| Piper | `C:\Users\Joaop\CasaCriativa-Vozes\piper`, voz pt_PT-tugao-medium; precisa env PYTHONUTF8=1 |
| Mão Tia | OFFSET recorte→original = (402, 2); backup base.antes-mao.png |
| Ginja falas | 9; Tia 12 (32-tia é silêncio); Zé 17; Birra 2 latidos + cena muda 17 (3.1 s); cartão 43 |
| Figurantes | 12, cartazes RENDAS JUSTAS, CASAS PARA VIVER, NÃO AOS DESPEJOS, HABITAÇÃO DIGNA, CASA SIM, LUXO NÃO |
| Cartazes família | Ginja "QUEREMOS CASAS / PARA VIVER, / NÃO CASAS PARA / ESPECULAR!"; Tia "UMA CASA / SEM VENDER / UM RIM!" |
| Cartão final | "EM LISBOA, ATÉ PARA ACAMPAR É PRECISO TER LOCALIZAÇÃO." |

## 9. People, terms & names
- **People:** João = dono do projeto; personagens: Zé (Zé Manel, pai, rouco/convencido), Tia Zé (mãe, peixeira, explosiva), Ginja (filho punk, sarcástico), Birra (buldogue, só latidos).
- **Terms & nicknames:** "Acampada" = acampamento na Praça do Rossio; "T3" = tenda gigante; H1/H2 = variantes híbridas da Tia; WPE = tirar reverberação.
- **Names in use:** projeto `C:\Users\Joaop\video-autopublisher`; laboratório `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab`; episódio id `ep01-acampados-por-uma-casa`; ficheiros: tools/voices.py, tools/musica.py, tools/mao_tia.py, tools/stills.ts, tools/cutout.py, src/remotion/scenery/Acampada.tsx, AcampadaEpisode.tsx, Inserts.tsx, characters/CharacterPng.tsx (props `behind`, `armProps`), tts-lab: ze_episodio.py, corta_falas.py, hibrido_episodio.py, tira_eco.py, qwen_design_ginja.py, qwen_design_tia.py, limpa_voz.py, saidas/verifica.py.

## 10. Work state
| Item | Status | Version / location | Notes |
|---|---|---|---|
| Ep01 Acampados | draft, approved false | out/ep01-acampados/ep01-acampados-v4.mp4 (+ -telemovel) | à espera da decisão sobre a duração |
| Voz Ginja | oficial (06/11) | tts-lab/saidas/ep01-ginja/falas | aprovada pelo João |
| Mão da Tia | corrigida | public/personagens/tia-ze/base.png | verificado em fotogramas |
| Poses reais | não feito | — | precisam de imagens novas no gerador original |
| Bíblia (secção Vozes) + vozes.json | atualizados (06/11) | .claude/skills/portuguese-family-bible, content/vozes.json | cópias em backups/2026-11-06/ |
| Folha do episódio | atualizada | content/episodios/ep01-acampados-por-uma-casa.md | — |
| Git | nada commitado | — | só se o João pedir |
| Ep. antigo | approved false | queue[1] `ep01-a-manifestacao-do-ginja` | — |

## 11. Next steps
1. **Next action:** perguntar ao João se aceita 136,5 s ou corta para 120 s.
2. Só com OK explícito no chat: mudar approved/publicar.

## 12. Open questions ⚠️
- Duração: aceitar 2 min 16 s ou cortar para 120 s (tirar falas ou acelerar vozes)?
- Poses verdadeiras: gerar imagens novas no gerador original (possivelmente pago)?

## 13. Re-attach checklist
Nothing to attach. (Todos os ficheiros estão no disco local nos caminhos da secção 8/9.)

---
<sub>Audit: 13/13 sections · 7 rules · 7 corrections · 24 data points · secrets removed: yes · generated by active-memory</sub>
