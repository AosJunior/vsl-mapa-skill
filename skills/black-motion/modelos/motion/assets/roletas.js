// Registro dos números que giram na roleta (motor em assets/roleta.js; guia em referencias/roleta.md da skill).
// Tempos no tempo do código (briefings/palavras-voz.json), como no resto das cenas: a cena converte com o a().
//   valor   número final, com a pontuação (o formato vem daqui)
//   inicio  começo do giro
//   pousos  instante de trava de cada dígito, na ordem de trava. {de, ate}: a primeira e a última trava ficam presas
//           às palavras e as do meio se espaçam por igual no tempo real (use em cascata). Lista: um instante por
//           dígito, cada um preso à sua palavra.
//   ordem   "esq-dir", "dir-esq" ou lista de índices dos dígitos (0 = o da esquerda)
//   cor     cor do número na trava, em hex: o dígito trava nela (halo e pulso) e depois herda a cor do elemento
//   semente número fixo do sorteio; números lado a lado levam sementes diferentes
// Opcionais (padrão em ROLETA.PADRAO): arranque (s até ganhar velocidade a partir do repouso; só para número que já
// estava parado na tela), acender (s de neon acendendo no começo), solto, freio, vMax, vFim, emOrdem, deslize,
// piscaTroca, piscaPlacar, pulso.
//
// Arquivo compartilhado: cada cena escreve só no bloco dela, com Edit (nunca reescrevendo o arquivo inteiro), e com o
// nome prefixado pela cena. O briefings/roleta-ticks.cjs exporta o som de tudo o que está aqui: registre só o que a
// cena anima.
window.ROLETAS = window.ROLETAS || {};

// ---------- gancho (gc-) ----------
Object.assign(window.ROLETAS, {
  // Exemplo. «… por mais de 1 milhão»: nasce girando e acende como neon no quadro 0; trava da esquerda para a
  // direita do «1» (1,86) até dentro de «milhão» (2,26).
  "gc-a": {
    valor: "1.234.567",
    inicio: 0,
    pousos: { de: 1.86, ate: 2.26 },
    ordem: "esq-dir",
    cor: "#E8B482",
    acender: 0.5,
    semente: 1234567,
  },
  // Exemplo. «antes»: parte do número travado, gira de novo e trava da direita para a esquerda em «7 milhões».
  "gc-b": {
    valor: "7.654.321",
    inicio: 3.2,
    pousos: { de: 4.6, ate: 4.9 },
    ordem: "dir-esq",
    cor: "#A5C5E5",
    arranque: 0.06,
    semente: 7654321,
  },
});

// ---------- {{cena}} ({{prefixo}}-) ----------
// Um bloco por cena, criado pelo orquestrador antes de abrir os agentes das cenas.
