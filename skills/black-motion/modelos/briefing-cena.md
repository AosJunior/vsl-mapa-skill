<!-- Modelo do briefing de uma cena: <peça>/sequencia/motion/briefings/<cena>.md. O agente da cena sabe só o que está
     aqui e na _regua.md. O orquestrador troca cada {{…}}, apaga este comentário e confere três coisas antes de abrir o
     agente:
     - cada número da tela está no fatos-verificados.md, na forma exata da tela;
     - cada batida tem a palavra que a dispara e o tempo dela, tirado do briefings/palavras-voz.json;
     - a cena recebe o que a anterior entrega. -->
# Cena «{{cena}}» ({{início}}–{{fim}} s): {{o que a cena mostra, em poucas palavras}}

Arquivo `compositions/{{cena}}.html`, id `{{cena}}`, prefixo `{{px}}-`. A cena já está no `index.html` com
`data-start="{{início real}}" data-duration="{{duração}}"`, e no código `INICIO = {{início no tempo do código}}`. Leia
antes a `briefings/_regua.md`.

## Fala

Início de cada palavra, no tempo do código; `|` marca pausa ou fim de frase.

{{palavra@tempo palavra@tempo … | palavra@tempo … | (próxima cena: palavra@tempo)}}

## Dados

Só estes, do `fatos-verificados.md`, seções {{n}}:
- {{o dado, com o número exato como vai na tela, e o que ele mede}}
- Fonte: «{{fonte · data}}», no print real ou no rodapé. No explicador, ela fica só no print (`referencias/regua-visual.md`, «Explicador: uma ideia por tela»).

**Neutralidade** (só quando houver lados; é decisão do roteiro e não se negocia): {{ex.: terceiros sem retrato e sem
cor; comparação só de tamanho, com as barras separadas na mesma escala}}.

## Ideia

{{Uma ou duas frases: a imagem que a cena constrói, quem é o protagonista de cada momento e por quê.}}

{{Só no gancho, sem mudar: no quadro 0 o título já se lê e algo se move. No Reel da Apple, o briefing que dizia «logo
grande + movimento» saiu sem título no quadro 0 e voltou para correção.}}

## Batidas

Tempo do código; ajuste fino pela fala.

1. **{{início}}–{{fim}}, «{{trecho da fala}}».** {{O que entra, onde e por quê; a palavra que dispara cada mudança.}}
2. **{{…}}, «{{…}}».** {{A mudança de dado e o que na tela a causa: o polegar, o selo, a linha.}}
3. **{{saída}}.** {{Como sai, em `power3.in`; o que entrega à próxima cena.}}

## Roletas

| Nome | Valor | Início | Pousos (de, até) | Ordem | Cor | Observação |
|---|---|---|---|---|---|---|
| `{{px}}-{{nome}}` | `{{1.234.567}}` | {{s}} | {{s}}, {{s}} | esq-dir | `{{#hex}}` | {{nasce na tela (acender) ou já estava parado (arranque)}} |

O registro vai no bloco `{{cena}} ({{px}}-)` do `assets/roletas.js`.

## Layout

- {{Posições principais, dentro de y 250–1430 e x 72–1008.}}
- {{Tamanhos: título, número herói, rótulos.}}

## Recebe e entrega

- **Recebe:** {{o que está na tela quando a cena começa (preto, ou o elemento que a anterior deixou)}}.
- **Entrega:** {{o que fica na tela no fim}}. Nada da cena aparece depois de {{fim}}.

## Conferência mínima no snapshot

`--at {{tempos reais das palavras-gatilho, convertidos com briefings/tempo-real.cjs}}`. Olhe cada quadro. {{O que
conferir nesta cena: um protagonista; texto longe das barras; número travado igual ao dos fatos.}}
