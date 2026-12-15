# O `roteiro.json`

O `roteiro.json` fica na raiz da peça. É o texto do vídeo, um bloco por cena, e é o que o `narrar.py` lê para narrar,
conferir e alinhar. Escreva no passo 2 e só narre depois que a pessoa aprovar.

## Formato

```json
{
  "voz": "",
  "modelo": "eleven_v4",
  "velocidade": 1.25,
  "geracao": "inteira",
  "blocos": [
    {"cena": "gancho", "fala": "...", "texto": "...", "tela": "..."}
  ]
}
```

| Campo | O que é |
|---|---|
| `voz` | O `voice_id` do narrador que a pessoa escolheu nas amostras (passo 3). Fica vazio até lá. |
| `modelo` | `eleven_v4`, o mais novo e expressivo, e o aprovado com o Victor Power. |
| `velocidade` | De 1,2 a 1,3, padrão 1,25. O eleven_v4 não tem ajuste de velocidade; o script acelera depois, sem mudar o tom. |
| `geracao` | `inteira` (padrão): cada take é o roteiro inteiro numa geração só, cortado nos blocos depois, e a voz fica igual do começo ao fim. `blocos` gera um bloco por vez e a voz varia entre eles: só como saída de emergência. |
| `take` | Opcional, na raiz, depois do `conferir`: o take que entra no vídeo todo (1, 2…). Sem ele, vale o primeiro. |
| `blocos` | Um por cena, na ordem do vídeo. |
| `cena` | Nome curto, minúsculo, sem acento nem espaço (`gancho`, `mapa`, `cta`). Vira `compositions/<cena>.html`, `eventos/<cena>.json` e o bloco da cena em `assets/roletas.js`. |
| `fala` | O que o narrador lê: marcas de emoção e números e siglas por extenso. O `conferir` compara cada take com ela, e o `alinhar` acha nela o tempo de cada palavra. |
| `texto` | As mesmas palavras como a legenda mostra, com algarismos, siglas e pontuação. As palavras do `palavras-voz.json`, que a legenda e as cenas usam, saem dele. |
| `tela` | O que aparece, com a palavra-gatilho entre «». O script ignora; serve para a pessoa aprovar e para o briefing da cena. |
| `take` (no bloco) | Opcional: fixa outro take só nesse bloco. Evite: a voz desse bloco vai soar diferente. |

## A `fala`

- **Marca de emoção** em inglês, entre colchetes, no começo de cada frase que muda de tom: `[excited]`, `[serious]`,
  `[curious]`, `[dramatic]`, `[calm]`, `[confident]`, `[mischievously]`. Pelo menos uma por bloco. A lista completa está
  em `referencias/narracao-elevenlabs.md`.
- **Número por extenso**, do jeito que se fala: `mil novecentos e oitenta e nove`, `três vírgula quatro milhões`,
  `sessenta por cento`.
- **Sigla soletrada**, letra por letra: `í-bê-gê-é`.
- **Ênfase** pela marca de emoção da frase, com a fala em minúsculas. Maiúscula de ênfase não é recomendada: no
  gancho «DUZENTOS E OITENTA E OITO MILHÕES», ela deu problema.
- **Nome que a voz erra nas amostras**: na `fala`, escreva como ele soa; no `texto`, a grafia certa.
- **Pausa** é vírgula, ponto ou bloco novo. Reticências ficam de fora: nelas a voz repete palavra.
- Frases curtas, uma ideia por frase.

## O `texto`

- As mesmas palavras da `fala`, na mesma ordem. Muda só a forma dos números e das siglas, e as marcas de emoção ficam
  de fora.
- O número do `texto` se lê exatamente como a `fala` diz, porque o `alinhar` casa cada palavra do `texto` com a da
  `fala` para dar o tempo dela:

  | `fala` | `texto` |
  |---|---|
  | três vírgula quatro milhões | 3,4 milhões |
  | um milhão e duzentos mil | 1.200.000 |
  | mil novecentos e oitenta e nove | 1989 |
  | sessenta por cento | 60% |
  | í-bê-gê-é | IBGE |

- Ponto no milhar e vírgula decimal (1.234.567; 51,79%).
- Todo número sai do `fatos-verificados.md`. Na fala, use o arredondamento que protege a frase («mais de 4 milhões»,
  «quase 60%»); o número exato vai na tela.

## A ordem do explicador

Quando o vídeo explica um estudo, um teste ou um mecanismo, os blocos seguem esta ordem:

| # | Bloco | O que faz |
|---|---|---|
| 1 | Gancho | A pergunta ou a quebra, em até 3 s. |
| 2 | O teste | O que fizeram e as regras, só o necessário para o resultado pesar. Uma ideia por tela. |
| 3 | O resultado | O que aconteceu, sem nenhuma categoria que o vídeo ainda não apresentou. |
| 4 | Segundo gancho | A virada que reabre a curiosidade («Mas foi em outro desafio que tudo ficou interessante»), por volta de um terço do vídeo. |
| 5 | Por quê | A explicação, atribuída a quem fez o estudo. |
| 6 | O conceito, como virada | A definição, os tipos, o que reenquadra o resultado («E o detalhe: o Claude é uma IA que pensa antes»). |
| 7 | Tese | A conclusão, retomando o conceito. |
| 8 | Pergunta | A que o público responde nos comentários. |
| 9 | CTA | O texto da pessoa, intacto. |

- **O conceito não abre o vídeo.** No começo, a definição é aula: o público ainda não tem motivo para querer saber.
  Depois do resultado, ela responde a uma curiosidade que o próprio vídeo criou. No Reel da Apple, a ordem invertida
  segurou muito mais gente que a postada antes (`referencias/licoes.md`, item 44).
- **O teste vem antes do resultado.** Sem entender as regras, o resultado não pesa (item 45).
- **O primeiro teste começa logo depois do gancho.** No Reel da Apple, ele começa em 5,7 s, e o primeiro resultado
  sai antes de 20 s. Se o teste só começa depois de 10 s, a ordem está errada.
- **Sinal de ordem errada:** «ficou mais interessante o final do que o começo». Traga a parte interessante para a
  frente e leve a explicação para depois dela.
- **Ao mudar a ordem, reescreva o que dependia do bloco que mudou de lugar.** O resultado sai neutro: «as IAs», em
  branco, em vez de «as que respondem direto» e «as que pensam antes» com a cor de cada lado. O bloco que mudou de
  lugar ganha uma ponte («E o detalhe:»), e a tese ecoa o conceito («mesmo as que pensam antes»). Os blocos que não
  mudaram continuam com o texto intacto, e a voz deles cai no lugar pelo `ancorar.py` (SKILL.md, «Nova versão com
  outra ordem»).

## O roteiro inteiro

- **Gancho**: o bloco 1 diz a frase forte nos 3 primeiros segundos (o número ou a quebra), e a `tela` dele descreve o
  quadro 0: título que já se lê e algo que se move.
- **CTA** no último bloco, com o texto da pessoa intacto. Ajuste de concordância só com o sim dela.
- **Neutro** quando o assunto tem lados: os dois com o mesmo tempo de fala, e cada explicação atribuída a quem a deu.
- **Duração**: as palavras do `texto` divididas por 3 dão os segundos de vídeo, já com a velocidade 1,25 e os
  respiros. Cada take é o roteiro inteiro e gasta em crédito todos os caracteres da `fala`: uns 1.600 num roteiro de
  70 s.

## Exemplo

Os números são inventados. Num roteiro de verdade, cada número sai do `fatos-verificados.md`.

```json
{
  "voz": "",
  "modelo": "eleven_v4",
  "velocidade": 1.25,
  "geracao": "inteira",
  "take": 1,
  "blocos": [
    {
      "cena": "gancho",
      "fala": "[excited] Uma padaria de bairro vendeu um milhão e duzentos mil pães no ano passado! [mischievously] Só que, em dois mil e vinte, ela quase fechou.",
      "texto": "Uma padaria de bairro vendeu 1.200.000 pães no ano passado! Só que, em 2020, ela quase fechou.",
      "tela": "Quadro 0: título «1.200.000 PÃES» já legível, com o número girando em roleta. Em «fechou», a vitrine apaga e sobra a porta de aço."
    },
    {
      "cena": "mudanca",
      "fala": "[curious] O que mudou? [confident] Ela passou a vender pelo celular. [serious] Hoje, quarenta e dois por cento dos pedidos chegam por mensagem.",
      "texto": "O que mudou? Ela passou a vender pelo celular. Hoje, 42% dos pedidos chegam por mensagem.",
      "tela": "Em «celular», um celular entra da direita com a conversa aberta. Em «42%», a roleta trava o número e a fatia dos pedidos acende."
    },
    {
      "cena": "cta",
      "fala": "[excited] Comente pão, que eu te mando o passo a passo que ela usou.",
      "texto": "Comente pão, que eu te mando o passo a passo que ela usou.",
      "tela": "Em «Comente», o teclado digita PÃO na barra de comentário e o botão de enviar acende."
    }
  ]
}
```

## Para a pessoa aprovar

Mande uma tabela, sem JSON, e a duração estimada:

| Bloco | O que a voz diz | O que aparece |
|---|---|---|
| gancho | Uma padaria de bairro vendeu 1.200.000 pães no ano passado! Só que, em 2020, ela quase fechou. | Título «1.200.000 PÃES» desde o primeiro quadro, o número girando; em «fechou», a vitrine apaga. |
