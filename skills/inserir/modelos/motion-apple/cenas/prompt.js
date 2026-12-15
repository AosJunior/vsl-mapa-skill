// Cena "prompt" (65,90–86,9 s, palco, z 20). A selfie do Junior fica na janela de baixo; o conteúdo vive na zona.
//   65,98  «É simples»           o campo de digitar do app Claude (tema escuro) sobe de trás da borda do vídeo, que
//                                desce enquanto o palco se forma, e se materializa grande na zona
//   67,98  «pede»                o campo ganha foco: a borda clareia e o cursor pisca
//   68,80–76,44 prompt falado    digitado junto com a fala: cada palavra começa no instante em que é dita e sai
//                                letra a letra (≤ 1/30 s por letra, acaba antes do fim da palavra), com o cursor à
//                                frente. As letras já estão no lugar final (medido no init): nenhuma palavra pula de
//                                linha no meio. O campo cresce uma linha por vez, com mola, e fica centrado na zona.
//                                É a legenda desse trecho (a cena "legenda" se cala de 68,70 a 76,50).
//   76,44  «Então»               o botão de enviar acende (pronto)
//   78,64  «print»               captura de tela do iOS: flash branco fora da janela do vídeo e o campo encolhe com
//                                mola até a miniatura de borda branca no canto de baixo à esquerda da zona
//   80,06                        a miniatura sai para a esquerda, acelerando (como quando a prévia é dispensada)
//   80,26  «fácil»               o medidor da janela de contexto (faixas reais do mod) chega da direita, compacto:
//                                só o título e a barra; as células acendem da esquerda para a direita
//   82,66  «resposta ruim»       o cartão abre uma linha embaixo e nela entra só "crítico 400k+", sob a faixa
//                                vermelha, que se acende; em «ruim» a faixa apaga célula por célula, da direita, e o
//                                rótulo esmaece junto
//   83,62  «está aproveitando»   atenção e alerta recuam
//   84,44  «melhor»              a faixa verde sobe e o rótulo vira "genialidade até 250k", sob ela; a borda do
//                                cartão fica verde (a cor do estado, como no bloco do orquestrador do mod)
//   85,52  «janela de contexto»  um contorno de seleção se desenha em volta da faixa verde
//   86,36  fim de «contexto»     o cartão se recolhe para o centro da zona até o tamanho do ícone do Instagram: o
//                                conteúdo encolhe junto e some; o ícone (desenhado pela cena "final", inteiro e com o
//                                canto dele) acende no centro do cartão, que se desfaz em volta dele. Sem buraco nem
//                                dois objetos ao mesmo tempo: é uma forma só que vira a outra (M.medidorFecha).
// O medidor diz uma coisa de cada vez: a barra; depois o crítico; depois a genialidade.
// Tudo é função pura de t. Fora de 65,90–87,00 a raiz fica display:none.
(() => {
  // dados/reais.json → prompt_falado (texto exato; o init confere palavra por palavra contra M.palavras)
  const PROMPT =
    "Cara, eu preciso que você crie um mod para que eu tenha um orquestrador, e esse orquestrador rastreia os subagents que eu uso e quantos tokens eles estão usando.";
  // dados/reais.json → arvore.faixas (nome, limite e cor). A barra é desenhada em escala na janela de 1.0M do
  // orquestrador (arvore.orquestrador.janela): uma célula = 50k; os limites caem em 250k, 300k e 400k.
  const FAIXAS = [
    { nome: "genialidade", ate: "até 250k", rgb: [74, 222, 128], celulas: 5 }, // #4ade80
    { nome: "atenção", ate: "até 300k", rgb: [245, 158, 11], celulas: 1 }, // #f59e0b
    { nome: "alerta", ate: "até 400k", rgb: [251, 146, 60], celulas: 2 }, // #fb923c
    { nome: "crítico", ate: "400k+", rgb: [239, 68, 68], celulas: 12 }, // #ef4444
  ];
  const DESLIGADA = [59, 59, 57]; // célula apagada: branco 9% sobre o fundo do cartão (#262624)

  // ---- geometria (px do quadro; dentro do campo, px do campo)
  const C = {
    w: 920,
    padT: 32,
    padB: 32,
    lh: 60,
    textoX: 104, // início da coluna de texto (depois do "+")
    mais: 48,
    env: 76,
    cursorH: 54,
    cursorDy: 3, // do topo da linha ao topo do cursor (centrado na caixa das letras)
  };
  const RODAPE = { gap: 18, h: 50, x: 34 }; // "Automático", alinhado ao "+"
  // miniatura da captura: escala, canto de baixo à esquerda da zona e borda branca (px do campo: 18 × 0,4 ≈ 7 px na tela)
  const MINI = { k: 0.4, x: 80, base: 756, borda: 18, raio: 50 };
  const BARRA = { gapCelula: 8, gapFaixa: 20 };
  // medidor: cartão compacto (título + barra) que abre uma linha de estado embaixo (px do cartão)
  const MED = { padT: 42, padB: 46, titulo: 66, vaoBarra: 36, barra: 80, vaoEstado: 36, estado: 56, raio: 44 };
  MED.hCompacto = MED.padT + MED.titulo + MED.vaoBarra + MED.barra + MED.padB; // 270
  MED.hCheio = MED.hCompacto + MED.vaoEstado + MED.estado; // 362
  // recolhimento até o ícone do Instagram (o mesmo da cena "final": lado 224, canto 22,5%)
  const MOLA_FECHA = { resposta: 0.5, amortecimento: 1 };
  // em p (progresso da mola): o conteúdo some até 0,34; o ícone, inteiro e com o canto dele, acende no centro de
  // 0,30 a 0,70 (lado de 300 px indo para 224, com folga dentro do cartão); o resto do cartão escuro em volta se
  // desfaz de 0,70 a 0,93; daí em diante a forma é da cena "final"
  const FECHA = { someConteudo: 0.34, iconeDe: 0.3, iconeAte: 0.7, ladoIni: 300, cartaoDe: 0.7, troca: 0.93 };

  // ---- molas
  const MOLA_ENTRA = { resposta: 0.5, amortecimento: 0.88 }; // o campo grande chega com peso
  const MOLA_LINHA = { resposta: 0.36, amortecimento: 0.9 }; // o campo abre uma linha
  const MOLA_ENCOLHE = { resposta: 0.42, amortecimento: 0.86 }; // a captura voa para o canto (mola do iOS)
  const MOLA_FOCO = { resposta: 0.3, amortecimento: 1 };
  const ANTECIPA_LINHA = 0.1; // o campo começa a abrir a linha antes de a palavra cair nela

  const f2 = (v) => v.toFixed(2);
  const f4 = (v) => v.toFixed(4);
  const suave5 = (x) => x * x * x * (x * (6 * x - 15) + 10); // smootherstep: fim definido, pontas paradas
  const mistura = (a, b, k) => a.map((v, i) => Math.round(M.lerp(v, b[i], k)));
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

  // cursor ocioso: aceso 0,5 s, apaga em 0,1 s, apagado 0,3 s, acende em 0,1 s (o piscar do ponto de inserção)
  const piscar = (dt) => {
    const u = ((dt % 1) + 1) % 1;
    if (u < 0.5) return 1;
    if (u < 0.6) return 1 - M.ease.meio((u - 0.5) / 0.1);
    if (u < 0.9) return 0;
    return M.ease.meio((u - 0.9) / 0.1);
  };

  const E = {}; // elementos
  const T = {}; // tempos (s)
  const G = {}; // medidas
  const letras = []; // {el, t, x1, linha}
  const celulas = []; // {el, faixa, i, j}
  let raizEl;

  M.cena("prompt", {
    z: 20,
    init(raiz) {
      raizEl = raiz;
      const d = M.roteiro.deixas;
      const Z = M.roteiro.geometrias.palco.zona; // {x:80, y:236, w:920, h:536}
      G.Z = Z;
      G.CY = Z.y + Z.h / 2;

      // ---------------------------------------------------------- tempos
      T.ativa = [65.9, 87.0];
      T.entra = 65.98;
      T.rodape = T.entra + 0.07;
      T.foco = d.pede - 0.08;
      T.cursor = d.pede; // 67,98
      T.pronto = d.prompt_ate; // 76,44
      T.flash = d.print - 0.04; // o pico cai no quadro de «print» (78,633)
      T.encolhe = d.print - 0.02;
      T.miniSai = 80.06;
      T.miniSaiDur = 0.32;
      T.medidor = 80.26;
      T.celulas = T.medidor + 0.06;
      T.ruim = d.resposta_ruim - 0.1; // a faixa vermelha se acende chegando em «resposta» (82,80)
      T.expande = T.ruim - 0.04; // o cartão abre a linha de estado um instante antes
      T.rotuloRuim = T.ruim + 0.02;
      T.apaga = d.resposta_ruim + 0.24; // e apaga da direita para a esquerda durante «ruim»
      T.recua = M.acha("está", 2).ini - 0.08; // «está aproveitando» (83,70)
      T.melhor = d.melhor_janela - 0.06; // 84,44
      T.janela = d.janela_contexto - 0.06; // 85,52
      T.fecha = 86.36; // fim de «contexto» (86,04–86,46): recolhe até o ícone do Instagram

      // ---------------------------------------------------------- palavras da fala
      const P = M.palavras;
      const i0 = P.findIndex((p) => Math.abs(p.ini - d.prompt_de) < 0.03);
      const ws = PROMPT.split(" ");
      const fala = P.slice(i0, i0 + ws.length);
      ws.forEach((w, k) => {
        if (!fala[k] || fala[k].w !== w) console.error(`prompt: esperava "${w}" e achei "${fala[k]?.w}"`);
      });

      // ---------------------------------------------------------- DOM
      raiz.innerHTML = `
        <div class="pr-campo">
          <svg class="pr-mais" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 10v28M10 24h28"/></svg>
          <div class="pr-dica">Digite / para comandos</div>
          <div class="pr-texto"></div>
          <div class="pr-cursor"></div>
          <div class="pr-enviar"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 33V8M9 19 20 8l11 11"/></svg></div>
        </div>
        <div class="pr-rodape">Automático</div>
        <div class="pr-medidor">
          <div class="pr-m-corpo">
            <div class="pr-m-titulo"><span class="pr-m-losango">◆</span><span>Janela de contexto</span></div>
            <div class="pr-m-barra"></div>
            <div class="pr-m-estado"></div>
          </div>
          <div class="pr-m-borda"></div>
        </div>
        <div class="pr-flash"></div>`;
      const $ = (s) => raiz.querySelector(s);
      Object.assign(E, {
        campo: $(".pr-campo"),
        mais: $(".pr-mais"),
        dica: $(".pr-dica"),
        texto: $(".pr-texto"),
        cursor: $(".pr-cursor"),
        enviar: $(".pr-enviar"),
        rodape: $(".pr-rodape"),
        medidor: $(".pr-medidor"),
        corpo: $(".pr-m-corpo"),
        barra: $(".pr-m-barra"),
        estado: $(".pr-m-estado"),
        borda: $(".pr-m-borda"),
        flash: $(".pr-flash"),
      });

      // texto: uma <span> por palavra, uma por letra; espaço normal entre palavras (a quebra de linha é a do navegador)
      fala.forEach((p, k) => {
        if (k) E.texto.appendChild(document.createTextNode(" "));
        const sp = document.createElement("span");
        sp.className = "pr-p";
        const ch = [...ws[k]];
        const dur = Math.max(0.06, p.fim - p.ini);
        const passo = Math.min(1 / 30, (0.8 * dur) / ch.length); // a palavra termina antes de acabar de ser dita
        ch.forEach((c, j) => {
          const el = document.createElement("span");
          el.className = "pr-c";
          el.textContent = c;
          sp.appendChild(el);
          letras.push({ el, t: p.ini + j * passo, palavra: k });
        });
        E.texto.appendChild(sp);
      });

      // medição (o campo ainda está no layout: display:block, sem transformação)
      E.campo.style.display = "block";
      E.campo.style.visibility = "hidden";
      const base = E.texto.getBoundingClientRect();
      for (const l of letras) {
        const r = l.el.getBoundingClientRect();
        l.x1 = r.right - base.left;
        l.linha = Math.floor((r.top - base.top + C.lh / 2) / C.lh);
      }
      E.campo.style.display = "none";
      E.campo.style.visibility = "";
      G.linhas = letras[letras.length - 1].linha + 1;
      // instante em que cada linha recebe a primeira letra
      T.linha = [];
      for (const l of letras) if (T.linha[l.linha] == null) T.linha[l.linha] = l.t;
      T.primeira = letras[0].t;
      G.passosLinhas = [[0, 1]];
      for (let i = 1; i < G.linhas; i++) G.passosLinhas.push([T.linha[i] - ANTECIPA_LINHA, i + 1, MOLA_LINHA]);
      // o bloco inteiro (campo + rodapé) tem de caber na zona com o campo crescido
      G.hCheio = C.padT + G.linhas * C.lh + C.padB;
      const bloco = G.hCheio + RODAPE.gap + RODAPE.h;
      if (bloco > Z.h) console.error(`prompt: o campo com ${G.linhas} linhas (${bloco} px) não cabe na zona (${Z.h} px)`);

      // ---------------------------------------------------------- medidor
      const larg = C.w - 88;
      const nCel = FAIXAS.reduce((a, f) => a + f.celulas, 0);
      const cw = (larg - (nCel - FAIXAS.length) * BARRA.gapCelula - (FAIXAS.length - 1) * BARRA.gapFaixa) / nCel;
      let x = 0, i = 0;
      FAIXAS.forEach((f, fi) => {
        if (fi) x += BARRA.gapFaixa - BARRA.gapCelula;
        for (let j = 0; j < f.celulas; j++, i++) {
          const el = document.createElement("i");
          el.className = "pr-m-cel";
          el.style.left = f2(x) + "px";
          el.style.width = f2(cw) + "px";
          E.barra.appendChild(el);
          celulas.push({ el, faixa: fi, i, j });
          x += cw + BARRA.gapCelula;
        }
      });
      G.nCel = nCel;
      G.fimVerde = FAIXAS[0].celulas * (cw + BARRA.gapCelula) - BARRA.gapCelula;
      // contorno de seleção em volta da faixa verde (pathLength 1: desenha com stroke-dashoffset)
      const folga = 13, sobe = 12; // a faixa verde sobe até ~11 px no destaque
      const sw = G.fimVerde + 2 * folga, sh = 80 + 2 * folga + sobe;
      E.barra.insertAdjacentHTML(
        "beforeend",
        `<svg class="pr-m-selecao" width="${f2(sw)}" height="${f2(sh)}" viewBox="0 0 ${f2(sw)} ${f2(sh)}" style="left:${-folga}px;top:${-folga - sobe}px" aria-hidden="true"><rect pathLength="1" x="2" y="2" width="${f2(sw - 4)}" height="${f2(sh - 4)}" rx="22" ry="22"/></svg>`,
      );
      E.selecao = raiz.querySelector(".pr-m-selecao rect");
      E.selecaoSvg = raiz.querySelector(".pr-m-selecao");

      // linha de estado: um rótulo por vez, cada um sob a sua faixa ("crítico" à direita, sob o vermelho;
      // "genialidade" à esquerda, sob o verde). Texto e cor de dados/reais.json → arvore.faixas.
      const criaRotulo = (f, lado) => {
        const el = document.createElement("div");
        el.className = "pr-m-item " + lado;
        el.innerHTML = `<i class="pr-m-qd" style="background:${rgb(f.rgb)}"></i><b style="color:${rgb(f.rgb)}">${f.nome}</b><span>${f.ate}</span>`;
        E.estado.appendChild(el);
        return el;
      };
      E.rotCritico = criaRotulo(FAIXAS[3], "pr-m-dir");
      E.rotGenial = criaRotulo(FAIXAS[0], "pr-m-esq");

      // posição: o cartão aberto e o compacto ficam a ±23 px do centro da zona; a barra não se mexe ao abrir
      G.ret = { x: Z.x, y: Math.round(G.CY - (MED.hCompacto + MED.hCheio) / 4), w: C.w, h: MED.hCheio, r: MED.raio };
      if (G.ret.y < Z.y || G.ret.y + MED.hCheio > Z.y + Z.h) console.error("prompt: o medidor aberto sai da zona");
      E.medidor.style.display = "block";
      E.medidor.style.visibility = "hidden";
      E.medidor.style.height = MED.hCheio + "px";
      const rc = E.medidor.getBoundingClientRect(), rb = E.barra.getBoundingClientRect(), re = E.estado.getBoundingClientRect();
      // o desenho do cartão tem de bater com as medidas usadas na animação
      if (Math.abs(rb.top - rc.top - (MED.padT + MED.titulo + MED.vaoBarra)) > 1 || Math.abs(re.top - rc.top - (MED.hCompacto + MED.vaoEstado - MED.padB)) > 1)
        console.error(`prompt: medidor fora do desenho (barra ${(rb.top - rc.top).toFixed(1)}, estado ${(re.top - rc.top).toFixed(1)})`);
      const wCrit = E.rotCritico.getBoundingClientRect().width, wGen = E.rotGenial.getBoundingClientRect().width;
      if (Math.max(wCrit, wGen) > C.w - 88) console.error("prompt: rótulo do medidor não cabe no cartão");
      E.medidor.style.display = "none";
      E.medidor.style.visibility = "";

      // recolhimento até o ícone do Instagram: o mesmo retângulo que a cena "final" usa para o ícone
      const IC = M.iconeFinal || { lado: 224, canto: 0.225 };
      G.icone = { x: 540 - IC.lado / 2, y: G.CY - IC.lado / 2, w: IC.lado, h: IC.lado, r: IC.canto * IC.lado };
      // retângulo do cartão em t (a partir de T.fecha) e quanto o ícone já acendeu; a cena "final" lê isto
      M.medidorFecha = (t) => {
        if (t < T.fecha) return null;
        const p = M.mola(t - T.fecha, MOLA_FECHA);
        const A = G.ret, B = G.icone;
        const q = M.clamp(p);
        return {
          p,
          // cartão escuro (desta cena)
          x: M.lerp(A.x, B.x, p),
          y: M.lerp(A.y, B.y, p),
          w: M.lerp(A.w, B.w, p),
          h: M.lerp(A.h, B.h, p),
          r: M.lerp(A.r, B.r, q),
          cartao: 1 - suave5(M.entre(q, FECHA.cartaoDe, FECHA.troca)),
          // ícone (da cena "final"): centro, lado e opacidade
          cx: M.lerp(A.x + A.w / 2, B.x + B.w / 2, p),
          cy: M.lerp(A.y + A.h / 2, B.y + B.h / 2, p),
          lado: M.lerp(FECHA.ladoIni, B.w, p),
          icone: suave5(M.entre(q, FECHA.iconeDe, FECHA.iconeAte)),
          troca: q >= FECHA.troca,
        };
      };
      M.medidorInicio = T.fecha;

      M.promptMedidas = {
        linhas: G.linhas,
        tLinhas: T.linha.map((v) => +v.toFixed(3)),
        textoPorLinha: Array.from({ length: G.linhas }, (_, k) =>
          letras.filter((l) => l.linha === k).map((l) => l.el.textContent).join(""),
        ),
        hCheio: G.hCheio,
        medidor: { ...G.ret, hCompacto: MED.hCompacto, wCritico: +wCrit.toFixed(1), wGenial: +wGen.toFixed(1) },
        icone: G.icone,
        T: { ...T, linha: undefined },
      };
    },

    update(t, L) {
      const ativo = t >= T.ativa[0] && t <= T.ativa[1];
      raizEl.style.display = ativo ? "" : "none";
      if (!ativo) return;
      // enquanto o palco se forma, tudo da cena fica atrás da borda de cima do vídeo (que desce)
      raizEl.style.clipPath =
        t < T.entra + 0.9 ? `inset(0 0 ${f2(M.clamp(M.Q.H - (L.quadro.y - 4), 0, M.Q.H))}px 0)` : "";
      campo(t);
      flash(t, L);
      medidor(t);
    },
  });

  // ------------------------------------------------------------------ campo de digitar e captura
  function campo(t) {
    const pe = M.mola(t - T.entra, MOLA_ENTRA);
    const sai = M.ease.entrada(M.entre(t, T.miniSai, T.miniSai + T.miniSaiDur));
    if (pe <= 0.002 || sai >= 1) {
      E.campo.style.display = "none";
      E.rodape.style.display = "none";
      return;
    }
    // linhas (com mola) → altura do campo; o bloco campo + rodapé fica centrado na zona
    const n = M.passos(t, G.passosLinhas);
    const H = C.padT + n * C.lh + C.padB;
    const B = H + RODAPE.gap + RODAPE.h;
    const topo = G.CY - B / 2;
    // entrada: materializa em volta do centro do bloco
    const se = M.lerp(0.95, 1, pe);
    const dy = 36 * (1 - pe);
    let x = 540 + (G.Z.x - 540) * se;
    let y = G.CY + (topo - G.CY) * se + dy;
    let s = se;
    // captura: o campo encolhe até a miniatura (a mola do iOS passa um pouco do canto e volta)
    const pp = t < T.encolhe ? 0 : M.mola(t - T.encolhe, MOLA_ENCOLHE);
    if (pp > 0) {
      x = M.lerp(x, MINI.x, pp);
      y = M.lerp(y, MINI.base - H * MINI.k, pp);
      s = M.lerp(s, MINI.k, pp);
    }
    // a miniatura sai para a esquerda, acelerando, até passar da borda da tela
    x -= sai * (MINI.x + C.w * MINI.k + 80);

    const c = E.campo.style;
    c.display = "block";
    c.height = f2(H) + "px";
    c.transform = `translate(${f2(x)}px, ${f2(y)}px) scale(${f4(s)})`;
    c.opacity = f4(M.clamp(pe * 1.3));
    c.filter = pe < 0.985 ? `blur(${f2(10 * (1 - M.clamp(pe)))}px)` : "";
    c.borderRadius = f2(M.lerp(40, MINI.raio, M.clamp(pp))) + "px";
    // borda de 1,5 px que clareia no foco; na captura, a moldura branca da miniatura cresce por fora
    const foco = M.mola(t - T.foco, MOLA_FOCO);
    const aBorda = M.lerp(0.1, 0.24, foco);
    const moldura = MINI.borda * M.clamp(pp);
    c.boxShadow =
      `inset 0 0 0 1.5px rgba(255,255,255,${f4(aBorda)}), 0 0 0 ${f2(moldura)}px #fff, ` +
      `0 28px 70px rgba(0,0,0,${f4(0.3 + 0.12 * M.clamp(pp))}), 0 8px 20px rgba(0,0,0,0.16)`;

    // "+" e enviar na linha de baixo (ficam com a última linha enquanto o campo cresce)
    const meio = H - C.padB - C.lh / 2;
    E.mais.style.top = f2(meio - C.mais / 2) + "px";
    E.enviar.style.top = f2(meio - C.env / 2) + "px";
    const pr = M.mola(t - T.pronto, { resposta: 0.28, amortecimento: 1 });
    const pop = M.passos(t, [
      [0, 1],
      [T.pronto - 0.06, 1.12, M.MOLA.agil],
      [T.pronto + 0.1, 1, { resposta: 0.42, amortecimento: 0.82 }],
    ]);
    E.enviar.style.opacity = f4(M.lerp(0.38, 1, M.clamp(pr)));
    E.enviar.style.transform = pop !== 1 ? `scale(${f4(pop)})` : "";

    // placeholder até a primeira letra; letras no instante delas
    E.dica.style.visibility = t < T.primeira ? "inherit" : "hidden";
    let k = -1;
    for (let i = 0; i < letras.length; i++) {
      const vis = t >= letras[i].t;
      letras[i].el.style.visibility = vis ? "inherit" : "hidden";
      if (vis) k = i;
    }

    // cursor: aparece em «pede», firme enquanto digita, pisca parado; some na captura
    if (t < T.cursor || t >= T.flash + 0.02) E.cursor.style.display = "none"; // some sob o flash, não antes
    else {
      const ultimo = k >= 0 ? letras[k].t : T.cursor;
      const op = piscar(t - ultimo);
      E.cursor.style.display = op > 0.002 ? "block" : "none";
      E.cursor.style.opacity = f4(op);
      const cx = k >= 0 ? C.textoX + letras[k].x1 + 2 : C.textoX - 1;
      const cy = C.padT + (k >= 0 ? letras[k].linha : 0) * C.lh + C.cursorDy;
      E.cursor.style.transform = `translate(${f2(cx)}px, ${f2(cy)}px)`;
    }

    // "Automático": embaixo do campo, fora dele; não entra na captura (some com o flash)
    const pr2 = M.mola(t - T.rodape, MOLA_ENTRA);
    const opR = M.clamp(pr2 * 1.3) * (1 - M.clamp((t - T.flash) / 0.12));
    if (opR <= 0.002) E.rodape.style.display = "none";
    else {
      const r = E.rodape.style;
      r.display = "block";
      r.opacity = f4(opR);
      const se2 = M.lerp(0.95, 1, pr2);
      const rx = 540 + (G.Z.x + RODAPE.x - 540) * se2;
      const ry = G.CY + (topo + H + RODAPE.gap - G.CY) * se2 + 36 * (1 - pr2);
      r.transform = `translate(${f2(rx)}px, ${f2(ry)}px) scale(${f4(se2)})`;
      r.filter = pr2 < 0.985 ? `blur(${f2(8 * (1 - M.clamp(pr2)))}px)` : "";
    }
  }

  // ------------------------------------------------------------------ flash da captura
  // Véu branco sobre tudo, menos a janela do vídeo (furo com o canto dela): pico no quadro de «print», cai rápido.
  function flash(t, L) {
    const d = t - T.flash;
    const a = d <= 0 ? 0 : 0.88 * M.clamp(d / 0.034) * Math.exp(-Math.max(0, d - 0.034) / 0.075);
    if (a < 0.004) {
      E.flash.style.display = "none";
      return;
    }
    const q = L.quadro;
    const s = E.flash.style;
    s.display = "block";
    s.left = f2(q.x) + "px";
    s.top = f2(q.y) + "px";
    s.width = f2(q.w) + "px";
    s.height = f2(q.h) + "px";
    s.borderRadius = f2(q.r) + "px";
    s.boxShadow = `0 0 0 3000px rgba(255,255,255,${f4(a)})`;
  }

  // ------------------------------------------------------------------ medidor da janela de contexto
  // sombra do cartão (--sombra-cartao) → a do ícone da cena "final" (0 14 32 .30, 0 4 10 .14), em k de 0 a 1
  const sombraMedidor = (k) =>
    `0 ${f2(M.lerp(28, 14, k))}px ${f2(M.lerp(70, 32, k))}px rgba(0,0,0,0.3), ` +
    `0 ${f2(M.lerp(8, 4, k))}px ${f2(M.lerp(20, 10, k))}px rgba(0,0,0,${f4(M.lerp(0.16, 0.14, k))})`;

  function medidor(t) {
    const pe = M.mola(t - T.medidor, M.MOLA.agil);
    const fe = M.medidorFecha(t); // recolhimento até o ícone (null antes de T.fecha)
    if (t < T.medidor || pe <= 0.002 || (fe && fe.troca)) {
      E.medidor.style.display = "none";
      return;
    }
    const m = E.medidor.style;
    m.display = "block";
    const op = M.clamp(pe * 1.25) * (fe ? fe.cartao : 1);
    m.opacity = op >= 0.9995 ? "1" : f4(op);
    // entrada: chega da direita, sobe um pouco e entra em foco
    const e = M.lerp(0.96, 1, pe);
    const dx = 64 * (1 - pe), dy = 22 * (1 - pe);
    m.transform = Math.abs(dx) > 0.01 || Math.abs(e - 1) > 1e-4 ? `translate(${f2(dx)}px, ${f2(dy)}px) scale(${f4(e)})` : "";
    const desf = 8 * (1 - M.clamp(pe));
    m.filter = desf > 0.05 ? `blur(${f2(desf)}px)` : "";

    // forma: compacto → abre a linha de estado → recolhe até o ícone
    const ab = M.mola(t - T.expande, { resposta: 0.42, amortecimento: 0.92 });
    let x = G.ret.x, y = G.ret.y, w = G.ret.w, h = M.lerp(MED.hCompacto, MED.hCheio, ab), r = MED.raio;
    let some = 0; // o conteúdo some no começo do recolhimento
    if (fe) {
      ({ x, y, w, h } = fe);
      r = fe.r;
      some = suave5(M.clamp(fe.p / FECHA.someConteudo));
    }
    m.left = f2(x) + "px";
    m.top = f2(y) + "px";
    m.width = f2(w) + "px";
    m.height = f2(h) + "px";
    m.borderRadius = f2(r) + "px";
    m.boxShadow = sombraMedidor(fe ? M.clamp(fe.p / FECHA.troca) : 0);
    // conteúdo: no recolhimento encolhe junto com o cartão (escala uniforme, centrado) e some
    const co = E.corpo.style;
    if (fe) {
      const s = w / C.w;
      co.transform = `translate(${f2((w - C.w * s) / 2)}px, ${f2((h - MED.hCheio * s) / 2)}px) scale(${f4(s)})`;
      co.opacity = f4(1 - some);
    } else {
      co.transform = "";
      co.opacity = "1";
    }
    if (some >= 0.999) {
      E.corpo.style.visibility = "hidden";
      E.borda.style.visibility = "hidden";
      return;
    }
    E.corpo.style.visibility = "";
    E.borda.style.visibility = "";

    // estados das faixas
    const flare = M.passos(t, [
      [0, 0],
      [T.ruim, 1, { resposta: 0.2, amortecimento: 1 }],
      [T.ruim + 0.26, 0, { resposta: 0.3, amortecimento: 1 }],
    ]);
    const recua = M.mola(t - T.recua, { resposta: 0.45, amortecimento: 1 });
    const verde = M.mola(t - T.melhor, { resposta: 0.45, amortecimento: 0.84 });

    for (const c of celulas) {
      const pc = M.mola(t - (T.celulas + c.i * 0.018), { resposta: 0.3, amortecimento: 0.9 });
      const s = c.el.style;
      if (pc <= 0.002) {
        s.visibility = "hidden";
        continue;
      }
      s.visibility = "visible";
      let cor = FAIXAS[c.faixa].rgb;
      let ky = M.lerp(0.25, 1, pc);
      if (c.faixa === 3) {
        // crítico: cresce um pouco em «resposta» (sem clarear a cor: o vermelho é o do mod) e apaga da direita
        // para a esquerda em «ruim»
        const off = M.mola(t - (T.apaga + (G.nCel - 1 - c.i) * 0.026), { resposta: 0.22, amortecimento: 1 });
        cor = mistura(cor, DESLIGADA, M.clamp(off));
        ky *= 1 + 0.12 * flare;
      } else if (c.faixa === 1 || c.faixa === 2) {
        cor = mistura(cor, DESLIGADA, 0.62 * M.clamp(recua) + 0.14 * M.clamp(verde));
      } else {
        // genialidade: sobe uma a uma, da esquerda
        const g = M.mola(t - (T.melhor + c.j * 0.035), { resposta: 0.42, amortecimento: 0.82 });
        ky *= 1 + 0.14 * g;
      }
      s.background = rgb(cor);
      s.opacity = f4(M.clamp(pc * 1.6));
      s.transform = `scaleY(${f4(ky)})`;
    }

    // linha de estado, um rótulo por vez: "crítico 400k+" entra com o vermelho e esmaece quando ele apaga;
    // em «melhor» sai e entra "genialidade até 250k", sob o verde
    const apagou = M.clamp(M.mola(t - (T.apaga + 0.16), { resposta: 0.34, amortecimento: 1 }));
    const pr = M.mola(t - T.rotuloRuim, M.MOLA.agil);
    const sr = M.clamp(M.mola(t - (T.melhor - 0.04), { resposta: 0.24, amortecimento: 1 }));
    rotulo(E.rotCritico, M.clamp(pr * 1.3) * M.lerp(1, 0.38, apagou) * (1 - sr), 10 * (1 - pr) + 8 * sr, 4 * sr + 4 * (1 - M.clamp(pr)));
    const pg = M.mola(t - (T.melhor + 0.02), M.MOLA.agil);
    rotulo(E.rotGenial, M.clamp(pg * 1.3), 10 * (1 - pg), 4 * (1 - M.clamp(pg)));

    // borda do cartão: neutra; verde no estado "genialidade"; some com o conteúdo no recolhimento
    const b = M.clamp(verde);
    const cb = mistura([255, 255, 255], FAIXAS[0].rgb, b);
    E.borda.style.boxShadow = `inset 0 0 0 ${f2(M.lerp(1.5, 3, b))}px rgba(${cb[0]},${cb[1]},${cb[2]},${f4(M.lerp(0.1, 0.9, b) * (1 - some))})`;

    // contorno de seleção da faixa verde em «janela de contexto»
    const ds = M.ease.saida(M.entre(t, T.janela, T.janela + 0.45));
    if (ds <= 0) E.selecaoSvg.style.visibility = "hidden";
    else {
      E.selecaoSvg.style.visibility = "visible";
      E.selecao.style.strokeDashoffset = f4(1 - ds);
    }
  }

  // um rótulo da linha de estado: opacidade, deslocamento vertical (px) e desfoque (px)
  function rotulo(el, op, dy, desf) {
    if (op <= 0.002) {
      el.style.visibility = "hidden";
      return;
    }
    el.style.visibility = "visible";
    el.style.opacity = op >= 0.9995 ? "1" : f4(op);
    el.style.transform = Math.abs(dy) > 0.01 ? `translateY(${f2(dy)}px)` : "";
    el.style.filter = desf > 0.05 ? `blur(${f2(desf)}px)` : "";
  }
})();
