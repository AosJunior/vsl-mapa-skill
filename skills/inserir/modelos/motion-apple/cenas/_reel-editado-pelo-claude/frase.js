// Cena "frase" (15,98 a 19,44 s, no palco)
// «ou até mesmo aquela frase que eu escutei a vida inteira sendo riscada.»
// A tela do iMessage (aparência clara: fundo branco, balão recebido cinza) é o cartão padrão do palco, no mesmo
// lugar, tamanho e raio do cartão do perfil/gráfico (80, 236, 920×536, raio 44): o branco cobre o gráfico e fica.
// A câmera está perto da conversa: o balão é o do iMessage (Body de 17 pt, medidas em pt) ampliado até a pilha de
// três ocupar a tela. Em «mesmo» o indicador de digitação do iMessage (pílula cinza, três pontos em onda, cauda de
// duas bolinhas) aparece no branco; em «frase» a mesma pílula se alarga e vira a primeira mensagem. Os três balões
// "Não vai dar certo." são mensagens seguidas do mesmo remetente (só o último tem cauda) e a conversa sobe a cada
// chegada, recentrando a pilha. Em «ris-ca-da» um traço risca cada balão, um por sílaba, e em 19,06 a frase explode
// como o efeito Explode do iMessage: letras e pedaços do traço voam com arrasto, giro curto, desfoque e opacidade
// caindo; os balões estouram. Depois a tela sai, antes do palco fechar. Tudo é função pura de t.
(() => {
  // ---- a tela: cartão padrão do palco (o mesmo do perfil e do gráfico); coordenadas internas são relativas a ela
  const Z = { x: 80, y: 236, w: 920, h: 536, r: 44 };

  // ---- o balão: medidas do iMessage em pt, desenhadas com 1 pt = TAM/17 px
  const TAM = 66; // corpo do texto (px): o Body de 17 pt ampliado
  const PT = TAM / 17;
  const K = TAM / 50; // escala em relação à v1 (texto de 50 px): traço e explosão crescem junto
  const FONTE = "SF Pro Display"; // texto de 52 px para cima é Display (régua do LEIAME; o iOS troca o corte pelo tamanho)
  const TRACKING = -0.01; // em; Display nesse tamanho
  const TEXTO = "N\u00e3o vai dar certo."; // "Não vai dar certo." (escape: independe da codificação do servidor)
  const H = 36 * PT; // balão de uma linha (36 pt): pílula
  const LH = 22 * PT; // entrelinha do Body
  const PAD_E = 12.5 * PT; // recuo do texto no lado da cauda
  const PAD_D = 12 * PT;
  const GAP = 3 * PT; // entre balões seguidos do mesmo remetente
  const CAUDA = 6 * PT; // quanto a cauda sai para a esquerda do corpo
  const N = 3;
  const PILHA = N * H + (N - 1) * GAP;
  const RESPIRO = (Z.h - PILHA) / 2; // margem da pilha completa: em cima, embaixo e à esquerda (até a ponta da cauda)
  const X0 = RESPIRO + CAUDA; // borda esquerda do corpo do balão
  // base do balão mais novo com n balões na conversa: a pilha fica no meio da tela a cada chegada
  const ancora = (n) => Z.h / 2 + (n * (H + GAP) - GAP) / 2;
  const ANCORA = ancora(N);
  const MARGEM = 34 * K; // os pedaços da explosão ficam dentro da tela
  // indicador de digitação (pt): pílula da altura do balão, três pontos, cauda de duas bolinhas no canto de baixo
  const DIG = { w: 58 * PT, ponto: 8.5 * PT, vao: 4.5 * PT };
  const BOLINHAS = [
    { cx: 2 * PT, cy: 32 * PT, d: 12 * PT }, // a grande encosta no canto do corpo
    { cx: -5 * PT, cy: 40 * PT, d: 6 * PT }, // a pequena, solta, mais para fora
  ];

  // deixas: a tela cobre o cartão do gráfico (mesmo lugar e tamanho) antes de ele começar a sair, em «até»:
  // o gráfico se dissolve no branco e o branco fica; alguém digita em «mesmo»; o digitando vira a mensagem em
  // «frase» e as seguintes chegam em «escutei» e «inteira»; o risco acompanha «ris-ca-da»
  const TELA_ENTRA = 15.98;
  const MOLA_TELA_ENTRA = { resposta: 0.22, amortecimento: 1 }; // só opacidade: o branco não pisca nem anda
  const DIGITA = 16.15; // «mesmo» (16,06): o indicador chega quando o gráfico já se dissolveu
  const ONDA = { pico: 16.21, passo: 0.12, periodo: 0.66 }; // os pontos escurecem um depois do outro
  // 0: a pílula começa a virar a mensagem e a frase está inteira em «frase» (16,62); 1 e 2: chegam e assentam
  // em «escutei» (17,26) e «inteira» (17,98)
  const CHEGA = [16.46, 17.17, 17.89];
  const RISCO = [[18.6, 18.79], [18.72, 18.91], [18.84, 19.03]];
  const EXPLODE = 19.06; // letras e pedaços do traço saem
  const ESTOURO = 19.08; // o balão estoura logo depois, com as letras já saindo dele
  const DUR_ESTOURO = 0.075;
  const TELA_SAI = 19.28; // a explosão já assentou; o palco fecha em 19,45
  const DUR_TELA_SAI = 0.16; // curva com fim definido (some em 19,44): o cartão não fica como fantasma sobre o vídeo
  const ATIVA = [15.95, 19.75];

  const MOLA_CHEGA = { resposta: 0.34, amortecimento: 0.8 }; // balão novo cresce da cauda
  const MOLA_ROLA = { resposta: 0.42, amortecimento: 0.95 }; // a conversa sobe para abrir espaço
  const ROLA_ANTES = 0.1; // s: a conversa começa a subir antes de o balão nascer
  const MOLA_CAUDA = { resposta: 0.24, amortecimento: 1 }; // a cauda do balão anterior se recolhe
  const ARRASTO = 9.5; // 1/s: desaceleração dos pedaços (deslocamento = D·(1 − e^(−k·τ)))
  const GRAVIDADE = 520 * K; // px/s²: os pedaços caem um pouco enquanto somem
  const TRACO = Math.round(0.12 * TAM); // espessura do risco (px), um pouco mais que a haste da letra
  const tracoEase = M.bezier(0.5, 0, 0.2, 1); // caneta: arranca e assenta

  const ns = "http://www.w3.org/2000/svg";
  const f2 = (v) => v.toFixed(2);
  const f4 = (v) => v.toFixed(4);
  const suave5 = (x) => x * x * x * (x * (6 * x - 15) + 10); // smootherstep: meio íngreme, pontas paradas

  let raizEl, tela;
  const bolhas = []; // {fundo, texto, cauda, risco, letras:[], cacos:[], bolinhas, pontos, pontosEls} (os 3 últimos só no 1º)
  let W = 0, CX = 0, CY = 0;
  let geo = {}; // medidas do texto

  // Cauda do balão recebido (canto inferior esquerdo), em pt, origem no canto superior esquerdo do corpo.
  // Desenho do iMessage: a lateral desce reta, abre numa ponta para baixo e para a esquerda e volta pela
  // base num arco côncavo. Cobre também o canto do corpo para a junção não aparecer.
  const caudaPath = (h) =>
    [
      `M 0 ${h / 2}`,
      `L 0 ${h - 10}`,
      `C 0 ${h - 1} -5 ${h} -5 ${h}`,
      `L -6 ${h}`,
      `C -1 ${h + 1} 3 ${h - 1} 7 ${h - 4}`,
      `C 10 ${h} 15 ${h} 15 ${h}`,
      `L 18 ${h}`,
      `L 18 ${h / 2}`,
      "Z",
    ].join(" ");

  // Lançamento de um pedaço: direção radial a partir do centro da pilha (com dispersão angular), distância total
  // com arrasto, giro, profundidade (a maioria vem para a câmera e cresce; o resto se afasta e encolhe) e vida
  // curta. Determinístico (seed). O ponto final fica dentro da tela: sem espaço, o vetor encurta na mesma direção.
  function lanca(rnd, gx, gy, { dist, giro, vida, perto = 0.6 }) {
    const ux = (gx - CX) / (W / 2);
    const uy = (gy - CY) / (PILHA / 2);
    const ang = Math.atan2(uy * 0.85, ux) + (rnd() - 0.5) * 1.0;
    const d = M.lerp(dist[0], dist[1], rnd()) * K * (0.7 + 0.5 * Math.min(1, Math.hypot(ux, uy)));
    let dx = Math.cos(ang) * d;
    let dy = Math.sin(ang) * d * 0.85;
    const folgaX = dx < 0 ? gx - MARGEM : Z.w - MARGEM - gx;
    const folgaY = dy < 0 ? gy - MARGEM : Z.h - MARGEM - gy;
    const k = Math.min(1, folgaX / Math.max(1e-3, Math.abs(dx)), folgaY / Math.max(1e-3, Math.abs(dy)));
    dx *= Math.max(0, k);
    dy *= Math.max(0, k);
    const vemPraCamera = rnd() < perto;
    return {
      dx,
      dy,
      giro: (rnd() < 0.5 ? -1 : 1) * M.lerp(giro[0], giro[1], rnd()),
      vida: M.lerp(vida[0], vida[1], rnd()),
      escala: vemPraCamera ? M.lerp(1.35, 2.3, rnd()) : M.lerp(0.55, 0.85, rnd()),
      atraso: 0.02 * Math.min(1, Math.hypot(ux, uy) / 1.4) + rnd() * 0.006, // a onda sai do centro
    };
  }

  // Estado de um pedaço τ segundos depois da explosão: arrasto no deslocamento, no giro e na escala, um pouco
  // de gravidade, e o desfoque cresce com a profundidade e com o sumiço. `resta` (1 → 0) apaga o que sobrou
  // quando a tela começa a sair, antes do branco: nada de letra fantasma dentro do cartão que some.
  function voo(el, L, t, resta = 1) {
    const tau = t - EXPLODE - L.atraso;
    if (tau <= 0) {
      el.style.visibility = "visible";
      el.style.transform = "";
      el.style.opacity = "1";
      el.style.filter = "";
      return;
    }
    const f = 1 - Math.exp(-ARRASTO * tau);
    const queda = 0.5 * GRAVIDADE * tau * tau;
    const q = M.clamp((tau - 0.04) / (L.vida - 0.04));
    const op = (1 - M.ease.entrada(q)) * resta;
    if (op <= 0.002) {
      el.style.visibility = "hidden";
      return;
    }
    const s = 1 + (L.escala - 1) * f;
    el.style.visibility = "visible";
    el.style.opacity = f4(op);
    el.style.transform = `translate(${f2(L.dx * f)}px, ${f2(L.dy * f + queda)}px) rotate(${f2(L.giro * f)}deg) scale(${f4(s)})`;
    const desfoque = (0.2 + Math.abs(s - 1) * 3.2 + 3.5 * q * q) * K;
    el.style.filter = `blur(${f2(desfoque)}px)`;
  }

  M.cena("frase", {
    z: 21, // acima do perfil: a tela branca do iMessage cobre a saída do gráfico
    init(raiz) {
      raizEl = raiz;
      const familia = `"${FONTE}", system-ui, sans-serif`;

      // --- mede o texto com o tracking escolhido
      const med = document.createElement("div");
      med.className = "frase-medidor";
      med.style.fontFamily = familia;
      med.style.fontSize = TAM + "px";
      med.style.lineHeight = LH + "px";
      med.style.letterSpacing = TRACKING + "em";
      const medido = document.createElement("span");
      medido.textContent = TEXTO;
      const sonda = document.createElement("span");
      sonda.className = "frase-sonda";
      med.append(medido, sonda);
      raiz.appendChild(med);
      const c0 = med.getBoundingClientRect();
      const no = medido.firstChild;
      const glifos = [];
      for (let i = 0; i < TEXTO.length; i++) {
        const r = document.createRange();
        r.setStart(no, i);
        r.setEnd(no, i + 1);
        const b = r.getBoundingClientRect();
        glifos.push({ ch: TEXTO[i], x: b.left - c0.left, w: b.width });
      }
      const larguraTexto = medido.getBoundingClientRect().width;
      const base = sonda.getBoundingClientRect().top - c0.top; // linha de base dentro da linha
      med.remove();

      // tinta do ponto final (o risco termina nele, não no avanço)
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `400 ${TAM}px "${FONTE}"`;
      const ponto = ctx.measureText(".");
      const ultimo = glifos[glifos.length - 1];

      W = PAD_E + larguraTexto + PAD_D;
      const topoTexto = (H - LH) / 2;
      const yRisco = topoTexto + base - 0.3027 * TAM; // posição de tachado da própria fonte (620/2048 em)
      const xRisco0 = PAD_E + glifos[0].x - 4 * K;
      const xRisco1 = PAD_E + ultimo.x + ponto.actualBoundingBoxRight + 4 * K;
      geo = { topoTexto, base, yRisco, xRisco0, xRisco1 };
      CX = X0 + W / 2;
      CY = ANCORA - PILHA / 2;

      // --- a tela: cartão branco do tamanho da zona; tudo da cena vive dentro dela
      tela = document.createElement("div");
      tela.className = "frase-tela";
      tela.style.width = Z.w + "px";
      tela.style.height = Z.h + "px";
      tela.style.borderRadius = Z.r + "px";
      raiz.appendChild(tela);

      const camadaFundo = document.createElement("div");
      camadaFundo.className = "frase-camada";
      const camadaTexto = document.createElement("div");
      camadaTexto.className = "frase-camada";
      tela.append(camadaFundo, camadaTexto);

      for (let i = 0; i < N; i++) {
        const yFinal = ANCORA - H - (N - 1 - i) * (H + GAP);

        // fundo: corpo em pílula + cauda (SVG), opacidade aplicada no grupo para não marcar a junção
        const fundo = document.createElement("div");
        fundo.className = "frase-fundo";
        fundo.style.width = W + "px";
        fundo.style.height = H + "px";
        const corpo = document.createElement("div");
        corpo.className = "frase-corpo";
        const cauda = document.createElementNS(ns, "svg");
        cauda.setAttribute("class", "frase-cauda");
        // caixa da cauda em pt: x −7…19, y H/2…H+2
        const cx0 = -7, cy0 = 36 / 2, cw = 26, ch = 36 / 2 + 2;
        cauda.setAttribute("viewBox", `${cx0} ${cy0} ${cw} ${ch}`);
        cauda.setAttribute("width", cw * PT);
        cauda.setAttribute("height", ch * PT);
        cauda.style.left = cx0 * PT + "px";
        cauda.style.top = cy0 * PT + "px";
        const caminho = document.createElementNS(ns, "path");
        caminho.setAttribute("d", caudaPath(36));
        cauda.appendChild(caminho);
        fundo.append(corpo, cauda);
        camadaFundo.appendChild(fundo);

        // o primeiro balão nasce do indicador de digitação: as bolinhas da cauda moram no mesmo grupo do corpo
        // (mesma cor, uma opacidade só: sem marca na junção) e os pontos ficam por cima, numa camada própria
        let bolinhas = null, pontos = null, pontosEls = null;
        if (i === 0) {
          bolinhas = BOLINHAS.map((c) => {
            const el = document.createElement("div");
            el.className = "frase-bolinha";
            el.style.left = f2(c.cx - c.d / 2) + "px";
            el.style.top = f2(c.cy - c.d / 2) + "px";
            el.style.width = f2(c.d) + "px";
            el.style.height = f2(c.d) + "px";
            fundo.appendChild(el);
            return el;
          });
          pontos = document.createElement("div");
          pontos.className = "frase-digitando";
          pontosEls = [0, 1, 2].map((k) => {
            const el = document.createElement("div");
            el.className = "frase-ponto";
            const cx = DIG.w / 2 + (k - 1) * (DIG.ponto + DIG.vao);
            el.style.left = f2(cx - DIG.ponto / 2) + "px";
            el.style.top = f2(H / 2 - DIG.ponto / 2) + "px";
            el.style.width = f2(DIG.ponto) + "px";
            el.style.height = f2(DIG.ponto) + "px";
            pontos.appendChild(el);
            return el;
          });
          camadaTexto.appendChild(pontos);
        }

        // texto: letras posicionadas onde o layout com kerning as pôs
        const texto = document.createElement("div");
        texto.className = "frase-texto";
        texto.style.width = W + "px";
        texto.style.height = H + "px";
        const letras = [];
        glifos.forEach((g, j) => {
          if (g.ch === " ") return;
          const el = document.createElement("span");
          el.className = "frase-letra";
          el.textContent = g.ch;
          el.style.fontFamily = familia;
          el.style.left = f2(PAD_E + g.x) + "px";
          el.style.top = f2(topoTexto) + "px";
          el.style.lineHeight = LH + "px";
          el.style.fontSize = TAM + "px";
          el.style.width = f2(g.w) + "px";
          const gx = X0 + PAD_E + g.x + g.w / 2;
          const gy = yFinal + yRisco;
          const rnd = M.aleatorio(4100 + i * 131 + j * 17);
          const L = lanca(rnd, gx, gy, { dist: [170, 380], giro: [8, 45], vida: [0.26, 0.4] });
          texto.appendChild(el);
          letras.push({ el, L });
        });

        // risco + pedaços do risco (aparecem na explosão no lugar exato do traço)
        const risco = document.createElement("div");
        risco.className = "frase-risco";
        risco.style.height = TRACO + "px";
        texto.appendChild(risco);
        const cacos = [];
        const comp = xRisco1 - xRisco0;
        const rc = M.aleatorio(9000 + i * 71);
        const cortes = [0];
        const nCacos = 6 + (i % 2);
        for (let k = 1; k < nCacos; k++) cortes.push((k + (rc() - 0.5) * 0.7) / nCacos);
        cortes.push(1);
        for (let k = 0; k < nCacos; k++) {
          const a = xRisco0 + comp * cortes[k];
          const b = xRisco0 + comp * cortes[k + 1];
          const el = document.createElement("div");
          el.className = "frase-caco";
          el.style.left = f2(a) + "px";
          el.style.top = f2(yRisco - TRACO / 2) + "px";
          el.style.width = f2(b - a) + "px";
          el.style.height = TRACO + "px";
          const L = lanca(rc, X0 + (a + b) / 2, yFinal + yRisco, { dist: [150, 320], giro: [12, 75], vida: [0.24, 0.36], perto: 0.4 });
          texto.appendChild(el);
          cacos.push({ el, L });
        }
        camadaTexto.appendChild(texto);
        bolhas.push({ fundo, texto, cauda, risco, letras, cacos, bolinhas, pontos, pontosEls });
      }
    },

    update(t) {
      const ativo = t >= ATIVA[0] && t <= ATIVA[1];
      raizEl.style.display = ativo ? "" : "none";
      if (!ativo) return;

      // --- a tela: entra só com opacidade (cobre o cartão do gráfico, no mesmo lugar) e sai depois da
      // explosão recuando, subindo um pouco e desfocando, como os outros cartões. A curva tem fim definido e meio
      // íngreme (poucos quadros de branco a meio caminho, que sobre o vídeo escuro vira uma placa cinza), e o
      // desfoque é leve: num cartão branco grande, desfoque forte vira névoa.
      const entra = M.clamp(M.mola(t - TELA_ENTRA, MOLA_TELA_ENTRA));
      const sai = suave5(M.entre(t, TELA_SAI, TELA_SAI + DUR_TELA_SAI));
      const resta = Math.pow(M.clamp(1 - M.entre(t, TELA_SAI, TELA_SAI + 0.6 * DUR_TELA_SAI)), 2);
      const pt = entra * (1 - sai);
      if (pt <= 0.002) {
        tela.style.display = "none"; // display, não visibility: filhos marcados "visible" não vazam
        return;
      }
      tela.style.display = "block";
      tela.style.opacity = f4(pt);
      const et = M.lerp(1, 0.95, sai);
      tela.style.transform = `translate(${f2(Z.x + (Z.w / 2) * (1 - et))}px, ${f2(Z.y + (Z.h / 2) * (1 - et) - 14 * sai)}px) scale(${f4(et)})`;
      tela.style.filter = sai > 0.01 ? `blur(${f2(3 * sai)}px)` : "";

      // quantos balões a conversa já tem (mola em cada chegada): a pilha sobe e se recentra, abrindo espaço um
      // pouco antes de o balão nascer (sem isso o terceiro nasceria cortado pela borda de baixo). O indicador de
      // digitação já ocupa o lugar da primeira mensagem, que nasce dele sem rolar.
      const n = M.passos(t, [
        [0, 0],
        [DIGITA - ROLA_ANTES, 1, MOLA_ROLA],
        [CHEGA[1] - ROLA_ANTES, 2, MOLA_ROLA],
        [CHEGA[2] - ROLA_ANTES, 3, MOLA_ROLA],
      ]);
      const base = ancora(n);

      bolhas.forEach((b, i) => {
        const p = M.mola(t - (i === 0 ? DIGITA : CHEGA[i]), MOLA_CHEGA);
        const vis = M.clamp(p * 2.4);
        if (vis <= 0.001) {
          // display (não visibility): letras e pedaços marcados "visible" num quadro anterior não vazam
          b.fundo.style.display = "none";
          b.texto.style.display = "none";
          if (b.pontos) b.pontos.style.display = "none";
          return;
        }
        b.fundo.style.display = "block";
        const y = base - H - (n - 1 - i) * (H + GAP);
        // cresce a partir da ponta da cauda
        const e = M.lerp(0.5, 1, p);
        const ox = -CAUDA, oy = H;
        const chegada = `translate(${f2(X0 + ox * (1 - e))}px, ${f2(y + oy * (1 - e))}px) scale(${f4(e)})`;

        // só o primeiro: 0 = pílula do digitando, 1 = mensagem. O corpo se alarga a partir da esquerda, os pontos e
        // as bolinhas somem no começo, a cauda do iMessage cresce e o texto aparece dentro do corpo que abre
        const m = i === 0 ? M.mola(t - CHEGA[0], MOLA_CHEGA) : 1;
        const larg = i === 0 ? M.lerp(DIG.w, W, m) : W;
        const some = i === 0 ? M.clamp(m / 0.3) : 1; // pontos e bolinhas saem antes de o texto entrar
        if (i === 0) {
          b.fundo.style.width = f2(larg) + "px";
          for (const el of b.bolinhas) {
            if (some >= 0.999) {
              el.style.display = "none";
              continue;
            }
            el.style.display = "block";
            el.style.opacity = f4(1 - some);
            el.style.transform = some > 0 ? `scale(${f4(M.lerp(1, 0.4, some))})` : "";
          }
          if (some >= 0.999) b.pontos.style.display = "none";
          else {
            b.pontos.style.display = "block";
            b.pontos.style.opacity = f4(vis * (1 - some));
            b.pontos.style.transform = chegada;
            b.pontosEls.forEach((el, k) => {
              const c = 0.5 + 0.5 * Math.cos((2 * Math.PI * (t - (ONDA.pico + k * ONDA.passo))) / ONDA.periodo);
              el.style.opacity = f4(M.lerp(0.25, 0.62, c * c)); // pulso estreito: um ponto escuro por vez
              el.style.transform = some > 0 ? `scale(${f4(M.lerp(1, 0.6, some))})` : "";
            });
          }
        }

        // texto acompanha o balão
        const revela = i === 0 ? M.clamp((m - 0.25) / 0.45) : 1;
        if (vis * revela <= 0.001) b.texto.style.display = "none";
        else {
          b.texto.style.display = "block";
          b.texto.style.visibility = "visible";
          b.texto.style.opacity = f4(vis * revela);
          b.texto.style.transform = chegada;
          // o texto não passa do corpo enquanto ele se alarga: recorte com a mesma pílula
          const corte = W - larg;
          b.texto.style.clipPath = corte > 0.5 ? `inset(0px ${f2(corte)}px 0px 0px round ${f2(H / 2)}px)` : "";
        }

        // fundo: chegada e, na explosão, estouro (cresce um pouco a partir do centro e some)
        const q = M.clamp((t - ESTOURO - 0.015 * Math.abs(i - 1)) / DUR_ESTOURO); // o do meio estoura primeiro
        if (q >= 1) {
          b.fundo.style.visibility = "hidden";
        } else {
          b.fundo.style.visibility = "visible";
          if (q > 0) {
            const s = 1 + 0.035 * M.ease.saida(q);
            b.fundo.style.transform = `translate(${f2(X0 + (W / 2) * (1 - s))}px, ${f2(y + (H / 2) * (1 - s))}px) scale(${f4(s)})`;
            b.fundo.style.opacity = f4(vis * (1 - q));
          } else {
            b.fundo.style.transform = chegada;
            b.fundo.style.opacity = f4(vis);
          }
        }

        // cauda: só o balão mais novo do grupo tem; a anterior se recolhe quando chega o próximo. A do primeiro
        // balão só cresce quando o digitando vira mensagem.
        const cresce = i === 0 ? M.clamp(m) : 1;
        const recolhe = i < N - 1 ? M.mola(t - CHEGA[i + 1], MOLA_CAUDA) : 0;
        const kc = cresce * (1 - recolhe);
        const sc = M.lerp(0.55, 1, kc);
        b.cauda.style.opacity = f4(kc);
        // escala em torno da base da cauda (2 pt, 30 pt)
        const ax = (2 - -7) * PT, ay = (30 - 18) * PT;
        b.cauda.style.transform = `translate(${f2(ax * (1 - sc))}px, ${f2(ay * (1 - sc))}px) scale(${f4(sc)})`;

        // risco: desenha da esquerda para a direita
        const pr = tracoEase(M.entre(t, RISCO[i][0], RISCO[i][1]));
        const largura = (geo.xRisco1 - geo.xRisco0) * pr;
        if (largura > 0.5 && t < EXPLODE) {
          const alt = Math.min(TRACO, largura); // a ponta da caneta encosta e o traço cresce dela
          b.risco.style.visibility = "visible";
          b.risco.style.transform = `translate(${f2(geo.xRisco0)}px, ${f2(geo.yRisco - alt / 2)}px)`;
          b.risco.style.width = f2(largura) + "px";
          b.risco.style.height = f2(alt) + "px";
        } else {
          b.risco.style.visibility = "hidden";
        }

        // explosão
        const explodiu = t >= EXPLODE;
        for (const c of b.cacos) {
          if (explodiu) voo(c.el, c.L, t, resta);
          else c.el.style.visibility = "hidden";
        }
        for (const l of b.letras) {
          if (explodiu) voo(l.el, l.L, t, resta);
          else {
            l.el.style.visibility = "";
            l.el.style.transform = "";
            l.el.style.opacity = "";
            l.el.style.filter = "";
          }
        }
      });
    },
  });
})();
