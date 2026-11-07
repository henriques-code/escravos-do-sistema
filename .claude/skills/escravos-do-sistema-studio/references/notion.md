# Notion — mapa do estúdio

Workspace "Casa Criativa" (conta `jphcasa.criativa@gmail.com`), conector Notion do claude.ai. Página privada criada a 07/11/2026.

| Página | ID |
|---|---|
| Animação para Redes Sociais | `411396974f73817eb1ffe49378b21e4e` |
| › Escravos do Sistema | `411396974f7381018b95e3cf5c964873` |
| › 01 — Central de Comando | `411396974f7381239b9ef71a599de1f2` |
| › 02 — Personagens | `411396974f73816db9a7f50177990bd1` |
| › 03 — Episódios | `411396974f7381acb6d3f2700f798a9e` |
| › 04 — Estúdio de Vozes | `411396974f7381b9ab45c5239671fb85` |
| › 05 — Produção 3D / 2.5D | `411396974f7381639625c990571bdf06` |
| › 06 — Vídeo e Edição | `411396974f738103ba6cfa953f897c59` |
| › 07 — Automações | `411396974f7381b3ab7fcaea8f8e95fd` |
| › 08 — Redes Sociais | `411396974f73810f92c4ff81f51ba1aa` |
| › 09 — Marketing e Crescimento | `411396974f7381de96c2db82a5494c90` |
| › 10 — GitHub e Documentação | `411396974f73810e9355f3205520a605` |
| › 11 — Histórico e Memória | `411396974f73811787d0f5db03075b7a` |
| › 12 — Custos e Recursos | `411396974f7381d3a4d6f5ba0377b870` |

## Bases de dados (criadas a 07/11/2026, Fase 6)
Usar o `data_source_id` como `parent` em `notion-create-pages` e como tabela em `notion-query-data-sources`.

| Base | Secção | data_source_id | Chave `ID` | Relações |
|---|---|---|---|---|
| 🎭 Personagens | 02 | `c05041d3-cb40-46a9-9c8e-54565b03ac33` | `ze`, `tia`, `ginja`, `birra` | ↔ Vozes, ↔ Episódios |
| 🎙️ Vozes | 04 | `6cb66d45-7fb1-4947-8b20-fd17e143f362` | `ze-qwen-v1`, `tia-h1`, `ginja-v3`, `birra-latido` | Personagem |
| 🎬 Episódios | 03 | `56b70202-bb3e-4afc-bf8c-0993573692c4` | ID da fila (`ep01-acampados-por-uma-casa`) | Personagens, ↔ Publicações, ↔ Tarefas |
| 📅 Publicações | 08 | `44e58fcd-d071-4e46-87c2-89519b17c930` | `<episódio>:<plataforma>:<formato>` | Episódio |
| ✅ Tarefas | 11 | `995d3352-0a3d-48ed-bf96-a87657bf9db6` | `T-…` | Episódio |
| 🧭 Decisões | 11 | `7b0bc01b-3c6f-4b1a-906a-047377074134` | `D-AAAA-MM-DD-n` (igual a `docs/decisions/decisoes.md`) | — |
| 🗂️ Sessões | 10 | `b4fd0c40-81c0-46bd-b770-d0ed07e839ec` | `sessao:<id>` (igual à fila local) | — |
| 🔧 Ferramentas | 12 | `6407dd9c-9488-4135-bef3-260718ffbd8e` | nome curto (`remotion`, `buffer`…) | — |

Páginas-chave: ep01 `411396974f7381528a7fd3aab53e7084`; personagens: Zé `411396974f738173b94fe1e9e3e0da90`, Tia `411396974f738194b135c420bb4e3207`, Ginja `411396974f73818fae3aef2cbc0fd0e2`, Birra `411396974f73811fa7bcebd7e0017c35`.

## Como atualizar sem duplicar
1. Procurar pela chave: `SELECT url FROM "collection://<id>" WHERE "userDefined:ID" = ?` com `params: ["<ID>"]`.
2. Se existe: `notion-update-page` (`update_properties`) nessa página. Se não existe: `notion-create-pages` com `parent: {type: "data_source_id", ...}` e a propriedade `userDefined:ID` preenchida.
3. Datas: `date:<Propriedade>:start` (AAAA-MM-DD). Relações: lista de IDs de página.
4. Opções de seleção sem vírgulas (o Notion recusa).
5. O campo "Aprovação (queue.json)" dos Episódios só se muda depois de mudar o `content/queue.json` com o OK do João; nunca ao contrário.

Não mexer na página antiga "Casa Criativa Studio – Sistema" (2025).
