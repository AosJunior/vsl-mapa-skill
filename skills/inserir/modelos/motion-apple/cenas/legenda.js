// Legenda (5,05 a 92,10 s): letra sincronizada do Apple Music, uma linha de 2 a 4 palavras por vez (5 ou 6 só
// quando são palavras curtas de uma fala rápida e a linha cabe na largura da janela).
//
// Técnica do Reel anterior (aprovado e postado), do começo ao fim:
//   - o bloco entra inteiro, com as palavras ainda apagadas;
//   - cada palavra acende quando é dita, com uma subida mínima;
//   - na troca, a linha que sai sobe, desfoca e some; a próxima sobe de baixo e entra em foco (rolagem).
// Dois lugares: "baixo" no palco (faixa entre a zona de conteúdo e a janela do vídeo, base 838, letras de
// y 793 a 852) e "topo" em tela cheia (base 330, acima da cabeça ou no alto da tela do Mac). Nas trocas de
// palco a legenda não viaja: some no lugar antigo e nasce no novo.
// No palco a linha fica recortada pela borda da janela, guardada "atrás" do vídeo: a que entra sobe de trás
// da borda. Quando o palco se forma de novo (34,95 e 65,90), a linha entra escondida atrás da janela e já
// está parada quando a borda desce e a descobre. Em tela cheia, a linha do topo só entra depois que a borda
// da janela que cresce passou por ela (antes disso ela ficaria por cima da borda em movimento).
// Sem legenda de 0 a 5,05 (no gancho, o título faz esse papel) nem de 68,70 a 76,50 (o prompt digitado na
// tela é a legenda).
// Destaque: a palavra que carrega a frase (uma a cada 5 a 8 s, marcada com *) acende na cor do Claude em vez
// do branco; nunca onde a cena já mostra a mesma coisa em outra cor (o «720 mil» é vermelho na árvore).
// Sem floreio letra a letra neste vídeo.
// Nenhuma linha pisca: na fala rápida, as linhas de 2 palavras que ficariam menos de 0,4 s viraram uma linha
// só com a vizinha, e a linha curta que sobra entra um pouco antes (ainda apagada, como a próxima linha da
// letra) para ficar pelo menos LINHA_BOA na tela.
(() => {
  // Agrupamento conferido contra M.palavras no init (texto exato, sem atravessar ponto final, quebra onde a
  // fala respira). *palavra* = destaque.
  const BLOCOS = [
    // palco, mods e frameworks (4,40–32,62)
    "Todo mundo já sabe",
    "que o Claude lançou os *mods,*", // «que o Claude» sozinha piscava (0,38 s): a oração fica inteira
    "que é você conseguir",
    "alterar a interface",
    "do Claude Code.",
    "Mas como que isso",
    "ganha uma *vantagem?*",
    "Por exemplo, eu tenho",
    "vários frameworks",
    "de criação de vídeo,",
    "de site, de código,",
    "e eu", // «e… eu…» arrastado: a respiração antes de «coloco eles aqui», que cai com as pílulas entrando
    "coloco eles aqui",
    "com os meus",
    "*próprios* frameworks,",
    "para eu não esquecer",
    "como eles funcionam",
    "e o que cada", // «cada» arrastado (0,74 s): a fala respira aqui
    "um desses itens faz,",
    "assim, eu não perco",
    "*nenhuma* das skills",
    "que eu tenho.",
    "Elas estão sempre",
    "ficando atualizadas.",
    // tela cheia, tela do Mac (32,62–34,95)
    "E o *melhor* deles",
    "é esse aqui,",
    // palco, árvore de delegação (34,95–63,36)
    "aonde eu consigo controlar", // a 1ª linha do palco só aparece quando a borda a descobre (35,33)
    "a janela de contexto", // o «a» arrastado (0,40 s) abre a linha; «janela de contexto» inteira
    "do orquestrador,",
    "quantos subagents",
    "estão rodando,",
    "quantos estão",
    "rodando agora,",
    "quantos tokens",
    "foram *queimados*",
    "nessa orquestração toda,",
    "e eu consigo ver",
    "como que eles",
    "estão orquestrando",
    "e qual que é a função", // fala rápida (1,0 s); o «é» tem duração zero, a linha não pode acabar nele
    "de cada um deles.",
    "Esse agente aqui,",
    "ao total, ele está",
    "com 720 mil tokens,", // sem destaque: a árvore já mostra «720 mil» grande, em vermelho
    "porque tem o implementador,", // «tem o X» por linha, um filho da árvore por linha
    "tem o revisor,",
    "tem o crítico,",
    "o crítico *devolve*",
    "para o implementador,",
    "ele abre outro,",
    "assim, sempre gerindo",
    "uma bela", // «uma… bela…» arrastado, e «janela de contexto» fica inteira na linha seguinte
    "*janela* *de* *contexto.*",
    // tela cheia, selfie (63,36–65,90)
    "Ah, mas como",
    "que eu faço aqui,",
    "não sei o quê?",
    // palco, prompt e final (65,90–92,10)
    "É simples, o Claude",
    "é *descomplicado,*",
    "só pede para ele.",
    // (68,70–76,50: sem legenda, o prompt digitado na tela é a legenda)
    "Então, se você quer,",
    "é só tirar *print*",
    "do prompt aqui,",
    "fica fácil",
    "e começa a usar,",
    "assim você nunca mais", // fala rápida: linhas de 2 palavras aqui ficavam 0,2 s
    "vai ter uma resposta ruim,",
    "porque você está aproveitando",
    "o melhor da sua",
    "*janela* *de* *contexto.*",
    "E se você quiser,",
    "claro, continuar usando",
    "IA do jeito certo,",
    "é só seguir",
    "o *Claude* *descomplicado.*", // o nome do perfil fecha o que «é descomplicado» (67,24) anunciou
    "Vai, segue aí.",
  ];
  const DE = 5.05; // antes disso o título do gancho faz o papel da legenda
  const ATE = 91.95; // a última linha sai junto com a janela do vídeo (roteiro.quadro_some 91,78)
  // trechos sem legenda: as palavras ditas dentro deles não viram bloco, e nenhuma linha aparece neles
  const SILENCIO = [{ de: 68.7, ate: 76.5 }];

  // Pontuação no fim da linha some (como numa letra de música); vírgula no meio da linha fica.
  const semPontoFinal = (w) => w.replace(/[.,;:!?…]+$/u, "");

  // Movimento
  const ANTECIPA = 0.1; // a linha começa a entrar antes da 1ª palavra, para chegar nela
  const ACENDE_ANTES = 0.05; // a palavra começa a acender um pouco antes de ser dita
  // Palavra ainda não dita: branco translúcido sobre a mesma sombra (fica cinza e legível em fundo claro ou escuro)
  const APAGADA = 0.52;
  const ACESA = [255, 255, 255];
  const CLAUDE = [217, 119, 87]; // #d97757
  const cor = (rgb, a) => {
    const k = M.clamp(a);
    const c = rgb.map((v) => Math.round(M.lerp(255, v, k)));
    return `rgba(${c[0]},${c[1]},${c[2]},${M.lerp(APAGADA, 1, k).toFixed(4)})`;
  };
  const MOLA_ACENDE = { resposta: 0.24, amortecimento: 1 };
  // troca de linha como rolagem: a que sai sobe e se desfaz rápido; a que entra vem de baixo, um instante depois
  const ENTRA = { mola: M.MOLA.agil, subida: 26, desfoque: 6, escala: 0.98 };
  const SAI = { mola: { resposta: 0.24, amortecimento: 1 }, subida: -24, desfoque: 10, escala: 0.985 };
  const FOLGA_TROCA = 0.05; // a linha antiga começa a sair esse tanto antes de a nova começar a entrar
  // fala rápida: uma linha fica pelo menos isso na tela; a seguinte abre mão da antecipação (até cair
  // exatamente na primeira palavra dela) para dar esse tempo
  const MIN_TELA = 0.3;
  const ULTIMA_ACESA = 0.15; // a última palavra da linha fica acesa pelo menos isso antes de a linha sair
  // linha curta: entra antes (palavras apagadas) até ficar LINHA_BOA na tela, sem encurtar a anterior abaixo
  // disso e sem aparecer mais que ADIANTA_MAX antes da própria primeira palavra
  const LINHA_BOA = 0.6;
  const ADIANTA_MAX = 0.45;
  // no palco que ainda se forma, a linha termina de entrar (escondida) esse tanto antes de a borda da
  // janela descobrir o topo das letras: a mola ágil está a 98% em 0,24 s
  const PRONTA = 0.26;
  const SOBE_GLIFO = 45; // acento mais alto acima da linha de base (É, ó, ê em 60 px: 44,9)
  const DESCE_GLIFO = 14; // descendente mais baixo (g, p, q, ç em 60 px: 12,6)
  const FOLGA_BORDA = 4; // a borda da janela recorta a linha esse tanto acima dela

  const blocos = [];
  const bordas = []; // trechos com o efeito de borda atrás da linha do topo: {de, ate, el, ctx}
  // Efeito de borda: desfoque progressivo no alto da tela (px do palco), como a borda de rolagem do iOS 26.
  // Camadas do vídeo, cada uma mais desfocada e mais escura que a de baixo, cada uma cheia até `ate` e sumindo
  // até `some`: a imagem vai de nítida a desfocada aos poucos. Com uma camada só sumindo por cima do vídeo
  // nítido, a faixa da transição mostrava as duas imagens ao mesmo tempo (linha do painel em fantasma).
  // As letras do topo vão de y 276 a 345: debaixo delas está só a camada mais desfocada.
  // O canvas trabalha em meia resolução (o conteúdo é desfocado).
  const BORDA = {
    w: 1080,
    h: 560,
    res: 0.5,
    camadas: [
      { desfoque: 2.5, brilho: 0.94, ate: 450, some: 560 },
      { desfoque: 5, brilho: 0.87, ate: 405, some: 505 },
      { desfoque: 9, brilho: 0.8, ate: 365, some: 455 },
      { desfoque: 15, brilho: 0.73, ate: 340, some: 410 },
    ],
  };
  // queda suave da máscara de cada camada (smoothstep em 5 paradas)
  const QUEDA = [[0, 1], [0.25, 0.844], [0.5, 0.5], [0.75, 0.156], [1, 0]];
  let fonteVideo = null;
  let alturaBase = 0; // do topo da caixa da linha até a linha de base da fonte

  // Agrupa as palavras, decide o lugar de cada bloco e quando a linha entra e sai.
  function montaBlocos() {
    const P = M.palavras;
    const geoPalco = M.roteiro.geometrias.palco;
    const g = M.roteiro.geometria;
    const BASE = { baixo: geoPalco.legenda_base, topo: g.legenda_cheia_base };
    const calado = (p) => SILENCIO.some((s) => p.ini >= s.de && p.fim <= s.ate - 0.05);
    let i = P.findIndex((p) => p.ini >= DE - 0.005);
    const palcos = M.roteiro.palco.map((p) => ({ de: p.de, ate: p.ate ?? Infinity }));
    const cheias = [];
    let a = 0;
    for (const p of palcos) {
      if (p.de > a) cheias.push({ de: a, ate: p.de });
      a = Math.max(a, p.ate);
    }
    if (a < Infinity) cheias.push({ de: a, ate: Infinity });
    const cobre = (x0, x1, y0, y1) => Math.max(0, Math.min(x1, y1) - Math.max(x0, y0));
    const maior = (ini, fim, lista) =>
      lista.reduce((m, p) => {
        const o = cobre(ini, fim, p.de, p.ate);
        return o > m.o ? { o, de: p.de, ate: p.ate } : m;
      }, { o: -1 });

    for (const fonte of BLOCOS) {
      while (P[i] && calado(P[i])) i++;
      const marcadas = fonte.split(" ");
      const esperadas = marcadas.map((w) => w.replace(/\*/g, ""));
      const texto = esperadas.join(" ");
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
      const destaque = marcadas.map((w) => /^\*.*\*$/.test(w));
      blocos.push({ texto, palavras, destaque, ini, fim, lugar: trecho.lugar, trecho, base: BASE[trecho.lugar] });
    }
    // sobrou palavra falada sem bloco (fora dos silêncios)?
    for (; i < P.length; i++) if (!calado(P[i])) console.error(`legenda: palavra sem bloco: "${P[i].w}" (${P[i].ini} s)`);

    // Primeiro instante (a partir de t0) em que a borda da janela já desceu abaixo do topo das letras da faixa
    // de baixo; antes disso a linha está atrás do vídeo.
    const topoLetras = BASE.baixo - SOBE_GLIFO;
    const descobre = (t0) => {
      for (let t = t0; t < t0 + 2; t += 1 / 240) if (M.layout(t).quadro.y - FOLGA_BORDA >= topoLetras) return t;
      return t0 + 2;
    };
    // Primeiro instante (a partir de t0, início da tela cheia) em que a borda da janela que cresce já passou
    // acima do pé das letras do topo.
    const peTopo = BASE.topo + DESCE_GLIFO;
    const passouTopo = (t0) => {
      for (let t = t0; t < t0 + 2; t += 1 / 240) if (M.layout(t).quadro.y <= peTopo) return t;
      return t0 + 2;
    };

    blocos.forEach((b) => {
      // o mais cedo que a linha pode entrar (b.tMin) e quando ela entra para chegar na 1ª palavra (b.tIn)
      b.tMin = DE;
      if (b.lugar === "baixo") {
        // no palco a linha só existe acima da borda da janela; se ela ainda está descendo, a linha entra
        // escondida e fica pronta para quando a borda a descobrir
        b.tDescobre = descobre(b.trecho.de);
        b.tMin = Math.max(b.tMin, b.trecho.de, b.tDescobre - PRONTA);
      } else {
        b.tMin = Math.max(b.tMin, passouTopo(b.trecho.de));
      }
      // a primeira linha depois de um silêncio só entra quando ele acaba (a antecipação cairia dentro dele)
      for (const s of SILENCIO) if (b.ini >= s.de) b.tMin = Math.max(b.tMin, s.ate);
      b.tIn = Math.max(b.ini - ANTECIPA, b.tMin);
    });
    // fala rápida no mesmo lugar: a linha seguinte espera até a sua primeira palavra para a atual durar MIN_TELA
    blocos.forEach((b, k) => {
      const prox = blocos[k + 1];
      if (!prox || prox.lugar !== b.lugar) return;
      const minimo = b.tIn + MIN_TELA + FOLGA_TROCA;
      if (prox.tIn < minimo) prox.tIn = Math.min(Math.max(prox.tIn, prox.ini), minimo);
    });
    // em ordem: cada linha decide quando sai e empurra a seguinte, que então decide a sua saída já empurrada
    blocos.forEach((b, k) => {
      const prox = blocos[k + 1];
      const mesmoLugar = prox && prox.lugar === b.lugar;
      // no mesmo lugar, sai quando a próxima entra; trocando de lugar, quem manda é o palco
      let tOut = mesmoLugar ? prox.tIn - FOLGA_TROCA : Infinity;
      if (mesmoLugar) {
        // a última palavra precisa ser vista acesa: se ela é curta e a próxima linha vem colada («quantos
        // estão» → «rodando»), a próxima abre mão da antecipação; e nenhuma linha fica menos que MIN_TELA
        const ultima = b.palavras[b.palavras.length - 1];
        tOut = Math.max(tOut, ultima.ini - ACENDE_ANTES + ULTIMA_ACESA, b.tIn + MIN_TELA);
      }
      // no palco, sai antes de a janela crescer de volta; no topo, antes de o palco se formar de novo
      tOut = Math.min(tOut, b.lugar === "baixo" ? b.trecho.ate - 0.12 : b.trecho.ate - 0.06);
      // antes de um silêncio, a linha some até ele começar
      for (const s of SILENCIO) if (b.tIn < s.de && tOut > s.de - 0.1) tOut = s.de - 0.1;
      b.tOut = tOut;
      if (prox && prox.lugar === b.lugar && prox.tIn < tOut + FOLGA_TROCA) prox.tIn = tOut + FOLGA_TROCA;
    });

    // Linha curta (fala rápida) pisca: ela entra mais cedo, ainda apagada, no tempo que a anterior não usa
    // depois de a última palavra dela acender.
    blocos.forEach((b, k) => {
      const ant = blocos[k - 1];
      if (!ant || ant.lugar !== b.lugar || ant.trecho.de !== b.trecho.de) return;
      if (Math.abs(ant.tOut + FOLGA_TROCA - b.tIn) > 1e-6) return; // não são vizinhas coladas
      const falta = LINHA_BOA - (b.tOut - b.tIn);
      if (falta <= 0) return;
      const ultima = ant.palavras[ant.palavras.length - 1];
      const saiAnt = Math.max(ultima.ini - ACENDE_ANTES + ULTIMA_ACESA, ant.tIn + MIN_TELA);
      const d = Math.min(falta, ant.tOut - saiAnt, ant.tOut - ant.tIn - LINHA_BOA, ADIANTA_MAX - (b.ini - b.tIn), b.tIn - b.tMin);
      if (d > 0) {
        ant.tOut -= d;
        b.tIn -= d;
      }
    });

    // Efeito de borda do iOS 26 atrás das linhas do topo, só quando o fundo é a tela do Mac em tela cheia (as
    // linhas do painel, nítidas, brigavam com as letras); sobre a selfie a sombra basta. Vai da primeira à
    // última linha do topo do trecho, sem piscar entre elas.
    const video = (t) => M.roteiro.trechos_video.find((v) => t >= v.de && t < v.ate);
    const grupos = new Map();
    for (const b of blocos) {
      if (b.lugar !== "topo") continue;
      const gr = grupos.get(b.trecho.de) || { de: Infinity, ate: -Infinity, meio: (b.trecho.de + b.trecho.ate) / 2 };
      gr.de = Math.min(gr.de, b.tIn);
      gr.ate = Math.max(gr.ate, b.tOut);
      grupos.set(b.trecho.de, gr);
    }
    bordas.length = 0;
    for (const gr of grupos.values()) if (!/^selfie/.test(video(gr.meio)?.tipo || "")) bordas.push(gr);
  }

  // As duas camadas abaixo usam os mesmos blocos; o motor inicia as cenas em ordem de z, então quem chegar
  // primeiro monta.
  let montados = false;
  const prepara = () => {
    if (montados) return;
    montados = true;
    blocos.length = 0;
    montaBlocos();
  };

  // Efeito de borda: é um efeito sobre o vídeo, então mora logo acima dele e abaixo de todo o conteúdo das
  // outras cenas (z 20 a 30): nas trocas de palco, quando o conteúdo delas entra ou sai sobre a janela, a
  // borda nunca o cobre. É um canvas com o próprio quadro do vídeo redesenhado desfocado na mesma posição
  // (backdrop-filter amostrava o fundo na escala errada com deviceScaleFactor 0,5: imagem ampliada e fantasma,
  // e nada pode depender da escala).
  let camada = null; // canvas de trabalho: uma camada por vez, antes de ir para o canvas do efeito
  M.cena("legenda-borda", {
    z: 10,
    init(raiz) {
      prepara();
      fonteVideo = document.getElementById("fundo-nitido");
      for (const gr of bordas) {
        gr.el = document.createElement("canvas");
        gr.el.className = "lg-borda";
        gr.el.width = BORDA.w * BORDA.res;
        gr.el.height = BORDA.h * BORDA.res;
        gr.ctx = gr.el.getContext("2d");
        raiz.appendChild(gr.el);
      }
      camada = document.createElement("canvas");
      camada.width = BORDA.w * BORDA.res;
      camada.height = BORDA.h * BORDA.res;
      camada.ctx = camada.getContext("2d");
    },
    update(t, L) {
      for (const gr of bordas) {
        const p = M.presenca(t, gr.de, gr.ate, { entra: M.MOLA.suave, sai: SAI.mola });
        if (p < 0.004 || t > ATE) {
          gr.el.style.display = "none";
          continue;
        }
        gr.el.style.display = "block";
        // entra e sai como foco: o desfoque e o escurecimento crescem (ou somem) com p, em vez de uma imagem
        // desfocada aparecer por cima da nítida (que deixava as duas visíveis no meio); a opacidade só some no
        // finzinho, quando o canvas já é quase o próprio vídeo
        const k = M.clamp(p);
        gr.el.style.opacity = M.clamp(k / 0.25).toFixed(4);
        // o quadro do vídeo deste instante, onde ele está na tela, só dentro da janela (que pode estar
        // terminando de crescer): uma camada por vez, desfocada, escurecida e apagada embaixo pela sua
        // máscara, da menos desfocada (vai mais longe) para a mais desfocada (só no alto)
        const ctx = gr.ctx, q = L.quadro, cam = M.camera(t, L), c2 = camada.ctx;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, gr.el.width, gr.el.height);
        for (const c of BORDA.camadas) {
          c2.setTransform(1, 0, 0, 1, 0, 0);
          c2.globalCompositeOperation = "source-over";
          c2.clearRect(0, 0, camada.width, camada.height);
          c2.setTransform(BORDA.res, 0, 0, BORDA.res, 0, 0);
          c2.save();
          c2.beginPath();
          c2.roundRect(q.x, q.y, q.w, q.h, q.r);
          c2.clip();
          c2.filter = `blur(${(c.desfoque * k * BORDA.res).toFixed(2)}px) brightness(${M.lerp(1, c.brilho, k).toFixed(4)})`;
          c2.drawImage(fonteVideo, cam.ox, cam.oy, M.Q.W * cam.k, M.Q.H * cam.k);
          c2.restore();
          const g = c2.createLinearGradient(0, c.ate, 0, c.some);
          for (const [o, a] of QUEDA) g.addColorStop(o, `rgba(0,0,0,${a})`);
          c2.globalCompositeOperation = "destination-in";
          c2.fillStyle = g;
          c2.fillRect(0, 0, BORDA.w, BORDA.h);
          c2.globalCompositeOperation = "source-over";
          ctx.drawImage(camada, 0, 0);
        }
      }
    },
  });

  M.cena("legenda", {
    z: 40,
    init(raiz) {
      prepara();

      for (const b of blocos) {
        const janela = document.createElement("div");
        janela.className = "lg-janela";
        const linha = document.createElement("div");
        linha.className = "lg-linha lg-" + b.lugar;
        b.itens = b.palavras.map((p, k) => {
          const w = k === b.palavras.length - 1 ? semPontoFinal(p.w) : p.w;
          const span = document.createElement("span");
          span.className = "lg-p";
          span.textContent = w;
          if (k > 0) linha.appendChild(document.createTextNode(" "));
          linha.appendChild(span);
          return { p, el: span, rgb: b.destaque[k] ? CLAUDE : ACESA };
        });
        janela.appendChild(linha);
        raiz.appendChild(janela);
        b.janela = janela;
        b.linha = linha;
      }

      // linha de base da fonte, medida de verdade
      const sonda = document.createElement("div");
      sonda.className = "lg-linha";
      sonda.style.visibility = "hidden";
      sonda.innerHTML = 'Todo<span class="lg-sonda"></span>';
      raiz.appendChild(sonda);
      alturaBase = sonda.querySelector(".lg-sonda").getBoundingClientRect().top - sonda.getBoundingClientRect().top;
      sonda.remove();
      for (const b of blocos) b.linha.style.top = (b.base - alturaBase).toFixed(2) + "px";
      M.legendaBlocos = blocos.map((b) => ({ texto: b.texto, lugar: b.lugar, tIn: +b.tIn.toFixed(3), tOut: +b.tOut.toFixed(3) }));
    },

    update(t, L) {
      for (const b of blocos) {
        if (t < b.tIn || t > ATE || t > b.tOut + 0.6) {
          b.janela.style.display = "none";
          continue;
        }
        const pin = M.mola(t - b.tIn, ENTRA.mola);
        const pout = M.mola(t - b.tOut, SAI.mola);
        const vis = M.clamp(pin) * (1 - M.clamp(pout));
        if (vis < 0.004) {
          b.janela.style.display = "none";
          continue;
        }
        b.janela.style.display = "block";
        // no palco, a linha só existe acima da borda da janela (fica "atrás" do vídeo)
        if (b.lugar === "baixo") {
          const corte = Math.max(0, M.Q.H - (L.quadro.y - FOLGA_BORDA));
          b.janela.style.clipPath = `inset(0 0 ${corte.toFixed(1)}px 0)`;
        } else b.janela.style.clipPath = "";

        const dy = (1 - pin) * ENTRA.subida + pout * SAI.subida;
        const desfoque = (1 - M.clamp(pin)) * ENTRA.desfoque + M.clamp(pout) * SAI.desfoque;
        const escala = M.lerp(ENTRA.escala, 1, pin) * M.lerp(1, SAI.escala, pout);
        const linha = b.linha;
        linha.style.opacity = vis.toFixed(4);
        linha.style.transform = `translateY(${dy.toFixed(2)}px) scale(${escala.toFixed(4)})`;
        linha.style.filter = desfoque > 0.05 ? `blur(${desfoque.toFixed(2)}px)` : "";

        for (const it of b.itens) {
          const a = M.mola(t - (it.p.ini - ACENDE_ANTES), MOLA_ACENDE);
          it.el.style.color = cor(it.rgb, a);
          it.el.style.transform = `translateY(${(-2 * a).toFixed(2)}px)`;
        }
      }
    },
  });
})();
