// Cena "perfil" (z 20), de 8,1 a 16,5 s.
//  8,26 «ela»            etiqueta do Instagram aponta para a cabeça da Ana e a acompanha
//  9,08 → 9,60           a etiqueta sobe ao lado da cabeça dele e, em «saiu de» (9,22), abre por cima da cabeça
//                        e vira o cartão do perfil (mesma superfície: retângulo, cor e raio interpolam; o título
//                        "anacioffis" é o elemento compartilhado). O cartão nunca passa pelo rosto do Junior:
//                        com o quadro de 23/10 (864×744 em 108, 866), medido quadro a quadro, a borda de baixo
//                        fica 65 px acima da caixa do rosto no pior quadro (9,267, pílula alargando sobre o
//                        cabelo) e ≥ 124 px depois que vira cartão; da Ana, sempre ≥ 137 px.
//                        Cartão final: {80, 236, 920, 536, r 44}, o mesmo retângulo da tela do iMessage ("frase").
//  9,60 «1.500»          o cartão mostra 1.500 seguidores
//  9,86 → 12,32          o número sai do lugar, cresce no centro do cartão e rola até 115.000 (.numericText),
//                        pousando em «mil»; depois volta para o lugar dele no perfil
// 13,16 «Agora imagina»  o mesmo cartão vira o gráfico de faturamento, que chega ao alto em «subindo» (15,38)
// 15,98                  a tela do iMessage ("frase") cobre o gráfico no mesmo retângulo; a sombra do cartão
//                        apaga com a mesma mola, para a faixa abaixo não escurecer com as duas sombras somadas
// 16,12 → 16,30          o cartão sai limpo por baixo da tela branca
// Tudo é função pura de t.
(() => {
  const IMG = "/brutos/imagens/";
  const FOTO = IMG + "ana-perfil.jpg";
  // faixa da grade: casal com luzes, retrato, cozinha (08 e 10 são políticos: fora). desloc = recorte vertical do 3:4.
  // A faixa mostra 138 px de cada célula (406 px): o recorte pega um pedaço inteiro de cada capa (os dois rostos
  // com o bokeh, o rosto dos olhos à boca, o letreiro da cozinha completo), nunca texto pela metade. O post 01
  // (ECD) saiu: a capa tem margem branca própria e a calha entre as células ficava irregular (33 px contra 3).
  const POSTS = [
    { src: IMG + "ana-post-02.jpg", desloc: 32 },
    { src: IMG + "ana-post-06.jpg", desloc: 58 },
    { src: IMG + "ana-post-05.jpg", desloc: 136 },
  ];
  M.precarrega(FOTO, POSTS.map((p) => p.src));

  const { clamp, lerp } = M;
  const suave = (a, b, x) => {
    const u = clamp((x - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  const f2 = (v) => v.toFixed(2);
  const novo = (tag, cls, pai, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (pai) pai.appendChild(e);
    return e;
  };
  const NS = "http://www.w3.org/2000/svg";
  const novoSvg = (tag, attrs, pai) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  };
  const mostra = (e, op) => {
    if (op < 0.002) {
      e.style.opacity = "0";
      e.style.visibility = "hidden";
      return false;
    }
    e.style.visibility = "visible";
    e.style.opacity = op >= 0.9995 ? "1" : op.toFixed(4);
    return true;
  };

  // ---------------------------------------------------------------- geometria
  // cartão (px do quadro): o mesmo retângulo do iMessage da cena "frase" (zona de conteúdo, y 236–772),
  // para a tela branca cobrir o gráfico sem nenhum degrau. Layout interno em px do cartão (920×536).
  const C = { x: 80, y: 236, w: 920, h: 536, r: 44 };
  const TIT = { cy: 54, h: 56, fonte: 44 };
  const FOTO_L = { x: 40, y: 96, d: 164, anel: 7, vao: 6 };
  // números do perfil: número (56 px) sobre o rótulo (38 px), o bloco centrado na foto (cy 178)
  const STAT = { numFonte: 56, numLh: 60, rotFonte: 38, rotLh: 44 };
  const NUM_TOPO = FOTO_L.y + FOTO_L.d / 2 - (STAT.numLh + STAT.rotLh) / 2;
  // centros das três colunas: medidos no init (distribuídos pela largura real de cada coluna)
  let COLS = [346, 585, 799];
  const NOME_TOPO = 280, BIO_TOPO = 326, TEXTO_LH = 46;
  const GRADE_TOPO = 398;
  const SELO = { d: 36, vao: 10 };
  // etiqueta (px do quadro)
  const TAG = { h: 88, padX: 32, fonte: 42 };
  const SETA = { base: 32, alt: 18 };
  const K_TAG = TAG.fonte / TIT.fonte;
  // número herói: desenhado em SF Pro Display 160 px e escalado (no lugar dele equivale a STAT.numFonte)
  const NUM = { fonte: 160, lh: 195, caixaW: 820, caixaH: 300 };
  const NUM_LUGAR = { x: COLS[1], y: NUM_TOPO + STAT.numLh / 2, esc: STAT.numFonte / 160 };
  const NUM_HEROI = { x: C.w / 2, y: 262, esc: 0.9 };
  const ROT = { fonte: 44, lh: 52 };
  const ROT_LUGAR = { x: COLS[1], y: NUM_TOPO + STAT.numLh + STAT.rotLh / 2, esc: STAT.rotFonte / ROT.fonte };
  const ROT_HEROI = { x: C.w / 2, y: 374, esc: 1 };
  const H_ROLA = 100; // percurso vertical de um algarismo (px da fonte de 160)
  // gráfico (px do cartão)
  const G = { x0: 44, x1: 876, y0: 160, y1: 486 };

  // molas
  // etiqueta → cartão: sobe primeiro (ao lado do rosto dele), depois abre para a direita e para baixo,
  // por cima da cabeça, enquanto o vídeo desce para o quadro (o cartão nunca passa pelo rosto)
  const MOLA_SOBE = { resposta: 0.6, amortecimento: 1 };
  const MOLA_ABRE = { resposta: 0.42, amortecimento: 1 };
  const MOLA_DESCE = { resposta: 0.42, amortecimento: 1 };
  const MOLA_HEROI = { resposta: 0.62, amortecimento: 1 };
  const MOLA_VOLTA = { resposta: 0.55, amortecimento: 1 };
  const MOLA_DIG = { resposta: 0.26, amortecimento: 1 };
  const MOLA_LARG = { resposta: 0.34, amortecimento: 1 };
  const MOLA_GRAF = { resposta: 0.5, amortecimento: 1 };
  // entrada da tela do iMessage (cena "frase") por cima do gráfico: mesmo instante e mesma mola de frase.js
  const TELA_FRASE = { t: 15.98, mola: { resposta: 0.22, amortecimento: 1 } };

  let T; // tempos, montados no init a partir de roteiro.deixas
  const el = {};
  const medidas = {};
  let contagem;
  let linhaLen = 0;

  // ---------------------------------------------------------------- âncora da etiqueta
  // topo da cabeça da Ana na tela (antes de 8,40 vale a posição de 8,40), com média para trás (~0,1 s)
  const anaTela = (t) => {
    const tt = clamp(t, 8.4, 10.6);
    return M.naTela(M.rosto("ana", tt), tt);
  };
  const juniorEsq = (t) => {
    const a = M.naTela(M.rosto("junior", t), t);
    const b = M.naTela(M.rosto("junior_bruto", t), t);
    return Math.min(a ? a.x : 1080, b ? b.x : 1080);
  };
  function rostoJunior(t) {
    const a = M.naTela(M.rosto("junior", t), t), b = M.naTela(M.rosto("junior_bruto", t), t);
    if (!a && !b) return null;
    const c = [a, b].filter(Boolean), m = 16;
    return {
      x0: Math.min(...c.map((r) => r.x)) - m,
      y0: Math.min(...c.map((r) => r.y)) - m,
      x1: Math.max(...c.map((r) => r.x + r.w)) + m,
      y1: Math.max(...c.map((r) => r.y + r.h)) + m,
    };
  }
  function ancora(t) {
    let sx = 0, sy = 0, sj = 0, sw = 0;
    for (let k = 0; k < 9; k++) {
      const tt = t - k / 30;
      const a = anaTela(tt);
      const w = Math.exp(-k / 2.4);
      sx += a.cx * w;
      sy += (a.y - 0.5 * a.h) * w; // topo do cabelo: meia caixa acima do rosto
      sj += juniorEsq(Math.max(tt, 8.0)) * w;
      sw += w;
    }
    return { x: sx / sw, y: sy / sw, junior: sj / sw };
  }

  // pílula + ponta da seta no instante t (antes da transformação)
  function etiqueta(t) {
    const a = ancora(t);
    const w = medidas.tagW, h = TAG.h;
    const pontaY = a.y - 10;
    const limDir = a.junior - 40; // a borda direita nunca chega perto do rosto dele
    const x = Math.min(limDir - w, Math.max(40, a.x - w / 2));
    const y = pontaY - SETA.alt - h;
    const folga = h / 2 + SETA.base / 2 + 4;
    const setaX = clamp(a.x, x + folga, x + w - folga);
    return { x, y, w, h, r: h / 2, setaX, pontaY };
  }

  // contorno da superfície: retângulo arredondado + seta embaixo (alt 0 = sem seta)
  function contorno(R, setaX, alt) {
    const { x, y, w, h } = R;
    const r = Math.min(R.r, w / 2, h / 2);
    const b = y + h;
    let d = `M${f2(x + r)},${f2(y)} H${f2(x + w - r)} A${f2(r)},${f2(r)} 0 0 1 ${f2(x + w)},${f2(y + r)} V${f2(b - r)} A${f2(r)},${f2(r)} 0 0 1 ${f2(x + w - r)},${f2(b)}`;
    if (alt > 0.3) {
      const k = Math.min(1, alt / SETA.alt);
      const hb = (SETA.base / 2) * Math.min(1, k + 0.25);
      const ponta = 2.6 * k;
      d += ` H${f2(setaX + hb)} L${f2(setaX + ponta)},${f2(b + alt - ponta * 0.7)} Q${f2(setaX)},${f2(b + alt)} ${f2(setaX - ponta)},${f2(b + alt - ponta * 0.7)} L${f2(setaX - hb)},${f2(b)}`;
    }
    d += ` H${f2(x + r)} A${f2(r)},${f2(r)} 0 0 1 ${f2(x)},${f2(b - r)} V${f2(y + r)} A${f2(r)},${f2(r)} 0 0 1 ${f2(x + r)},${f2(y)} Z`;
    return d;
  }

  // ---------------------------------------------------------------- selo de verificado (12 pontas, desenhado aqui)
  function seloSvg(d) {
    const c = d / 2, R = d * 0.5175, r = R * 0.816, n = 24, f = 0.22;
    const v = [];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
      const rr = i % 2 === 0 ? r : R;
      v.push([c + rr * Math.cos(ang), c + rr * Math.sin(ang)]);
    }
    const p = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    let path = "";
    for (let i = 0; i < n; i++) {
      const ant = v[(i - 1 + n) % n], cur = v[i], prox = v[(i + 1) % n];
      const a = p(cur, ant, f), b = p(cur, prox, f);
      path += (i === 0 ? `M${f2(a[0])},${f2(a[1])}` : ` L${f2(a[0])},${f2(a[1])}`) + ` Q${f2(cur[0])},${f2(cur[1])} ${f2(b[0])},${f2(b[1])}`;
    }
    path += " Z";
    const s = d / 40;
    const check = [[12.55, 20.1], [18.24, 25.8], [28.55, 15.47]].map(([x, y]) => `${f2(x * s)},${f2(y * s)}`).join(" ");
    return `<svg class="pf-selo" viewBox="0 0 ${d} ${d}" width="${d}" height="${d}"><path d="${path}" fill="#0095f6"/><polyline points="${check}" fill="none" stroke="#fff" stroke-width="${f2(3.25 * s)}" stroke-linecap="butt" stroke-linejoin="miter"/></svg>`;
  }

  // ---------------------------------------------------------------- contador
  // Trocas do número (de centena em centena): densas no começo, espaçadas no fim; a última (115.000) assenta em «mil».
  function montaContagem() {
    const T0 = T.contaDe, T1 = T.contaAte;
    const E = M.bezier(0.4, 0, 0.1, 1);
    const V = (t) => 1500 + 113500 * E(clamp((t - T0) / (T1 - T0)));
    const intervalo = (u) => 0.078 + 0.03 * (1 - suave(0, 0.15, u)) + 0.17 * Math.pow(suave(0.45, 1, u), 1.4);
    const trocas = [{ t: -1e9, n: 1500 }];
    let t = T0 + 0.06;
    while (t < T1) {
      const n = Math.round(V(t) / 100) * 100;
      if (n > trocas[trocas.length - 1].n && n < 115000) trocas.push({ t, n });
      t += intervalo((t - T0) / (T1 - T0));
    }
    // a última troca regular não pode ficar colada na final
    while (trocas.length > 2 && T1 - trocas[trocas.length - 1].t < 0.15) trocas.pop();
    trocas.push({ t: T1, n: 115000 });

    // por casa decimal: a sequência de algarismos (null = casa ainda não existe)
    const casas = [];
    for (let i = 0; i < 6; i++) {
      const lista = [];
      for (const tr of trocas) {
        const d = tr.n >= 10 ** i || i === 0 ? Math.floor(tr.n / 10 ** i) % 10 : null;
        if (!lista.length || lista[lista.length - 1].d !== d) lista.push({ t: tr.t, d });
      }
      casas.push(lista);
    }
    // largura animada quando muda a quantidade de algarismos
    const larg = (nd) => nd * medidas.dig + medidas.sep;
    const largura = [[-1e9, larg(4)]];
    let nd0 = 4;
    for (const tr of trocas) {
      const nd = String(tr.n).length;
      if (nd !== nd0) largura.push([tr.t, larg(nd), MOLA_LARG]);
      nd0 = nd;
    }
    return { trocas, casas, largura };
  }

  const yDig = (t, e, x) => H_ROLA * (1 - M.mola(t - e, MOLA_DIG)) - H_ROLA * M.mola(t - x, MOLA_DIG);

  function desenhaContador(t) {
    const { casas, largura } = contagem;
    const dw = medidas.dig, sep = medidas.sep;
    const meio = NUM.caixaW / 2;
    const dir = M.passos(t, largura) / 2; // borda direita, relativa ao centro
    el.ponto.style.transform = `translateX(${f2(meio + dir - 3 * dw - sep)}px)`;
    for (let i = 0; i < 6; i++) {
      const xs = meio + dir - (i + 1) * dw - (i >= 3 ? sep : 0);
      const pool = el.digitos[i];
      const seq = casas[i];
      let usados = 0;
      for (let j = 0; j < seq.length && usados < pool.length; j++) {
        const g = seq[j];
        if (g.d == null) continue;
        const e = g.t, x = j + 1 < seq.length ? seq[j + 1].t : 1e9;
        if (t < e || t - x > 0.8) continue;
        const pin = j === 0 ? 1 : M.mola(t - e, MOLA_DIG);
        const pout = M.mola(t - x, MOLA_DIG);
        const a = Math.pow(pin * (1 - pout), 1.6);
        if (a < 0.01) continue;
        const y = j === 0 ? -H_ROLA * pout : yDig(t, e, x);
        const y2 = j === 0 ? -H_ROLA * M.mola(t - 1 / 120 - x, MOLA_DIG) : yDig(t - 1 / 120, e, x);
        const v = Math.abs(y - y2) * 120; // px/s na fonte de 160
        const borrao = Math.min(12, Math.round((v * 0.0085) / 0.75));
        const esc = 1 - 0.16 * Math.min(1, Math.abs(y) / H_ROLA);
        const span = pool[usados++];
        if (span.textContent !== String(g.d)) span.textContent = g.d;
        span.style.visibility = "visible";
        span.style.opacity = a.toFixed(4);
        span.style.transform = `translate(${f2(xs)}px, ${f2(y)}px) scale(${esc.toFixed(4)})`;
        span.style.filter = borrao > 0 ? `url(#perfil-mb-${borrao})` : "";
      }
      for (let k = usados; k < pool.length; k++) pool[k].style.visibility = "hidden";
    }
  }
  function escondeContador() {
    for (const pool of el.digitos) for (const s of pool) s.style.visibility = "hidden";
  }

  // ---------------------------------------------------------------- gráfico
  function curvaGrafico() {
    const rnd = M.aleatorio(2310);
    const n = 15;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const x = i / (n - 1);
      const tend = 0.1 + 0.8 * (0.4 * x + 0.6 * Math.pow(x, 2.3));
      const osc = i === 0 || i === n - 1 ? 0 : (rnd() - 0.5) * 0.09 + 0.035 * Math.sin(i * 1.9);
      pts.push([x, tend + osc]);
    }
    pts[0][1] = 0.12;
    pts[n - 1][1] = 0.95;
    return pts.map(([x, y]) => [G.x0 + x * (G.x1 - G.x0), G.y1 - y * (G.y1 - G.y0)]);
  }
  function caminhoSuave(P) {
    let d = `M${f2(P[0][0])},${f2(P[0][1])}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${f2(c1[0])},${f2(c1[1])} ${f2(c2[0])},${f2(c2[1])} ${f2(p2[0])},${f2(p2[1])}`;
    }
    return d;
  }

  // ---------------------------------------------------------------- montagem
  function init(raiz) {
    const D = M.roteiro.deixas;
    T = {
      tagEntra: D.tag_ana - 0.14, // 8,12: chega cheia em «ela»
      vira: D.perfil_entra - 0.14, // 9,08: a etiqueta sobe; abre em 9,22 («saiu») com o palco
      heroi: 9.86, // o número sai do lugar em «seguidores»
      contaDe: D.contador_roda, // 10,08
      contaAte: D.contador_pousa - 0.23, // 12,02: última troca; a rolagem assenta em 12,25
      volta: 12.32, // o número volta para o perfil em «seguidores»
      graf: D.grafico_entra - 0.06, // 13,10
      linhaDe: 13.38,
      linhaAte: D.grafico_sobe_ate, // 15,38
      sai: 16.12,
    };

    // filtros de desfoque de movimento vertical para os algarismos
    const defs = novoSvg("svg", { width: 0, height: 0, style: "position:absolute" }, raiz);
    const dd = novoSvg("defs", {}, defs);
    for (let k = 1; k <= 12; k++) {
      const f = novoSvg("filter", { id: `perfil-mb-${k}`, x: "-10%", y: "-60%", width: "120%", height: "220%" }, dd);
      novoSvg("feGaussianBlur", { stdDeviation: `0 ${(k * 0.75).toFixed(2)}` }, f);
    }

    el.sombra = novo("div", "pf-sombra", raiz);
    el.sup = novo("div", "pf-sup", raiz);
    el.janela = novo("div", "pf-janela", raiz);
    const cam = (el.cam = novo("div", "pf-cam", el.janela));

    // título
    el.tit = novo("div", "pf-tit", cam);
    el.titClaro = novo("span", "claro", el.tit, "anacioffis");
    el.titEscuro = novo("span", "escuro", el.tit, "anacioffis");
    el.tit.insertAdjacentHTML("beforeend", seloSvg(SELO.d));
    el.selo = el.tit.querySelector(".pf-selo");
    el.selo.style.position = "absolute";
    el.titGraf = novo("div", "pf-tit-graf", cam, "Faturamento");

    // foto com o anel de stories
    el.foto = novo("div", "pf-foto", cam, `<img src="${FOTO}" alt="">`);
    el.foto.style.left = FOTO_L.x + "px";
    el.foto.style.top = FOTO_L.y + "px";
    el.foto.style.width = el.foto.style.height = FOTO_L.d + "px";
    el.foto.style.padding = FOTO_L.anel + "px";
    const imgFoto = el.foto.querySelector("img");
    imgFoto.style.width = imgFoto.style.height = FOTO_L.d - 2 * FOTO_L.anel + "px";
    imgFoto.style.borderWidth = FOTO_L.vao + "px";

    // números fixos. As colunas não têm a mesma largura: cada uma mede o seu maior conteúdo (o rótulo, ou
    // "115.000" na do meio) e as três se distribuem com o mesmo vão entre a foto e a borda direita, para
    // "publicações", "seguidores" e "seguindo" (38 px) não encostarem uns nos outros.
    const STAT_W = 280;
    const stat = (num, rot) => novo("div", "pf-stat", cam, `<div class="num">${num}</div><div class="rot">${rot}</div>`);
    el.stats = [stat("408", "publicações"), stat("714", "seguindo")];
    const sonda = stat("115.000", "seguidores");
    const largTexto = (e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      return r.getBoundingClientRect().width;
    };
    const larg = [el.stats[0], sonda, el.stats[1]].map((s) => Math.max(...[...s.children].map(largTexto)));
    sonda.remove();
    const xIni = FOTO_L.x + FOTO_L.d + 24, xFim = C.w - 28;
    const vao = (xFim - xIni - larg[0] - larg[1] - larg[2]) / 4;
    let xc = xIni + vao;
    COLS = larg.map((w) => {
      const c = xc + w / 2;
      xc += w + vao;
      return c;
    });
    NUM_LUGAR.x = ROT_LUGAR.x = COLS[1];
    el.stats.forEach((s, k) => {
      s.style.width = STAT_W + "px";
      s.style.left = f2(COLS[k * 2] - STAT_W / 2) + "px";
      s.style.top = f2(NUM_TOPO) + "px";
    });

    // seguidores: número herói (6 casas, até 6 algarismos em trânsito cada) e rótulo
    el.num = novo("div", "pf-heroi", cam);
    el.num.style.width = NUM.caixaW + "px";
    el.num.style.height = NUM.caixaH + "px";
    el.digitos = [];
    for (let i = 0; i < 6; i++) {
      const pool = [];
      for (let k = 0; k < 6; k++) pool.push(novo("span", "pf-dig", el.num, "0"));
      el.digitos.push(pool);
    }
    el.ponto = novo("span", "pf-dig", el.num, ".");
    el.rotSeg = novo("div", "pf-rotseg", cam, "seguidores");

    // nome e bio
    el.nome = novo("div", "pf-nome", cam, "Ana Cioffi");
    el.nome.style.top = NOME_TOPO + "px";
    el.bio = novo("div", "pf-bio", cam, "criei o método Storycontent");
    el.bio.style.top = BIO_TOPO + "px";
    for (const e of [el.nome, el.bio]) {
      e.style.left = FOTO_L.x + "px";
      e.style.lineHeight = TEXTO_LH + "px";
    }

    // faixa da grade
    el.grade = novo("div", "pf-grade", cam);
    el.grade.style.top = GRADE_TOPO + "px";
    el.grade.style.height = C.h - GRADE_TOPO + "px";
    const cw = (C.w - 6) / 3;
    POSTS.forEach((p, i) => {
      const cel = novo("div", "", el.grade, `<img src="${p.src}" alt="">`);
      cel.style.left = f2(i * (cw + 3)) + "px";
      cel.style.width = f2(cw) + "px";
      const img = cel.querySelector("img");
      img.style.height = f2((cw * 4) / 3) + "px";
      img.style.transform = `translateY(${-p.desloc}px)`;
    });

    // gráfico
    const svg = (el.graf = novoSvg("svg", { class: "pf-graf", viewBox: `0 0 ${C.w} ${C.h}`, width: C.w, height: C.h }, cam));
    const gdefs = novoSvg("defs", {}, svg);
    const grad = novoSvg("linearGradient", { id: "perfil-area", x1: 0, y1: G.y0, x2: 0, y2: G.y1, gradientUnits: "userSpaceOnUse" }, gdefs);
    novoSvg("stop", { offset: 0, "stop-color": "#34c759", "stop-opacity": 0.32 }, grad);
    novoSvg("stop", { offset: 1, "stop-color": "#34c759", "stop-opacity": 0 }, grad);
    const clip = novoSvg("clipPath", { id: "perfil-clip" }, gdefs);
    el.clipRect = novoSvg("rect", { x: 0, y: 0, width: 0, height: C.h }, clip);
    el.linhasGrade = [];
    for (let i = 0; i < 4; i++) {
      const y = G.y0 + (i * (G.y1 - G.y0)) / 3;
      el.linhasGrade.push(novoSvg("line", { class: i === 3 ? "base" : "grade", x1: G.x0, x2: G.x1, y1: y, y2: y }, svg));
    }
    const P = curvaGrafico();
    const dLinha = caminhoSuave(P);
    el.area = novoSvg("path", { d: `${dLinha} L${G.x1},${G.y1} L${G.x0},${G.y1} Z`, fill: "url(#perfil-area)", "clip-path": "url(#perfil-clip)" }, svg);
    el.linha = novoSvg("path", { class: "linha", d: dLinha }, svg);
    el.pontoG = novoSvg("g", {}, svg);
    novoSvg("circle", { cx: 0, cy: 0, r: 15, fill: "#34c759", stroke: "#fff", "stroke-width": 6 }, el.pontoG);
    el.pontoG.style.filter = "drop-shadow(0 3px 6px rgba(0,0,0,0.22))";

    // medidas (antes de qualquer transform)
    medidas.titW = el.titEscuro.getBoundingClientRect().width;
    medidas.tagW = medidas.titW * K_TAG + 2 * TAG.padX;
    el.tit.style.width = f2(medidas.titW + SELO.vao + SELO.d) + "px";
    medidas.rotW = el.rotSeg.getBoundingClientRect().width;
    const prova = el.ponto;
    prova.textContent = "0";
    medidas.dig = prova.getBoundingClientRect().width;
    prova.textContent = ".";
    medidas.sep = prova.getBoundingClientRect().width;
    for (const pool of el.digitos) for (const s of pool) s.style.width = f2(medidas.dig) + "px";
    el.ponto.style.width = f2(medidas.sep) + "px";
    linhaLen = el.linha.getTotalLength();
    el.linha.style.strokeDasharray = `${f2(linhaLen)} ${f2(linhaLen + 20)}`;

    contagem = montaContagem();
    esconde();
  }

  function esconde() {
    for (const k of ["sombra", "sup", "janela"]) el[k].style.display = "none";
  }

  // estilo de um bloco do corpo do perfil: aparece (a), recua atrás do número herói (h), sai para o gráfico (s)
  function bloco(e, a, h, s) {
    const op = a * lerp(1, 0.07, h) * (1 - s);
    if (!mostra(e, op)) return;
    const blur = (1 - a) * 8 + h * 14 + s * 10;
    e.style.filter = blur > 0.05 ? `blur(${f2(blur)}px)` : "";
    const y = (1 - a) * 22 - s * 26;
    const k = lerp(0.965, 1, a) * lerp(1, 0.97, h) * lerp(1, 0.975, s);
    e.style.transform = `translateY(${f2(y)}px) scale(${k.toFixed(4)})`;
  }

  // ---------------------------------------------------------------- quadro
  function update(t) {
    if (t < T.tagEntra || t > T.sai + 0.6) return esconde();

    // ---- fases
    const ap = M.mola(t - T.tagEntra, M.MOLA.agil); // etiqueta aparece
    const pA = M.mola(t - T.vira, MOLA_SOBE); // sobe
    const pW = M.mola(t - T.vira - 0.14, MOLA_ABRE); // abre para a direita (e fica branca) em 9,22
    const pH = M.mola(t - T.vira - 0.22, MOLA_DESCE); // cresce para baixo, por cima da cabeça dele
    const p = pW; // progresso geral da troca etiqueta → cartão
    const h = M.passos(t, [[0, 0], [T.heroi, 1, MOLA_HEROI], [T.volta, 0, MOLA_VOLTA]]); // número herói
    // o perfil recua um pouco antes do número crescer e só volta ao foco quando ele já está pousando
    const hf = M.passos(t, [[0, 0], [T.heroi - 0.03, 1, { resposta: 0.45, amortecimento: 1 }], [T.volta + 0.12, 0, MOLA_VOLTA]]);
    const g = M.mola(t - T.graf, MOLA_GRAF); // perfil → gráfico
    const sai = M.mola(t - T.sai, M.MOLA.saida); // saída

    // ---- retângulo da superfície
    const E = etiqueta(Math.min(t, T.vira));
    const R = {
      x: lerp(E.x, C.x, pA),
      y: lerp(E.y, C.y, pA),
      w: lerp(E.w, C.w, pW),
      h: lerp(E.h, C.h, pH),
      r: lerp(E.r, C.r, pW),
    };
    // rede de segurança: se o retângulo encostar no rosto dele, a borda de baixo para acima da testa
    if (pH < 0.999) {
      const f = rostoJunior(t);
      if (f && R.x + R.w > f.x0 && R.x < f.x1 && R.y < f.y1 && R.y + R.h > f.y0) {
        if (f.y0 - R.y >= E.h) R.h = f.y0 - R.y; // há espaço acima da testa: o cartão para ali
        else R.w = Math.max(E.w * 0.9, f.x0 - R.x); // ainda ao lado do rosto: não alarga
      }
    }
    const alt = SETA.alt * (1 - suave(0, 0.3, pA));
    const setaX = clamp(E.setaX + (R.x - E.x), R.x + R.r + SETA.base / 2, R.x + R.w - R.r - SETA.base / 2);

    // transform do grupo: aparecer (escala a partir da ponta da seta) e sair (recua, sobe um pouco e desfoca)
    const escAp = lerp(0.55, 1, ap);
    const escSai = lerp(1, 0.93, sai);
    const ox = pA < 0.001 ? E.setaX : R.x + R.w / 2;
    const oy = pA < 0.001 ? E.pontaY : R.y + R.h / 2;
    const esc = escAp * escSai;
    const dySai = -18 * sai;
    const opGrupo = clamp(ap * 1.6) * (1 - suave(0.02, 0.94, sai));
    const blurSai = sai > 0.003 ? 6 * sai : 0;
    const grupo = (e, bx, by, desfoca = true) => {
      if (opGrupo < 0.002) {
        e.style.display = "none";
        return;
      }
      e.style.display = "";
      e.style.visibility = "visible";
      e.style.opacity = opGrupo >= 0.9995 ? "1" : opGrupo.toFixed(4);
      e.style.transformOrigin = `${f2(ox - bx)}px ${f2(oy - by)}px`;
      const tr = (dySai ? `translateY(${f2(dySai)}px) ` : "") + (Math.abs(esc - 1) > 1e-4 ? `scale(${esc.toFixed(4)})` : "");
      e.style.transform = tr;
      e.style.filter = desfoca && blurSai > 0.05 ? `blur(${f2(blurSai)}px)` : "";
    };

    // ---- superfície (pílula escura translúcida → cartão branco)
    const pc = suave(0.04, 0.4, p);
    const cor = [lerp(22, 255, pc), lerp(22, 255, pc), lerp(24, 255, pc), lerp(0.56, 1, pc)];
    el.sup.style.clipPath = `path("${contorno(R, setaX, alt)}")`;
    el.sup.style.backgroundColor = `rgba(${cor[0].toFixed(1)},${cor[1].toFixed(1)},${cor[2].toFixed(1)},${cor[3].toFixed(4)})`;
    el.sup.style.backdropFilter = pc < 0.995 ? "blur(22px) saturate(1.5)" : "none";
    grupo(el.sup, 0, 0, false);

    // ---- sombra do cartão
    // Em 15,98 a tela do iMessage (cena "frase", z 21) aparece por cima, no mesmo retângulo e com a mesma
    // sombra, só por opacidade. A minha sombra apaga com a mesma mola: a soma das duas fica constante e a
    // faixa abaixo do cartão não escurece na troca (sem isso ela escurecia ~20% entre 16,00 e 16,20).
    const sh = pc;
    const shA = sh * (1 - M.mola(t - TELA_FRASE.t, TELA_FRASE.mola));
    el.sombra.style.left = f2(R.x) + "px";
    el.sombra.style.top = f2(R.y) + "px";
    el.sombra.style.width = f2(R.w) + "px";
    el.sombra.style.height = f2(R.h) + "px";
    el.sombra.style.borderRadius = f2(Math.min(R.r, R.h / 2)) + "px";
    el.sombra.style.boxShadow = shA > 0.01 ? `0 ${f2(28 * sh)}px ${f2(70 * sh)}px rgba(0,0,0,${(0.3 * shA).toFixed(3)}), 0 ${f2(8 * sh)}px ${f2(20 * sh)}px rgba(0,0,0,${(0.16 * shA).toFixed(3)})` : "none";
    grupo(el.sombra, R.x, R.y, false);

    // ---- janela (recorte do conteúdo)
    el.janela.style.left = f2(R.x) + "px";
    el.janela.style.top = f2(R.y) + "px";
    el.janela.style.width = f2(R.w) + "px";
    el.janela.style.height = f2(R.h) + "px";
    el.janela.style.borderRadius = f2(Math.min(R.r, R.h / 2)) + "px";
    grupo(el.janela, R.x, R.y);

    // ---- conteúdo: o título fica preso ao topo enquanto a pílula cresce
    const km = lerp(K_TAG, 1, p);
    const txm = R.w / 2 - km * (C.w / 2);
    const tym = lerp(TAG.h / 2, TIT.cy, pH) - km * TIT.cy;
    el.cam.style.transform = p >= 0.9999 && pH >= 0.9999 ? "" : `translate(${f2(txm)}px, ${f2(tym)}px) scale(${km.toFixed(5)})`;

    // ---- título: "anacioffis" (branco na etiqueta, preto no cartão) + selo; troca para "Faturamento"
    const escuro = suave(0.12, 0.3, p);
    const sel = suave(0.22, 0.7, p);
    const larg = medidas.titW + (SELO.vao + SELO.d) * sel;
    const gTit = M.mola(t - T.graf, { resposta: 0.42, amortecimento: 1 });
    const gTit2 = M.mola(t - T.graf - 0.08, { resposta: 0.46, amortecimento: 1 });
    if (mostra(el.tit, 1 - gTit)) {
      el.tit.style.transform = `translate(${f2(C.w / 2 - larg / 2)}px, ${f2(TIT.cy - TIT.h / 2 - 22 * gTit)}px)`;
      el.tit.style.filter = gTit > 0.003 ? `blur(${f2(gTit * 9)}px)` : "";
      el.titClaro.style.opacity = (1 - escuro).toFixed(4);
      el.titEscuro.style.opacity = escuro.toFixed(4);
      el.selo.style.left = f2(medidas.titW + SELO.vao) + "px";
      el.selo.style.top = f2((TIT.h - SELO.d) / 2 + 1) + "px";
      el.selo.style.opacity = sel.toFixed(4);
      el.selo.style.transform = `scale(${lerp(0.5, 1, sel).toFixed(4)})`;
    }
    if (mostra(el.titGraf, gTit2)) {
      el.titGraf.style.transform = `translate(44px, ${f2(30 + 26 * (1 - gTit2))}px)`;
      el.titGraf.style.filter = gTit2 < 0.995 ? `blur(${f2((1 - gTit2) * 9)}px)` : "";
    }

    // ---- corpo do perfil
    const saiPerfil = suave(0, 0.7, g);
    const aFoto = suave(0.14, 0.6, pH), aStats = suave(0.18, 0.64, pH), aTexto = suave(0.24, 0.7, pH), aGrade = suave(0.3, 0.8, pH);
    bloco(el.foto, aFoto, hf, saiPerfil);
    bloco(el.stats[0], aStats, hf, saiPerfil);
    bloco(el.stats[1], aStats, hf, saiPerfil);
    bloco(el.nome, aTexto, hf, saiPerfil);
    bloco(el.bio, aTexto, hf, saiPerfil);
    bloco(el.grade, aGrade, hf, saiPerfil);

    // ---- seguidores: sai do lugar, cresce no centro, rola e volta
    const opNum = aStats * (1 - saiPerfil);
    const subida = (1 - aStats) * 22 - saiPerfil * 26;
    const blurNum = (1 - aStats) * 8 + saiPerfil * 10;
    const hx = (a, b) => lerp(a, b, h);
    if (mostra(el.num, opNum)) {
      const cx = hx(NUM_LUGAR.x, NUM_HEROI.x), cy = hx(NUM_LUGAR.y, NUM_HEROI.y) + subida;
      const s = hx(NUM_LUGAR.esc, NUM_HEROI.esc);
      el.num.style.transform = `translate(${f2(cx - NUM.caixaW / 2)}px, ${f2(cy - NUM.caixaH / 2)}px) scale(${s.toFixed(5)})`;
      el.num.style.filter = blurNum > 0.05 ? `blur(${f2(blurNum / s)}px)` : "";
      desenhaContador(t);
    } else escondeContador();
    if (mostra(el.rotSeg, opNum)) {
      const cx = hx(ROT_LUGAR.x, ROT_HEROI.x), cy = hx(ROT_LUGAR.y, ROT_HEROI.y) + subida;
      const s = hx(ROT_LUGAR.esc, ROT_HEROI.esc);
      el.rotSeg.style.transform = `translate(${f2(cx - medidas.rotW / 2)}px, ${f2(cy - ROT.lh / 2)}px) scale(${s.toFixed(5)})`;
      el.rotSeg.style.filter = blurNum > 0.05 ? `blur(${f2(blurNum)}px)` : "";
    }

    // ---- gráfico
    if (!mostra(el.graf, suave(0.1, 0.6, g))) return;
    el.linhasGrade.forEach((ln, i) => {
      const a = clamp(M.mola(t - T.graf - 0.12 - i * 0.06, { resposta: 0.6, amortecimento: 1 }));
      ln.style.opacity = clamp(a * 3).toFixed(4);
      ln.setAttribute("x2", f2(lerp(G.x0, G.x1, a)));
    });
    const u = M.ease.meio(clamp((t - T.linhaDe) / (T.linhaAte - T.linhaDe)));
    const len = u * linhaLen;
    const pt = el.linha.getPointAtLength(Math.max(0.01, len));
    el.linha.style.strokeDashoffset = f2(linhaLen - len);
    el.linha.style.opacity = u > 0 ? "1" : "0";
    el.clipRect.setAttribute("width", f2(pt.x));
    el.area.style.opacity = u > 0 ? "1" : "0";
    const pd = M.mola(t - T.linhaDe + 0.08, M.MOLA.agil);
    el.pontoG.style.opacity = clamp(pd * 1.4).toFixed(4);
    el.pontoG.setAttribute("transform", `translate(${f2(pt.x)} ${f2(pt.y)}) scale(${lerp(0.3, 1, pd).toFixed(4)})`);
  }

  M.cena("perfil", { z: 20, init, update });
})();
