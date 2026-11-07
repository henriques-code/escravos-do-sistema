# Backup e recuperação — Escravos do Sistema

## O que está onde
| Tipo | Onde vive | Protegido por |
|---|---|---|
| Código, configuração, documentação, imagens de render (`public/personagens`, `public/cenarios`) | Git → GitHub `henriques-code/escravos-do-sistema` (privado) | histórico Git + backup local |
| Áudio dos episódios (`public/audio/`) | só no disco (fora do Git desde 07/11/2026) | backup local |
| Capas e referências (`content/canal/*.png/webp`, `content/personagens/referencias/`) | só no disco | backup local |
| Renders oficiais (`out/<id>.mp4` dos episódios da fila e do arquivo) | só no disco | backup local |
| Laboratório de vozes (scripts `.py`, `refs/`, `saidas/`) | `C:\Users\Joaop\CasaCriativa-Vozes\tts-lab` | backup local |
| Documentos da série | `C:\Users\Joaop\Documents\Casa Criativa animação` | backup local |
| `.env` (chaves) | só no disco | **nunca** entra no Git nem no backup; guardar à parte num gestor de passwords |

Os previews em `out/` não entram no backup: refazem-se com `npm run render`.

## Comandos
```bash
npm run backup
```
Copia só o que é novo ou mudou para `C:\Users\Joaop\Backups\EscravosDoSistema\atual\`. A versão anterior de cada ficheiro alterado vai para `versoes\<data>\`. Nunca apaga nada e escreve um manifesto com SHA-256 em `manifestos\`.

```bash
npm run backup:verify
```
Confirma que todos os ficheiros do último manifesto estão no backup e iguais (SHA-256).

```bash
node .claude/scripts/backup.mjs restore projeto/public/audio
```
Copia do backup para uma pasta **nova** (`C:\Users\Joaop\Backups\Restauro-<data>\…`). Nunca escreve por cima dos originais: depois copia-se à mão o que for preciso.

O arranque de cada sessão avisa se o último backup tem mais de 3 dias.

## Recuperar
- **Um ficheiro de código antigo:** `git log -- <ficheiro>` e `git show <commit>:<ficheiro>`.
- **Um ficheiro de dados antes de uma alteração:** `backups/<data>/` no projeto (cópias com o motivo no nome).
- **O áudio num PC novo:** clonar o repositório, `npm install`, depois `restore projeto/public/audio` e copiar a pasta para `public/audio`.
- **Uma versão anterior de um media:** procurar em `Backups\EscravosDoSistema\versoes\<data>\`.

## Cópia fora do PC: pen (decisão do João, 07/11/2026)
1. Ligar a pen e ver a letra da unidade no Explorador (por exemplo `E:`).
2. `npm run backup` (garante que o backup local está atualizado).
3. `npm run backup:pen -- E:`: copia `atual\`, `versoes\` e `manifestos\` para `E:\EscravosDoSistema-backup`, só o que falta ou mudou, e **verifica o SHA-256 de cada ficheiro na própria pen**. Nunca apaga nada na pen.
4. Só desligar a pen depois de aparecer `OK: … ficheiros íntegros na pen`, e usar "Ejetar" no Windows.

Recomendado: fazer isto uma vez por semana e depois de cada episódio novo. O backup ocupa cerca de 400 MB.
