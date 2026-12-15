# Regras permanentes do Mapa

Pedidos do dono que já valem para todo vídeo de venda do Mapa. O `PEDIDOS-DO-DONO.md` de cada projeto começa por elas,
e todo agente as lê. Entre aspas, a fala do dono que originou a regra, com a data (todas de 2026). O caso que deu
origem a cada uma está em `licoes.md`; a medida de cada uma, no `checklist.md`.

## Fala

- A fala é do Guilherme: só se corta, nunca se corrige, remenda nem gera. Se ele errou um número, a tela cobre: "mais de
  11 jovens" ganhou "11 mil" na tela ("faltou o termo 'mil'", 12/12).
- Ajuste de roteiro que pede fala nova só entra se o Guilherme gravou a fala nova. Senão, vira corte limpo da frase
  redundante, se o sentido fica de pé, ou pergunta ao dono.
- "Repetição" é a mesma palavra ou frase dita duas vezes. Não é imagem repetida, nem efeito, nem loop ("Áudio falado
  duas vezes, a mesma palavra, não é elemento ou inserção, é a fala dele que se repete", 14/12).
- Repetição se caça no áudio, com o Whisper large-v3 (não o turbo), em janelas curtas e com prompt literal, antes de
  cada entrega. O turbo apaga a palavra repetida e a transcrição sai limpa. A marca de minuto do dono cai de 1 a 6 s
  depois da repetição.
- Trecho em que ele olha para o lado ou lê vira 100% narrado: entra só a voz, coberta por arte ("essas horas têm que
  ser 100% narradas", 12/12).

## Imagem

- Toda imagem casa com a frase que está sendo dita, e é bela. Nada de igreja "feia, toda acabada" ("tem que colocar uma
  coisa bela", 12/12).
- Zoom e enquadramento não cortam o objeto que a fala cita ("a image não ta fazendo muito sentido com o zoom", 14/12:
  o retrovisor cortado em 3:03).
- O punch-in cai no mesmo quadro do corte da fala.
- Rosto de terceiro: desfoque sutil ("borre o rosto da pessoa bem sutilmente", 12/12). Criança: desfocada. O Guilherme,
  nunca.
- Pessoa pública citada pelo dono entra com a foto real e desfoque sutil, se ele pediu. Revisor não troca por silhueta
  ("antes a gente tinha colocado a imagem do pastor [...] com o rosto borrado. tem que continuar", 12/12).
- Print com livro usa a capa real da editora.
- Telas do app com cor e profundidade, nunca chapadas ("ta faltando em alguns casos mais cor, profundidade", 12/12).

## Texto na tela

- Só Instrument Sans e Literata, sem itálico. Bodoni aposentada.
- Zero aspas angulares (« »), inclusive dentro de prints ("remover 100% deixar como texto normal", 12/12).
- Zero travessão.
- Texto dentro da área segura de 80%, também no número animado.
- Letreiro fica pelo menos 2 s na tela. A confirmar com o dono.

## Som

- Trilha erudita: instrumento acústico e foley. Sem sino, ping nem boom.
- Trilha cerca de 22 dB abaixo da voz no corpo. No gancho pode subir até cerca de 19 dB abaixo, com EQ de −6 dB entre
  1 e 4 kHz na trilha, para ela não disputar com a voz.
- −14 LUFS integrado, pico de no máximo −1,5 dBTP, nenhuma subida acima de 6 LU em 2 s fora de ponto marcado.
- Trilha do gancho à altura do tema: num abuso litúrgico, tensa ("algo mais tenso porque é um ABuso liturgico grave!",
  14/12). Em tema grave, cordas graves e tensas, sem bateria.
- Toda trilha é ouvida por alguém antes de entrar: entra por prévia que o dono escolhe. Trilha "não ouvida" não entra
  ("Música do 3 minutos, horrível! trocar", 12/12).
- Efeito é foley, pouco e com motivo: no Mac, de cerca de 230 efeitos ficaram 14.

## Abertura (a lead e os primeiros 5 minutos)

- Prova grande e nítida, em várias tomadas que trocam a cada 1 a 2 s, com desfoque só nos rostos ("mostrar o
  escândalo", 14/12).
- Jump cut e tela mudando o tempo todo ("quero bastante jump cut", 12/12).
- Nenhuma tela do app na abertura, "para não acharem que é só venda" (14/12). Se a regra vale até a oferta, o dono
  ainda vai decidir: hoje o Ato 5, que demonstra o app, vem antes da oferta e foi mantido.
- Estética católica: pintura de domínio público, interior de igreja bonito, liturgia ("Como é uma VSL católica, senti
  falta dessa estética", 12/12).
- Régua de ritmo, proposta para aprovar no piloto: nos primeiros 5 min, a tela muda a cada 1 a 3 s, com jump cut nas
  respirações e punch-in em toda emenda; depois disso, nenhum trecho passa de 6 s sem mudança. A abertura da v4 teve
  cerca de 130 planos em 288 s, um a cada 1,8 s.

## Doutrina

- Fiel ao Catecismo.
- Bíblia na tradução Matos Soares, nunca King James.

## Entrega

- Um arquivo só, com trilha. Nunca a versão sem trilha.
- 1080p ("1080p já tá bom", 11/12). Nada de render em 4K.
