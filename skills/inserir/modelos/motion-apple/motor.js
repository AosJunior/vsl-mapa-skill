// Motor da composição: cada quadro é função do tempo t (segundos do vídeo cortado).
// Sem framework. O render.mjs abre esta página no Chromium e chama window.renderiza(t) quadro a quadro.
//
// O motor cuida de três coisas que valem para o vídeo inteiro:
//   1. o fundo: o quadro do vídeo naquele instante (fundo/<res>/fNNNNN.jpg);
//   2. o palco: nos trechos de roteiro.palco o vídeo encolhe para um quadro arredondado embaixo, com o rosto
//      centralizado, e o mesmo vídeo desfocado vira o fundo; fora deles o vídeo fica em tela cheia;
//   3. as cenas: cada arquivo de cenas/ registra M.cena(nome, {z, init(raiz), update(t)}).
(() => {
  const Q = { W: 1080, H: 1920 };
  const params = new URLSearchParams(location.search);
  const M = (window.M = {
    Q,
    QPS: 30,
    t: 0,
    debug: params.has("debug"),
    rotulo: params.has("rotulo"),
    resFundo: params.get("fundo") || "540",
    cenas: [],
    _precargas: [],
  });

  // ------------------------------------------------------------------ matemática
  M.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  M.lerp = (a, b, x) => a + (b - a) * x;
  M.entre = (t, a, b) => M.clamp((t - a) / (b - a));
  M.mapa = (x, a, b, c, d, travar = true) => {
    const p = (x - a) / (b - a);
    return c + (d - c) * (travar ? M.clamp(p) : p);
  };

  // cubic-bezier igual ao do CSS: devolve uma função x → y
  M.bezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (u) => ((ax * u + bx) * u + cx) * u;
    const sy = (u) => ((ay * u + by) * u + cy) * u;
    const dsx = (u) => (3 * ax * u + 2 * bx) * u + cx;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let u = x;
      for (let i = 0; i < 8; i++) {
        const e = sx(u) - x;
        if (Math.abs(e) < 1e-6) break;
        const d = dsx(u);
        if (Math.abs(d) < 1e-6) break;
        u -= e / d;
      }
      return sy(M.clamp(u));
    };
  };
  M.ease = {
    padrao: M.bezier(0.25, 0.1, 0.25, 1), // ease do CSS
    saida: M.bezier(0.16, 1, 0.3, 1), // desaceleração confiante (chegadas)
    entrada: M.bezier(0.4, 0, 1, 1), // acelera (saídas)
    meio: M.bezier(0.42, 0, 0.58, 1), // ease-in-out
  };

  // Mola no modelo do SwiftUI: resposta = período sem amortecimento (s); amortecimento = dampingFraction.
  // 0 em dt <= 0 e tende a 1. Com amortecimento < 1 passa um pouco de 1 e volta (sem exagero: use ≥ 0,8).
  M.mola = (dt, { resposta = 0.5, amortecimento = 1 } = {}) => {
    if (dt <= 0) return 0;
    const w0 = (2 * Math.PI) / resposta;
    const z = amortecimento;
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w0 * dt) * (Math.cos(wd * dt) + ((z * w0) / wd) * Math.sin(wd * dt));
    }
    return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
  };
  // Molas prontas (nomes do SwiftUI)
  M.MOLA = {
    suave: { resposta: 0.5, amortecimento: 1 }, // .smooth
    agil: { resposta: 0.36, amortecimento: 0.86 }, // .snappy
    viva: { resposta: 0.5, amortecimento: 0.78 }, // .bouncy (use pouco)
    saida: { resposta: 0.3, amortecimento: 1 }, // saídas: mais rápidas que a entrada
  };

  // Entra em `de` com mola e sai em `ate` (ou nunca, se ate == null) com mola mais rápida. 0..1 (+ leve passagem).
  M.presenca = (t, de, ate, { entra = M.MOLA.agil, sai = M.MOLA.saida } = {}) => {
    if (t < de) return 0;
    const a = M.mola(t - de, entra);
    if (ate == null || t < ate) return a;
    return M.mola(ate - de, entra) * (1 - M.mola(t - ate, sai));
  };

  // Vários alvos em sequência, cada mudança com a sua mola, somadas (como animações interrompidas do SwiftUI).
  // lista = [[t0, v0], [t1, v1, mola?], [t2, v2, mola?], ...]
  M.passos = (t, lista, padrao = M.MOLA.suave) => {
    let v = lista[0][1];
    for (let i = 1; i < lista.length; i++) {
      const [ti, vi, op] = lista[i];
      v += (vi - lista[i - 1][1]) * M.mola(t - ti, op || padrao);
    }
    return v;
  };

  // Aparecer “à Apple”: opacidade, subida curta e escala. desfoque só em elementos SEM vidro (ver LEIAME).
  M.materializa = (el, p, { y = 28, x = 0, escala = 0.96, desfoque = 0, opacidade = true } = {}) => {
    const q = M.clamp(p);
    if (q <= 0.001) {
      el.style.visibility = "hidden";
      return;
    }
    el.style.visibility = "visible";
    if (opacidade) el.style.opacity = q.toFixed(4);
    el.style.transform = `translate(${(x * (1 - p)).toFixed(2)}px, ${(y * (1 - p)).toFixed(2)}px) scale(${M.lerp(escala, 1, p).toFixed(4)})`;
    el.style.filter = desfoque > 0 && q < 0.999 ? `blur(${(desfoque * (1 - q)).toFixed(2)}px)` : "";
  };

  // Número em pt-BR: 115000 → "115.000"
  M.fmt = (n, casas = 0) =>
    Number(n).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

  // Aleatório determinístico (mulberry32): mesmo seed, mesmo resultado em todo quadro.
  M.aleatorio = (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // ------------------------------------------------------------------ dados
  const normaliza = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}%.]/gu, "").replace(/\.$/, "");
  // A n-ésima ocorrência de uma palavra (sem acento/pontuação): M.acha("claude", 2) → {w, ini, fim, i}
  M.acha = (texto, ocorrencia = 1) => {
    const alvo = normaliza(texto);
    let n = 0;
    for (const p of M.palavras) if (normaliza(p.w) === alvo && ++n === ocorrencia) return p;
    throw new Error(`palavra não achada: ${texto} (${ocorrencia}ª)`);
  };

  // Rosto no instante t, em px do quadro 1080×1920: {x, y, w, h, cx, cy} ou null. quem = "junior" | "ana" | "junior_bruto"
  M.rosto = (quem, t) => {
    const trilha = M.rostos?.[quem];
    if (!trilha) return null;
    const f = M.clamp(t * M.QPS, 0, trilha.length - 1);
    const a = Math.floor(f), b = Math.min(trilha.length - 1, a + 1), u = f - a;
    const A = trilha[a], B = trilha[b];
    if (!A && !B) return null;
    const P = A && B ? A.map((v, k) => M.lerp(v, B[k], u)) : A || B;
    return { x: P[0], y: P[1], w: P[2], h: P[3], cx: P[0] + P[2] / 2, cy: P[1] + P[3] / 2 };
  };

  // ------------------------------------------------------------------ palco
  // Cada trecho de roteiro.palco usa uma geometria de roteiro.geometrias (ex.: "dividida" no gancho, "palco" no resto).
  // Peso do trecho i no instante t: 0 = fora, 1 = dentro (molas nas bordas). Trechos que se encostam trocam de
  // geometria em mola: a janela do vídeo se transforma de uma na outra, sem passar pela tela cheia.
  const MOLA_PALCO_ENTRA = { resposta: 0.62, amortecimento: 0.9 };
  const MOLA_PALCO_SAI = { resposta: 0.55, amortecimento: 0.95 };
  M.pesos = (t) =>
    M.roteiro.palco.map((p) => M.presenca(t, p.de, p.ate, { entra: p.entra || MOLA_PALCO_ENTRA, sai: p.sai || MOLA_PALCO_SAI }));
  M.palco = (t) => M.pesos(t).reduce((a, b) => a + b, 0);
  const geo = (p) => {
    const g = M.roteiro.geometrias[p.geo || "palco"];
    if (!g) throw new Error("geometria não existe: " + p.geo);
    return g;
  };

  // Retângulos do instante t. quadro = onde está o vídeo nítido; zona = área do conteúdo; legendaBase = linha de base
  // da legenda (px); geo = nome da geometria dominante; trecho = o item de roteiro.palco dominante (ou null em tela cheia).
  M.layout = (t) => {
    const g = M.roteiro.geometria;
    const pesos = M.pesos(t);
    const s = pesos.reduce((a, b) => a + b, 0);
    let soma = 0, x = 0, y = 0, w = 0, h = 0, r = 0, k = 0, lb = 0, dom = -1, maior = 0;
    pesos.forEach((pw, i) => {
      if (pw <= 0) return;
      const G = geo(M.roteiro.palco[i]);
      soma += pw; x += G.x * pw; y += G.y * pw; w += G.w * pw; h += G.h * pw; r += G.r * pw;
      k += G.escala_video * pw; lb += (G.legenda_base ?? g.legenda_cheia_base) * pw;
      if (pw > maior) { maior = pw; dom = i; }
    });
    const mix = soma > 0 ? { x: x / soma, y: y / soma, w: w / soma, h: h / soma, r: r / soma, k: k / soma, lb: lb / soma }
      : { x: 0, y: 0, w: Q.W, h: Q.H, r: 0, k: 1, lb: g.legenda_cheia_base };
    const sc = M.clamp(s);
    const trecho = dom >= 0 ? M.roteiro.palco[dom] : null;
    const G = trecho ? geo(trecho) : null;
    return {
      s,
      quadro: { x: M.lerp(0, mix.x, s), y: M.lerp(0, mix.y, s), w: M.lerp(Q.W, mix.w, s), h: M.lerp(Q.H, mix.h, s), r: M.lerp(0, mix.r, sc) },
      escala: mix.k,
      zona: G ? G.zona : g.zona_conteudo,
      legendaBase: M.lerp(g.legenda_cheia_base, mix.lb, sc),
      geo: trecho ? trecho.geo || "palco" : "cheia",
      trecho,
      seguro: g.seguro,
    };
  };

  // ------------------------------------------------------------------ cenas
  // M.cena("perfil", { z: 20, init(raiz) {...}, update(t) {...} })
  M.cena = (nome, def) => M.cenas.push({ nome, z: 20, ...def });
  // Imagens que a cena usa: o motor espera todas decodificarem antes de começar.
  M.precarrega = (...urls) => {
    for (const url of urls.flat()) {
      const img = new Image();
      img.src = url;
      M._precargas.push(img.decode().catch(() => console.error("imagem não carregou: " + url)));
    }
  };

  // ------------------------------------------------------------------ montagem da página
  let fundoNitido, fundoDesfocado, quadroEl, palcoEl, cenasEl, debugEl;
  let quadroAtual = -1;
  const caminhoQuadro = (i) => `fundo/${M.resFundo}/f${String(i).padStart(5, "0")}.jpg`;

  async function poeFundo(i) {
    if (i === quadroAtual) return;
    quadroAtual = i;
    const src = caminhoQuadro(i);
    fundoNitido.src = src;
    fundoDesfocado.src = src;
    await Promise.all([fundoNitido.decode(), fundoDesfocado.decode()]).catch(() => console.error("quadro faltando: " + src));
  }

  // Onde o vídeo está na tela no instante t: canto superior esquerdo (ox, oy) e escala k.
  // Em tela cheia é (0, 0, 1). No palco o vídeo encolhe até a escala da geometria e o rosto fica no centro do quadro.
  // Sem rosto (trechos filmando a tela do Mac), o centro é o foco de roteiro.foco ([[t, cx, cy], ...], com mola).
  M.foco = (t) => {
    const f = M.roteiro.foco || [[0, Q.W / 2, Q.H / 2]];
    const cx = M.passos(t, f.map(([ti, x], i) => (i ? [ti, x, M.MOLA.suave] : [ti, x])));
    const cy = M.passos(t, f.map(([ti, , y], i) => (i ? [ti, y, M.MOLA.suave] : [ti, y])));
    return { cx, cy };
  };
  // Zoom seco em tela cheia (roteiro.zoom = [[t, z], ...]): vale o último z com t ≤ instante, sem mola (corte seco).
  M.zoom = (t) => {
    let z = 1;
    for (const [ti, zi] of M.roteiro.zoom || []) if (t >= ti) z = zi;
    return z;
  };
  M.camera = (t, L = M.layout(t)) => {
    const { s, quadro } = L;
    const sc = M.clamp(s, 0, 1.08);
    const r = M.rosto("junior", t) || M.foco(t);
    // tela cheia: zoom seco em volta do rosto (ou do foco), sem mostrar borda
    const z = M.zoom(t);
    const ox0 = z === 1 ? 0 : M.clamp(Q.W / 2 - r.cx * z, Q.W - Q.W * z, 0);
    const oy0 = z === 1 ? 0 : M.clamp(Q.H * 0.42 - r.cy * z, Q.H - Q.H * z, 0);
    if (sc <= 0.0001) return { k: z, ox: ox0, oy: oy0 };
    const k = M.lerp(z, L.escala, sc);
    const vw = Q.W * k, vh = Q.H * k;
    // rosto no centro do quadro, sem deixar borda vazia
    let px = quadro.x + quadro.w / 2 - r.cx * k;
    let py = quadro.y + quadro.h / 2 - r.cy * k;
    px = M.clamp(px, quadro.x + quadro.w - vw, quadro.x);
    py = M.clamp(py, quadro.y + quadro.h - vh, quadro.y);
    return { k, ox: M.lerp(ox0, px, sc), oy: M.lerp(oy0, py, sc) };
  };
  // Caixa do vídeo (ex.: M.rosto("ana", t)) → caixa na tela, já com o palco aplicado.
  M.naTela = (b, t) => {
    if (!b) return null;
    const c = M.camera(t);
    const x = c.ox + b.x * c.k, y = c.oy + b.y * c.k, w = b.w * c.k, h = b.h * c.k;
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  };

  // No fim (roteiro.quadro_some) o quadro do vídeo recua e some: 0 = presente, 1 = sumiu.
  M.quadroSome = (t) =>
    M.roteiro.quadro_some != null ? M.mola(t - M.roteiro.quadro_some, { resposta: 0.6, amortecimento: 1 }) : 0;

  function poePalco(t) {
    const L = M.layout(t);
    const { s, quadro } = L;
    // fundo desfocado só aparece no palco
    // sempre opaco: em tela cheia o quadro cobre tudo, e nas transições a borda descoberta já mostra o fundo (antes ficava preta)
    fundoDesfocado.style.opacity = "1";
    // quadro arredondado; no fim ele recua e some, e fica só o fundo desfocado
    const some = M.quadroSome(t);
    quadroEl.style.left = quadro.x + "px";
    quadroEl.style.top = quadro.y + "px";
    quadroEl.style.width = quadro.w + "px";
    quadroEl.style.height = quadro.h + "px";
    quadroEl.style.borderRadius = quadro.r + "px";
    quadroEl.style.opacity = (1 - some).toFixed(4);
    quadroEl.style.transform = some > 0 ? `scale(${M.lerp(1, 0.9, some).toFixed(4)})` : "";
    const sh = M.clamp(s);
    quadroEl.style.boxShadow =
      sh > 0.01
        ? `0 ${(34 * sh).toFixed(1)}px ${(90 * sh).toFixed(1)}px rgba(0,0,0,${(0.42 * sh).toFixed(3)}), 0 0 0 1px rgba(255,255,255,${(0.1 * sh).toFixed(3)})`
        : "none";
    const c = M.camera(t, L);
    fundoNitido.style.width = Q.W * c.k + "px";
    fundoNitido.style.height = Q.H * c.k + "px";
    fundoNitido.style.transform = `translate(${(c.ox - quadro.x).toFixed(2)}px, ${(c.oy - quadro.y).toFixed(2)}px)`;
    return L;
  }

  function poeDebug(t, L) {
    if (!debugEl) return;
    const caixas = [];
    const rj = M.rosto("junior_bruto", t), ra = M.rosto("ana", t);
    const caixa = (b, cor, rotulo) =>
      `<div style="position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;border:4px solid ${cor};font:600 26px var(--sf-text);color:${cor}">${rotulo}</div>`;
    if (M.debug) {
      const g = L.seguro;
      caixas.push(`<div style="position:absolute;left:0;top:0;width:1080px;height:${g.topo}px;background:rgba(255,0,0,.18)"></div>`);
      caixas.push(`<div style="position:absolute;left:0;top:${g.base}px;width:1080px;height:${1920 - g.base}px;background:rgba(255,0,0,.18)"></div>`);
      caixas.push(`<div style="position:absolute;left:${g.trilho_direito_x}px;top:${g.trilho_direito_de_y}px;width:${1080 - g.trilho_direito_x}px;height:${g.base - g.trilho_direito_de_y}px;background:rgba(255,0,0,.18)"></div>`);
      if (L.s > 0.5 && L.zona) {
        const z = L.zona;
        caixas.push(`<div style="position:absolute;left:${z.x}px;top:${z.y}px;width:${z.w}px;height:${z.h}px;outline:3px dashed #0ff"></div>`);
      }
      caixas.push(`<div style="position:absolute;left:0;top:${L.legendaBase}px;width:1080px;border-top:3px dashed #ff0"></div>`);
      // rosto no espaço da tela (mapeado para dentro do quadro no palco)
      if (rj) caixas.push(caixa(M.naTela(rj, t), "#ff3b30", "junior"));
      if (ra) caixas.push(caixa(M.naTela(ra, t), "#0a84ff", "ana"));
    }
    caixas.push(
      `<div style="position:absolute;right:16px;top:16px;font:600 30px/1 var(--sf-text);color:#fff;background:rgba(0,0,0,.55);padding:8px 12px;border-radius:10px;font-variant-numeric:tabular-nums">${t.toFixed(2)} s</div>`,
    );
    debugEl.innerHTML = caixas.join("");
  }

  M.renderiza = window.renderiza = async (t) => {
    M.t = t;
    const i = Math.min(M.nQuadros - 1, Math.max(0, Math.floor(t * M.QPS + 1e-6)));
    await poeFundo(i);
    const L = poePalco(t);
    M.L = L;
    for (const c of M.cenas) {
      try {
        c.update(t, L);
      } catch (e) {
        console.error(`cena ${c.nome} falhou em t=${t.toFixed(2)}: ${e.stack || e}`);
      }
    }
    if (M.debug || M.rotulo) poeDebug(t, L);
  };

  const carregaJSON = (url) => fetch(url).then((r) => r.json());

  window.__pronto = (async () => {
    await new Promise((ok) => (document.readyState === "loading" ? addEventListener("DOMContentLoaded", ok) : ok()));
    const [palavras, rostos, roteiro] = await Promise.all([
      carregaJSON("dados/palavras.json"),
      carregaJSON("dados/rostos.json"),
      carregaJSON("dados/roteiro.json"),
    ]);
    M.palavras = palavras;
    M.rostos = rostos;
    M.roteiro = roteiro;
    M.nQuadros = rostos.n;
    window.DURACAO = roteiro.duracao;

    palcoEl = document.getElementById("palco");
    fundoDesfocado = document.getElementById("fundo-desfocado");
    quadroEl = document.getElementById("quadro");
    fundoNitido = document.getElementById("fundo-nitido");
    cenasEl = document.getElementById("cenas");
    if (M.debug || M.rotulo) {
      debugEl = document.createElement("div");
      debugEl.id = "debug";
      palcoEl.appendChild(debugEl);
    }

    await document.fonts.ready;
    // carrega todas as @font-face declaradas (pesos, itálicos, SF Mono...) antes de qualquer cena medir texto:
    // fonte que ainda não chegou no init faz a medida sair com a fonte reserva, só em alguns processos do render
    await Promise.all([...document.fonts].map((f) => f.load().catch(() => console.error("fonte não carregou: " + f.family))));

    M.cenas.sort((a, b) => a.z - b.z);
    for (const c of M.cenas) {
      const raiz = document.createElement("div");
      raiz.className = "cena";
      raiz.id = "cena-" + c.nome;
      raiz.style.zIndex = c.z;
      cenasEl.appendChild(raiz);
      c.raiz = raiz;
      try {
        c.init?.(raiz);
      } catch (e) {
        console.error(`cena ${c.nome} falhou no init: ${e.stack || e}`);
        c.update = () => {};
      }
    }
    await Promise.all(M._precargas);
    await M.renderiza(0);
    return true;
  })();
})();
