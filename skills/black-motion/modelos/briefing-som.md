<!-- Modelo do briefing de som: <peça>/sequencia/som/briefing-som.md. É um briefing só para os agentes de som: o Som
     do piloto no passo 5, que segue como Trilha; os Efeitos no passo 8; e a Mixagem no passo 9. Cada agente recebe
     este arquivo e a linha da tarefa dele. O orquestrador troca cada {{…}} e apaga este comentário. Antes de abrir os
     agentes, ele confere três coisas:
     - a narração aprovada e o palavras-voz.json validado estão no projeto motion;
     - cada revelação tem o tempo real e a palavra;
     - a frase do que a trilha conta foi escrita no passo 1. -->
# Som de «{{título}}»: briefing comum

## O pedido, nas palavras da pessoa

> «{{o que a pessoa disse sobre o som, com a data}}»

- Aprovou: {{…}}.
- Reprovou: {{…}}.

## A peça

- **Pasta:** `{{peça}}/` (o mapa está no `README.md`).
- **Vídeo:** Reel 9:16, 100 % motion sobre a narração aprovada: {{narrador}}, {{modelo}} a {{velocidade}}×, em
  `sequencia/motion/narracao.wav` ({{duração}} s).
- **Trilha:** «{{título}}», de {{autor}} ({{fonte}}, {{licença}}), em `{{arquivo, ou como baixar}}`. O que ela
  conta neste vídeo: {{a frase do passo 1}}.
- **Cenas no tempo real** (do `index.html`): {{cena início–fim · …}}.
- **Viradas:** {{t · …}}. São os fins de bloco do `brutos/narracao/narracao-blocos.json` em que a cena troca.
- **Revelações**, com mergulho da trilha e golpe: {{t «palavra» · …}}.

## Tempo

- O som trabalha em tempo real. As palavras, com o tempo real de cada uma, estão em
  `sequencia/motion/briefings/palavras-voz.json`.
- Num evento, use `"t"` para o tempo do código, o mesmo que a cena passa ao `a()`; o `efeitos.py` converte. Use
  `"t_real"` para o tempo do vídeo. `node sequencia/motion/briefings/tempo-real.cjs <t>` mostra a conversão.

## Quem faz o quê

| Agente | Tarefa | Escreve em |
|---|---|---|
| Trilha (no passo 5, Som do piloto) | edita a música no compasso, com o `--grade` e a planta; preenche a `trilha` do `mix.json`, com as revelações | `sequencia/som/trilha/`; o `mix.json` até o passo 9 |
| Efeitos | baixa os sons da paleta; escreve um `eventos/<cena>.json` por cena, a partir das batidas que os agentes de cena devolveram; roda o `efeitos.py` | `sequencia/som/eventos/`, `sequencia/som/sons/` e `sequencia/som/paleta.json` (só se a paleta mudar) |
| Mixagem | mixa a entrega, só com trilha, e faz as medidas | o `mix.json` a partir do passo 9; `sequencia/exports/` |

- Ninguém do som edita `sequencia/motion/`.
- Precisa mudar um arquivo de outro dono? Peça a ele por SendMessage: {{endereços}}.
- Só a Mixagem mixa o vídeo inteiro. A prévia de um pedaço (`--trecho`) qualquer um faz; ela sai em
  `sequencia/previas/`.

## Leia antes

- `{{pasta desta skill}}/referencias/som.md`: a régua, a paleta com os IDs e as medidas.
- O `--help` do script que você usa: ele traz o formato do arquivo que o script lê.
- `{{peça}}/briefing.md` e `{{peça}}/roteiro.json`.
- Efeitos: também as batidas de cada cena e os `compositions/<cena>.html`.

## A régua

O detalhe está no `som.md`.

- **A voz manda:** ela recebe só passa-altas e compressor suave.
- **Trilha:**
  - −20 LU sob a fala, com nivelador;
  - −7 a −9 nos respiros, nas viradas e no fim;
  - mergulho antes de cada revelação;
  - edição no compasso.
- **Efeitos:**
  - sons prontos, usados como estão, cada um com o motivo na imagem;
  - a roleta é a roda de prêmios curta, que soa sozinha só no número principal de cada cena (`"principal": true` no
    `eventos/<cena>.json`); datas, páginas e o CTA giram mudos;
  - swoosh só nas viradas e em até 3 câmeras;
  - nada repetido a menos de 2 s;
  - uns 40 a 50 efeitos à mão a cada 90 s.
- **Entrega:** um arquivo só, `<slug>.mp4`, com voz, trilha e efeitos. Não mixe versão sem trilha: nenhuma medida
  precisa dela.

## Comandos

```
uv run "{{pasta desta skill}}/scripts/montar_trilha.py" "{{peça}}/sequencia/som/trilha/planta.json" --grade
uv run "{{pasta desta skill}}/scripts/montar_trilha.py" "{{peça}}/sequencia/som/trilha/planta.json"
uv run "{{pasta desta skill}}/scripts/sons.py" --baixar "<link>" "{{peça}}/sequencia/som/sons/<arquivo da paleta>"
uv run "{{pasta desta skill}}/scripts/efeitos.py" "{{peça}}"
uv run "{{pasta desta skill}}/scripts/mixar.py" "{{peça}}/sequencia/som/mix.json"
uv run "{{pasta desta skill}}/scripts/mixar.py" "{{peça}}/sequencia/som/mix.json" --trecho <início> <fim>
uv run "{{pasta desta skill}}/scripts/medir.py" "<entrega>" --voz "{{peça}}/sequencia/motion/narracao.wav"
uv run "{{pasta desta skill}}/scripts/ganho_voz.py" "<entrega>" --voz "{{peça}}/sequencia/motion/narracao.wav"
uv run "{{pasta desta skill}}/scripts/ouvir.py" "<entrega>" --base "{{peça}}/sequencia/motion/narracao.wav" --de MM:SS --ate MM:SS
```

## Regras

- **Sons só prontos:**
  - do Epidemic Sound, pelo conector. Carregue o `SearchSoundEffects`, o `DownloadSoundEffect`, o
    `SearchRecordings` e o `DownloadRecording` com o ToolSearch;
  - ou da pasta da pessoa, com a licença anotada.
- **Som novo:** anote o título e o ID; vão para o `creditos.md`.
- **Mudanças em lote:** junte os ajustes e mixe uma vez.
- **Chave:** o arquivo de chave você não abre nem copia.
- **Limites:** você não commita, não fala com a pessoa, não abre arquivo para ela e não renderiza o vídeo.

## Devolva

Em até {{N}} linhas, sem colar código:

- **Trilha:** os trechos e as emendas da planta, o caminho da trilha editada e as revelações.
- **Efeitos:**
  - os efeitos à mão, no total e por cena;
  - o que o `efeitos.py` tirou e o pico da soma;
  - os sons novos, com título e ID.
- **Mixagem:** as medidas da entrega, com os números, e o caminho.

Esforço: high; na Mixagem, medium. Teto: uns {{N}} turnos.
