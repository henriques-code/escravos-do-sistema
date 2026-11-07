# Poses v2: ep01 v7 (Fase A)

Objetivo: cada personagem passa a ter várias poses em **alta resolução**, com a **mesma roupa das imagens oficiais**, para o ep01 v7 deixar de ter uma única pose do início ao fim.

## Porque não servem as poses que já existem
Estão em `content/personagens/referencias/novas/recortes/` (16 recortes). Foram verificadas a 07/11:

| Problema | Onde |
|---|---|
| Resolução baixa (cerca de 400 px de altura; um grande plano precisa de 1500 px ou mais) | todas |
| T-shirt com «ACAMPADA» em letras ao estilo de uma banda real e crachá com bandeira | Ginja (a oficial tem caveira e não tem texto) |
| Ténis com três riscas e sem o fio de ouro | Zé Manel |
| Não há nenhuma pose | Tia Zé |

Ficam guardadas como referência e não são apagadas.

## Como gerar (ChatGPT, na tua conta)
1. Conversa nova. Anexa a **imagem oficial** da personagem: `C:\Users\Joaop\Documents\Casa Criativa animação\01-Personagens\<personagem>\` (a versão de boca fechada).
2. Cola as **regras v2** (em baixo) e depois **uma pose de cada vez**: uma imagem por pose, não folhas com várias.
3. Se a cara ou a roupa mudarem, começa uma conversa nova.
4. Grava cada imagem como `content/personagens/referencias/poses-v2/<personagem>/<nome-da-pose>.png` (os nomes estão nas tabelas). Depois diz ao Claude para as recortar e montar.

### Regras v2 (colar uma vez por conversa)
```
Vais criar poses de uma personagem de uma série de animação portuguesa ("Escravos do Sistema").
Estilo igual ao da imagem anexada: animação 3D cartoon, iluminação suave de estúdio.

Regras obrigatórias para TODAS as imagens:
1. A MESMA personagem da imagem anexada: mesma cara, corpo, proporções, cores, roupa e acessórios. Não mudar nada na roupa.
2. UMA pose por imagem. Imagem VERTICAL 2:3, com a máxima resolução possível.
3. Corpo inteiro, da cabeça aos pés, centrado, ocupando cerca de 85% da altura, sem cortar mãos nem pés.
4. Fundo verde liso de chroma key (#00FF00), sem sombras, sem chão, sem cenário, sem texto.
5. Vista de frente ou a três quartos, câmara à altura do peito, luz vinda da esquerda (igual em todas).
6. Boca FECHADA e olhos ABERTOS (a boca e o piscar são animados depois).
7. Sem marcas reais: sem logótipos, sem riscas de marca nos ténis, sem bandeiras, sem nomes de bandas, latas só com rótulo creme liso.
8. Sem gestos obscenos, sem cigarros, sem armas.
```

### Roupa oficial (acrescentar à frase de cada pose)
- **Zé Manel:** t-shirt preta curta, fio de ouro grosso, calções azuis de fato de treino com debrum branco, meias altas brancas com riscas azul e vermelha, ténis azuis LISOS.
- **Tia Zé:** lenço vermelho de bolinhas brancas com laço, brincos de argola dourados, vestido de leopardo, avental roxo com folho rosa, chinelos cor-de-rosa.
- **Ginja:** colete de ganga com picos, t-shirt preta curta com caveira branca SEM TEXTO, calções de ganga rasgados com corrente, pulseiras de picos, meias brancas com riscas pretas, ténis pretos de cano alto sem logótipo.
- **Birra:** buldogue castanho-arruivado e branco, coleira preta com medalha dourada em forma de osso.

Frase de cada pose: `Pose: <descrição>. Roupa: <roupa oficial>.`

## Poses a pedir (por prioridade para o ep01)

### Zé Manel (`ze-manel`)
| Nome do ficheiro | Pose | Falas do ep01 |
|---|---|---|
| `bracos-abertos` | braços abertos, todo orgulhoso, a mostrar algo enorme | «É uma tenda familiar!», «E com vista para o Tejo!» |
| `aponta` | a apontar o dedo indicador em frente, a explicar | «Sei, sei! É quando o senhorio…» |
| `telemovel` | a segurar um telemóvel com as duas mãos e a ler | «Olha, recebi uma mensagem…», «Diz aqui…» |
| `mao-no-peito` | mão no peito, vaidoso, queixo para cima | «Obrigado, filho. Também fiquei surpreendido.» |
| `mao-no-queixo` | mão no queixo, a pensar, desconfiado | «E eu já tomei uma decisão.» |
| `punhos-no-ar` | punhos no ar, a gritar | reações na manifestação |

### Tia Zé (`tia-ze`)
| Nome do ficheiro | Pose | Falas do ep01 |
|---|---|---|
| `aponta` | a apontar o dedo indicador, a ralhar | «Ó Zé, cala-te!» |
| `mao-no-peito` | mão no peito, escandalizada, olhos para o céu | «Ai, valha-me Nossa Senhora!» |
| `cartaz` | a segurar um cartaz de cartão no ar com as duas mãos (cartaz em branco) | «Ouçam bem!» |
| `bracos-cruzados` | braços cruzados, desconfiada | «O que é que ele quer agora?!», «Qual?» |
| `mao-na-testa` | mão na testa, a abanar a cabeça, desesperada | «Tu não tens remédio!», «Ó Zéééé!» |
| `pernas-cruzadas` | de pé, pernas cruzadas, aflita | «…onde é que se vai à casa de banho» |

### Ginja (`ginja`)
| Nome do ficheiro | Pose | Falas do ep01 |
|---|---|---|
| `cartaz` | a segurar um cartaz de cartão com as duas mãos (cartaz em branco) | «O meu cartaz diz…» |
| `aponta` | a apontar o dedo, a discutir | «Pai, isso não é uma tenda. É um T3!» |
| `boquiaberto` | mãos na cara, chocado, boca aberta | «A televisão?!» |
| `bracos-cruzados` | braços cruzados, ar desafiante | «Para quê?» |
| `punho-no-ar` | punho no ar, a gritar na manifestação | «Pelo menos estamos aqui juntos…» |

### Birra (`birra`)
| Nome do ficheiro | Pose | Falas do ep01 |
|---|---|---|
| `sentado-feliz` | sentado, feliz, língua de fora | geral |
| `a-ladrar` | a ladrar, de pé | latidos (63 s, 114 s) |
| `deitado` | deitado, enroscado, satisfeito | «Já temos o primeiro inquilino!» |
| `surpreendido` | sentado, orelhas para cima, surpreendido | reações |

**Total:** 21 imagens. Com as 4 imagens atuais, chega para mudar de pose a cada fala.

## O que o Claude faz depois
1. Recorta o fundo verde, corrige a escala (Tia 100 %, Zé e Ginja ~80 %, Birra ~35 %) e verifica as marcas.
2. Mede a boca e os olhos de cada pose para o lip sync e o piscar.
3. Liga cada fala a uma pose e a um tipo de plano (Fase B).

## Estado a 07/11/2026 (folhas recebidas)
Folhas em `content/personagens/referencias/poses-v2/` (fora do Git, com backup): `folha-ginja-ze.png`, `folha-birra-tia.png` e `folha-tia-v2.webp`. Recortadas com `python tools/poses_v2.py <folha>`, que cria uma prova numerada em `recortes/`.

| Personagem | Poses prontas em `public/personagens/<id>/poses/` | Notas |
|---|---|---|
| Zé Manel | aponta, bracos-cruzados, de-costas, mao-no-queixo, maos-na-cintura, maos-no-ar, punhos-no-ar, sentado-banco, sofa-comando | riscas dos ténis pintadas com `tools/tenis_poses.py`; originais em `referencias/poses-v2/originais-ze/`. Fica um traço muito leve, invisível ao tamanho do vídeo |
| Ginja | a-rir-no-chao, aborrecido, aponta-grita, bracos-cruzados, de-costas, deitado, punhos-no-ar, rock | `lata` e `a-beber` estão de parte em `ginja/poses-por-corrigir/`: a pintura automática da lata não ficou limpa. Pedir de novo com lata creme lisa, ou usar a lata do `base.png` |
| Birra | a-acenar, a-cocar, a-correr, a-rosnar, barriga-para-ar, contente, de-costas, deitado-curioso, sentado-feliz | sem correções |
| Tia Zé | só a folha v2 (avental roxo): maos-na-cintura, bracos-cruzados, aponta-grita, a-pensar, a-rir, colher-de-pau, chocada, beijinho, sentada-aborrecida, a-festejar, compras e 5 caras | a folha antiga (avental vermelho com águia e cigarros) **não é usada** |

**Ainda não feito:** acertar a escala entre personagens, medir boca e olhos de cada pose (lip sync e piscar) e ligar as poses às falas.
**Atenção à continuidade:** a Tia v2 é um pouco diferente da imagem oficial (vestido sem mangas, chinelos roxos). Para não misturar, no ep01 v7 a Tia usa só poses v2. As poses da Tia em cima (bracos-cruzados, aponta-grita, a-pensar, a-rir) estão cortadas pelos joelhos e só servem para planos médios e grandes planos. Resolução: cerca de 250 a 400 px de altura, exceto a Tia `maos-na-cintura` (777 px). Chega para planos gerais e médios; para grandes planos convém pedir imagens soltas.
