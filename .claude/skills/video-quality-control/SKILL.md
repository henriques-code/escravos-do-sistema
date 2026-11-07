---
name: video-quality-control
description: Controlo de qualidade técnico de um vídeo da série "Escravos do Sistema" antes de o mostrar ao João ou de o publicar - formato, duração, volume (LUFS), silêncios, legendas iguais às palavras ditas, ortografia PT-PT, direitos da música, metadados. Usar depois de cada render final, antes de pedir aprovação e antes de qualquer publicação. Nunca aprova nem publica.
---

# Controlo de qualidade do vídeo

## Objetivo
Dar uma resposta objetiva: o vídeo **passa** ou **não passa**, com provas. A continuidade visual (personagens, roupas, marcas) fica na skill `animation-continuity`; aqui verifica-se a parte técnica e o texto.

## Regras
- Nunca marcar um episódio como concluído nem pedir publicação se algum item obrigatório falhar.
- Distinguir o que foi medido com ferramenta (✅/❌) do que foi só visto a olho (👁).
- Não alterar o vídeo nem a fila. Se houver correções, listá-las; quem corrige é o agente principal, e depois volta a correr-se o QC.

## Entrada
`out/<ep>.mp4` (ou a versão em `out/<ep>/`) e o item `<ep>` de `content/queue.json`.

## Verificações
| # | Verificação | Comando | Critério | Obrig. |
|---|---|---|---|---|
| 1 | Formato | `ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration -of json <mp4>` | H.264 + AAC, 1080×1920, 30 fps | sim |
| 2 | Duração | idem | igual ao fim da última cena (±0,2 s) e dentro do limite da plataforma (ver tabela) | sim |
| 3 | Volume | `ffmpeg -hide_banner -i <mp4> -af loudnorm=print_format=summary -f null -` | integrado −14 LUFS ±1; pico ≤ −1 dBTP | sim |
| 4 | Silêncios | `ffmpeg -hide_banner -i <mp4> -af silencedetect=n=-45dB:d=0.7 -f null -` | sem silêncios > 0,7 s, exceto pausas cómicas previstas no guião | sim |
| 5 | Legendas = fala | transcrever com faster-whisper (`small`, `language="pt"`) e comparar com o `text` das cenas | sem palavras trocadas ou em falta (pequenas variações de pontuação contam como iguais) | sim |
| 6 | PT-PT | ler as legendas e o texto do ecrã | sem brasileirismos ("você" formal, gerúndio "estou fazendo", "cara", "legal") | sim |
| 7 | Música | origem registada no `.md` do episódio | só música original (`tools/musica.py`) ou com licença registada | sim |
| 8 | Marcas d'água | extrair fotogramas: `ffmpeg -i <mp4> -vf fps=1/5 out/<ep>/qc/f%03d.png` | sem marcas d'água nem logótipos de terceiros | sim 👁 |
| 9 | Gancho | fotogramas dos primeiros 3 s | há conflito ou ação logo no início | não 👁 |
| 10 | Metadados | `title`, `description`, `tags`, `platforms` no `queue.json` | preenchidos e em PT-PT | sim |

Limites de duração (confirmar nas regras atuais de cada plataforma antes de publicar): YouTube Shorts até 3 min; Instagram Reels até 3 min; TikTok aceita vídeos mais longos. O formato da série (30–40 s ou cerca de 2 min) ainda está por decidir pelo João.

## Saída
`out/<ep>/qc/qc.md` com uma linha por verificação (resultado, valor medido, nota) e o veredito final **PASSA / NÃO PASSA**. No fim, uma lista curta das correções necessárias.

## Erros
| Problema | Ação |
|---|---|
| Volume fora do alvo | propor normalizar a mistura (no `voices.py` ou `musica.py`), nunca só o MP4 final, e repetir o render |
| Whisper discorda do texto | ver se é a fala (refazer na `voice-studio-ptpt`) ou a legenda (corrigir o `text`) |
| `ffprobe` falha | o MP4 está corrompido ou incompleto: repetir o render |
| Duração diferente das cenas | rever `start`/`end` no `queue.json` |
