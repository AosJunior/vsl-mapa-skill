// Grupos da legenda, gerados pelo briefings/legenda-grupos.cjs a partir do briefings/palavras-voz.json.
// Narração nova (texto ou tempo): rode o script de novo (as opções estão no topo dele); edição à mão se perde.
// a/b = índices da primeira e da última palavra no palavras-voz.json; fs = corpo da linha; nx = início da fala
// seguinte quando ela ficou sem legenda; p = [palavra, ini, fim, cor], no tempo real (sem VOZ.w).
// cor: "" branco 700 · "a" lado A 800 · "b" lado B 800 · "n" número ou sigla 800 · "e" palavra do CTA 900
window.LEGENDA_GRUPOS = [
  { a: 20, b: 22, fs: 60, p: [["O", 5.62, 5.7, ""], ["lado", 5.72, 5.96, "a"], ["A", 5.98, 6.1, "a"]] }, // O lado A · 243 px
  { a: 23, b: 25, fs: 60, p: [["cresceu", 6.14, 6.5, ""], ["1", 6.54, 6.66, "n"], ["milhão", 6.68, 7.04, "n"]] }, // cresceu 1 milhão · 481 px
  { a: 26, b: 28, fs: 60, p: [["em", 7.08, 7.16, ""], ["um", 7.18, 7.3, ""], ["ano.", 7.32, 7.7, ""]] }, // em um ano. · 333 px
];
