---
name: portuguese-family-bible
description: Bíblia da série "Escravos do Sistema" (Casa Criativa) - identidade, aspeto, personalidade, relações e voz do Zé Manel, Tia Zé, Ginja e do cão Birra. Usar sempre que se escreve um guião, se gera uma imagem ou pose, se escolhe uma voz ou se revê um episódio desta série, e sempre que alguém perguntar como é ou como fala uma personagem.
---

# Bíblia da série — Escravos do Sistema

Fonte de verdade: `C:\Users\Joaop\Documents\Casa Criativa animação\06-Documentos-do-projeto` (ficheiros 02 a 07).
Esta skill resume só o que está aprovado nesses ficheiros. **Não inventar** características novas: se faltar
um dado (idade exata, nome próprio completo, profissão, morada), marcar como "por definir" e perguntar ao João.
Quando um destes ficheiros mudar, atualizar esta skill.

## A série
- Marca Casa Criativa; criador e revisor: João Henriques.
- Comédia adulta e sarcástica do quotidiano português; tema "o humano escravo do sistema".
- Vertical 9:16, 1080×1920, 30 fps, 30–40 s, voz, legendas queimadas com etiqueta do orador, gancho nos 3 s.
- Estética: personagens 3D estilo Pixar (criadas pelo João no ChatGPT), animadas em 2.5D por recortes no Remotion.
- Faceless: o João não aparece. Série separada do AQUANAUTIX.

## A família
| Personagem | Relação | Papel cómico |
|---|---|---|
| Zé Manel | pai, protagonista | o zangado que ralha |
| Tia Zé | mulher do Zé, mãe do Ginja, figura do bairro | o remate cínico |
| Ginja | filho do Zé Manel e da Tia Zé | o revoltado que não quer trabalhar |
| Birra | cão da família (buldogue) | reação muda, dá razão a quem ganha |

### Zé Manel
- Homem zangado e malcriado, baixo e careca, olhos esbugalhados com veias vermelhas, fio de ouro, peúgas coloridas berrantes.
- Fala: rouco, alto, "voz de bairro", rabugento.
- Poses existentes: braços cruzados (frente e perfil), a gritar de punhos no ar, a apontar o dedo, bocas fechada/meia/aberta.
- Pendente: risca branca nos ténis lembra uma marca conhecida → regenerar antes de publicar.

### Tia Zé
- Mulher mais velha, do bairro. Avental roxo com folho rosa **ou** avental vermelho com águia genérica (nunca emblema de clube).
- Fala: muito alta, sabichona, sem papas na língua. Conhece toda a gente ("cunhas").
- Nunca com cigarro (dispara a moderação).
- Poses: mão na anca (feita); a falar para a câmara (por fazer). Bocas: pendentes.

### Ginja
- Filho revoltado: quer tudo dos outros, não quer trabalhar, tem sempre uma desculpa, adora manifestações.
  Ironia de base: grita contra "o sistema" enquanto é sustentado por quem é escravo dele.
- Baixo e gordo; careca dos lados com crista punk vermelha; sobrancelhas grossas franzidas; olhar de desdém;
  nariz vermelho; bigode fino; alargadores e alfinetes-de-ama.
- Colete de ganga rasgado sem mangas com picos e crachás genéricos; t-shirt preta curta com caveira e raios
  inventados (barriga à mostra); calções de ganga rasgados com corrente; pulseira de couro com picos;
  peúgas brancas com riscas pretas; ténis pretos de cano alto.
- Adereço: lata de cerveja **sem marca** (dourada, faixa verde-escura, rótulo creme liso, sem nome). Diz-se só "cerveja".
- Fala: jovem, arrastado, preguiçoso, muito "yá".
- A confirmar: biqueira branca dos ténis. Poses em falta: falar para a câmara, braços cruzados, cartaz, sofá, com o Birra.

### Birra
- Buldogue de língua de fora, coleira preta com medalha dourada em forma de osso.
- Não fala: dois latidos curtos ("ÃO! ÃO!"), abana-se todo.

## Vozes (oficiais desde 06/11/2026, escolhidas pelo João)
Todas grátis e locais, em português europeu, sem eco (WPE em todas as falas).
| Personagem | Motor e voz | No episódio | Estado |
|---|---|---|---|
| Zé Manel | Qwen3-TTS, clone de `refs/ze-v1-limpo.wav` ("Zé v1") | falas sem eco a 1,6× | oficial (05/11) |
| Tia Zé | Chatterbox pt-PT híbrido "H1" (pronúncia do Piper tugão + timbre da ref v8 sem eco) | 1,15×, nunca mais rápido | oficial (06/11) |
| Ginja | Chatterbox pt-PT híbrido "v3" (ref `refs/ginja-qwen-v3-sem-eco.wav`, exag 0.6, cfg 0.4) | 1,1× | oficial (06/11) |
| Birra | latido sintetizado (`tools/voices.py`) | — | provisório |
Não usar vozes brasileiras nem serviços pagos (ElevenLabs, HF PRO) sem o OK do João. Como gerar cada voz: `content/vozes.json`. Os guiões são sempre em português europeu.

## Regras de identidade
- Sem marcas reais, logótipos ou emblemas (roupa, latas, ténis, cartazes). Usar marcas inventadas.
- As roupas e adereços acima são o visual base; só mudam se o guião o pedir explicitamente e o João aprovar.
- Ao gerar prompts de imagem/vídeo, combinar com a skill `character-consistency` (prompts em inglês) e rever com `animation-continuity`.
