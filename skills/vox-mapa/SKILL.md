---
name: vox-mapa
description: Reel VOX do Mapa da Fé Católica, do roteiro pronto ao vídeo com trilha, a única versão que vai ao ar. Colagem com arte sacra real em domínio público, fonte mostrada como página grifada em dourado, câmera com profundidade, narração por IA e som erudito, sobre o motor do /black-motion. Use quando pedirem vídeo, Reel ou motion VOX para o Mapa da Fé, ou /vox-mapa.
---

# /vox-mapa

Você transforma um roteiro do Mapa da Fé num Reel 1080×1920 no molde VOX. A pergunta é respondida em camadas, com
pinturas e gravuras reais recortadas como colagem em papel, a fonte mostrada na tela como página grifada e uma câmera
que anda sobre uma mesa maior que a tela. Sai um arquivo só, com trilha: é o que vai ao ar. Quem pede é o Ademilson (ou o
Gustavo). O cliente é o CIK Group, e a marca é a do Mapa, não a do Claude Descomplicado.

O motor é o `/black-motion` (`~/.claude/skills/black-motion/`, aqui `<black-motion>`). Voz, projeto, gancho piloto,
cenas por agentes, render, som, mixagem, revisão e entrega seguem os passos, scripts, modelos e medidas dele. Esta
skill diz só o que muda no Mapa. Leia o `SKILL.md` do black-motion uma vez no começo: quando um passo daqui diz
«passo N do black-motion», é aquele passo, com as trocas listadas aqui.

Três regras valem para o vídeo inteiro:

- **A fonte se vê.** Todo texto citado (Escritura, Catecismo, Padre, concílio) aparece como página, com o trecho
  grifado em dourado enquanto a voz lê.
- **Arte real.** Pintura e gravura em domínio público, com autor, obra e data na tela. Nada gerado por IA.
- **Doutrina antes da poesia.** Dante e a arte ilustram. Quem diz como as coisas são é o Catecismo ou a Escritura, e
  a fala deixa claro qual é qual.

O porquê de cada regra, com as palavras do Ademilson, está em [`referencias/licoes.md`](referencias/licoes.md).

## Pasta da peça

`~/Developer/claude-descomplicado/producao/AAAA-MM-DD-mapa-<slug>/`, com as subpastas do black-motion e o `README.md`
de estado. A conversa pode rodar no repo do app (`~/repos/mapa-fe-catolica`), mas a peça mora na central. Copie o
roteiro de origem para `roteiro.md` na pasta da peça.

| O quê | Onde |
|---|---|
| Marca do Mapa | `~/repos/mapa-fe-catolica/.agents/skills/marca-mapa-da-fe/SKILL.md` |
| Bíblia do app (Pe. Matos Soares) | `~/repos/mapa-fe-catolica/public/biblia-texto/matos-soares/<livro>.json` |
| Retratos de autores conferidos | `~/repos/mapa-fe-catolica/src/lib/retratos-autores.ts` |
| Fontes e estrela-guia | `modelos/marca/` desta skill |
| Régua de estilo das cenas | [`referencias/regua-vox.md`](referencias/regua-vox.md) |
| Trilha e efeitos | [`referencias/som-erudito.md`](referencias/som-erudito.md) |
| Cenas aprovadas, com as técnicas no comentário do topo | `exemplos/` desta skill (Purgatório, v4 de 01/11/2026) |

## 1. Roteiro e portões

A pessoa traz o roteiro pronto, do `/roteiro-mapa` ou escrito por ela. A fala só muda com o sim dela. Tudo aqui
acontece antes de gastar crédito. Quando ela diz que o texto é final («usar exatamente o roteiro que está escrito»),
ficam só os itens 1 e 5: fatos, fidelidade e revisor saem, a decisão vai para o `README.md`, e a tela cita apenas o que
a fala cita.

1. **Blocos.** Passe o roteiro para o `roteiro.json` (`<black-motion>/modelos/roteiro.md`), um bloco por cena.
   Se ele não vier nos blocos do `/roteiro-mapa` (gancho, isca, premissa, virada, provas, desarme, fecho, tese),
   mapeie os blocos e mostre o mapa à pessoa, sem reescrever.
2. **Fatos.** Cada afirmação da fala e da tela entra no `fatos-verificados.md` com fonte primária, pelas regras do
   passo 2 do `/roteiro-mapa`, por um subagente Sonnet. Se o roteiro veio do `/roteiro-mapa`, reaproveite o
   `fatos.md` dele e confira só o que mudou.
3. **Fidelidade.** Um subagente Opus, em high, lê o roteiro frase a frase contra o Catecismo e devolve o que um padre
   ou uma religiosa corrigiria. O alvo é a frase verdadeira no poema ou na pintura que, dita pelo narrador, vira
   doutrina errada: «as almas não gritam, elas cantam» sugeria um purgatório sem sofrimento. Para cada achado, proponha
   a fala nova com a fonte.
4. **Revisor católico.** Peça ao Ademilson que mande o texto da fala ao revisor católico antes da narração. No
   purgatório, a correção chegou depois do render e custou uma narração nova e duas cenas refeitas. Se ele preferir
   seguir sem esperar, registre a decisão no `README.md`.
5. **Plano de tela**, uma linha por bloco, no `README.md`:
   - **Páginas:** cada texto citado vira uma página grifada. A Bíblia vem na tradução do Pe. Matos Soares, copiada do
     arquivo do app com a grafia dele («dous», «cousas»), com «trad. Pe. Matos Soares» no cabeçalho e só os versículos
     que a fala usa. O Catecismo vem
     literal do vatican.va. Os Padres vêm na tradução da Biblioteca do app.
   - **Obra de cada ideia abstrata:** uma pintura cujo detalhe carrega a ideia, com o link do Commons e a licença. No
     *Filho pródigo* de Rembrandt, o abraço é o perdão total e os pés descalços são a marca que fica.
   - **Câmera:** 2 ou 3 movimentos nas viradas de ideia ([`referencias/regua-vox.md`](referencias/regua-vox.md),
     «Câmera»).
   - **Encerramento:** uns 3 s sem fala, com fade para a assinatura do Mapa e o CTA do roteiro (no purgatório, «Lista
     de espera no link da bio»).

Mande à pessoa a tabela bloco · fala · tela, os achados de fidelidade e a conta de créditos do ElevenLabs. Pronto
quando ela aprova o roteiro e o plano de tela, toda afirmação tem fonte no `fatos-verificados.md` e o revisor aprovou
o texto, ou a pessoa decidiu seguir sem ele.

## 2. Voz

Passo 3 do black-motion.

- **Narrador padrão:** Victor Power (`YNOujSUmHtgN6anjqXPf`), eleven_v4 a 1,25×, aprovado no purgatório. Faça
  amostras só se a pessoa quiser outro. A voz feminina já aprovada é a Elena Vinter (`S4M4JhZIzYGUlDsYIOow`), da
  Confissão.
- **Chave:** `--chave-arquivo ~/Developer/claude-descomplicado/env.var`.
- **Encerramento:** com a narração aprovada, ponha o silêncio do encerramento depois da última palavra da tese, com
  o `pausa.py` (black-motion, «Segurar a tela»).

Pronto quando a pessoa aprova a narração e o alinhamento passou na validação.

## 3. Projeto e régua

Passo 4 do black-motion, com estas trocas:

- Copie `modelos/marca/` desta skill para `sequencia/motion/assets/marca/`. A arte do plano de tela vai para
  `assets/arte/`, com um `assets/arte/CREDITOS.md` (autor, obra, data, link, licença).
- Sem marca d'água: tire a camada `#marca-dagua` do `index.html`.
- Monte a `_regua.md` a partir do `<black-motion>/modelos/regua.md`:
  - em «Leia antes», o item 1 passa a ser o `referencias/regua-vox.md` desta skill, pelo caminho completo. O
    `regua-visual.md` do black-motion continua valendo para ritmo, legibilidade e conferência por snapshot;
  - «Lados, cores e dados» dá lugar às cores da régua VOX e à lista das referências que entram na tela.
- A legenda fica desligada (`--sem`) onde a frase já está grande na tela e enquanto uma página grifada ocupa a tela.

Pronto como no black-motion.

## 4. Gancho piloto

Passo 5 do black-motion. O agente do gancho parte do `exemplos/gancho.html`: papel rasgado, recorte que salta do
cartão, profundidade entre camadas e grão. O som do piloto segue a
[`referencias/som-erudito.md`](referencias/som-erudito.md). Pronto quando a pessoa aprova o gancho com som.

## 5. Cenas

Passo 6 do black-motion, uma cena por agente (não o ato do filme Apple). Cada briefing leva a linha da cena no plano
de tela (obra, página, câmera) e aponta o exemplo mais próximo:

| A cena tem | Exemplo |
|---|---|
| página grifada, mesa larga, travelling lateral | `exemplos/prova3.html` |
| câmera dentro de uma pintura, de detalhe em detalhe | `exemplos/virada.html` |
| encerramento com a assinatura do Mapa, velas | `exemplos/tese.html` |

Cena com página, câmera ou obra recortada vai no Opus. As outras vão no Sonnet. Pronto como no black-motion.

## 6. Render, som e mixagem

Passos 7, 8 e 9 do black-motion. Na trilha e nos efeitos, vale a
[`referencias/som-erudito.md`](referencias/som-erudito.md).

**Só a versão com trilha.** O Ademilson posta só ela («faça somente a que eu posto», 07/11/2026; «somente 1 vídeo
com trilha», 30/11/2026), e o black-motion já entrega assim: um arquivo só, sem versão sem trilha nem trecho sem
trilha para medir.

- mixe só `mixar.py <mix.json>`, com a `saida` em `../exports/<slug>.mp4`;
- as medidas do passo 9 valem para essa entrega: o `medir.py` refaz sozinho a base sem música, e o `ouvir.py` usa a
  própria narração como base (`--base sequencia/motion/narracao.wav`).

## 7. Revisão de olhos novos

Passo 10 do black-motion, só na versão com trilha, numa conversa da fase «Som e entrega», depois da mixagem. No purgatório, a sessão caiu e a
revisão nunca terminou. O revisor também confere esta lista:

- [ ] Toda fala sobre como as coisas são tem fonte doutrinal; poema e pintura aparecem como poema e pintura.
- [ ] O texto bíblico na tela é o do arquivo do app, letra por letra, com o crédito do tradutor.
- [ ] Todo texto citado aparece como página, e o grifo corre enquanto a voz lê o trecho.
- [ ] Só Literata e Instrument Sans na tela (Inter só na legenda), e as frases se leem no celular.
- [ ] Toda obra tem o rótulo «Autor · Obra · data» e está no `CREDITOS.md`.
- [ ] Enquanto uma página ocupa a tela, nada aparece por trás dela.
- [ ] Os movimentos de câmera do plano de tela estão no vídeo, e o texto continua legível durante eles.
- [ ] O som é todo acústico e o tom é contemplativo.

Pronto quando nenhum BLOQUEANTE fica aberto.

## 8. Entrega

Passo 11 do black-motion, com um arquivo só em `sequencia/exports/`, o `<slug>.mp4`, mais:

- `legenda-do-post.md`: a tese em uma linha e «Para aprofundar:», como no passo 5 do `/roteiro-mapa`, com os mesmos
  números e palavras da fala.
- `creditos.md`: narrador, trilha, efeitos, cada obra e cada texto na tela com a tradução.
- O status do tema em `~/Developer/claude-descomplicado/.claude/skills/roteiro-mapa/referencias/temas.md`.

## Lapidar a skill

Quando a pessoa corrigir algo que vale para os próximos vídeos, registre na hora em
[`referencias/licoes.md`](referencias/licoes.md) (as palavras dela e a regra) e leve a regra para o lugar dela nesta
skill ou na régua. Cena aprovada que ensina uma técnica nova pode ir para `exemplos/`, com a técnica no comentário do
topo.

## Fases

Como no black-motion, com `/vox-mapa continuar <peça>`:

| Fase | Passos | Termina quando |
|---|---|---|
| Roteiro e voz | 1 e 2 | a pessoa aprova a narração |
| Motion | 3 a 5 e o render | o render passou nas medidas, com a trilha editada pronta |
| Som e entrega | som, mixagem, 7 e 8 | a pessoa aprova a entrega |

O esforço e o modelo de cada agente seguem o black-motion, e motion e som vão por orquestrador de área
(`referencias/orquestracao.md` de lá, «Orquestrador por área»). A leitura de fidelidade vai no Opus, em high.
