// Legenda (3,02 a 25,40 s). Metalinguagem: ela só passa a existir quando o Junior diz «Cada legenda».
//
// Técnica única, do começo ao fim, adaptada da letra sincronizada do Apple Music:
//   - o bloco (2 a 4 palavras, uma linha) entra inteiro, com as palavras ainda apagadas;
//   - cada palavra acende quando é falada, com uma subida mínima;
//   - na troca, a linha que sai sobe, desfoca e some; a próxima sobe de baixo e entra em foco.
// Dois lugares: "baixo" (palco: faixa entre a zona de conteúdo e o quadro do vídeo, base 838, letras de
// y 793 a 852) e "topo" (tela cheia: acima da cabeça, base 360). Nas trocas de palco a legenda não viaja
// pela tela: some no lugar antigo e nasce no novo. No palco ela fica recortada pela borda do quadro, como
// se estivesse guardada atrás do vídeo, então nunca invade o quadro, nem quando ele cresce de volta.
// Quando um bloco começa com o palco ainda se formando (9,22 e 20,55), a linha entra escondida atrás do
// quadro e já está parada e acesa quando a borda dele desce e a descobre: aparece legível no primeiro
// instante possível, sem passar por cima do cabelo nem dos cartões (a cabeça encosta na borda do quadro).
// Exceções combinadas: o nascimento (3,02) tem entrada própria, mais marcada; «animação» se anima
// letra a letra (o único floreio da legenda no vídeo).
(() => {
  // Agrupamento conferido contra M.palavras no init (texto exato, sem atravessar ponto final).
  const BLOCOS = [
    "Cada legenda,",
    "cada animação",
    "e até",
    "a trilha sonora",
    "foi escolhida por ele.",
    "E se liga",
    "nisso aqui,",
    "ela, por exemplo,",
    "saiu de 1.500 seguidores",
    "para mais de",
    "115 mil seguidores.",
    "Agora imagina o gráfico",
    "de faturamento subindo",
    "ou até mesmo",
    "aquela frase",
    "que eu escutei",
    "a vida inteira",
    "sendo riscada.",
    "E a melhor parte",
    "é que eu não usei nenhum", // uma linha só: no respiro depois da explosão, três trocas em 1,1 s piscavam
    "programa profissional",
    "para fazer isso.",
    "Eu só usei",
    "o Claude.",
    "E se você gostou",
    "desse vídeo,",
  ];
  const DE = 3.02; // «Cada»
  const ATE = 25.4; // o letreiro final assume o texto
  const FLOREIO = "animação";

  // Pontuação no fim da linha some (como numa letra de música); vírgula no meio da linha fica.
  const semPontoFinal = (w) => w.replace(/[.,;:!?…]+$/u, "");

  // Movimento
  const ANTECIPA = 0.1; // a linha começa a entrar antes da 1ª palavra, para chegar nela
  const ACENDE_ANTES = 0.05; // a palavra começa a acender um pouco antes de ser dita
  // Palavra ainda não dita: branco translúcido sobre a mesma sombra (fica cinza e legível em fundo claro ou escuro)
  const APAGADA = 0.52;
  const branco = (a) => `rgba(255,255,255,${a.toFixed(4)})`;
  const MOLA_ACENDE = { resposta: 0.24, amortecimento: 1 };
  // troca de linha como rolagem: a que sai sobe e se desfaz rápido; a que entra vem de baixo, um instante depois
  const ENTRA = { mola: M.MOLA.agil, subida: 26, desfoque: 6, escala: 0.98 };
  const NASCE = { mola: { resposta: 0.62, amortecimento: 0.86 }, subida: 46, desfoque: 16, escala: 0.94, antecipa: 0.16 };
  const SAI = { mola: { resposta: 0.24, amortecimento: 1 }, subida: -24, desfoque: 10, escala: 0.985 };
  const FOLGA_TROCA = 0.05; // a linha antiga começa a sair esse tanto antes de a nova começar a entrar
  // fala rápida: uma linha fica pelo menos isso na tela; a seguinte abre mão da antecipação (até cair
  // exatamente na primeira palavra dela) para dar esse tempo (ex.: «é que eu», 0,24 s de fala)
  const MIN_TELA = 0.3;
  // no palco que ainda se forma, a linha termina de entrar (escondida) esse tanto antes de a borda do
  // quadro descobrir o topo das letras: a mola ágil está a 98% em 0,24 s
  const PRONTA = 0.26;
  const SOBE_GLIFO = 45; // acento mais alto acima da linha de base (é, ó, ê em 60 px: 44,9)
  // floreio: cada letra de «animação» dá um pulo curto e acende, em cascata. O pulo cabe na faixa: no
  // ápice o til fica ~10 px abaixo da base da zona de conteúdo (772), sem encostar na janela do Claude
  const PULO = {
    altura: -14,
    comeca: -0.06, // em relação ao início da palavra
    defasagem: 0.03,
    apice: 0.08,
    dura: 0.3, // até a letra pousar
    sobe: { resposta: 0.24, amortecimento: 0.9 },
    pousa: { resposta: 0.34, amortecimento: 0.84 },
  };

  const blocos = [];
  let alturaBase = 0; // do topo da caixa da linha até a linha de base da fonte

  const normaliza = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}%]/gu, "");

  // Agrupa as palavras, decide o lugar de cada bloco e quando a linha entra e sai.
  function montaBlocos() {
    const P = M.palavras;
    let i = P.findIndex((p) => p.ini >= DE - 0.005);
    const palcos = M.roteiro.palco.map((p) => ({ de: p.de, ate: p.ate ?? Infinity }));
    const cheias = [];
    let a = 0;
    for (const p of palcos) {
      cheias.push({ de: a, ate: p.de });
      a = p.ate;
    }
    if (a < Infinity) cheias.push({ de: a, ate: Infinity });
    const cobre = (x0, x1, y0, y1) => Math.max(0, Math.min(x1, y1) - Math.max(x0, y0));
    const maior = (ini, fim, lista) =>
      lista.reduce((m, p) => {
        const o = cobre(ini, fim, p.de, p.ate);
        return o > m.o ? { o, de: p.de, ate: p.ate } : m;
      }, { o: -1 });

    for (const texto of BLOCOS) {
      const esperadas = texto.split(" ");
      const palavras = P.slice(i, i + esperadas.length);
      esperadas.forEach((w, k) => {
        if (!palavras[k] || palavras[k].w !== w)
          console.error(`legenda: esperava "${w}" e achei "${palavras[k]?.w}" (bloco "${texto}")`);
      });
      i += esperadas.length;
      const ini = palavras[0].ini, fim = palavras[palavras.length - 1].fim;
      // lugar = modo (palco ou tela cheia) em que o bloco passa a maior parte do tempo
      const p = maior(ini, fim, palcos);
      const trecho = p.o > (fim - ini) / 2 ? { lugar: "baixo", ...p } : { lugar: "topo", ...maior(ini, fim, cheias) };
      const floreio = palavras.find((w) => normaliza(w.w) === normaliza(FLOREIO));
      const fimFloreio = floreio ? floreio.ini + PULO.comeca + ([...FLOREIO].length - 1) * PULO.defasagem + PULO.dura : null;
      blocos.push({ texto, palavras, ini, fim, lugar: trecho.lugar, trecho, floreio, fimFloreio });
    }

    // Primeiro instante (a partir de t0) em que a borda do quadro já desceu abaixo do topo das letras
    // da faixa de baixo; antes disso a linha está atrás do vídeo.
    const g = M.roteiro.geometria;
    const topoLetras = g.legenda_palco_base - SOBE_GLIFO;
    const descobre = (t0) => {
      for (let t = t0; t < t0 + 2; t += 1 / 240) if (M.layout(t).quadro.y - 4 >= topoLetras) return t;
      return t0 + 2;
    };
    // Até quando a linha do topo pode ficar quando a tela cheia acaba (ela sai antes de o conteúdo do palco
    // aparecer perto dela). Em geral, logo antes do palco (o cartão do perfil abre por cima da cabeça já em
    // 9,22). No dos apps o dock mora atrás do quadro, encostado embaixo da linha do topo (y 362), e só aparece
    // quando a borda do quadro desce além dela: a linha fica até 0,1 s antes disso, já sumindo quando o dock surge.
    const limiteTopo = (fimCheia) => {
      const p = M.roteiro.palco.find((q) => Math.abs(q.de - fimCheia) < 1e-6);
      if (p && /^apps/.test(p.cena || "")) {
        const abaixo = g.legenda_cheia_base + 20;
        for (let t = p.de; t < p.de + 1; t += 1 / 240) if (M.layout(t).quadro.y >= abaixo) return t - 0.1;
      }
      return fimCheia - 0.06;
    };

    blocos.forEach((b, k) => {
      b.estilo = k === 0 ? NASCE : ENTRA;
      b.tIn = b.ini - (b.estilo.antecipa ?? ANTECIPA);
      if (b.lugar === "baixo") {
        // no palco a linha só existe acima da borda do quadro; se ele ainda está descendo, ela entra
        // escondida e fica pronta para quando a borda a descobrir
        b.tDescobre = descobre(b.trecho.de);
        b.tIn = Math.max(b.tIn, b.trecho.de, b.tDescobre - PRONTA);
      } else {
        // em tela cheia, logo que o conteúdo do palco começou a sair
        b.tIn = Math.max(b.tIn, b.trecho.de + 0.04);
      }
    });
    // fala rápida no mesmo lugar: a linha seguinte espera até a sua primeira palavra para a atual durar MIN_TELA
    blocos.forEach((b, k) => {
      const prox = blocos[k + 1];
      if (!prox || prox.lugar !== b.lugar) return;
      const minimo = b.tIn + MIN_TELA + FOLGA_TROCA;
      if (prox.tIn < minimo) prox.tIn = Math.min(Math.max(prox.tIn, prox.ini), minimo);
    });
    blocos.forEach((b, k) => {
      const prox = blocos[k + 1];
      // no mesmo lugar, sai quando a próxima entra; trocando de lugar, quem manda é o palco
      let tOut = !prox ? ATE - 0.12 : prox.lugar === b.lugar ? prox.tIn - FOLGA_TROCA : Infinity;
      // no palco, sai antes de o quadro crescer de volta; no topo, antes de o conteúdo do palco chegar ao alto
      tOut = Math.min(tOut, b.lugar === "baixo" ? b.trecho.ate - 0.12 : limiteTopo(b.trecho.ate));
      if (b.fimFloreio) tOut = Math.max(tOut, b.fimFloreio);
      b.tOut = tOut;
      if (prox && prox.lugar === b.lugar && prox.tIn < tOut + FOLGA_TROCA) prox.tIn = tOut + FOLGA_TROCA;
    });
  }

  M.cena("legenda", {
    z: 40,
    init(raiz) {
      const g = M.roteiro.geometria;
      blocos.length = 0;
      montaBlocos();

      for (const b of blocos) {
        const janela = document.createElement("div");
        janela.className = "lg-janela";
        const linha = document.createElement("div");
        linha.className = "lg-linha";
        b.itens = b.palavras.map((p, k) => {
          const w = k === b.palavras.length - 1 ? semPontoFinal(p.w) : p.w;
          const span = document.createElement("span");
          span.className = "lg-p";
          const item = { p, el: span };
          if (p === b.floreio) {
            item.letras = [...w].map((ch, j) => {
              const l = document.createElement("span");
              l.className = "lg-l";
              l.textContent = ch;
              span.appendChild(l);
              return { el: l, t0: p.ini + PULO.comeca + j * PULO.defasagem };
            });
          } else span.textContent = w;
          if (k > 0) linha.appendChild(document.createTextNode(" "));
          linha.appendChild(span);
          return item;
        });
        janela.appendChild(linha);
        raiz.appendChild(janela);
        b.janela = janela;
        b.linha = linha;
        b.base = b.lugar === "baixo" ? g.legenda_palco_base : g.legenda_cheia_base;
      }

      // linha de base da fonte, medida de verdade
      const sonda = document.createElement("div");
      sonda.className = "lg-linha";
      sonda.style.visibility = "hidden";
      sonda.innerHTML = 'Cada<span class="lg-sonda"></span>';
      raiz.appendChild(sonda);
      alturaBase = sonda.querySelector(".lg-sonda").getBoundingClientRect().top - sonda.getBoundingClientRect().top;
      sonda.remove();
      for (const b of blocos) b.linha.style.top = (b.base - alturaBase).toFixed(2) + "px";
      M.legendaBlocos = blocos.map((b) => ({ texto: b.texto, lugar: b.lugar, tIn: +b.tIn.toFixed(3), tOut: +b.tOut.toFixed(3) }));
    },

    update(t, L) {
      for (const b of blocos) {
        if (t < b.tIn || t > b.tOut + 0.6) {
          b.janela.style.display = "none";
          continue;
        }
        const e = b.estilo;
        const pin = M.mola(t - b.tIn, e.mola);
        const pout = M.mola(t - b.tOut, SAI.mola);
        const vis = M.clamp(pin) * (1 - M.clamp(pout));
        if (vis < 0.004) {
          b.janela.style.display = "none";
          continue;
        }
        b.janela.style.display = "block";
        // no palco, a linha só existe acima da borda do quadro (fica "atrás" do vídeo)
        if (b.lugar === "baixo") {
          const corte = Math.max(0, M.Q.H - (L.quadro.y - 4));
          b.janela.style.clipPath = `inset(0 0 ${corte.toFixed(1)}px 0)`;
        } else b.janela.style.clipPath = "";

        const dy = (1 - pin) * e.subida + pout * SAI.subida;
        const desfoque = (1 - M.clamp(pin)) * e.desfoque + M.clamp(pout) * SAI.desfoque;
        const escala = M.lerp(e.escala, 1, pin) * M.lerp(1, SAI.escala, pout);
        const linha = b.linha;
        linha.style.opacity = vis.toFixed(4);
        linha.style.transform = `translateY(${dy.toFixed(2)}px) scale(${escala.toFixed(4)})`;
        linha.style.filter = desfoque > 0.05 ? `blur(${desfoque.toFixed(2)}px)` : "";

        for (const it of b.itens) {
          if (it.letras) {
            for (const l of it.letras) {
              const y = M.passos(t, [[0, 0], [l.t0, PULO.altura, PULO.sobe], [l.t0 + PULO.apice, 0, PULO.pousa]]);
              const a = M.mola(t - l.t0, MOLA_ACENDE);
              l.el.style.color = branco(M.lerp(APAGADA, 1, a));
              l.el.style.transform = `translateY(${y.toFixed(2)}px)`;
            }
            continue;
          }
          const a = M.mola(t - (it.p.ini - ACENDE_ANTES), MOLA_ACENDE);
          it.el.style.color = branco(M.lerp(APAGADA, 1, a));
          it.el.style.transform = `translateY(${(-2 * a).toFixed(2)}px)`;
        }
      }
    },
  });
})();
