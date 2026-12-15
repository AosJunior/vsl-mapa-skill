---
name: roteiro-mapa
description: Roteiro de Reel educacional do Mapa da Fé Católica no formato explainer (VOX), sem rosto, narrado, topo de funil, com fonte na tela e ponte para um livro ou área do app. Use quando pedirem roteiro, ideia de Reel, gancho ou conteúdo dark para o Mapa da Fé, ou /roteiro-mapa.
---

# /roteiro-mapa

Você escreve o roteiro de um Reel de 60 a 120 s para quem ainda não conhece o Mapa da Fé: uma **objeção** que o
espectador já tem, respondida em camadas, com imagem de arquivo e arte sacra, sem rosto, terminando num livro ou numa
área do app. É um explainer no molde VOX: uma pergunta, um narrador curioso, a **fonte mostrada na tela** e uma tese
que se pode repetir. Quem pede costuma ser o Ademilson ou o Gustavo; o roteiro sai em português, sem travessão (—).

A fórmula vem da decupagem dos 15 reels mais vistos do @theologales contra os de menor alcance (31/10/2026). Os números
e o porquê de cada regra estão em [`referencias/evidencias.md`](referencias/evidencias.md); leia quando alguém
questionar uma regra ou quando um caso não couber nela.

Produção (voz, motion, trilha) não é deste passo: o roteiro aprovado vai para `/vox-mapa`.

## 1. Objeção

Transforme o tema numa **objeção** de uma frase, a que o espectador faria. Modelos em
[`referencias/ganchos.md`](referencias/ganchos.md); temas já pensados, com status, em
[`referencias/temas.md`](referencias/temas.md) (confira lá antes, para não repetir um que já saiu).

A objeção serve quando passa nos quatro testes:

- **Colisão:** duas crenças do espectador batem na mesma frase («Se Cristo já pagou tudo, por que existe o purgatório?»).
- **Concreta:** tem personagem, episódio ou texto na primeira frase (Agostinho, Cana, Mateus 6,7), não um conceito
  (felicidade, fé, razão).
- **Aberta:** a frase cria a **lacuna** e guarda a conclusão para depois.
- **Do lado de quem pergunta:** o alvo é a pergunta ou a leitura rasa, nunca uma pessoa ou um grupo; a palavra
  «protestante» fica fora da fala.

Fica fora de pauta: política partidária e governo; Confissão como tema de abertura; data festiva tratada só como
devoção (data com controvérsia funciona, como Halloween e Finados).

Pronto quando a objeção passa nos quatro testes e você mostrou à pessoa duas ou três versões, com a sua escolha.

## 2. Fatos com fonte

Liste em `fatos.md` cada afirmação que a fala ou a tela vão fazer, com a fonte exata: Catecismo com o número do
parágrafo, livro, capítulo e versículo da Escritura, obra e trecho do Padre ou do concílio, data histórica com a
referência. A pesquisa vai para um subagente Sonnet; o que ele trouxer sem fonte primária fica marcado **conferir**.

- Uma afirmação marcada **conferir** bloqueia o roteiro: ou se confirma, ou sai do texto.
- Citação literal de livro só de tradução em domínio público comprovado (regra do `/Users/aosjunior/repos/mapa-fe-catolica/CLAUDE.md`) ou de
  texto oficial com link (vatican.va). Versículo literal: só na tradução do Pe. Matos Soares, a mesma da Bíblia do app
  (`/Users/aosjunior/repos/mapa-fe-catolica/public/biblia-texto/matos-soares/<livro>.json`), em citação curta com o
  crédito do tradutor; o porquê está no `/vox-mapa` (`referencias/licoes.md`, «Tradução da Bíblia»).
- Para cada objeção, anote também a **resposta mais forte do outro lado**: o desarme do passo 3 responde a ela.

Pronto quando toda afirmação do roteiro está no `fatos.md` com fonte primária e nada ficou **conferir**.

## 3. Roteiro em blocos

Escreva nos blocos abaixo, a 2,5 palavras por segundo (90 s ≈ 225 palavras; 120 s ≈ 300), frases de 8 a 12 palavras,
uma ideia por frase.

| Bloco | 90 s | 120 s | O que faz |
|---|---|---|---|
| **Gancho** | 0 a 4 | 0 a 5 | A objeção. Na tela, monta em três tempos (0,2 · 1,5 · 3 s), com a palavra-chave em dourado. |
| **Isca** | 4 a 12 | 5 a 15 | Um pedaço da resposta («Por amor.», «Não.») ou onde ela está. A conclusão inteira fica para o fim. |
| **Premissa** | 12 a 28 | 15 a 35 | Situa o episódio, define o termo difícil em uma frase, mostra a objeção na versão mais forte. |
| **Virada** | 28 a 34 | 35 a 45 | Frase-pivô que muda o ângulo («Mas há um detalhe no versículo seguinte.»). |
| **Três provas** | 34 a 62 | 45 a 85 | Três itens, uma imagem cada, com um micro-loop («Mas espere.») a cada 10 a 20 s. |
| **Desarme** | 62 a 72 | 85 a 98 | «Isso não significa que...»: fecha a objeção secundária, a resposta forte do outro lado anotada no passo 2. |
| **Fecho** | 72 a 82 | 98 a 110 | Devolve a palavra-chave do gancho, agora respondida. |
| **Tese** | 82 a 90 | 110 a 120 | Uma frase simétrica e citável, aplicada à vida de quem assiste («você», «nós»). Dá o veredito. |
| **Ponte** | +3 | +3 | Cartão final: o livro ou a área do app que aprofunda («Quer entender isso a fundo? Comece pelo livro VIII das Confissões. Seu mapa está no link da bio.»). |

A **ponte** é o que separa o Mapa de um perfil de curiosidades: o roteiro termina numa leitura com nome, capítulo e
tempo («quinze minutos»), não num «siga para mais». Ela é o único CTA; a fala termina na tese.

**Gramática visual VOX**, escrita na coluna «tela» de cada bloco:

- **Documento grifado:** a página real (Catecismo, Confissões, Suma, a página no leitor da Biblioteca do app) aparece
  e o trecho citado se grifa em dourado enquanto a voz lê. É a assinatura do Mapa: a fonte se vê.
- Arte sacra e gravura reais, de domínio público, com autor, obra e data na tela. Retratos conferidos em
  `/Users/aosjunior/repos/mapa-fe-catolica/src/lib/retratos-autores.ts`. Imagem gerada por IA fica fora: o público do nicho elogia a ausência dela.
- Linha do tempo, mapa e binário lado a lado («73 · 66») para a ideia difícil.
- A estrela-guia acende quando a lacuna abre e brilha quando o fecho a responde.
- Visual na marca (carvão, dourado `#c9a227`, carmim só para o negativo); para peça visual nova, leia antes
  `/Users/aosjunior/repos/mapa-fe-catolica/.agents/skills/marca-mapa-da-fe/SKILL.md`.

Pronto quando cada bloco tem fala, tela e tempo, e a soma de palavras bate com a duração-alvo dentro de 10%.

## 4. Revisão

Passe o roteiro pelos portões e corrija até todos passarem:

- [ ] Gancho termina em até 5 s e passa nos quatro testes do passo 1.
- [ ] Todo termo técnico (pecado mortal, hiperdulia, cânon) definido em uma frase na própria fala.
- [ ] A tese dá um veredito; se a resposta é «depende», a fala diz de quê.
- [ ] Toda afirmação está no `fatos.md` com fonte; nenhuma **conferir** sobrou.
- [ ] Fala e legenda do post dizem os mesmos números e as mesmas palavras-chave.
- [ ] Ponte com livro ou área do app que existe e está publicada (confira no app ou em `/biblioteca`).
- [ ] Sem travessão, sem «gerado por IA», escrita para a pessoa.

Pronto quando os sete portões passam.

## 5. Entrega

Grave em `~/Documents/roteiros/mapa-da-fe/<aaaa-mm-dd>-<tema-curto>/` e mostre à pessoa:

1. `roteiro.md`: a tabela bloco · tempo · fala · tela, a duração estimada e o total de palavras.
2. `legenda.md`: a tese em uma linha e «Para aprofundar:» com Catecismo por parágrafo, versículos e a obra da ponte.
   Só texto revisado: nunca o roteiro colado (o @theologales chegou a publicar resposta de chatbot na legenda).
3. **Comentário fixado:** a pergunta que o vídeo mais provavelmente vai gerar («qual livro eu leio primeiro?»), com
   a resposta e o link do quiz.
4. **Previsão de comentários:** debate, devoção ou pedido de fonte, e a resposta pronta para o primeiro deles.
5. `fatos.md`, do passo 2.

Atualize o status do tema em `referencias/temas.md`. Pronto quando a pessoa aprova o roteiro; para produzir, a pessoa
manda `/vox-mapa` com a pasta.
