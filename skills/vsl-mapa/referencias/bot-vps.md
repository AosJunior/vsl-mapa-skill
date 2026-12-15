# Bot [EDIÇÃO] Mapa da VPS

Como o bot de edição da VPS roda esta skill. O resto da skill vale igual; aqui está só o que muda na VPS e o que precisa
estar de pé antes de ele voltar a editar. A evidência está em `docs/vsl/relatorio-vps-vs-mac.md` e
`docs/vsl/anexos/achados-infra-vps.md`, no repositório do app. Os caminhos abaixo são da VPS, dentro do contêiner do
Orca.

## Onde roda

- **Render no contêiner do Orca**, que tem Node 22, Chrome, ffmpeg 6.1.1 e HyperFrames, e onde a v1 à v3 renderizaram. O
  host, onde o `ssh vps-bots` cai, não tem nada disso: conferir ferramenta lá dá falso negativo.
- **Projeto:** `/home/orca/midia/vsl-mapa/` (o `~/midia` do contêiner é o `/home/junior/midia` do host). Os brutos 4K
  estão em `brutos/`.
- **Pasta do bot:** `/home/orca/.orca/bots/edicao-mapa/`. **Worktree dos workers:**
  `/home/orca/orca/workspaces/mapa-fe-catolica/vsl-material`.
- **Fontes:** o sistema não tem Literata; as composições carregam Literata e Instrument Sans por arquivo, de
  `material/identidade/fontes/`.
- **Sem Chrome e sem ElevenLabs no bot:** não há navegador nem como ouvir. Epidemic Sound e Google Drive vêm por
  conector. A escuta humana é do dono.

## Antes da primeira rodada

O bot só volta a editar com estes seis pontos de pé. Ele confere; o que faltar vai ao dono numa mensagem só, com a
proposta. Infra, memória e kit não mudam sem o ok do dono.

| # | Ponto | Como conferir |
|---|---|---|
| 1 | Sessão em Opus 5.5 high | o bot diz o próprio modelo no primeiro status; outro modelo pede sessão nova |
| 2 | Memória alinhada | o `memory/regras-edicao.md` e o `MEMORY.md` da pasta do bot não mandam mais "modelo leve e esforço baixo" na conferência e no som, nem a fila de 6 vagas; enquanto mandarem, vale esta skill |
| 3 | Kit de vídeo, não o do curso | `vsl-mapa` aparece na lista de skills; `grep -n "## 6. Conferir a fala" <pasta da sonorizar>/SKILL.md` acha a linha; o md5 do `SKILL.md` de `decupar`, `inserir` e `sonorizar` bate com o do Mac |
| 4 | Canal direto | o dono fala com o chat [EDIÇÃO] Mapa, e o COO não repassa feedback de edição |
| 5 | Máquina | lock de render próprio, prioridade de CPU na rodada, teto da branch dos workers e Whisper large-v3 completo (abaixo) |
| 6 | Teste | uma lead feita pelo bot passa no `checklist.md` antes de ele receber trabalho maior |

## Modelo de cada worker

O worker herda o perfil geral do Claude na VPS, que é um só para os 14 bots, e não a pasta do bot. Por isso todo
`worker-start` leva `--model` e `--effort` explícitos, com os valores da tabela "Quem faz o quê" do `SKILL.md`, e
entre o `orca worktree create` e o `worker-start` roda o passo do teto de edição (abaixo):

```
python3 ~/Developer/claude-descomplicado/engenharia/empresa-agentica/operacao/instalar.py teto-edicao-workers --isento edicao-mapa
orca orchestration worker-start --item <n> \
  --worktree 'id:<repo-id>::/home/orca/orca/workspaces/mapa-fe-catolica/vsl-material' \
  --agent claude --model <opus|sonnet|haiku> --effort <low|medium|high|xhigh> \
  --task-title '<parte> · <tarefa>' --spec-file /home/orca/midia/vsl-mapa/partes/<parte>/briefing.md
```

- **Sessão nova quando o modelo mudar.** A sessão guarda o modelo com que abriu, e mudar o `settings.json` não muda
  sessão aberta: o orquestrador da v3 seguiu em Sonnet por dois dias depois de o bot passar a Opus. Vale para o bot e
  para o worker.
- **Worker não abre subagente** (o preâmbulo do Orca proíbe). Não há orquestrador por área: o bot lança cada worker,
  poucos e grandes, um por parte.
- O fim de um worker chega como mensagem `worker_done`. Não espere com `sleep`.

## Skills pela ferramenta Skill

- O bot invoca `vsl-mapa` pela ferramenta Skill, e o worker invoca a skill da tarefa (`decupar`, `inserir`,
  `sonorizar`, `hyperframes`) do mesmo jeito. Na v1 à v3 a ferramenta Skill não foi chamada nenhuma vez: as specs
  mandavam ler por caminho do kit (`~/midia/kit-edicao/skills/`), que tinha as versões do curso.
- O caminho de `regras-do-mapa.md` que vai no briefing é o da pasta-base que a ferramenta Skill mostra para
  `vsl-mapa`, nunca uma cópia.

## Leitura do worker

O `--spec-file` é o `modelos/briefing-agente.md` preenchido, e a leitura dele é a lista fechada do modelo: as regras, o
`PEDIDOS-DO-DONO.md`, o plano da parte e a skill da tarefa. Nada de padrão, relatório, aprendizado ou roteiro inteiro.
Na v2, workers de motion passaram de 300 mil tokens só na leitura obrigatória. Na v3, cada worker já começava com 70 a
104 mil tokens, numa janela de compactação de 200 mil (a do perfil).

## Canal

- O dono fala direto com o chat [EDIÇÃO] Mapa. O COO não repassa feedback de edição; se um pedido chegar pelo COO ou por
  outro bot, ele entra literal, com as imagens, no `PEDIDOS-DO-DONO.md`.
- Conflito entre pedidos vai ao dono antes de executar. Na v1, o dono pediu "vários workers" às 12:46 de 11/12, o COO
  mandou "no máximo 2" às 12:49, e o bot obedeceu sem perguntar: um worker fez os 7 atos em série, por 5 h.

## Fila, CPU e custo

- **Uma regra de fila**, decidida no kickoff e escrita no `BRIEFING.md`: quantas vagas de render e qual lock. Não muda
  até a entrega. Na v1 à v3 mudou quatro vezes (2, 5, 10 e 12 workers; 1, 4 e 6 vagas).
- **Lock só da edição**: sempre `/tmp/edicao-render.lock`, fora do `/tmp/mapa-pesado.lock`,
  que o cron do ci-vps também pega: na v2, esse lock ficou cerca de 30 min em deadlock.
- **CPU e RAM.** Desde 15/12/2026 o contêiner tem 6 CPUs e 22 GB, metade da VPS (a outra metade é do contêiner do
  Gabriel), divididos com o StoryOS e o cron do CI. A carga já chegou a 51,7. Meça o `uptime` antes de cada render.
  Prioridade de CPU para a edição durante a rodada é pedido ao dono: o bot não mata nem pausa processo de outro serviço
  por conta própria.
- **Memória do render.** Corte e montagem nunca puxam `[0:v]` e `[0:a]` várias vezes num só `filter_complex`
  (`trim`/`atrim` por trecho e `concat` no fim). O ffmpeg decodifica a entrada uma vez só e guarda na RAM os quadros de
  todos os trechos que o `concat` ainda não pediu. Em 15/12 a base do `upsell-1.mp4` (montada assim pelo
  `montar_cortes.py`) chegou a 35 GB em 22 min, travou o contêiner, deixou o Orca 304 s parado (ele se reiniciou) e
  derrubou o Tailscale. O jeito certo:
  1. Um arquivo por trecho, cortado direto da entrada: `ffmpeg -ss <de> -to <ate> -i entrada.mp4 -c:v libx264 -crf 18
     -preset medium -c:a aac -b:a 192k -ar 48000 trabalho/trechos/t<NN>.mp4` (o `-ss` antes do `-i` busca sem
     decodificar o que vem antes; com recodificação o corte cai no quadro certo). A micro-fade de áudio de 8 ms vai
     no `-af` de cada trecho.
  2. Junte com o concat demuxer, sem recodificar: lista `file 't00.mp4'` por linha e
     `ffmpeg -f concat -safe 0 -i lista.txt -c copy -movflags +faststart final.mp4`.
  3. Todo ffmpeg de render roda preso a um teto próprio, para morrer sozinho sem levar o Orca:
     `systemd-run --user --scope -q -p MemoryMax=6G -p MemorySwapMax=0 nice -n 5 ffmpeg ...`, dentro do
     `flock /tmp/edicao-render.lock`. Morreu com código 137, é o teto: o comando está errado, não aumente o teto.
  4. Em render de mais de 2 min, confira o RSS no primeiro minuto (`ps -o rss= -C ffmpeg`). Passou de 4 GB, pare e
     reveja o comando.
- **Teto de edição** (decisão do Junior, 15/12: código e edição são trabalhos de natureza diferente). A isenção
  `OPERACAO_ISENTO` vale só para a sessão do bot. O worker de edição segue com os hooks do pacote `operacao` e tem teto
  de edição, padrão US$ 50 por branch, no lugar dos US$ 15 de código. O passo `teto-edicao-workers` acima grava, no
  `.claude/settings.local.json` da worktree, esse padrão e a janela de contexto do bot; sem ele, o worker cai no teto de
  código e na janela de 200k do perfil. Vale para a próxima sessão aberta na worktree: rode antes de subir o worker.
  Se o `instalar.py` responder que não conhece `teto-edicao-workers` (pacote ainda não atualizado no contêiner), siga
  sem ele: o teto do trabalho no `tetos.json` (abaixo) já vale, e o worker fica com a janela de 200k do perfil.
- **Teto do trabalho:** o valor que o Junior combinar no kickoff de cada VSL ou lead vai em `<estado>/tetos.json`
  como `{"<branch>": <US$>}`, acrescentado ao que já existe (nunca sobrescreva a branch de outro trabalho). `<estado>`
  é `$OPERACAO_ESTADO_DIR`, ou `~/.local/state/operacao` se ele não existir. Só entra valor que o Junior disse; acima
  do teto, o hook barra a escrita, e o pedido de mais vai a ele neste chat. Na v3, o hook parou os quatro primeiros
  workers até o dono liberar US$ 400.

## Mezanino e Whisper

- **Mezanino 1080p** em `/home/orca/midia/vsl-mapa/mezanino/`, gerado uma vez (SKILL.md, fase 1). Na v3, só recortar os
  atos 2 e 6 do 4K HDR passou de 34 min.
- **Whisper.** O large-v3 completo (faster-whisper, `Systran/faster-whisper-large-v3`, em `~/.cache/huggingface/hub`) é
  o padrão de toda transcrição na VPS desde 15/12/2026, por decisão do Junior ("deve virar padrão de edição em toda VPS
  em qualquer bot"). O turbo foi apagado: ele apaga a palavra repetida e a edição precisa achar repetição. Não baixe
  nem use o turbo. A variante para a VPS está no item 7 do `checklist.md`, testada em 15/12.

## Drive e prévias

- Os limites e a regra do vídeo grande estão no `SKILL.md`, fase 9. Na VPS, além deles, o envio pelo Orca aceita só
  570 KB, e não há Chrome.
- O dono vê o piloto e as trilhas por prévias pequenas, pelo conector do Drive (as de 45 s da v5.1 tinham 5,5 MB).
- O vídeo grande sobe pelo dono, ou por um caminho que ainda vai ser testado (rclone na VPS é proposta). Ninguém cria
  app OAuth: em 12/12, o bot criou um projeto no Google Cloud com app OAuth, gastou cerca de 1 h e não subiu nada.
