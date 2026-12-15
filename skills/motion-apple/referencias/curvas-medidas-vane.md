# Curvas medidas: referência Vane AI Lab (03/12/2026)

Leia ao escolher curva de entrada de interface, reposicionamento, saída para o corte ou texto que se monta. Fonte:
dois vídeos de produto do @VaneAILab no X (status 2127992134880141770, app «fomo»; status 2126145596306452562, app
«allo»). Cada um tem 4 s a 30 fps e é um mosaico 2 × 3 de loops. Medimos todos os 120 quadros de cada célula: a
diferença entre quadros (energia do movimento) e o centro de elementos isolados por cor.

Limite da medida: 30 fps dá um ponto a cada 33 ms. Abaixo disso não há informação no arquivo.

## O que foi medido

| Movimento | Medida | Curva equivalente |
|---|---|---|
| Mascote que mergulha em arco e assenta («allo») | cauda cai 42 % por quadro (12,8 → 7,6 → 4,4 → 2,6 → 1,3 px): taxa 16/s, pico de velocidade nos 2 primeiros quadros, zero passagem do alvo | `MOLA("ui")`: 0,38 · bounce 0 (taxa 16,5/s) |
| Ícone do logo que abre espaço para a palavra (60 px) | 0,5 → 1 → 1,5 → 2,2 → 4 → 8 → **16** → 9,5 → 5 → 3,3 → 2 px/quadro; 80 % do caminho no quadro 9 de 24 | `REPOSICIONAR` = `cubic-bezier(0.65, 0, 0, 1)` em 0,8 s; erro 1,2 % (`power3.inOut` 3,5 %, `expo.inOut` 4,7 %) |
| Cena que acelera até o corte («fomo») | energia 1 → 2 → 3 → … → 9 → 11 em 13 quadros, corte seco no pico (43) | `power2.in`/`power3.in` de ~0,4 s, cortando **no pico**, sem desacelerar |
| Cena que entra depois do corte | 15 → 9 → 8 → 6 → 5 → 4 → 3: cai ~18 % por quadro (taxa 6–7/s) | `MOLA("camera")` (0,9 · 0, taxa 7/s): já bate |
| Telefone que chega desfocado | desfoque de movimento + foco somem juntos em 8 quadros (0,27 s) enquanto sobe | desfoque como velocidade, em `MOLA("luz", { duracao: 0.4 })` |
| Palavra do logo | letras com desfoque e opacidade, uma a cada 2 quadros (66 ms), cada uma em ~7 quadros (0,23 s); o ícone fica 5 quadros sozinho antes | stagger 0,066 s, `power2.out` 0,23 s na opacidade e no desfoque |
| Frase («Give your … a phone», «follow every move») | uma palavra a cada ~6 quadros (0,2 s), sem mover a linha | stagger por palavra preso à fala (na peça narrada, a palavra entra quando é dita) |
| Contador («202 referred» → 234) | um dígito novo a cada 2–3 quadros, a linha não se mexe | roleta `none`, como já está |
| Fundo e telefone parados | energia nunca vai a 0: ~0,3–1 px por quadro de deriva o tempo todo | `sine.inOut` num sentido só, pela cena inteira |

Ordem de entrada nos dois vídeos: fundo e luz já estão lá → objeto principal (telefone, ícone) → o que é dele
(gráfico em barras da esquerda para a direita, palavra do logo) → o satélite que chega em arco (moeda, mascote),
4 quadros (0,13 s) depois do principal. Uma coisa domina por vez; o satélite entra quando o principal já passou do pico.

## O que muda nas skills

1. **Interface entra em `MOLA("ui")`**, não em `pousar`. Cartão de app, balão, botão, ícone, print: 0,38 · 0. Mais
   rápido e sem passar do alvo. `pousar` (0,15) fica para objeto com peso; `impulso` (0,3) só para golpe.
2. **Reposicionar é `REPOSICIONAR`**, não `power2.inOut`/`power3.inOut`. Quando um bloco já na tela abre espaço ou muda
   de lugar, ele sai parado, arranca tarde e crava. 0,6–0,9 s; se o bloco já está andando, volta para mola com `v0`.
3. **A saída acelera até o corte** e o corte cai no pico da velocidade. Não desacelere antes de cortar.
4. **Nada fica parado de verdade**: deriva lenta em todo plano que dura mais de 1 s.
5. **Desfoque é velocidade**: chegada rápida vem desfocada e foca enquanto desacelera.

```js
tl.fromTo(card, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: MOLA("ui").d, ease: MOLA("ui").ease }, a(3.2));
tl.to(icone, { x: -60, duration: 0.8, ease: REPOSICIONAR }, a(4.1));
```

## Leitura crítica

- **O mosaico é vitrine, não filme.** As células trocam de cena a cada 0,7–1,5 s porque não há voz para acompanhar. Em
  peça falada ou narrada, a fala manda no tempo: copie a curva, não o ritmo de corte.
- **Zero bounce visível.** A energia vem da velocidade, do desfoque e da cauda longa. Nossos presets usam 0,15 e 0,3;
  a referência sugere que em interface o bounce sobra. Não mudamos `pousar` e `impulso` porque foram aprovados em
  05/11; o `ui` é a opção nova.
- **A deriva constante contraria o nosso «quietude → gesto → quietude»** (`regua-visual.md`, Respiro). Lá a quietude
  é de protagonista: um elemento por vez. Dá para manter o respiro e ainda deixar o plano respirando em 0,3–1 px.
- **É estética de lançamento de SaaS** (fundo de luz azul ou verde, UI escura, tipo sem serifa). Serve ao
  `/reel-cd` (inserção de interface). No VOX e no `/vox-mapa`, valem as curvas, não o visual.
- **A medida por energia mistura desfoque, fade e movimento.** As curvas finais saíram só dos elementos isolados por
  cor (mascote e ícone). O resto da tabela é ordem de grandeza.
