// Cena "arvore" (z 20), de 34,95 a 63,62 s: o painel do mod "arvore" ("Árvore de delegação"), redesenhado
// a partir do código-fonte (~/.claude/mods/arvore/hooks/painel.tsx) e dos quadros da filmagem, com os dados
// reais de dados/reais.json → arvore (nada além deles). A janela ocupa a zona do palco (920×536); dentro dela
// uma câmera virtual (translate + scale com mola) percorre o painel, que é bem maior que a zona, e aproxima
// (1,13×) nos momentos de leitura, para o texto importante ficar com 40 px ou mais na tela.
// Enquanto a janela do vídeo se move (35,0–35,6 e 63,37–63,62) a cena fica "atrás" dela: só existe acima da
// borda de cima do vídeo (como a legenda e a cena do prompt). Na entrada o vídeo desce e descobre o painel; na
// saída ele cresce e cobre o painel, que recua um pouco.
//
//  34,97          a janela materializa enquanto o palco se forma (barra "Árvore de delegação" + Orquestrador)
//  35,86          «controlar»: a câmera assenta no Orquestrador
//  36,80–37,86    «janela … orquestrador»: o medidor enche até 258k (26%); ao passar da marca de 250k a borda
//                 e o número viram âmbar, a marca dá um toque e o estado "atenção · passou de 250k…" entra
//  39,02          «subagents»: 31 agentes acende e conta · 40,84 «rodando agora»: 3 rodando, com o ◐ girando
//  42,94          «queimados»: 3.7M Σ janelas e 437k Σ gerados acendem e sobem em contador; depois o 0
//  45,30–48,4     a câmera desce para a Delegação; as linhas entram em cascata
//  49,14          «função de cada um»: a câmera aproxima e desce lendo a lista; os tipos acendem em sequência
//  50,28          «Esse agente aqui»: entra a linha do workflow wf_e2649529-3… (◐); as outras recuam
//  50,60–52,42    o contexto sai da célula e cresce em odômetro, trocando de cor a cada faixa, até 720 em «720»;
//                 «mil» (52,86) e «tokens» (53,78) completam "720 mil tokens"
//  54,14          «porque»: o número volta para a célula ("▲720k" vermelho): primeiro anda para baixo da célula,
//                 depois sobe para ela (não passa por cima da descrição); a célula segue viva até ▲729k, com as
//                 trocas entre as palavras (55,22 · 55,98 · 56,73 · 58,17) e o valor real ainda em quadro
//  54,80 / 55,64 / 56,32   implementador, revisor, crítico: um filho por palavra, com a árvore desenhando (├─ ╰─)
//  57,00–57,52    «o crítico devolve»: a seta curva sai do crítico, volta pela árvore e chega no implementador
//  57,78          «implementador»: entra "ajuste…" · 58,56 / 58,84 «ele abre outro»: revisor 2 6 e crítico 2 6 (◐)
//  60,00–60,75    «gerindo»: os contextos dos filhos acendem no verde (todos abaixo de 250k)
//  61,04–61,40    «bela janela»: a câmera recua para a largura inteira e mostra a legenda inteira;
//                 "■ genialidade até 250k" ganha destaque (40 px na tela); as outras faixas e o rodapé recuam
//  63,37–63,60    o vídeo cresce e cobre a janela, que recua; em 63,62 display:none em tudo
// Tudo é função pura de t.
(() => {
  const { clamp, lerp, mola } = M;
  const f2 = (v) => v.toFixed(2);
  const f4 = (v) => v.toFixed(4);
  const NS = "http://www.w3.org/2000/svg";
  const suave = (a, b, x) => {
    const u = clamp((x - a) / (b - a));
    return u * u * (3 - 2 * u);
  };

  // ---------------------------------------------------------------- tempos (s), fechados no init com as deixas
  const T = {
    de: 34.95,
    ate: 63.86, // o vídeo começa a crescer em 63,60 (já com a selfie) e passa da borda de cima da janela (y 236) em ~63,82
    entra: 34.97,
    recua: 63.58, // o painel recua enquanto o vídeo o cobre
    passoCascata: 0.235,
    passoAcende: 0.1,
    passoVerde: 0.15,
  };

  // ---------------------------------------------------------------- geometria (px do painel, escala 1)
  const VW = 920, VH = 536; // a janela é a zona do palco
  const PW = 960, PH = 2440;
  const BX = 8, BW = 944, BB = 3, BP = 22; // caixas: x, largura, borda, recuo interno
  const IX = BX + BB + BP; // 33: x interno das caixas
  const IW = BW - 2 * (BB + BP); // 894
  const ORQ = { y: 100, h: 414 };
  const KPI = { y: 548, h: 150, vao: 22, w: 270 };
  const DEL = { y: 908 };
  const LIN = 74; // passo das linhas da delegação
  const L0 = DEL.y + BB + 20 + 70; // 1001: topo da 1ª linha
  // colunas (x interno): status e chip da raiz e dos filhos, tronco e ramo da árvore, colunas numéricas
  const COL = { st: 36, chip: 61, stF: 100, chipF: 124, tronco: 36, ramo: 80, ctx: 546, ctxW: 124, vao: 12 };
  const S_LER = (VW - 20) / BW; // 0,9534: a caixa inteira na janela, 10 px de cada lado
  const HEROI_PX = 140; // corpo do "720 mil" (SF Pro Display Bold)
  const S_PERTO = 1.13; // planos de leitura da delegação: chips, contextos e legenda com 40 px ou mais
  const CX_ESQ = 16 + VW / (2 * S_PERTO); // 423,1: plano encostado à esquerda (a coluna de tempo sai à direita)
  const BLOCOS = 40; // medidor: 40 blocos de 25k
  const ZONA = 250000;

  // molas
  const MOLA_ENTRA = { resposta: 0.5, amortecimento: 0.88 };
  const MOLA_CAM = { resposta: 0.75, amortecimento: 1 };
  const MOLA_CAM_LONGA = { resposta: 0.9, amortecimento: 1 };
  const MOLA_APROXIMA = { resposta: 0.7, amortecimento: 1 };
  const MOLA_VARRE = { resposta: 0.85, amortecimento: 1 };
  const MOLA_DIG = { resposta: 0.21, amortecimento: 1 };
  const ASSENTA = { resposta: 0.42, amortecimento: 0.84 };

  // ---------------------------------------------------------------- cores e números do painel (painel.tsx)
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const css = (c, a = 1) =>
    a >= 1 ? `rgb(${c.map((v) => v.toFixed(1)).join(",")})` : `rgba(${c.map((v) => v.toFixed(1)).join(",")},${f4(a)})`;
  const mistura = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const VAZIO = rgb("#2e3440");
  const GUIA = rgb("#4b5563");
  const TINTA2 = rgb("#b7b5ad");
  const TINTA3 = rgb("#8a887f");
  const TINTA_CHIP = rgb("#111111");
  // fmt do painel: 152000 → "152k", 97400 → "97.4k", 3700000 → "3.7M"
  const fmt = (n) =>
    n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}k` : String(Math.round(n));
  // "▲729k" → 729000, "98.7k" → 98700, "3.7M" → 3700000, "31" → 31
  const num = (s) => {
    const m = String(s).replace(/[▲↑\s]/g, "").match(/^([\d.]+)([kM]?)/);
    return m ? parseFloat(m[1]) * (m[2] === "M" ? 1e6 : m[2] === "k" ? 1e3 : 1) : 0;
  };

  let D = null; // dados reais (reais.json → arvore)
  let FX = []; // faixas: {nome, ate (tokens), cor [r,g,b], texto}
  // cor da faixa de v (com suav > 0, mistura dentro de ±suav tokens da fronteira)
  const corDe = (v, suav = 0) => {
    let c = FX[0].cor;
    for (let i = 1; i < FX.length; i++) {
      const b = FX[i - 1].ate;
      const k = suav > 0 ? suave(b - suav, b + suav, v) : v >= b ? 1 : 0;
      if (k > 0) c = mistura(c, FX[i].cor, k);
    }
    return c;
  };
  const corTipo = (tipo) => D.cores_tipo[tipo || "sem rótulo (general-purpose)"] || "#a1a1aa";

  // palavra falada mais perto de t0 (sem acento/pontuação, como M.acha): "aqui", "e"… aparecem antes no vídeo
  const normaliza = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}%.]/gu, "").replace(/\.$/, "");
  const perto = (w, t0) => {
    const alvo = normaliza(w);
    let melhor = null;
    for (const p of M.palavras)
      if (normaliza(p.w) === alvo && (!melhor || Math.abs(p.ini - t0) < Math.abs(melhor.ini - t0))) melhor = p;
    if (!melhor || Math.abs(melhor.ini - t0) > 0.6) throw new Error(`arvore: palavra fora do lugar: ${w} perto de ${t0}`);
    return melhor;
  };

  // ---------------------------------------------------------------- estado
  const E = { giras: [], filhos: [], kpis: [], blocos: [] };
  let R = null; // raiz da cena (recebe o recorte da borda do vídeo)
  let pronto = false;
  let CAM = null; // listas de passos da câmera: cx, cy, ln(s), esmaecido dos lados
  let ODO = null; // odômetro do "720"
  let TIQUES = null; // a célula do workflow viva depois do destaque
  const G = {}; // medidas

  // ---------------------------------------------------------------- DOM
  const novo = (tag, cls, pai, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (pai) pai.appendChild(e);
    return e;
  };
  const novoSvg = (tag, attrs, pai) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  };
  // ◐ do status "rodando" (metade esquerda cheia); gira em quartos de volta (◐ ◓ ◑ ◒), todos no mesmo tique
  const gira = (pai, lado) => {
    const s = novoSvg("svg", { class: "av-gira", viewBox: "0 0 28 28", width: lado, height: lado }, pai);
    novoSvg("circle", { cx: 14, cy: 14, r: 12.4, fill: "none", stroke: "#f59e0b", "stroke-width": 2.9 }, s);
    novoSvg("path", { d: "M14 1.6 A12.4 12.4 0 0 0 14 26.4 Z", fill: "#f59e0b" }, s);
    E.giras.push(s);
    return s;
  };
  const giro = (t) => {
    const P = 0.4;
    const n = Math.floor(t / P);
    return 90 * (n + mola(t - n * P, { resposta: 0.2, amortecimento: 1 }));
  };

  // aparecer à Apple, com fator de opacidade extra. Recipientes com filhos que recebem visibility própria
  // (linhas com a cápsula, o destaque com algarismos e palavras) somem com display:none (bloco = true):
  // visibility:hidden no pai não esconde filho com visibility:visible, e os quadros vêm fora de ordem.
  const mat = (el, p, { x = 0, y = 0, escala = 1, desfoque = 0, op = 1, bloco = false } = {}) => {
    const q = clamp(p) * op;
    if (q <= 0.002) {
      if (bloco) el.style.display = "none";
      else el.style.visibility = "hidden";
      return false;
    }
    if (bloco) el.style.display = "";
    el.style.visibility = "visible";
    el.style.opacity = q >= 0.999 ? "1" : f4(q);
    const k = lerp(escala, 1, p);
    el.style.transform =
      `translate(${f2(x * (1 - p))}px, ${f2(y * (1 - p))}px)` + (Math.abs(k - 1) > 1e-4 ? ` scale(${f4(k)})` : "");
    el.style.filter = desfoque > 0 && p < 0.995 ? `blur(${f2(desfoque * (1 - clamp(p)))}px)` : "";
    return true;
  };
  // toque de mola: cresce um pouco antes do instante e assenta (amortecimento ≥ 0,8, sem quique)
  const toque = (t, t0, pico) =>
    M.passos(t, [
      [0, 1],
      [t0 - 0.07, pico, M.MOLA.agil],
      [t0 + 0.08, 1, ASSENTA],
    ]);

  // ---------------------------------------------------------------- montagem
  function monta(raiz) {
    FX = D.faixas.map((f) => ({
      nome: f.nome,
      texto: f.ate,
      cor: rgb(f.cor),
      ate: /\+$/.test(f.ate) ? Infinity : num(f.ate.replace("até", "")),
    }));

    const j = (E.janela = novo("div", "av-janela", raiz));
    const vista = (E.vista = novo("div", "av-vista", j));
    novo("div", "av-borda", j);
    const cam = (E.cam = novo("div", "av-cam", vista));

    // filtros de desfoque de movimento vertical (algarismos rolando)
    const defs = novoSvg("svg", { width: 0, height: 0, style: "position:absolute" }, raiz);
    const dd = novoSvg("defs", {}, defs);
    for (let k = 1; k <= 8; k++) {
      const f = novoSvg("filter", { id: `av-mb-${k}`, x: "-10%", y: "-60%", width: "120%", height: "220%" }, dd);
      novoSvg("feGaussianBlur", { stdDeviation: `0 ${(k * 0.7).toFixed(2)}` }, f);
    }

    // ---- barra do painel: título, expandir e fechar (como no app)
    const cab = novo("div", "av-cabeca", cam);
    novo("span", "av-titulo", cab, D.titulo_janela);
    cab.insertAdjacentHTML(
      "beforeend",
      `<svg class="av-ico av-ico--expandir" viewBox="0 0 32 32"><path d="M18.5 6.5H25.5V13.5M25.5 6.5L17.5 14.5M13.5 25.5H6.5V18.5M6.5 25.5L14.5 17.5"/></svg>` +
        `<svg class="av-ico av-ico--fechar" viewBox="0 0 32 32"><path d="M8 8L24 24M24 8L8 24"/></svg>`,
    );

    // ---- Orquestrador
    const o = D.orquestrador;
    const orq = (E.orq = novo("section", "av-caixa av-orq", cam));
    orq.style.top = ORQ.y + "px";
    orq.style.height = ORQ.h + "px";
    novo("div", "av-orq-topo", orq, `<b>◆ Orquestrador</b><span class="av-dim">${o.pico}</span>`);
    const nr = novo("div", "av-orq-num", orq);
    E.tokens = novo("span", "av-tokens", nr, "0");
    E.de = novo("span", "av-de av-dim", nr, `de ${o.janela} · <span class="pct">0%</span>`);
    E.pct = E.de.querySelector(".pct");
    G.orqTok = num(o.tokens); // 258000
    const med = novo("div", "av-medidor", orq);
    const passo = IW / BLOCOS, vao = 5;
    for (let i = 0; i < BLOCOS; i++) {
      const b = novo("div", "av-bloco", med);
      b.style.left = f2(i * passo) + "px";
      b.style.width = f2(passo - vao) + "px";
      // vazio: a cor da faixa do bloco misturada ao fundo (como o ░ do painel), mais recolhida
      const cor = corDe((i + 0.5) * 25000);
      b.style.background = css(mistura(VAZIO, cor, 0.27));
      const ch = novo("i", "", b);
      ch.style.background = css(cor);
      E.blocos.push({ b, ch, de: i * 25000 });
    }
    E.marca = novo("b", "av-marca", med);
    E.marca.style.left = f2((ZONA / 25000) * passo - vao / 2 - 3) + "px";
    E.estado = novo("p", "av-estado", orq, o.estado);

    // ---- KPIs: 3 + 2, centrados (como o painel quebra a linha); a caixa abraça o rótulo
    const kp = D.kpis;
    const fileiras = [[0, 1, 2], [3, 4]];
    const sonda = novo("span", "", cam);
    sonda.style.cssText = "font:400 39px var(--sf-text);white-space:nowrap;position:absolute;visibility:hidden";
    const kw = kp.map((k) => {
      sonda.textContent = k.rotulo;
      return Math.max(KPI.w, Math.ceil(sonda.offsetWidth) + 48);
    });
    sonda.remove();
    fileiras.forEach((fil, r) => {
      const larg = fil.reduce((s, i) => s + kw[i], 0) + KPI.vao * (fil.length - 1);
      let x = PW / 2 - larg / 2;
      for (const i of fil) {
        const k = kp[i];
        const el = novo("div", "av-kpi", cam);
        el.style.left = f2(x) + "px";
        el.style.top = KPI.y + r * (KPI.h + KPI.vao) + "px";
        el.style.width = kw[i] + "px";
        const v = novo("div", "v", el);
        if (k.rotulo === "rodando") gira(v, 42);
        const vt = novo("span", "", v, "0");
        v.style.color = k.cor;
        const rot = novo("div", "r", el, k.rotulo);
        E.kpis.push({ el, v, vt, r: rot, cor: rgb(k.cor), alvo: num(k.valor), txt: k.valor });
        x += kw[i] + KPI.vao;
      }
    });

    // ---- Delegação
    const del = novo("section", "av-caixa av-deleg", cam);
    del.style.top = DEL.y + "px";
    novo("div", "av-deleg-tit", del, "◆ Delegação");

    const linha = (no, i, filho) => {
      const el = novo("div", "av-linha", cam);
      const y = L0 + i * LIN;
      el.style.top = y + "px";
      const corH = corTipo(no.tipo);
      const rod = no.status === "rodando";
      const forte = rod || no.tipo === "workflow"; // o painel: negrito se rodando ou workflow, esmaecido nos demais
      const faixa = novo("i", "av-faixa", el);
      faixa.style.background = corH;
      const stX = filho ? COL.stF : COL.st;
      if (rod) gira(el, 28).style.left = stX - 14 + "px";
      else novo("i", "av-ok", el).style.left = stX - 12 + "px";
      let x = filho ? COL.chipF : COL.chip;
      let chip = null;
      if (no.tipo) {
        chip = novo("span", "av-chip", el, no.tipo);
        chip.style.left = x + "px";
        x += chip.offsetWidth + COL.vao;
      }
      const desc = novo("span", "av-desc" + (forte ? " forte" : ""), el, no.desc);
      desc.style.left = x + "px";
      desc.style.maxWidth = COL.ctx - COL.vao - x + "px";
      if (desc.offsetWidth > COL.ctx - COL.vao - x + 0.5) console.warn(`arvore: descrição cortada: ${no.desc}`);
      const ctx = novo("span", "av-ctx", el, `<span class="t">${no.ctx}</span>`);
      ctx.style.color = css(corDe(num(no.ctx)));
      ctx.style.transformOrigin = "100% 50%";
      novo("span", "av-sai", el, no.saida);
      novo("span", "av-tempo", el, no.tempo);
      return { el, y, faixa, chip, ctx, cor: rgb(corH) };
    };
    const topo = D.delegacao_topo;
    E.topo = topo.map((no, i) => linha(no, i, false));
    const w = D.workflow_720k;
    E.wf = linha(w.linha, topo.length, false);
    E.wf.ctx.innerHTML = "";
    E.filhos = w.filhos_em_ordem.map((no, k) => linha(no, topo.length + 1 + k, true));
    const fimLinhas = L0 + (topo.length + 1 + E.filhos.length) * LIN;
    const delAlt = fimLinhas + 12 + BB - DEL.y;
    del.style.height = delAlt + "px";
    G.fimDel = DEL.y + delAlt;

    // cápsulas verdes atrás dos contextos dos filhos (acendem no fim)
    for (const f of E.filhos) {
      const tw = f.ctx.querySelector(".t").offsetWidth;
      const c = novo("i", "av-capsula", f.el);
      const dir = COL.ctx + COL.ctxW;
      c.style.left = f2(dir - tw - 13) + "px"; // 13 px antes do número e 7 depois: não encosta no ↑ ao lado
      c.style.width = f2(tw + 20) + "px";
      f.el.insertBefore(c, f.ctx);
      f.capsula = c;
    }

    // ---- árvore e seta (svg do tamanho do painel)
    const sv = novoSvg("svg", { class: "av-arvore", width: PW, height: PH, viewBox: `0 0 ${PW} ${PH}` }, cam);
    E.tronco = novoSvg("path", { class: "av-tronco", d: "" }, sv);
    E.seta = novoSvg("path", { class: "av-seta", d: "", pathLength: 1 }, sv);
    E.ponta = novoSvg("path", { class: "av-ponta", d: "" }, sv);
    G.xTronco = IX + COL.tronco;
    G.xRamo = IX + COL.ramo;
    G.yTronco = E.wf.y + LIN / 2 + 14 + 6; // logo abaixo do ◐ do workflow
    G.yFilho = E.filhos.map((f) => f.y + LIN / 2);
    {
      // a seta sai do crítico (3º filho), corre pelo tronco para cima e entra no implementador (1º filho)
      const xa = IX + COL.stF - 12 - 8;
      const y3 = G.yFilho[2], y1 = G.yFilho[0], xv = G.xTronco, r = 22;
      E.seta.setAttribute(
        "d",
        `M${xa} ${y3} H${xv + r} Q${xv} ${y3} ${xv} ${y3 - r} V${y1 + r} Q${xv} ${y1} ${xv + r} ${y1} H${xa}`,
      );
      E.ponta.setAttribute("d", `M${xa - 15} ${y1 - 12.5} L${xa} ${y1} L${xa - 15} ${y1 + 12.5}`);
      E.ponta.style.transformOrigin = `${xa}px ${y1}px`;
      E.seta.style.strokeDasharray = "1 1";
    }

    // ---- destaque "720 mil tokens" (odômetro)
    const h = (E.heroi = novo("div", "av-heroi", cam));
    h.style.display = "flex";
    h.style.alignItems = "baseline";
    const hn = novo("div", "av-heroi-num", h);
    hn.style.position = "relative";
    const sondaH = novo("span", "av-dig", hn, "000"); // invisível: dá a linha de base do odômetro na fileira
    sondaH.style.position = "relative";
    sondaH.style.visibility = "hidden";
    E.mil = novo("span", "av-heroi-mil", h, "mil");
    E.tok = novo("span", "av-heroi-tok", h, "tokens");
    E.mil.style.position = E.tok.style.position = "relative";
    E.mil.style.marginLeft = "30px";
    E.tok.style.marginLeft = "24px";
    G.milW = 30 + E.mil.offsetWidth;
    G.tokW = 24 + E.tok.offsetWidth;
    const base = novo("i", "", E.mil);
    base.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    const dw = sondaH.offsetWidth / 3;
    G.dw = dw;
    G.heroiW = h.offsetWidth;
    G.heroiBase = base.getBoundingClientRect().top - h.getBoundingClientRect().top; // linha de base no herói
    hn.style.width = f2(3 * dw) + "px";
    E.digitos = [];
    for (let i = 0; i < 3; i++) {
      const pool = [];
      for (let k = 0; k < 6; k++) {
        const s = novo("span", "av-dig", hn, "0");
        s.style.width = f2(dw) + "px";
        pool.push(s);
      }
      E.digitos.push(pool);
    }
    // no centro do plano de leitura (encostado à esquerda), com a linha de base 148 px abaixo do workflow
    G.heroiX = CX_ESQ - G.heroiW / 2;
    G.heroiY = E.wf.y + LIN + 148 - G.heroiBase;
    h.style.left = f2(G.heroiX) + "px";
    h.style.top = f2(G.heroiY) + "px";
    // FLIP: centro dos algarismos no destaque ↔ centro dos algarismos na célula do workflow. O centro visual de um
    // algarismo do SF Pro fica meia altura de versal (0,3525 em) acima da linha de base; as duas linhas de base são
    // medidas, para o número pousar exatamente sobre os algarismos da célula.
    const MEIA_VERSAL = 0.3525;
    G.heroiCx = 1.5 * dw;
    G.heroiCy = G.heroiBase - MEIA_VERSAL * HEROI_PX;
    h.style.transformOrigin = `${f2(G.heroiCx)}px ${f2(G.heroiCy)}px`;
    {
      const c = E.wf.ctx;
      c.innerHTML = `<span class="t">▲<span class="d">720</span>k<i style="display:inline-block;width:0;height:0"></i></span>`;
      const d = c.querySelector(".d"), b = c.querySelector("i");
      const r0 = cam.getBoundingClientRect(), rd = d.getBoundingClientRect();
      G.celCx = rd.left - r0.left + rd.width / 2;
      G.celCy = b.getBoundingClientRect().top - r0.top - MEIA_VERSAL * 36;
      G.celK = 36 / HEROI_PX;
      c.innerHTML = "";
    }

    // ---- legenda das faixas e rodapé
    const leg = novo("div", "av-legenda", cam);
    G.legY = G.fimDel + 24; // o destaque da 1ª faixa (cápsula com 10 px de folga) não encosta na borda da caixa
    leg.style.top = G.legY + "px";
    const item = (f) =>
      `<span class="av-leg"><span class="q" style="color:${css(f.cor)}">■</span> <b style="color:${css(f.cor)}">${f.nome}</b> ${f.texto}</span>`;
    leg.innerHTML = `<div class="av-leg-linha">${item(FX[0])}${item(FX[1])}</div><div class="av-leg-linha">${item(FX[2])}${item(FX[3])}</div>`;
    E.legs = [...leg.querySelectorAll(".av-leg")];
    E.rodape = novo("div", "av-rodape", cam, D.rodape);
    E.rodape.style.top = G.legY + 96 + 14 + "px";

    // ---- tempos com as deixas e as palavras
    const d = M.roteiro.deixas;
    Object.assign(T, {
      orq: d.controlar - 0.42, // a câmera assenta no Orquestrador em «controlar»
      enche: d.janela, // 36,80
      cheio: d.orquestrador, // 37,86
      kpiCam: perto("quantos", 38.6).ini - 0.1, // 38,50
      agentes: d.subagents, // 39,02
      rodando: d.rodando_agora, // 40,84
      queimados: d.queimados, // 42,94
      zero: perto("nessa", 43.7).ini - 0.2, // 43,54
      delCam: perto("e", 45.34).ini - 0.04, // «e eu consigo ver»: 45,30
      cascata: perto("consigo", 45.6).ini, // 45,60
      acende: d.funcao, // 49,14
      agente: d.esse_agente, // 50,28
      conta: d.esse_agente + 0.32, // 50,60: sai da célula assim que a linha chega
      n720: d.n720, // 52,42
      mil: d.mil, // 52,86
      tokens: d.tokens_720, // 53,78
      volta: perto("porque", 54.14).ini, // 54,14
      filhos: [d.implementador, d.revisor, d.critico, d.implementador_2, d.abre_outro, perto("outro", 58.84).ini],
      seta: d.devolve - 0.14, // 57,00
      setaChega: d.devolve + 0.38, // 57,52
      setaSai: perto("abre", 58.56).ini + 0.34, // 58,90
      verde: d.gerindo - 0.06, // 60,00
      legenda: perto("bela", 61.4).ini, // 61,40
    });

    // ---- medidor: instante em que passa de 250k
    G.encher = M.bezier(0.3, 0.06, 0.18, 1);
    {
      let a = 0, b = 1;
      for (let k = 0; k < 40; k++) {
        const m = (a + b) / 2;
        if (G.orqTok * G.encher(m) < ZONA) a = m;
        else b = m;
      }
      T.passou = lerp(T.enche, T.cheio, b);
    }

    // ---- odômetro do 720 e a célula viva depois (o painel é ao vivo: 720k → 729k)
    ODO = montaOdometro();
    // passos irregulares, como as medidas a cada passo do agente. Cada troca cai no respiro entre duas palavras
    // (o olho fica nos filhos que entram na palavra) e a última, o valor real do painel (▲729k), acontece
    // enquanto a linha do workflow ainda está em quadro (a câmera desce para os filhos em 58,72).
    const vivo = num(w.linha.ctx) / 1000;
    const meio = (a, b) => (a + b) / 2;
    const subidas = [
      [meio(d.implementador, d.revisor), 722], // 55,22
      [meio(d.revisor, d.critico), 724], // 55,98
      [meio(d.critico, d.devolve), 726], // 56,73
      [meio(d.implementador_2, d.abre_outro), vivo], // 58,17
    ];
    TIQUES = [[T.volta, 720], ...subidas.filter(([, n]) => n <= vivo)];

    // ---- câmera: planos em px do painel (cx, cy, escala) e o esmaecido dos lados (só quando corta coluna)
    const quadro = (topo, s, cx = PW / 2, fe = 0, fd = 0) => ({ cx, cy: topo + VH / (2 * s), s, fe, fd });
    const perto_ = (topo) => quadro(topo, S_PERTO, CX_ESQ, 0, 46);
    const yWf = E.wf.y, yF0 = E.filhos[0].y;
    const S = {
      // a janela abre um pouco mais aberta e assenta; nos dois planos o topo das caixas de KPI (vazias até a
      // palavra delas) fica na borda esmaecida de baixo, sem virar uma fileira de contornos cortados
      abre: quadro(-24, 0.92),
      orq: quadro(-8, S_LER), // barra do painel + Orquestrador inteiro
      // a borda de baixo do Orquestrador fica no alto, como numa rolagem; na escala 1 o título da Delegação
      // fica com a mesma margem do plano seguinte (e a passagem para ele é só rolagem, sem zoom)
      kpi: quadro(ORQ.y + ORQ.h - 10, 1.0, PW / 2, 8, 8),
      del: quadro(DEL.y + BB + 20 - 8, 1.0, PW / 2, 8, 8), // título + 6 linhas inteiras
      acende: perto_(L0 - 10), // aproxima nos tipos: linhas 1 a 6
      varre: perto_(L0 + 2 * LIN - 10), // desce lendo: linhas 3 a 8
      wf1: perto_(L0 + 6 * LIN - 8), // linhas 7 e 8, o workflow e o espaço do destaque
      wf2: perto_(yWf - 10), // o workflow no alto e os filhos chegando
      verde1: perto_(yF0 - 12), // os 6 filhos
      // fecho: recua para a largura inteira (todas as colunas e a legenda sem corte): filhos 2 a 6, a borda da
      // Delegação e as duas linhas da legenda; a 1ª linha da tabela (implementador) sai pelo alto no vão vazio
      // abaixo do chip dela, e o rodapé (que ficaria cortado embaixo) some
      verde2: quadro(E.filhos[1].y - 10, 1.0, PW / 2, 8, 8),
    };
    G.S = S;
    const planos = [
      [0, S.abre],
      [T.orq, S.orq, MOLA_CAM],
      [T.kpiCam, S.kpi, MOLA_CAM],
      [T.delCam, S.del, MOLA_CAM_LONGA],
      [T.acende - 0.16, S.acende, MOLA_APROXIMA],
      [T.acende + 0.4, S.varre, MOLA_VARRE],
      [T.agente - 0.14, S.wf1, MOLA_CAM],
      [T.volta + 0.06, S.wf2, MOLA_CAM],
      [T.filhos[5] - 0.12, S.verde1, MOLA_CAM],
      [T.legenda - 0.36, S.verde2, MOLA_CAM],
    ];
    const lista = (k, f = (v) => v) => planos.map(([t, p, m]) => [t, f(p[k]), m]);
    CAM = { cx: lista("cx"), cy: lista("cy"), ls: lista("s", Math.log), fe: lista("fe"), fd: lista("fd") };

    j.style.display = "none";
    pronto = true;
  }

  // ---------------------------------------------------------------- odômetro (técnica do contador do Reel anterior)
  // Trocas do número: densas no começo, espaçadas no fim; a última começa antes de «720» para assentar nela.
  // O passo mínimo (0,082 s, como no contador aprovado do Reel anterior) deixa cada número 2 a 3 quadros na tela:
  // com trocas a cada 0,045 s, 3 números se sobrepunham em quase todo quadro e a contagem virava borrão.
  function montaOdometro() {
    const T0 = T.conta + 0.08, T1 = T.n720 - 0.16;
    const Ez = M.bezier(0.22, 0.1, 0.12, 1);
    const V = (t) => 720 * Ez(clamp((t - T0) / (T1 - T0)));
    const intervalo = (u) => 0.082 + 0.03 * (1 - suave(0, 0.2, u)) + 0.16 * Math.pow(suave(0.45, 1, u), 1.4);
    const trocas = [{ t: -1e9, n: 0 }];
    let t = T0;
    while (t < T1) {
      const n = Math.round(V(t));
      if (n > trocas[trocas.length - 1].n && n < 720) trocas.push({ t, n });
      t += intervalo((t - T0) / (T1 - T0));
    }
    while (trocas.length > 2 && T1 - trocas[trocas.length - 1].t < 0.15) trocas.pop();
    trocas.push({ t: T1, n: 720 });
    const casas = [];
    for (let i = 0; i < 3; i++) {
      const lista = [];
      for (const tr of trocas) {
        const d = tr.n >= 10 ** i || i === 0 ? Math.floor(tr.n / 10 ** i) % 10 : null;
        if (!lista.length || lista[lista.length - 1].d !== d) lista.push({ t: tr.t, d });
      }
      casas.push(lista);
    }
    return { trocas, casas };
  }
  const H_ROLA = 0.62 * HEROI_PX; // percurso vertical de um algarismo
  const yDig = (t, e, x) => H_ROLA * (1 - mola(t - e, MOLA_DIG)) - H_ROLA * mola(t - x, MOLA_DIG);
  function desenhaOdometro(t) {
    const dw = G.dw;
    for (let i = 0; i < 3; i++) {
      const xs = (2 - i) * dw;
      const pool = E.digitos[i];
      const seq = ODO.casas[i];
      let usados = 0;
      for (let j = 0; j < seq.length && usados < pool.length; j++) {
        const g = seq[j];
        if (g.d == null) continue;
        const e = g.t, x = j + 1 < seq.length ? seq[j + 1].t : 1e9;
        if (t < e || t - x > 0.8) continue;
        const pin = j === 0 ? 1 : mola(t - e, MOLA_DIG);
        const pout = mola(t - x, MOLA_DIG);
        // quem sai some mais rápido do que quem entra aparece: menos fantasmas com o número limpo
        const a = Math.pow(pin, 1.3) * Math.pow(1 - pout, 2.6);
        if (a < 0.01) continue;
        const y = j === 0 ? -H_ROLA * pout : yDig(t, e, x);
        const y2 = j === 0 ? -H_ROLA * mola(t - 1 / 120 - x, MOLA_DIG) : yDig(t - 1 / 120, e, x);
        const v = Math.abs(y - y2) * 120;
        const borrao = Math.min(6, Math.round((v * 0.006) / 0.7));
        const esc = 1 - 0.12 * Math.min(1, Math.abs(y) / H_ROLA);
        const s = pool[usados++];
        if (s.textContent !== String(g.d)) s.textContent = g.d;
        s.style.visibility = "visible";
        s.style.opacity = f4(a);
        s.style.transform = `translate(${f2(xs)}px, ${f2(y)}px) scale(${f4(esc)})`;
        s.style.filter = borrao > 0 ? `url(#av-mb-${borrao})` : "";
      }
      for (let k = usados; k < pool.length; k++) pool[k].style.visibility = "hidden";
    }
  }
  // cor do número no instante t: a da faixa do valor que está entrando, misturada com a do anterior no mesmo ritmo
  // em que os algarismos trocam (antes a cor mudava no instante da troca e o número velho, ainda na tela, já
  // aparecia na cor do novo: 165 em âmbar, 375 em vermelho)
  const corOdo = (t) => {
    let j = 0;
    for (let k = 0; k < ODO.trocas.length; k++) if (ODO.trocas[k].t <= t) j = k;
    const novo = corDe(ODO.trocas[j].n * 1000);
    if (j === 0) return novo;
    return mistura(corDe(ODO.trocas[j - 1].n * 1000), novo, clamp(mola(t - ODO.trocas[j].t, MOLA_DIG)));
  };

  // célula do workflow depois do destaque: os algarismos que mudam trocam como o .numericText do SwiftUI: o novo
  // sobe de baixo e entra em foco, o velho sobe, encolhe e desfoca. Antes o algarismo nítido saía 20 px para
  // fora da linha e lia como expoente ("▲72⁵₆k").
  function celulaViva(t) {
    let i = 0;
    for (let k = 0; k < TIQUES.length; k++) if (TIQUES[k][0] <= t) i = k;
    const txt = (n) => `▲${n}k`;
    const novoT = txt(TIQUES[i][1]);
    const velho = i > 0 ? txt(TIQUES[i - 1][1]) : novoT;
    const p = i > 0 ? mola(t - TIQUES[i][0], { resposta: 0.36, amortecimento: 1 }) : 1;
    if (p >= 0.995 || velho.length !== novoT.length) return `<span class="t">${novoT}</span>`;
    const a = clamp(p * 1.3), b = clamp(1 - p * 1.7);
    let h = "";
    for (let c = 0; c < novoT.length; c++) {
      if (novoT[c] === velho[c]) h += novoT[c];
      else
        h +=
          `<span class="av-rolo"><span style="transform:translateY(${f2(14 * (1 - p))}px) scale(${f4(lerp(0.72, 1, p))});` +
          `opacity:${f4(a)};filter:blur(${f2(5 * (1 - p))}px)">${novoT[c]}</span>` +
          `<span class="sai" style="transform:translateY(${f2(-14 * p)}px) scale(${f4(lerp(1, 0.72, p))});` +
          `opacity:${f4(b)};filter:blur(${f2(5 * p)}px)">${velho[c]}</span></span>`;
    }
    return `<span class="t">${h}</span>`;
  }

  // ---------------------------------------------------------------- quadro
  function update(t, L = M.layout(t)) {
    if (!pronto) return;
    const J = E.janela;
    if (t < T.de || t >= T.ate) {
      J.style.display = "none";
      R.style.clipPath = "";
      return;
    }
    // ---- a cena fica atrás da janela do vídeo enquanto ela se move: só existe acima da borda de cima dele
    // (4 px de folga). Na entrada o vídeo desce e descobre o painel; na saída ele cresce e o cobre.
    const corte = 1920 - (L.quadro.y - 4);
    if (corte >= 1920 - 236) {
      // a borda do vídeo está acima da janela inteira: nada da cena aparece
      J.style.display = "none";
      R.style.clipPath = "";
      return;
    }
    R.style.clipPath = corte > 1920 - 866 + 6 ? `inset(0 0 ${f2(clamp(corte, 0, 1920))}px 0)` : "";
    // ---- janela: materializa com o palco (sobe 24 px e cresce de 0,94 a 1 a partir da borda de cima: a de baixo
    // nunca passa de y 772) e, quando o vídeo volta a crescer, recua enquanto é coberta
    const pe = mola(t - T.entra, MOLA_ENTRA);
    const pr = mola(t - T.recua, { resposta: 0.4, amortecimento: 1 });
    const op = clamp(pe * 1.8) * lerp(1, 0.82, pr);
    if (op <= 0.002) {
      J.style.display = "none";
      return;
    }
    J.style.display = "";
    J.style.visibility = "visible";
    J.style.opacity = op >= 0.999 ? "1" : f4(op);
    const esc = lerp(0.94, 1, pe) * lerp(1, 0.965, pr);
    const dy = 24 * (1 - pe) - 10 * pr;
    J.style.transform = Math.abs(dy) > 0.01 || Math.abs(esc - 1) > 1e-4 ? `translateY(${f2(dy)}px) scale(${f4(esc)})` : "";
    const desf = 10 * (1 - clamp(pe));
    J.style.filter = desf > 0.05 ? `blur(${f2(desf)}px)` : "";

    // ---- câmera
    const cx = M.passos(t, CAM.cx), cy = M.passos(t, CAM.cy), s = Math.exp(M.passos(t, CAM.ls));
    E.cam.style.transform = `translate(${f2(VW / 2 - cx * s)}px, ${f2(VH / 2 - cy * s)}px) scale(${f4(s)})`;
    // borda de rolagem: em cima e embaixo sempre; dos lados só quando o plano corta uma coluna
    const fe = Math.max(0, M.passos(t, CAM.fe)), fd = Math.max(0, M.passos(t, CAM.fd));
    const mv = "linear-gradient(to bottom, transparent 0, #000 14px, #000 calc(100% - 18px), transparent 100%)";
    const mh = `linear-gradient(to right, transparent 0, #000 ${f2(fe)}px, #000 calc(100% - ${f2(fd)}px), transparent 100%)`;
    const vs = E.vista.style;
    vs.webkitMaskImage = vs.maskImage = `${mv}, ${mh}`;
    vs.webkitMaskComposite = "source-in";
    vs.maskComposite = "intersect";

    // ---- spinners (todos no mesmo tique, como o painel)
    const ang = giro(t);
    for (const g of E.giras) g.style.transform = `rotate(${f2(ang)}deg)`;

    orquestrador(t);
    kpis(t);
    delegacao(t);
  }

  // ---------------------------------------------------------------- Orquestrador
  function orquestrador(t) {
    const u = clamp((t - T.enche) / (T.cheio - T.enche));
    const tok = G.orqTok * G.encher(u);
    const cor = corDe(tok, 2500);
    E.tokens.textContent = fmt(Math.round(tok / 100) * 100);
    E.tokens.style.color = css(cor);
    E.pct.textContent = Math.round(tok / 1e4) + "%";
    E.orq.style.borderColor = css(cor);
    // bloco parcial acende pelo menos pela metade (o ▐ do painel): o 1º bloco âmbar depois da marca se lê
    for (const b of E.blocos) {
      const k = clamp((tok - b.de) / 25000);
      b.ch.style.width = f2((k <= 0 ? 0 : Math.max(k, 0.5)) * 100) + "%";
    }
    // a marca de 250k dá um toque quando o medidor passa por ela
    E.marca.style.transform = `scaleY(${f4(toque(t, T.passou + 0.04, 1.26))})`;
    mat(E.estado, mola(t - (T.passou + 0.02), M.MOLA.agil), { y: 14, escala: 0.98, desfoque: 6 });
  }

  // ---------------------------------------------------------------- KPIs
  // As cinco caixas já estão no painel, apagadas (borda cinza, só o rótulo); cada uma acende na sua palavra:
  // a borda ganha a cor dela, o número entra e conta.
  function kpis(t) {
    const quando = [T.agentes, T.rodando, T.queimados, T.queimados + 0.06, T.zero];
    const conta = [0.5, 0, 1.25, 1.25, 0];
    E.kpis.forEach((k, i) => {
      const t0 = quando[i];
      const a = mola(t - (t0 - 0.12), M.MOLA.agil);
      k.el.style.borderColor = css(mistura(GUIA, k.cor, clamp(a)));
      k.r.style.color = css(mistura(TINTA3, TINTA2, clamp(a)));
      const pop = toque(t, t0 - 0.02, 1.045);
      k.el.style.transform = Math.abs(pop - 1) > 1e-4 ? `scale(${f4(pop)})` : "";
      if (!mat(k.v, a, { y: 14, escala: 0.9, desfoque: 6 })) return;
      if (conta[i] > 0) {
        const uu = M.ease.saida(clamp((t - (t0 - 0.08)) / conta[i]));
        const n = k.alvo * uu;
        k.vt.textContent = uu >= 1 ? k.txt : k.alvo >= 1000 ? fmt(n) : String(Math.round(n));
      } else k.vt.textContent = k.txt;
    });
  }

  // ---------------------------------------------------------------- Delegação
  function delegacao(t) {
    // linhas de cima: cascata; tipos acendem em sequência; recuam quando o workflow é o assunto
    const foco = M.presenca(t, T.agente - 0.04, T.volta + 0.2, { entra: M.MOLA.suave, sai: M.MOLA.suave });
    E.topo.forEach((L, i) => {
      const p = mola(t - (T.cascata + i * T.passoCascata - 0.1), M.MOLA.agil);
      if (!mat(L.el, p, { y: 18, escala: 0.985, desfoque: 5, op: lerp(1, 0.36, foco), bloco: true })) return;
      // foco no workflow: as outras linhas recuam e perdem um pouco de nitidez (profundidade de campo)
      if (foco > 0.003 && p >= 0.995) L.el.style.filter = `blur(${f2(1.8 * clamp(foco))}px)`;
      const ta = T.acende + i * T.passoAcende;
      const k = mola(t - (ta - 0.06), { resposta: 0.3, amortecimento: 1 });
      L.faixa.style.opacity = f4(lerp(0.4, 1, k));
      if (L.chip) {
        L.chip.style.background = css(L.cor, lerp(0.2, 1, k));
        L.chip.style.color = css(mistura(L.cor, TINTA_CHIP, k));
        const pop = toque(t, ta, 1.08);
        L.chip.style.transform = Math.abs(pop - 1) > 1e-4 ? `scale(${f4(pop)})` : "";
      }
    });

    // workflow: entra em «Esse agente aqui»
    const W = E.wf;
    if (mat(W.el, mola(t - (T.agente - 0.1), M.MOLA.agil), { y: 18, escala: 0.985, desfoque: 5, bloco: true })) {
      W.chip.style.background = css(W.cor);
      W.chip.style.color = css(TINTA_CHIP);
      heroi(t);
    } else E.heroi.style.display = "none";

    // filhos: um por palavra, com a árvore desenhando
    E.filhos.forEach((F, k) => {
      const tk = T.filhos[k];
      if (!mat(F.el, mola(t - (tk - 0.16), M.MOLA.agil), { x: -22, escala: 0.97, desfoque: 5, bloco: true })) return;
      F.chip.style.background = css(F.cor);
      F.chip.style.color = css(TINTA_CHIP);
      // o implementador recebe a seta do crítico
      if (k === 0) {
        const pop = toque(t, T.setaChega + 0.02, 1.09);
        F.chip.style.transform = Math.abs(pop - 1) > 1e-4 ? `scale(${f4(pop)})` : "";
      }
      // «gerindo»: os contextos acendem no verde da faixa "genialidade", de cima para baixo
      const tv = T.verde + k * T.passoVerde;
      mat(F.capsula, mola(t - (tv - 0.08), M.MOLA.agil), { escala: 0.7 });
      const pv = toque(t, tv, 1.08);
      F.ctx.style.transform = Math.abs(pv - 1) > 1e-4 ? `scale(${f4(pv)})` : "";
    });
    arvore(t);

    // «bela janela»: "genialidade até 250k" ganha destaque; as outras faixas recuam. O rodapé some quando a
    // câmera começa a descer (ele ficaria cortado na borda de baixo do plano final).
    const kl = mola(t - (T.legenda - 0.1), M.MOLA.suave);
    E.legs.forEach((el, i) => {
      if (i === 0) {
        const a = 0.17 * kl;
        el.style.background = a > 0.002 ? `rgba(74,222,128,${f4(a)})` : "";
        el.style.boxShadow = a > 0.002 ? `0 0 0 ${f2(10 * kl)}px rgba(74,222,128,${f4(a)})` : "";
        el.style.transform = kl > 0.001 ? `scale(${f4(lerp(1, 1.06, kl))})` : "";
      } else el.style.opacity = f4(lerp(1, 0.36, kl));
    });
    const kr = 1 - mola(t - (T.legenda - 0.36), M.MOLA.saida);
    E.rodape.style.visibility = kr > 0.002 ? "visible" : "hidden";
    E.rodape.style.opacity = f4(kr);
  }

  // tronco da árvore (├─ nos filhos, ╰─ no último) e a seta curva do crítico
  function arvore(t) {
    const xv = G.xTronco, xr = G.xRamo, r = 12;
    let d = "";
    let ultimo = -1, yFim = G.yTronco, gUlt = 0;
    for (let k = 0; k < E.filhos.length; k++) {
      const tk = T.filhos[k];
      const g = suave(tk - 0.36, tk - 0.14, t);
      if (g <= 0) break;
      const y0 = k === 0 ? G.yTronco : G.yFilho[k - 1];
      yFim = lerp(y0, G.yFilho[k], g);
      ultimo = k;
      gUlt = g;
    }
    if (ultimo >= 0) {
      const yl = G.yFilho[ultimo];
      const hU = suave(T.filhos[ultimo] - 0.2, T.filhos[ultimo] - 0.02, t);
      if (gUlt >= 1) {
        d += `M${xv} ${G.yTronco} V${f2(yl - r)} Q${xv} ${f2(yl)} ${xv + r} ${f2(yl)}`;
        if (hU > 0) d += ` H${f2(xv + r + (xr - xv - r) * hU)}`;
      } else d += `M${xv} ${G.yTronco} V${f2(yFim)}`;
      for (let k = 0; k < ultimo; k++) d += ` M${xv} ${f2(G.yFilho[k])} H${xr}`;
    }
    E.tronco.setAttribute("d", d);

    // seta: sai do crítico, volta pela árvore e chega no implementador
    const u = clamp((t - T.seta) / (T.setaChega - T.seta));
    const some = suave(T.setaSai, T.setaSai + 0.32, t);
    E.seta.style.opacity = f4(u > 0 ? 1 - some : 0);
    E.seta.style.strokeDashoffset = f4(1 - M.ease.meio(u));
    const pp = suave(0.86, 1, u);
    E.ponta.style.opacity = f4(pp * (1 - some));
    E.ponta.style.transform = `scale(${f4(lerp(0.4, 1, pp))})`;
  }

  // destaque "720 mil tokens": sai da célula, conta, ganha «mil» e «tokens» e volta para a célula.
  // Ida (molas): primeiro desce para fora da linha, depois vai para o centro e cresce.
  // Volta (curvas com fim exato): encolhe e anda para baixo da célula, depois sobe para ela, sem passar por cima da
  // descrição do workflow. O "▲" e o "k" da célula aparecem enquanto o número sobe, e os algarismos trocam com os
  // da célula em 2 quadros, já pousados no lugar deles: sem fantasma e sem "720" solto na coluna.
  const SAI_Y = { resposta: 0.45, amortecimento: 1 };
  const SAI_X = { resposta: 0.58, amortecimento: 1 };
  const SAI_K = { resposta: 0.52, amortecimento: 1 };
  const EZ_VX = M.bezier(0.32, 0, 0.12, 1), EZ_VY = M.bezier(0.45, 0, 0.18, 1), EZ_VK = M.bezier(0.3, 0, 0.2, 1);
  const VOLTA = { x: [0, 0.3], y: [0.06, 0.34], k: [0, 0.34] }; // [atraso, duração] em s, a partir de «porque»
  const POUSO = Math.max(...Object.values(VOLTA).map(([a, b]) => a + b)); // 0,40 s
  function heroi(t) {
    const H = E.heroi;
    const c = E.wf.ctx;
    if (t < T.conta) {
      H.style.display = "none";
      c.innerHTML = "";
      return;
    }
    const iy = mola(t - T.conta, SAI_Y), ix = mola(t - (T.conta + 0.05), SAI_X), ik = mola(t - (T.conta + 0.02), SAI_K);
    const u = ([a, d]) => clamp((t - T.volta - a) / d);
    const vx = EZ_VX(u(VOLTA.x)), vy = EZ_VY(u(VOLTA.y)), vk = EZ_VK(u(VOLTA.k));
    const qx = ix * (1 - vx), qy = iy * (1 - vy), qk = ik * (1 - vk);
    // célula: vazia enquanto o número está fora; o "▲" e o "k" entram enquanto ele sobe; os algarismos trocam no pouso
    const tPouso = T.volta + POUSO;
    const afixo = M.ease.saida(clamp((t - (tPouso - 0.09)) / 0.08));
    const celOp = clamp((t - (tPouso - 0.035)) / 0.067);
    c.style.opacity = "1";
    c.style.color = css(corDe(TIQUES[0][1] * 1000));
    if (celOp >= 0.999) c.innerHTML = celulaViva(t);
    else if (afixo > 0.002)
      c.innerHTML =
        `<span class="t"><span style="opacity:${f4(afixo)}">▲</span><span style="opacity:${f4(celOp)}">${TIQUES[0][1]}</span>` +
        `<span style="opacity:${f4(afixo)}">k</span></span>`;
    else c.innerHTML = "";
    // herói: na ida aparece logo; na volta fica inteiro até pousar e troca com a célula
    const opH = t < T.volta ? clamp(ik * 4) : 1 - celOp;
    if (opH <= 0.002) {
      H.style.display = "none";
      return;
    }
    H.style.display = "flex";
    H.style.visibility = "visible";
    H.style.opacity = opH >= 0.999 ? "1" : f4(opH);
    // em «720» o número assenta com um toque curto (o odômetro para ali)
    const k = lerp(G.celK, 1, qk) * (t < T.volta ? toque(t, T.n720 + 0.03, 1.035) : 1);
    // «mil» e «tokens»: entram na palavra; na volta saem logo, antes de o número andar
    const fator = t >= T.volta ? 1 - M.ease.saida(clamp((t - T.volta) / 0.2)) : 1;
    const pMil = mola(t - (T.mil - 0.1), M.MOLA.agil), pTok = mola(t - (T.tokens - 0.1), M.MOLA.agil);
    // o conjunto se recentraliza (mola) a cada palavra que chega: só o que já está na tela conta na largura
    const vis = 3 * G.dw + G.milW * clamp(pMil) + G.tokW * clamp(pTok);
    const centra = (G.heroiW - vis) / 2;
    const dx = (G.celCx - (G.heroiX + G.heroiCx)) * (1 - qx) + centra * qx;
    const dy = (G.celCy - (G.heroiY + G.heroiCy)) * (1 - qy);
    H.style.transform = `translate(${f2(dx)}px, ${f2(dy)}px) scale(${f4(k)})`;
    // cor da faixa do valor mostrado (verde, âmbar, laranja, vermelho), trocando junto com os algarismos
    H.style.color = css(corOdo(t));
    desenhaOdometro(t);
    mat(E.mil, pMil, { y: 16, escala: 0.96, desfoque: 8, op: fator });
    mat(E.tok, pTok, { y: 16, escala: 0.96, desfoque: 8, op: fator });
  }

  M.cena("arvore", {
    z: 20,
    init(raiz) {
      R = raiz;
      // os dados reais vêm de dados/reais.json; o motor espera esta promessa antes do 1º quadro
      M._precargas.push(
        fetch("dados/reais.json")
          .then((r) => r.json())
          .then((j) => {
            D = j.arvore;
            monta(raiz);
          })
          .catch((e) => console.error("arvore: " + (e.stack || e))),
      );
    },
    update,
  });
})();
