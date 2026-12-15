# Roleta: guia do motor

Todo número que aparece no vídeo gira na roleta.
- **Giro:** cada dígito é um rolo de caça-níquel. Ele troca em passos rápidos, com flicker, e perde força até travar
  no seu pouso.
- **Trava:** estalo em y, flash branco e halo na cor do número. Nunca escala.
- **Número inteiro:** pisca como placar enquanto gira e estabiliza na última trava, com um pulso de luz.

| Arquivo (no projeto motion) | Papel |
|---|---|
| `assets/roleta.js` | o motor (`window.ROLETA`), compartilhado por todas as cenas; ninguém edita |
| `assets/roletas.js` | o registro dos números (`window.ROLETAS`), um bloco por cena |
| `briefings/roleta-ticks.cjs` | os eventos de som de todo número registrado, no tempo real |
| `briefings/tempo-real.cjs` | tempo do código → tempo real, para o `--at` do snapshot |

Os três `.js` carregam no `<head>` do `index.html`, nesta ordem: `voz.js`, `roleta.js` e `roletas.js`. O gancho do
esqueleto (`compositions/gancho.html`, roletas `gc-a` e `gc-b`) é o exemplo que funciona: abra antes de começar.

## 1. Registrar o número

O número vai no `assets/roletas.js`, dentro do bloco da sua cena, com o prefixo da cena no nome. Várias cenas editam
esse arquivo ao mesmo tempo: mexa só no seu bloco e sempre com Edit, sem reescrever o arquivo inteiro.

```js
// ---------- mapa (mp-) ----------
Object.assign(window.ROLETAS, {
  "mp-total": {
    valor: "1.234.567",               // número final, com a pontuação (o formato vem daqui)
    inicio: 30.1,                     // começo do giro, no tempo do código
    pousos: { de: 31.2, ate: 31.5 },  // primeira e última trava, no tempo do código
    ordem: "esq-dir",                 // ou "dir-esq", ou lista de índices (0 = o dígito da esquerda)
    cor: "#ffd60a",                   // cor do número na trava, em hex
    semente: 1234567,                 // número fixo; outra semente = outra sequência
    acender: 0.5,                     // número que nasce na tela: acende como neon
  },
});
```

- **Tempos.** São do tempo do código: o do `briefings/palavras-voz.json`, o mesmo que a cena passa ao `a()`. A cena
  converte com o `a()`, e o som, com o `VOZ.w`. Tempo real escrito aqui seria convertido duas vezes.
- **`pousos`.**
  - `{de, ate}` prende a primeira e a última trava às palavras e espaça as do meio por igual no tempo real. É a forma
    da cascata.
  - Uma lista, com um instante por dígito na ordem de trava, prende cada dígito à sua palavra. Serve quando um dígito
    cai numa sílaba: o «3» no «três», o «7» no «sete».
- **Número que nasce na tela:** fica sem `arranque`, e `acender: 0.5` faz o neon falhar antes de firmar. Antes do
  `inicio`, ele fica apagado.
- **Número que já estava parado e volta a girar:** `arranque: 0.06`, para ganhar velocidade a partir do repouso.
- **`cor`.** É a cor do número na trava. O dígito trava nela e, depois de assentar (0,45 s), herda a cor do elemento,
  que a cena controla.
- **Números lado a lado** levam o mesmo início, as mesmas travas e a mesma física, para ficarem no mesmo plano, e
  sementes diferentes. Com a mesma semente, os rolos mostram a mesma sequência girando e parecem empate.
- **Ajustes** (os padrões estão em `ROLETA.PADRAO`):
  - `solto`: opacidade do dígito girando (0,76). Número branco pede ~0,6, para a trava ter contraste.
  - `piscaPlacar`: 0,5 num número secundário, para ele não competir com o herói.
  - `pulso: false`: sem o pulso final.
  - Física e flicker: `freio`, `vMax`, `vFim`, `emOrdem`, `deslize`, `piscaTroca`.
- **Registro limpo.** Registre só o que a cena anima e apague o que sair: o som sai de tudo o que está registrado.

## 2. Usar na cena

O elemento hospedeiro define fonte, tamanho e cor, e a altura dele é igual ao `line-height`:

```css
#mp-num { position: absolute; left: 0; right: 0; top: 400px; height: 170px; display: flex; justify-content: center;
  color: #ffd60a; font: 900 170px/170px "Inter"; letter-spacing: -0.02em; }
#mp-num .rl-sep[data-c="."] { height: 170px; width: 0.24em; text-align: center; }  /* ponto estreito */
```

No script, com o `a()` da `_regua.md`:

```js
const num = $("#mp-num");
ROLETA.montar(num, ROLETAS["mp-total"]);                  // cria os dígitos dentro do elemento (apaga o conteúdo)
const r = ROLETA.animar(tl, num, ROLETAS["mp-total"], a); // põe o motor do giro na timeline da cena
tl.fromTo("#mp-brilho", { x: -320 }, { x: 1140, duration: 0.65, ease: "power2.inOut" }, r.ultima + 0.02);
```

`animar` devolve `{inicio, travas, ultima, fim}` no tempo local da cena. Encaixe nele o que vem depois do pouso, como o
brilho.

Regras do motor:
- **Montagem.** `montar` e `animar` rodam na montagem da timeline, antes do `window.__timelines[...] = tl`, sempre
  com o `a()` da cena. Sem ele, a tela sai fora da voz.
- **Só o hospedeiro se anima** (`autoAlpha`, `y`, `color`). Cada giro é um tween motor que redesenha o número inteiro
  a cada quadro, e um tween dentro do número (`.rl-num`, `.rl-cel`, `.rl-dig`, `.rl-rastro`, `.rl-sep`) briga com ele.
- **Um giro por vez** no mesmo elemento. O próximo começa depois da `ultima` + 0,75 s; antes disso, corta o pulso.
  - Para trocar de valor, chame `animar` de novo no mesmo elemento, com um número do mesmo formato. O giro parte do
    valor anterior.
  - Outro formato (outra quantidade de dígitos) pede outro elemento.
- **Tempo de giro:** pelo menos 0,6 s entre o `inicio` e a primeira trava. Com 0,3 s, o rolo dá 5 ou 6 trocas e não se
  lê como roleta.
- **Espaço.** O flash e o halo vazam do dígito de propósito. Deixe uns 40 px livres em volta e nenhum contêiner com
  `overflow: hidden` mais baixo que o `line-height`.

## 3. Armadilhas que já apareceram

- **Número errado nítido no primeiro quadro.** Antes da primeira troca, o dígito ficava parado e limpo, e o quadro 0
  mostrava um número errado legível. O motor agora nasce girando; confira mesmo assim o quadro do `inicio`.
- **Cascata embolada.** Com `pousos` em lista, a narração nova espremeu quatro travas em 57 ms. Em cascata, use
  `{de, ate}`.
- **Cor da cena atrasada.** A cor que a cena anima no hospedeiro chegava depois das travas, e os dígitos nasciam na cor
  antiga. Por isso o dígito trava na `cor` da configuração: ponha nela a cor da trava.
- **Azul que vira ciano.** `brightness()` em azul satura o verde. Durante as travas, o hospedeiro fica sem
  `brightness` e sem `saturate`: o flash da trava já é luz branca somada.
- **Pontuação.** Os pontos apagam com os dígitos e acendem quando os vizinhos travam. Para estreitar só o ponto, use
  `.rl-sep[data-c="."]`; um `.rl-sep` solto espreme também o `%` e a vírgula.
- **Som fora da tela.** Converter os tiques um a um com o `VOZ.w` deforma a desaceleração. O som sai do
  `roleta-ticks.cjs` (ou de `ROLETA.tiques(cfg, VOZ.w)`), da mesma agenda que a tela desenha.
- **Número declarado na cena.** O que não está no `roletas.js` não ganha som.
- **Flicker forte demais** apaga o número inteiro várias vezes por segundo e vira estroboscópio.
- **`check`.** O `line_unread` nos dígitos é falso positivo. A janela do rolo e a cópia de luz saem marcadas pelo
  motor e ficam fora das auditorias.

## 4. Conferir com snapshot

1. Pegue os tempos reais. `node briefings/roleta-ticks.cjs --travas <nome>` dá as travas e a última;
   `node briefings/tempo-real.cjs <inicio>` dá o começo do giro.
2. Tire quadros só da faixa do número, a cada 0,03 s, em três trechos: em volta do início, da primeira trava e da
   última trava. Tire mais um quadro 0,8 s depois da última.

   ```
   npx hyperframes snapshot --at 30.6,30.63,30.66,… --zoom "0,370,1080,240" --zoom-scale 1 --no-end
   ```

   `--zoom "x,y,largura,altura"` recorta de 30 px acima a 40 px abaixo do número. A pasta ganha um
   `contact-sheet.jpg` com todos os recortes; leia a folha e os PNGs.
3. Confira o que precisa aparecer:
   - **no quadro do `inicio`:** o número já girando, apagado e com dígitos deslocados;
   - **durante o giro:** dígitos soltos escuros e macios, flicker de quadro a quadro, pontos apagados;
   - **em cada trava:** flash branco com halo na `cor`, que assenta em ~0,15 s; o dígito travado claramente mais aceso
     que os soltos;
   - **na última trava:** o pulso no número inteiro;
   - **na `ultima` + 0,8 s:** o número final limpo, nítido, sem halo e igual ao do `fatos-verificados.md`;
   - **sempre:** nada vazando da zona da cena e nada por cima de outro texto.

Pronto quando os quadros mostram isso em todas as roletas da cena e o `check` não tem erro do seu arquivo.

## 5. Som

O `efeitos.py` roda `node briefings/roleta-ticks.cjs` na raiz do projeto motion. A saída é JSON no stdout: uma lista,
em ordem de tempo, de `{roleta, t, tipo, digito}`.
- `t`: segundos no tempo real do vídeo, com 3 casas.
- `tipo`: `tique` (troca que não trava), `trava` (uma por dígito) ou `ultima` (no mesmo instante da trava do último
  dígito).
- `digito`: posição no número, 0 = a da esquerda, sem contar a pontuação.

A contagem por roleta vai para o stderr. Uma configuração quebrada aparece lá, e as outras saem mesmo assim, com
código de saída 2.
