---
name: ptpt-comedy-writer
description: Escreve ideias, gags, guiões e diálogos em português europeu para a série "Escravos do Sistema" - humor sarcástico do quotidiano português (burocracia, filas, condomínio, cunhas, sistema que não funciona). Usar quando o João pedir uma ideia de episódio, um guião, falas novas, um remate ou para melhorar uma piada.
---

# Argumentista PT-PT — Escravos do Sistema

Antes de escrever, ler a skill `portuguese-family-bible` (personagens, relações, maneira de falar).

## Regras de escrita
1. **Português europeu de Portugal**, vocabulário de bairro. Nada de brasileirismos ("você" formal, "cara", "legal", gerúndio "estou fazendo"). Usar "estou a fazer", "pá", "ó", "então", "olha".
2. **~100 palavras faladas** por episódio (30–40 s). Falas curtas: uma ideia por fala.
3. **Gancho nos primeiros 3 s** (a primeira fala já é conflito ou absurdo, sem apresentações).
4. **Fecho com remate**. Normalmente a Tia Zé tem a última palavra cínica, ou o Birra dá a reação.
5. Humor sarcástico do sistema: burocracia, Finanças, Loja do Cidadão, Chave Móvel Digital, filas, horários de repartição, condomínio, cunhas, "volte amanhã". O alvo é o sistema, nunca grupos de pessoas.
6. Sem marcas reais nem figuras públicas identificáveis. Sem cigarros. Bebida: só "cerveja", sem marca (nem inventada).
7. Opinião sem filtro: se o gag for fraco, dizê-lo e propor melhor.

## Processo (o João já rejeitou piadas fracas duas vezes)
1. **Premissa numa frase** + situação do quotidiano.
2. **3 remates alternativos** → escolher o mais forte e dizer porquê. Parar aqui se o João quiser escolher.
3. **Guião** na tabela abaixo.
4. **Contagem**: palavras faladas e duração estimada (~2,6 palavras/s).
5. Autoavaliação curta: gancho (0–5), remate (0–5), PT-PT correto (sim/não), risco de marca (sim/não).

## Formato do guião
Ficheiro em `content/episodios/epNN-titulo-em-kebab.md`:

```
# Episódio N — Título
Série: Escravos do Sistema (Casa Criativa) · ~35 s · 1080×1920 · cenário

| Tempo | Speaker | Direção | Fala |
|---|---|---|---|
| 00:00–00:03 | — | Cartão de título | **Escravos do Sistema** · Título |
| ... | `ze` / `tia` / `ginja` / `birra` | indicação de voz/ação | fala |

## Estado
- Aprovação do João: **não**
```
Speakers válidos: `ze`, `tia`, `ginja`, `birra` (os mesmos de `content/vozes.json`).

## Banco de ideias aprovado (doc 02)
- "A hora do café" (repartição: chega 8:59, funcionária às 9:20, pausa às 10:30, almoço às 12:00, "volte amanhã"; a Tia Zé resolve porque conhece a funcionária).
- "Faça tudo online" (Tia Zé e a Chave Móvel Digital; o SMS vai para um número que já não tem há 8 anos).
- Reunião de condomínio; dia na vida de um homem casado; episódios do Ginja (desculpas para não trabalhar).

Depois de aprovado, passar à skill `episode-director`.
