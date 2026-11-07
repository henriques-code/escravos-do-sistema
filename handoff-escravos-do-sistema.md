# Handoff #2: Escravos do Sistema

**Handoff #2** · 07/11/2026 · Substitui o #1 (06/11/2026), que está no histórico do Git (`git log -- handoff-escravos-do-sistema.md`).

## Este ficheiro já não é a fonte de verdade
Desde 07/11 o estado e as decisões vivem em ficheiros que se atualizam a cada tarefa:

| O quê | Onde |
|---|---|
| Estado atual, pendentes do João, fases do estúdio | `PROJECT_STATUS.md` |
| Decisões (fonte única; nunca se apagam) | `docs/decisions/decisoes.md` |
| Episódios, personagens e vozes definitivas | `content/episodios/README.md` |
| Regras, pipeline e que skill usar | skill `escravos-do-sistema-studio` e `CLAUDE.md` |
| Estado editorial (espelho) | Notion › "Animação para Redes Sociais" › "Escravos do Sistema" |

Numa sessão nova, o hook de arranque mostra o resumo do `PROJECT_STATUS.md`. Se este ficheiro e aqueles discordarem, valem aqueles.

## O que continua válido do #1
- **Forma de trabalhar com o João:** português europeu; direto e sem jargão; dizer o que mudou e o que não foi verificado; perguntar só as decisões dele (voz, duração, publicação, gastos).
- **O áudio nunca é "ouvido" pelo Claude:** só é transcrito pelo Whisper. Não citar valores de Hz.
- **Correções que o João já fez** (não repetir os mesmos erros):
  1. A lata do Ginja não tem marca: é "cerveja", com rótulo liso.
  2. O nome da série é sempre "Escravos do Sistema".
  3. A Tia nunca acelerada nem estridente: no máximo 1,15×.
  4. Vozes em PT-PT e sem eco (WPE em todas as falas).
  5. A mão da Tia está corrigida (`tools/mao_tia.py`).
  6. O "s" final arrastado corta-se (`limpa_voz.py`, 20 ms).
- **Rejeitado, não voltar a propor sem o João pedir:** a conversão Piper→Tia (`tia_ptpt.py`), a Tia H2, as Tia v1–v8 só com Chatterbox, as Ginja Qwen v1/v2 e o título "Família do Bairro".
- **Comandos e takes das vozes do ep01:** estão em `.claude/skills/voice-studio-ptpt/SKILL.md` e no `.md` do episódio.

## O que mudou desde o #1 (resumo)
- O ep01 é a **v6, com 119,8 s** (corte para 120 s); a v4 de 136,5 s ficou em `out/ep01-acampados/`.
- O piloto "A Manifestação do Ginja" está **arquivado**.
- O **Git** passou a ter commit no fim de cada tarefa e push no fim da sessão (a regra "commit só se o João pedir" foi substituída pela D-2026-11-07-2).
- O estúdio tem skills, agentes, hooks, backup, Notion e QC automático. O QC do ep01 deu **NÃO PASSA**: ver os pendentes no `PROJECT_STATUS.md`.
