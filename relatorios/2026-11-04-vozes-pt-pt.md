# Vozes PT-PT para a série — verificação das opções (04/11/2026)

Origem: texto do GPT colado pelo João. Cada afirmação foi conferida nas fontes primárias (fichas Hugging Face, PyPI, README no GitHub). **Ninguém ouviu ainda nenhuma destas vozes**: isto é a verificação "no papel". A escolha final faz-se por teste cego com falas do ep01.

Legenda: ✅ confirmado na fonte primária · 🟡 só alegação do autor ou fonte indireta · ❌ falso ou não encontrado.

## Tabela comparativa

| Opção | PT-PT | Licença (código / pesos) | Corre no PC (CPU) | Várias personagens | Papel proposto |
|---|---|---|---|---|---|
| **Sopro V2 Turbo** (`samuel-vitorino/sopro-v2-turbo`, pip `sopro` 2.2.0) | ✅ README: "English, European Portuguese, French, and German" | ✅ Apache-2.0 (HF e PyPI). Dados de treino: Emilia e LibriTTS-R CC-BY-4.0 ✅; FalAR 🟡 não verificado | 🟡 120 M parâmetros; RTF 0,24 num Apple M3 (autor). Não medido neste i5 | Clonagem zero-shot com 5–20 s de referência | **1.º a testar** |
| **Chatterbox pt-PT** (`ResembleAI/Chatterbox-Multilingual-pt-pt`) | ✅ ficha: "Locale: pt-PT" | ✅ MIT. Dados de treino: não descritos 🟡 | 🟡 A ficha não tem exemplo de código nem fala de CPU; é só um pacote de pesos (~2,14 GB) que o Space oficial junta ao código do Chatterbox (e esse código tem fallback para CPU); modelo novo (0 downloads). Aplica marca de água Perth (inaudível) a todo o áudio | Clonagem; controlo de emoção do Chatterbox | **2.º a testar** |
| **Qwen3-TTS 1.7B VoiceDesign** | ❌ só "Portuguese" (não distingue PT-PT de PT-BR) | ✅ Apache-2.0 | 🟡 CPU não documentado; todos os exemplos usam `cuda` | Cria vozes a partir de descrição (só no 1.7B) | Reserva (risco de sotaque brasileiro) |
| **tts_eu_pt** (HF `logus2k/kokoro_tts_eu_pt`, pip `tts-eu-pt`) | ✅ Lisboa | ✅ Apache-2.0; corpus não nomeado 🟡 | ✅ 81,8 M; RTF ≈ 0,14 (autor, CPU não identificada) | ❌ **uma só voz**, sem clonagem nem estilos | Só para 1 personagem ou narrador |
| **Piper pt_PT tugão** (atual) | ✅ | ✅ dataset CC0 (ficha) | ✅ já instalado | ❌ uma voz | Rascunho/protótipo |
| **ElevenLabs** | 🟡 das 22 vozes PT na tua conta, só "Paulo PT" é europeia | Free: **sem licença comercial** ✅. Starter ≈ 6 USD/mês com licença comercial (fontes de terceiros 🟡) | n/a (nuvem) | Voice Design na versão grátis; clonagem a partir do Starter. Sotaque PT-PT no Voice Design: não confirmado | Só se os open source falharem |
| Azure / Google Cloud TTS | ✅ vozes pt-PT existem | pagas com cartão | n/a | poucas vozes; estilos "zangado" para pt-PT **não verificados** | Descartadas por agora |

## Correções ao texto do GPT
- **`tts_eu_pt` não está no GitHub** (`github.com/logus2k/tts_eu_pt` dá 404). Está no Hugging Face com o nome `logus2k/kokoro_tts_eu_pt`.
- **Sopro: usar `sopro-v2-turbo`.** O repositório antigo `samuel-vitorino/sopro` é só inglês.
- Sopro "funciona no navegador": ✅ (pacote npm ONNX), mas o autor avisa que em máquinas com pouca memória pode falhar.
- O GPT dá o Sopro como "melhor ponto de partida": confirmo que é a única opção que junta PT-PT explícito, CPU, clonagem e Apache-2.0. Mas o próprio autor diz que o texto com números e abreviaturas pode sair mal pronunciado, que misturar línguas é um ponto fraco e que a qualidade varia com a gravação de referência.
- **Não verificados** (o GPT diz, eu não confirmei): Mizuoto, OpenVoice, GPT-SoVITS, CosyVoice, estilos emocionais nas vozes Azure pt-PT, e CPU no Qwen3-TTS/Chatterbox. F5-TTS já estava excluído nos teus documentos (pesos não comerciais).

## Pontos críticos
1. **Clonar exige gravações de referência com direitos claros.** Sem referência, Sopro e Chatterbox usam uma voz por omissão e as três personagens soariam iguais. Opções seguras: gravares tu (ou alguém que autorize por escrito) 10–20 s por personagem, a *interpretar* a voz; ou áudio CC0. Não clonar vozes de terceiros nem saídas do ElevenLabs grátis.
2. **Velocidade não é problema:** um episódio tem ~35 s de áudio. Mesmo 10× mais lento que o tempo real dá ~6 min.
3. **Qualidade cómica:** nenhuma destas vozes foi ouvida. Só um teste cego decide.

## Correção à minha auditoria
A voz Piper `tugão` tem a licença do dataset **CC0** na ficha oficial (a auditoria dizia "não confirmada"). Continua a servir só como rascunho.

## Plano de teste (aguarda aprovação do João)
1. Ambiente isolado `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab\` com o Python 3.12 que já lá está; nada instalado no Python global.
2. Instalar `sopro` e `chatterbox-tts`; descarregar os pesos do Sopro V2 Turbo e do Chatterbox pt-PT.
3. Gerar 3 falas do ep01 (Zé, Tia Zé, Ginja) em cada motor, só para `out/vozes-teste/`, e medir o tempo real neste PC.
4. Segunda ronda com referências gravadas pelo João.
5. O João escolhe ouvindo; nada se publica.

Fontes: [Sopro V2 Turbo](https://huggingface.co/samuel-vitorino/sopro-v2-turbo), [Sopro GitHub](https://github.com/samuel-vitorino/sopro), [Chatterbox pt-PT](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-pt-pt), [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), [tts_eu_pt](https://huggingface.co/logus2k/kokoro_tts_eu_pt), [Piper-voices](https://huggingface.co/rhasspy/piper-voices).

## Resultados do teste (04/11/2026, i5-13420H, só CPU)
Referências: vozes Piper do ep01 (CC0), com o tom alterado por reamostragem. São referências fracas, que explicam o som abafado e o eco que o João ouviu.

| Motor | Instalação | 1.º arranque | Velocidade (RTF) | Semelhança da transcrição Zé / Ginja / Tia | Notas |
|---|---|---|---|---|---|
| Sopro V2 Turbo (2 steps) | venv 0,7 GB | 9,6 min de descarga | 0,42–0,50 (2× mais rápido que o tempo real) | 76% / 76% / 93% | João: Zé abafado, Tia abafada, Ginja razoável |
| Sopro V2 Turbo (16 steps) | — | — | 1,3–4,5 (com o CPU partilhado) | 56% / 83% / 89% | João: Tia com eco, Zé demasiado abafado, Ginja mais ou menos |
| Chatterbox pt-PT | venv com torch 2.8 + código do Space inspecionado; foi preciso `setuptools<81` | 13 min de descarga | 6,3–7,9 (~50 s por fala) | 71% / 81% / 95% | Marca de água Perth; à espera da opinião do João |

A semelhança mede só se as palavras saíram completas, segundo o Whisper "small", que também erra. Não mede a qualidade da voz.
Conclusão provisória: os dois motores funcionam neste PC. A escolha final depende de referências limpas gravadas pelo João (10–20 s por personagem).
