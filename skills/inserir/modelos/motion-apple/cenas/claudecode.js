// Cena "claudecode" (4,95–32,62 s, z 20, palco): o app do Claude para Mac, aba Code, tema escuro.
//
//  4,95         o ícone herdado do gancho (200×200 em 540,504, canto de 44,8 px) cresce e vira a janela, como
//               um app abrindo no iOS (mola, ~0,55 s): o 1º quadro é o ícone laranja inteiro, já maior; no 2º a
//               janela já está acesa e a arte passa "pela câmera" num véu de 13%; no 3º é só o app.
//               Plano aberto: a conversa é contexto e fica fora de foco o tempo todo (profundidade de campo);
//               nítidos ficam a barra (título "Claude Code" com 34,5 px na tela) e o que a fala aponta.
//  7,14 «mods»  aviso do macOS por cima da janela: ícone do Claude, "Mods", "Você altera a interface".
//  8,44 «alterar»   a faixa do kit-trilha sobe de trás do campo de digitar; a conversa sobe junto e recua.
//  8,92 «interface» o painel "Árvore de delegação" entra pela direita e a coluna do chat se desloca.
// 10,66→11,8 «Mas como que isso ganha uma vantagem?»  a câmera aproxima da faixa; o foco passa para ela (o
//               painel e a barra de título desfocam enquanto saem de quadro) e a conversa esmaece mais.
// 13,62→14,2 «vários frameworks»  o ponteiro do mouse entra pelo canto e repousa no seletor "código ⇄"
//               (hover; em «frameworks» as setas trocam de lado); sai do quadro em 16,16.
// 16,98 / 17,66 / 18,44 «vídeo», «site», «código»  uma pílula por palavra, acima da faixa.
// 19,64–20,74 «coloco eles aqui»  as pílulas voam em arco para o seletor; "vídeo" e "site" são absorvidas e
//               "código" vira o próprio seletor (elemento compartilhado: forma, corpo e glifo se transformam).
// 21,40–22,00 «próprios frameworks»  as etapas da faixa acendem em sequência.
// 23,76 «funcionam»  o ponteiro clica em "?", que vira "menos"; a faixa abre a lista real e a câmera sobe junto.
//               A lista tem corpo de 36 px na tela e mostra 3 itens inteiros; a faixa fica parada em cima e só
//               o conteúdo da lista rola (as linhas se desfazem nas bordas enquanto rolam).
// 24,94 / 25,68 / 25,92 / 26,22 «cada um desses itens»  os itens acendem um a um (marcador de leitura); em
//               «desses» a lista rola um item e o 4º chega inteiro em «itens».
// 28,84 «nenhuma das skills»  em cascata, o número de cada etapa à vista (2, 3, 4) vira um ✓ verde.
// 30,45 «eu tenho»  a lista volta ao topo: o 1º item aparece com o seu ✓ (marcado fora da vista em 28,62).
// 31,82 «atualizadas»  a faixa se atualiza: /feature ✓, /revisao vira a atual (●), /merge a próxima e
//               "próximo:" rola para "/merge [#PR|branch]".
// 32,36→32,62  sai (recua, desfoca, some) antes de a janela do vídeo crescer para a tela cheia.
//
// Câmera virtual: o app é desenhado em tamanho de leitura (1600 × 932,17) e um contêiner com translate/scale
// em mola o leva para a vista (a zona {80, 236, 920, 536}). Plano aberto 0,575 (a janela inteira); faixa e
// lista 1,0 (faixa com 30 px na tela, o máximo em que a linha real cabe na zona; lista com 36 px). A vista é
// a interseção da janela na tela com a zona: no plano aberto é a própria janela; nos fechados, uma moldura de
// 36 px com o app recortado.
// Tudo é função pura de t. Fora de 4,95–32,72 a cena inteira fica em display:none.
(() => {
  const ICONE = "/brutos/imagens/icone-claude.png";
  M.precarrega(ICONE);
  // fontes que o motor não pré-carrega (o código inline da conversa e os pesos usados aqui)
  M._precargas.push(
    Promise.all([
      document.fonts.load('500 27px "SF Mono"'),
      document.fonts.load('600 30px "SF Pro Text"'),
      document.fonts.load('400 30px "SF Pro Text"'),
      document.fonts.load('700 25px "SF Pro Text"'),
    ]).catch(() => console.error("claudecode: fonte não carregou")),
  );

  // ---------------------------------------------------------------- geometria
  const Z = { x: 80, y: 236, w: 920, h: 536 };
  const ZC = { x: Z.x + Z.w / 2, y: Z.y + Z.h / 2 }; // 540, 504: centro da zona (e do ícone herdado)
  const K0 = 0.575; // plano aberto: a janela de 1600 cabe nos 920 da zona
  const WA = 1600, HA = Z.h / K0; // 932,17
  const ICO = { lado: 200, raio: 44.8 }; // ícone herdado do gancho
  const RAIO = 36;
  const COL_W = 880;
  const PAINEL_W = 560;
  const COL_X0 = (WA - COL_W) / 2; // 360: coluna centrada na janela
  const COL_X1 = (WA - PAINEL_W - COL_W) / 2; // 80: centrada no que sobra quando o painel abre
  const CAMPO_Y = 760;
  const FAIXA_BASE = CAMPO_Y - 14; // 746: a faixa encosta no campo
  const FAIXA_H = 110; // as duas linhas
  const FAIXA_SOBE = FAIXA_H + 14; // quanto a faixa empurra a conversa
  const LISTA_Y = 108; // topo da lista dentro da faixa
  const LISTA_PAD = 8; // folga embaixo da lista aberta
  // a lista aberta mostra 3 itens inteiros de cada vez (texto de 36 px na tela) e rola um item quando a fala
  // chega no 4º; a faixa (seletor, etapas, "próximo:") fica fixa em cima
  const LISTA_MARGEM = 7.5; // folga mínima entre a faixa aberta e a borda da vista (em cima e embaixo)
  const BARRA_H = 112;

  // ---------------------------------------------------------------- dados reais (dados/reais.json)
  const CONVERSA = {
    eu: "lembrando que cada subagent pode ser um orquestrador que quebra em mais subagents operadores, ok? siga o ciclo todo revisão e merge",
    // /revisao, /merge e main aparecem como código no app (filmagem)
    ia: [
      'Combinado. Vou seguir o ciclo completo: terminar as tarefas, depois <span class="cc-cod">/revisao</span> na branch inteira e <span class="cc-cod">/merge</span> com duas rodadas de revisores novos e os testes do GitHub passando, e só então a <span class="cc-cod">main</span>.',
      "Agora estou esperando as tarefas #3, #4 e #6 terminarem.",
      "O ciclo terminou para a tarefa #3 (atalhos J/K/L). Ela foi aprovada depois de duas rodadas de ajuste, já está integrada e a issue #3 está fechada.",
    ],
  };
  const PASSOS = ["/kickoff", "/feature", "/revisao", "/merge"];
  const PROX_ANTES = "/revisao [#PR|branch|caminho]";
  const PROX_DEPOIS = "/merge [#PR|branch]"; // uso de /merge no código do mod: o "próximo" depois de /revisao
  const LISTA = [
    "1. /kickoff <ideia> — decide antes de construir: mapeia o código, pergunta, fecha termos → KICKOFF.md",
    "2. /feature <KICKOFF.md> — spec, tickets e implementador → revisor → crítico por ticket, em worktrees",
    "3. /revisao [#PR|branch|caminho] — lentes em paralelo (padrões, spec, termos, thermo, arquitetura, segurança); relata",
    "4. /merge [#PR|branch] — 2 rodadas corrigindo → APROVADO PARA MERGE → PR, CI verde, merge com o seu ok",
  ];
  const ARVORE = [
    { tipo: "Explore", desc: "Map Recordly c…", ctx: "152k", saida: "↑15.6k", tempo: "3m34" },
    { tipo: "", desc: "Resolve Whisper gaps by list…", ctx: "112k", saida: "↑16.2k", tempo: "8m57" },
    { tipo: "Explore", desc: "Map brand and …", ctx: "126k", saida: "↑6.3k", tempo: "1m18" },
    { tipo: "", desc: "Build batch class-editing pipe…", ctx: "130k", saida: "↑25.3k", tempo: "4m44" },
    { tipo: "", desc: "Capture Wispr Flow logo and …", ctx: "97.4k", saida: "↑4.1k", tempo: "1m14" },
  ];
  const COR_TIPO = { Explore: "#38bdf8", "": "#a78bfa" }; // sem rótulo = general-purpose
  const KPIS = [
    { valor: "31", rotulo: "agentes", cor: "#a78bfa" },
    { valor: "3", rotulo: "rodando", cor: "#f59e0b" },
    { valor: "3.7M", rotulo: "Σ janelas", cor: "#38bdf8" },
    { valor: "437k", rotulo: "Σ gerados", cor: "#34d399" },
    { valor: "0", rotulo: "passaram de 250k", cor: "#4b5563" },
  ];
  const FAIXAS = [
    { nome: "genialidade", ate: "até 250k", cor: "#4ade80" },
    { nome: "atenção", ate: "até 300k", cor: "#f59e0b" },
    { nome: "alerta", ate: "até 400k", cor: "#fb923c" },
    { nome: "crítico", ate: "400k+", cor: "#ef4444" },
  ];

  // cores da faixa (kit-trilha: success / claude / suggestion / dimColor), medidas na filmagem
  const COR = {
    feita: "#74c94e",
    atual: "#d97757",
    proxima: "#6aaee0",
    apagada: "#b7b5ad",
    branco: "#ffffff",
    item: "#8a887f", // item da lista esmaecido
    itemAceso: "#faf9f5",
    seletor: "#4a4945",
    seletorAceso: "#5d5c57",
  };

  // ---------------------------------------------------------------- utilidades
  const { clamp, lerp, mola } = M;
  const f2 = (v) => v.toFixed(2);
  const f4 = (v) => v.toFixed(4);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mistura = (a, b, u) => {
    const A = rgb(a), B = rgb(b), k = clamp(u);
    return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`;
  };
  const novo = (tag, cls, pai, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (pai) pai.appendChild(e);
    return e;
  };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pulso = (t, t0, dura = 0.3) =>
    clamp(mola(t - t0, { resposta: 0.24, amortecimento: 1 })) * (1 - clamp(mola(t - t0 - dura, { resposta: 0.34, amortecimento: 1 })));
  const palavra = (w, n, reserva) => {
    try {
      return M.acha(w, n).ini;
    } catch (e) {
      return reserva;
    }
  };

  // molas
  const MOLA_ABRE = { resposta: 0.52, amortecimento: 0.9 };
  const MOLA_PAINEL = { resposta: 0.56, amortecimento: 0.94 };
  const MOLA_ZOOM = { resposta: 1.05, amortecimento: 1 };
  const MOLA_LISTA = { resposta: 0.62, amortecimento: 1 };
  const MOLA_CAM_LISTA = { resposta: 0.78, amortecimento: 1 };
  const MOLA_AVISO = { resposta: 0.42, amortecimento: 0.86 };
  // voo das pílulas: duração fixa, decola e assenta exatamente no seletor (mola deixaria a pílula pairando)
  const VOO_DUR = 0.52;
  const VOO = M.bezier(0.42, 0, 0.18, 1);
  const MOLA_COR = { resposta: 0.3, amortecimento: 1 };
  const MOLA_ROLA = { resposta: 0.4, amortecimento: 0.9 };
  const MOLA_ROLA_LISTA = { resposta: 0.46, amortecimento: 1 }; // rolagem da lista (sem quique)

  // ---------------------------------------------------------------- glifos (SVG desenhados aqui)
  const SVG_CHECK = '<svg class="cc-check" viewBox="0 0 24 24"><path pathLength="1" d="M4.6 12.6 L9.9 17.6 L19.6 6.8"/></svg>';
  const SVG_PONTO = '<svg class="cc-ponto" viewBox="0 0 24 24"><circle cx="12" cy="12.5" r="9.2"/></svg>';
  const SVG_TROCA =
    '<svg viewBox="0 0 28 24"><g class="cc-seta-a"><path d="M4 7.5 H23"/><path d="M18.5 3 L23 7.5 L18.5 12"/></g><g class="cc-seta-b"><path d="M24 16.5 H5"/><path d="M9.5 12 L5 16.5 L9.5 21"/></g></svg>';
  const GLIFOS = {
    filme:
      '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.6"/><path d="M7.5 4v16M16.5 4v16M3 8.2h4.5M3 12h4.5M3 15.8h4.5M16.5 8.2H21M16.5 12H21M16.5 15.8H21"/></svg>',
    globo:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="3.9" ry="9"/><path d="M3.4 9h17.2M3.4 15h17.2"/></svg>',
    codigo: '<svg viewBox="0 0 24 24"><path d="M8.2 7 3.2 12l5 5M15.8 7l5 5-5 5M13.6 4.6l-3.2 14.8"/></svg>',
  };
  // pílula dos frameworks (px do app = px da tela no plano da faixa)
  const PIL = { h: 84, r: 42, padL: 26, padR: 32, fonte: 40, glifo: 40, glifoGap: 16 };
  const PILULAS = [
    { rot: "vídeo", glifo: "filme" },
    { rot: "site", glifo: "globo" },
    { rot: "código", glifo: "codigo" },
  ];

  // ---------------------------------------------------------------- estado
  const E = {}; // elementos
  const T = {}; // tempos
  const G = {}; // medidas do init

  function tempos() {
    const D = M.roteiro.deixas;
    T.abre = 4.95;
    T.aviso = D.mods - 0.18; // chega em «mods» (7,14)
    T.avisoSai = D.interface - 0.28; // 8,64: sai antes de o painel entrar pela direita
    T.faixa = D.alterar - 0.2; // 8,24: chega em «alterar» (8,44)
    T.painel = D.interface - 0.2; // 8,72: chega em «interface» (8,92)
    T.zoom = D.mas_como - 0.1; // 10,66: assenta em «vantagem» (12,0)
    T.frameworks = D.frameworks - 0.1; // 14,18
    T.pilulas = [D.video, D.site, D.codigo].map((x) => x - 0.12);
    T.voo = [D.coloco - 0.1, D.coloco + 0.2, D.aqui_band - 0.22]; // a última pousa no fim de «aqui» (20,74)
    T.acende = [0, 1, 2, 3].map((i) => D.proprios + 0.2 * i); // 21,40 → 22,00
    T.camLista = D.funcionam - 0.1; // 23,82: a câmera sobe junto com a lista (a faixa só sobe, nunca desce antes)
    T.lista = D.funcionam - 0.1; // 23,82: toque em "?" e a lista abre em «funcionam»
    T.itens = [D.cada, palavra("um", 2, 25.68), palavra("desses", 1, 25.92), D.itens].map((x) => x - 0.06);
    T.rola = palavra("desses", 1, 25.92) + 0.03; // 25,95: a lista rola um item e o 4º chega inteiro em «itens» (26,22)
    T.rolaVolta = palavra("eu", 5, 30.5) - 0.05; // 30,45 «eu tenho»: volta ao topo antes de «atualizadas»
    // ✓ em cascata em «nenhuma»: na vista estão os itens 2 a 4, então o 2º cai na palavra (o 1º, fora da vista,
    // ganha o seu um passo antes e aparece já marcado quando a lista volta ao topo)
    T.checks = [0, 1, 2, 3].map((i) => D.nenhuma + 0.22 * (i - 1)); // 28,62 · 28,84 → 29,28
    T.atualiza = D.atualizadas - 0.1; // 31,82
    // ponteiro: entra pelo canto em «vários», repousa no seletor em «frameworks», sai do quadro antes das
    // pílulas, volta para clicar em "?" em «funcionam» e sai de novo enquanto a lista abre
    T.ptSeletor = D.frameworks - 0.66; // 13,62 → chega ao seletor em ~14,2
    T.ptSai = D.video - 0.82; // 16,16: sai do quadro e abre espaço para a primeira pílula
    T.ptBotao = T.lista - 0.52; // 23,30 → chega ao "?" em ~23,72
    T.ptClique = T.lista - 0.06; // 23,76
    T.ptSome = T.lista + 0.2; // 24,02: sai do quadro
    T.sai = 32.36; // a mola de saída chega a ~98% em 32,62, quando a janela do vídeo começa a crescer
    T.fim = 32.72;
    // a palavra «um» de «cada um» é a que cai entre «cada» e «desses»
    if (!(T.itens[1] > T.itens[0] && T.itens[1] < T.itens[2])) T.itens[1] = 25.68 - 0.06;
  }

  // ---------------------------------------------------------------- montagem
  function monta(raiz) {
    E.raiz = raiz;
    // moldura
    E.vista = novo("div", "cc-vista", raiz);
    E.app = novo("div", "cc-app", E.vista);
    E.icone = novo("img", "cc-icone", E.vista);
    E.icone.src = ICONE;
    E.icone.alt = "";
    E.icone.style.width = E.icone.style.height = "1024px";
    E.borda = novo("div", "cc-borda", E.vista);

    // barra de título
    const barra = (E.barra = novo("div", "cc-barra", E.app));
    novo("i", "cc-luz cc-luz--fechar", barra);
    novo("i", "cc-luz cc-luz--minimizar", barra);
    novo("i", "cc-luz cc-luz--zoom", barra);
    novo("div", "cc-titulo", barra, "Claude Code");

    // painel (atrás da coluna na ordem do DOM não importa: não se sobrepõem)
    E.painel = novo("div", "cc-painel", E.app);
    montaPainel(E.painel);

    // coluna do chat
    E.col = novo("div", "cc-coluna", E.app);
    E.convVista = novo("div", "cc-conversa-vista", E.col);
    E.conv = novo("div", "cc-conversa", E.convVista);
    novo("div", "cc-eu", E.conv, esc(CONVERSA.eu));
    novo("div", "cc-ia", E.conv, CONVERSA.ia.map((p) => `<p>${p}</p>`).join(""));

    // faixa
    E.faixa = novo("div", "cc-faixa", E.col);
    const l1 = novo("div", "cc-linha1", E.faixa);
    E.seletor = novo("div", "cc-seletor", l1, `<span class="cc-sel-rot">código</span>${SVG_TROCA}`);
    E.selRot = E.seletor.querySelector(".cc-sel-rot");
    E.setaA = E.seletor.querySelector(".cc-seta-a");
    E.setaB = E.seletor.querySelector(".cc-seta-b");
    E.passosEl = novo("div", "cc-passos", l1);
    E.passos = PASSOS.map((txt, i) => {
      if (i > 0) novo("span", "cc-sep", E.passosEl, " › ");
      const p = novo("span", "cc-passo", E.passosEl);
      const luz = novo("i", "cc-passo-luz", p);
      const tx = novo("span", "cc-passo-txt", p, esc(txt));
      const marca = novo("span", "cc-marca", p, SVG_PONTO + SVG_CHECK);
      return {
        el: p,
        luz,
        tx,
        marca,
        ponto: marca.querySelector(".cc-ponto"),
        pontoC: marca.querySelector(".cc-ponto circle"),
        check: marca.querySelector(".cc-check"),
        checkP: marca.querySelector(".cc-check path"),
      };
    });

    const l2 = (E.linha2 = novo("div", "cc-linha2", E.faixa));
    E.proxRot = novo("span", "cc-prox", l2, "próximo: ");
    E.proxCmd = novo("span", "cc-prox-cmd", l2);
    E.proxA = novo("span", "", E.proxCmd, esc(PROX_ANTES));
    E.proxB = novo("span", "", E.proxCmd, esc(PROX_DEPOIS));
    const botoes = novo("div", "cc-botoes", l2);
    E.botaoMais = novo("div", "cc-botao", botoes);
    E.botaoQ = novo("span", "", E.botaoMais, "?");
    E.botaoMenos = novo("span", "", E.botaoMais, "menos");
    E.botaoX = novo("div", "cc-botao", botoes, "<span>×</span>");

    E.lista = novo("div", "cc-lista", E.faixa);
    E.listaRola = novo("div", "cc-lista-rola", E.lista); // o conteúdo que rola dentro da lista
    E.listaLuz = novo("div", "cc-lista-luz", E.listaRola);
    E.itens = LISTA.map((linha) => {
      const m = linha.match(/^(\d+\.)\s+(\S+(?:\s+[<[][^\s]*[>\]])?)\s+—\s+(.*)$/);
      const [, num, cmd, faz] = m;
      const it = novo("div", "cc-item", E.listaRola);
      it.innerHTML =
        `<svg class="cc-item-check" viewBox="0 0 24 24"><path pathLength="1" d="M4.6 12.6 L9.9 17.6 L19.6 6.8"/></svg>` +
        `<span class="cc-num">${esc(num)}</span><b>${esc(cmd)}</b> — ${esc(faz)}`;
      if (`${num} ${cmd} — ${faz}` !== linha) console.error("claudecode: item da lista não confere: " + linha);
      return { el: it, num: it.querySelector(".cc-num"), check: it.querySelector(".cc-item-check"), checkP: it.querySelector(".cc-item-check path") };
    });

    // campo de digitar + rodapé
    const campo = novo("div", "cc-campo", E.col);
    campo.innerHTML =
      '<svg class="cc-mais" viewBox="0 0 30 30"><path d="M15 4v22M4 15h22"/></svg><i class="cc-cursor"></i><span class="cc-dica">Digite / para comandos</span>';
    E.cursor = campo.querySelector(".cc-cursor");
    novo("div", "cc-rodape", E.col, "Automático");

    // pílulas (no espaço da coluna, por cima da faixa)
    E.pilulas = PILULAS.map((p, i) => {
      const setas = i === PILULAS.length - 1 ? SVG_TROCA.replace("<svg ", '<svg class="cc-setas" ') : "";
      const el = novo("div", "cc-pilula", E.col, `${GLIFOS[p.glifo].replace("<svg ", '<svg class="cc-glifo" ')}<span>${esc(p.rot)}</span>${setas}`);
      return { el, rot: el.querySelector("span"), glifo: el.querySelector(".cc-glifo"), setas: el.querySelector(".cc-setas") };
    });

    // ponteiro do mouse (o da filmagem: ele usa a faixa com o mouse); vive no espaço da coluna, filmado pela câmera
    E.ponteiro = novo(
      "div",
      "cc-ponteiro",
      E.col,
      '<svg viewBox="0 0 20 30"><path d="M2.2 1.6 V24.6 L7.7 19.4 L11.3 27.7 L15.1 26.1 L11.5 18 H18.9 Z"/></svg>',
    );

    // aviso do macOS (tela, fora da vista: é do sistema, por cima da janela)
    E.aviso = novo(
      "div",
      "cc-aviso",
      raiz,
      `<img src="${ICONE}" alt=""><div class="cc-aviso-tit">Mods</div><div class="cc-aviso-txt">Você altera a interface</div>`,
    );
  }

  function montaPainel(p) {
    novo("div", "cc-p-titulo", p, "Árvore de delegação");
    novo("div", "cc-p-fecha", p, "×");
    const orq = novo("div", "cc-orq", p);
    novo("div", "cc-orq-l1", orq, "<span>◆ Orquestrador</span><span>pico 63% · ⟲ 1</span>");
    // medidor do código do mod: até 250k verde, de 250k em diante âmbar; traço vermelho na marca de 250k
    novo(
      "div",
      "cc-orq-l2",
      orq,
      `<b>258k</b><span class="cc-medidor"><i style="left:0;width:25%;background:var(--av-verde)"></i><i style="left:25%;width:1%;background:var(--av-ambar)"></i><i style="left:25.2%;width:2px;background:var(--av-vermelho);opacity:.0"></i></span><span>de 1.0M · 26%</span>`,
    );
    novo("div", "cc-orq-l3", orq, "atenção · passou de 250k, feche a atividade e prepare o bastão");
    // indicadores (caixas com borda na cor de cada um; quebram em duas fileiras como no painel real)
    novo(
      "div",
      "cc-kpis",
      p,
      KPIS.map((k) => `<span style="box-shadow:inset 0 0 0 2px ${k.cor}"><b style="color:${k.cor === "#4b5563" ? "var(--cc-tinta-3)" : k.cor}">${k.valor}</b><i>${k.rotulo}</i></span>`).join(""),
    );
    const del = novo("div", "cc-deleg", p);
    novo("div", "cc-deleg-tit", del, "◆ Delegação");
    // legenda das faixas, como no pé do painel real
    novo(
      "div",
      "cc-faixas",
      p,
      FAIXAS.map((f) => `<span><i style="background:${f.cor}"></i><b style="color:${f.cor}">${f.nome}</b> ${f.ate}</span>`).join(""),
    );
    for (const r of ARVORE) {
      const cor = COR_TIPO[r.tipo];
      novo(
        "div",
        "cc-arv",
        del,
        `<i class="cc-arv-barra" style="background:${cor}"></i><i class="cc-arv-st"></i>` +
          (r.tipo ? `<span class="cc-arv-chip" style="background:${cor}">${r.tipo}</span>` : "") +
          `<span class="cc-arv-desc">${esc(r.desc)}</span><span class="cc-arv-ctx">${r.ctx}</span><span class="cc-arv-out">${r.saida}</span><span class="cc-arv-tempo">${r.tempo}</span>`,
      );
    }
  }

  // medidas (uma vez, no init): larguras de texto, altura da lista, alvos da câmera e das pílulas
  function mede() {
    const larg = (el) => el.getBoundingClientRect().width;
    E.vista.style.display = "block";
    E.vista.style.visibility = "hidden";
    E.app.style.transform = "none";
    E.faixa.style.top = FAIXA_BASE - FAIXA_H + "px";
    E.faixa.style.height = "auto";
    E.lista.style.top = LISTA_Y + "px";
    E.lista.style.height = "auto";
    E.passos.forEach((p) => (p.marca.style.width = "38px"));

    G.listaH = E.listaRola.offsetHeight; // a lista inteira (4 itens)
    G.itens = E.itens.map((it) => ({ y: it.el.offsetTop, h: it.el.offsetHeight }));
    // janela da lista: os itens inteiros que cabem na zona junto com a faixa (sem cortar linha)
    const cabe = Z.h - 2 * LISTA_MARGEM - LISTA_Y - LISTA_PAD;
    G.vistaLista = G.itens.reduce((v, it) => (it.y + it.h <= cabe + 0.5 ? it.y + it.h : v), G.itens[0].y + G.itens[0].h);
    G.rolaMax = Math.max(0, G.listaH - G.vistaLista);
    if (G.vistaLista < G.itens[2].y + G.itens[2].h - 0.5) console.warn("claudecode: menos de 3 itens da lista na vista");
    G.proxA = larg(E.proxA) + 2;
    G.proxB = larg(E.proxB) + 2;
    G.q = 44;
    E.botaoMenos.style.position = "static";
    E.botaoMenos.style.padding = "0 16px";
    E.botaoMenos.style.display = "inline-block";
    G.menos = larg(E.botaoMenos);
    E.botaoMenos.style.cssText = "";
    E.botaoX.style.width = G.q + "px";

    // seletor, botão "?" e pílulas (espaço da coluna)
    const rCol = E.col.getBoundingClientRect();
    E.botaoMais.style.width = G.q + "px";
    const rQ = E.botaoMais.getBoundingClientRect();
    G.botao = { x: rQ.left - rCol.left, y: rQ.top - rCol.top, w: rQ.width, h: rQ.height };
    const rSel = E.seletor.getBoundingClientRect();
    G.sel = { x: rSel.left - rCol.left, y: rSel.top - rCol.top, w: rSel.width, h: rSel.height };
    G.pil = E.pilulas.map((p) => {
      p.el.style.visibility = "hidden";
      const r = p.el.getBoundingClientRect();
      const rr = p.rot.getBoundingClientRect();
      return { w: r.width, h: r.height, rotX: rr.left - r.left, rotH: rr.height };
    });
    // a fileira de pílulas fica centrada no quadro da câmera, 66 px acima da faixa
    const gap = 24;
    const total = G.pil.reduce((s, p) => s + p.w, 0) + gap * (G.pil.length - 1);
    // plano da faixa (1,0): a faixa inteira com 20 px de cada lado e texto de 30 px na tela; embaixo, o quadro
    // termina na base da janela (a vista continua sendo a zona inteira): pílulas, faixa, campo e "Automático"
    G.camFaixa = { k: 1.0, cx: COL_X1 + COL_W / 2, cy: HA - Z.h / 2 };
    let x = COL_W / 2 - total / 2;
    const yTopo = FAIXA_BASE - FAIXA_H - 40 - PIL.h; // 40 px entre a pílula e a faixa
    G.pil.forEach((p) => {
      p.x0 = x;
      p.y0 = yTopo;
      x += p.w + gap;
    });

    // câmera da lista: coluna inteira na largura, faixa aberta (com 3 itens) centrada na altura
    G.abertaH = LISTA_Y + G.vistaLista + LISTA_PAD;
    const topoAberta = FAIXA_BASE - G.abertaH;
    G.camLista = { k: 1.0, cx: COL_X1 + COL_W / 2, cy: topoAberta - (Z.h - G.abertaH) / 2 + Z.h / 2 };
    if (topoAberta < BARRA_H) console.warn("claudecode: a lista aberta passa da barra de título");

    // volta ao estado de partida
    E.passos.forEach((p) => (p.marca.style.width = ""));
    E.lista.style.height = "0px";
    E.app.style.transform = "";
    E.vista.style.visibility = "";
    E.vista.style.display = "none";
  }

  // ---------------------------------------------------------------- câmera
  // {k, cx, cy}: escala e o ponto do app que fica no centro da zona. Zoom interpolado em log (velocidade constante).
  function camera(t) {
    const lk = M.passos(t, [
      [0, Math.log(K0)],
      [T.zoom, Math.log(G.camFaixa.k), MOLA_ZOOM],
      [T.camLista, Math.log(G.camLista.k), MOLA_CAM_LISTA],
    ]);
    const cx = M.passos(t, [
      [0, WA / 2],
      [T.zoom, G.camFaixa.cx, MOLA_ZOOM],
      [T.camLista, G.camLista.cx, MOLA_CAM_LISTA],
    ]);
    const cy = M.passos(t, [
      [0, HA / 2],
      [T.zoom, G.camFaixa.cy, MOLA_ZOOM],
      [T.camLista, G.camLista.cy, MOLA_CAM_LISTA],
    ]);
    return { k: Math.exp(lk), cx, cy };
  }

  // ---------------------------------------------------------------- update
  // o gancho carregado entrega o ícone com sombra? (A: máscara em DOM com a sombra desta cena; B: canvas, sem)
  let _sombraGancho = null;
  const sombraNoGancho = () => {
    if (_sombraGancho === null) _sombraGancho = !!document.querySelector("#cena-gancho .gca-mascara");
    return _sombraGancho;
  };
  function poeVista(t) {
    const pa = mola(t - T.abre, MOLA_ABRE); // abertura do app
    const pc = clamp(pa);
    const c = camera(t);
    // retângulo da abertura: do ícone (200×200) à zona, sempre centrado em (540, 504)
    const aw = lerp(ICO.lado, Z.w, pa), ah = lerp(ICO.lado, Z.h, pa);
    // durante a abertura o app cobre a vista (escala de "cobrir"); depois a câmera manda
    const cobre = Math.max(aw / Z.w, ah / Z.h);
    const k = c.k * Math.min(1, cobre);
    // janela do app na tela
    const jx = ZC.x - c.cx * k, jy = ZC.y - c.cy * k, jw = WA * k, jh = HA * k;
    // vista = abertura ∩ janela ∩ zona
    const x0 = Math.max(ZC.x - aw / 2, jx, Z.x), y0 = Math.max(ZC.y - ah / 2, jy, Z.y);
    const x1 = Math.min(ZC.x + aw / 2, jx + jw, Z.x + Z.w), y1 = Math.min(ZC.y + ah / 2, jy + jh, Z.y + Z.h);
    const v = { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) };
    const s = E.vista.style;
    s.left = f2(v.x) + "px";
    s.top = f2(v.y) + "px";
    s.width = f2(v.w) + "px";
    s.height = f2(v.h) + "px";
    s.borderRadius = f2(lerp(ICO.raio, RAIO, pc)) + "px";
    // sombra: a do ícone vira a de uma janela ativa do macOS. A versão A do gancho entrega o ícone já com esta
    // sombra; a B (canvas) entrega sem: então ela nasce nos primeiros quadros da abertura, sem salto
    const a = (x, y) => lerp(x, y, pc);
    const forca = sombraNoGancho() ? 1 : clamp(pa * 3.5);
    s.boxShadow = `0 ${f2(a(22, 34))}px ${f2(a(34, 90))}px rgba(0,0,0,${f4(a(0.32, 0.42) * forca)}), 0 ${f2(a(4, 12))}px ${f2(a(10, 30))}px rgba(0,0,0,${f4(a(0.14, 0.18) * forca)})`;
    E.borda.style.opacity = f4(clamp((pa - 0.3) / 0.4));

    // app: posição relativa à vista
    E.app.style.transform = `translate(${f2(jx - v.x)}px, ${f2(jy - v.y)}px) scale(${f4(k)})`;
    E.app.style.opacity = f4(clamp((pa - 0.12) / 0.18));

    // arte do ícone: fica inteira enquanto começa a crescer (o 1º quadro da abertura é o ícone laranja puro, já
    // maior) e some num quadro só, por baixo do app que acende junto: nenhum quadro mostra o ícone meio apagado
    // sobre o fundo escuro (que vira um ícone marrom)
    const oi = 1 - clamp((pa - 0.15) / 0.15);
    if (oi <= 0.002) E.icone.style.visibility = "hidden";
    else {
      // no quadro da dissolução a arte cresce mais que a janela e desfoca (o ícone "passa pela câmera", como
      // na abertura de app do iOS), então o que sobra dela é só um véu quente, sem a faísca desenhada
      const lado = aw * lerp(1, 1.5, 1 - oi);
      E.icone.style.visibility = "visible";
      E.icone.style.opacity = f4(oi);
      E.icone.style.filter = oi < 0.999 ? `blur(${f2(14 * (1 - oi))}px)` : "";
      E.icone.style.transform = `translate(${f2(ZC.x - lado / 2 - v.x)}px, ${f2(ZC.y - lado / 2 - v.y)}px) scale(${f4(lado / 1024)})`;
    }

    // saída: recua e some antes de a janela do vídeo crescer (32,62)
    const ps = mola(t - T.sai, M.MOLA.saida);
    s.opacity = f4(1 - clamp(ps));
    // (sobe só 8 px: a borda de cima nunca passa de y 236, nem no último quadro)
    s.transform = ps > 0 ? `translateY(${f2(-8 * ps)}px) scale(${f4(1 - 0.035 * ps)})` : "";
    s.filter = ps > 0.01 ? `blur(${f2(6 * ps)}px)` : "";
    return ps;
  }

  function poeLayout(t, c) {
    // coluna: desliza para a esquerda quando o painel entra
    const pp = mola(t - T.painel, MOLA_PAINEL);
    const colX = lerp(COL_X0, COL_X1, pp);
    E.col.style.transform = `translateX(${f2(colX)}px)`;
    E.painel.style.transform = `translateX(${f2(WA - PAINEL_W + 16 + PAINEL_W * (1 - pp))}px)`;
    E.painel.style.visibility = pp > 0.001 ? "visible" : "hidden";

    // faixa: sobe de trás do campo; a lista abre para cima (a base fica presa ao campo)
    const pf = mola(t - T.faixa, M.MOLA.agil);
    const pl = mola(t - T.lista, MOLA_LISTA);
    const hFaixa = lerp(FAIXA_H, G.abertaH, pl);
    const desce = FAIXA_SOBE * (1 - pf); // ainda escondida atrás do campo
    const topo = FAIXA_BASE - hFaixa;
    E.faixa.style.top = f2(topo) + "px";
    E.faixa.style.height = f2(hFaixa) + "px";
    E.faixa.style.transform = desce > 0.01 ? `translateY(${f2(desce)}px)` : "";
    // o que desceria para baixo da borda de cima do campo fica escondido atrás dele
    const corte = Math.max(0, topo + desce + hFaixa - (CAMPO_Y - 0));
    E.faixa.style.clipPath = corte > 0.01 ? `inset(0 0 ${f2(corte)}px 0)` : "";
    E.faixa.style.visibility = pf > 0.002 ? "visible" : "hidden";
    E.lista.style.top = LISTA_Y + "px";
    E.lista.style.height = f2(G.vistaLista * clamp(pl, 0, 1.05)) + "px";

    // conversa: termina 22 px acima da faixa (ou do campo, antes da faixa)
    const fundoConv = CAMPO_Y - 22 - FAIXA_SOBE * pf - (G.abertaH - FAIXA_H) * pl;
    E.convVista.style.height = f2(Math.max(0, fundoConv - BARRA_H)) + "px";
    // a conversa é contexto, nunca é lida: fica fora de foco o tempo todo (profundidade de campo, ~2,6 px na tela
    // no plano aberto) e esmaece mais quando a câmera fecha na faixa
    const z = clamp((Math.log(c.k) - Math.log(K0)) / (Math.log(G.camFaixa.k) - Math.log(K0)));
    // (quando a faixa entra, em «alterar», a conversa ainda recua um pouco: o olho vai para o que mudou)
    E.conv.style.opacity = f4(lerp(lerp(0.5, 0.4, clamp(pf)), 0.17, z));
    E.conv.style.filter = `blur(${f2(lerp(4.6, 4.2, z))}px)`;
    // na aproximação o foco passa para a faixa: o painel e a barra de título, que saem de quadro, desfocam junto
    const fora = z > 0.01 ? `blur(${f2(4 * z)}px)` : "";
    E.painel.style.filter = fora;
    E.barra.style.filter = fora;
    return { pf, pl, topoFaixa: topo };
  }

  function poeFaixa(t, pl) {
    // ---- estado das etapas (antes e depois de «atualizadas»)
    const pu = mola(t - T.atualiza, MOLA_COR);
    const pu2 = mola(t - (T.atualiza + 0.08), MOLA_COR);
    const pu3 = mola(t - (T.atualiza + 0.14), MOLA_COR);
    const corBase = [
      COR.feita,
      mistura(COR.atual, COR.feita, pu),
      mistura(COR.proxima, COR.atual, pu2),
      mistura(COR.apagada, COR.proxima, pu3),
    ];
    // marcas: ✓ (kickoff), ● → ✓ (feature), nada → ● (revisao), nada (merge)
    const marcaW = [38, 38, 38 * clamp(mola(t - (T.atualiza + 0.02), M.MOLA.agil)), 0];
    E.passos.forEach((p, i) => {
      // etapas acendem em sequência em «próprios frameworks»
      const luz = pulso(t, T.acende[i] - 0.06, 0.26);
      p.luz.style.opacity = f4(luz);
      const cor = luz > 0.001 ? mistura(rgbHex(corBase[i]), COR.branco, 0.42 * luz) : corBase[i];
      p.tx.style.color = cor;
      p.marca.style.width = f2(marcaW[i]) + "px";
      p.marca.style.color = cor;
      const pop = 1 + 0.14 * luz;
      // ponto
      let op = 0, ec = 1;
      if (i === 1) {
        op = 1 - clamp(pu * 1.6);
        ec = lerp(1, 0.3, clamp(pu * 1.3));
      } else if (i === 2) {
        const pd = mola(t - (T.atualiza + 0.08), M.MOLA.agil);
        op = clamp(pd * 1.4);
        ec = lerp(0.3, 1, clamp(pd)) * (1 + 0.12 * pulso(t, T.atualiza + 0.1, 0.12));
      }
      p.ponto.style.opacity = f4(op);
      p.ponto.style.transform = `scale(${f4(ec * pop)})`;
      p.ponto.style.transformOrigin = "50% 52%";
      p.pontoC.style.fill = cor;
      // check
      let desenho = 0;
      if (i === 0) desenho = 1;
      else if (i === 1) desenho = M.ease.saida(M.entre(t, T.atualiza + 0.06, T.atualiza + 0.3));
      p.check.style.opacity = desenho > 0 ? "1" : "0";
      p.checkP.style.stroke = cor;
      p.checkP.style.strokeDasharray = "1 1";
      p.checkP.style.strokeDashoffset = f4(1 - desenho);
      p.check.style.transform = `scale(${f4(pop * (i === 1 ? 1 + 0.16 * pulso(t, T.atualiza + 0.2, 0.1) : 1))})`;
      p.check.style.transformOrigin = "50% 55%";
    });

    // ---- seletor: acende em «frameworks» e a cada pílula que pousa
    const fw = Math.max(
      pulso(t, T.frameworks, 0.42),
      0.55 * clamp(M.presenca(t, T.ptSeletor + 0.42, T.ptSai + 0.04, { entra: M.MOLA.agil, sai: M.MOLA.saida })),
    ); // hover do ponteiro + o acender em «frameworks»
    const pousos = G.pousos.map((tp) => pulso(t, tp, 0.1));
    const pouso = Math.max(...pousos);
    E.seletor.style.background = mistura(COR.seletor, COR.seletorAceso, Math.max(fw, pouso));
    E.seletor.style.transform = `scale(${f4(1 + 0.06 * pouso)})`;
    // elemento compartilhado: enquanto a pílula "código" vira o seletor, o seletor sai de cena e volta no pouso
    const tv = T.voo[PILULAS.length - 1];
    const cede = M.ease.meio(M.entre(t, tv + 0.2, tv + 0.32)) * (t < tv + VOO_DUR ? 1 : 0);
    E.seletor.style.opacity = f4(1 - cede);
    const troca = fw + 0.6 * pouso;
    E.setaA.style.transform = `translateX(${f2(3.5 * troca)}px)`;
    E.setaB.style.transform = `translateX(${f2(-3.5 * troca)}px)`;

    // ---- "próximo:" rola para o comando seguinte
    const pr = mola(t - (T.atualiza + 0.04), MOLA_ROLA);
    E.proxCmd.style.width = f2(lerp(G.proxA, G.proxB, clamp(pr))) + "px";
    E.proxA.style.transform = `translateY(${f2(-40 * pr)}px)`;
    E.proxA.style.opacity = f4(1 - clamp(pr * 1.4));
    E.proxA.style.filter = pr > 0.01 && pr < 0.99 ? `blur(${f2(5 * clamp(pr))}px)` : "";
    E.proxB.style.transform = `translateY(${f2(40 * (1 - pr))}px)`;
    E.proxB.style.opacity = f4(clamp((pr - 0.15) * 1.4));
    E.proxB.style.filter = pr > 0.01 && pr < 0.99 ? `blur(${f2(5 * (1 - clamp(pr)))}px)` : "";
    E.proxB.style.color = COR.apagada;

    // ---- "?" vira "menos" no toque (a lista abre)
    const toque = pulso(t, T.ptClique, 0.08);
    const sobre = clamp(M.presenca(t, T.ptBotao + 0.34, T.ptSome + 0.04, { entra: M.MOLA.agil, sai: M.MOLA.saida }));
    const pm = mola(t - T.lista, M.MOLA.agil);
    E.botaoMais.style.width = f2(lerp(G.q, G.menos, clamp(pm))) + "px";
    E.botaoMais.style.background = mistura(rgbHex(mistura(COR.seletor, COR.seletorAceso, sobre)), "#3c3b38", toque);
    E.botaoMais.style.transform = `scale(${f4(1 - 0.06 * toque)})`;
    E.botaoQ.style.opacity = f4(1 - clamp(pm * 2));
    E.botaoMenos.style.opacity = f4(clamp((pm - 0.25) * 1.6));

    // ---- lista: itens entram com a abertura; acendem um a um; ✓ em cascata. Mostra 3 itens: em «desses» rola
    // um item para o 4º chegar inteiro em «itens»; em «eu tenho» volta ao topo (o 1º aparece com o seu ✓)
    const rola = M.passos(t, [
      [0, 0],
      [T.rola, G.rolaMax, MOLA_ROLA_LISTA],
      [T.rolaVolta, 0, MOLA_ROLA_LISTA],
    ]);
    E.listaRola.style.transform = Math.abs(rola) > 0.01 ? `translateY(${f2(-rola)}px)` : "";
    // enquanto rola, as linhas que passam pelas bordas se desfazem em 16 px (em vez de serem cortadas rente à
    // faixa); paradas no topo ou no fim, a lista não tem véu nenhum (a 1ª linha à vista fica inteira)
    const veu = 16 * clamp(Math.min(rola, G.rolaMax - rola) / 16);
    const mascara = veu > 0.3 ? `linear-gradient(to bottom, transparent 0, #000 ${f2(veu)}px, #000 calc(100% - ${f2(veu)}px), transparent 100%)` : "";
    E.lista.style.webkitMaskImage = mascara;
    E.lista.style.maskImage = mascara;
    E.itens.forEach((it, i) => {
      const pe = clamp((pl - 0.12 * i) / 0.6);
      it.el.style.opacity = f4(pe);
      it.el.style.transform = `translateY(${f2(14 * (1 - pe))}px)`;
      const aceso = mola(t - T.itens[i], MOLA_COR);
      it.el.style.color = mistura(COR.item, COR.itemAceso, aceso);
      // o número vira ✓ verde: o número encolhe e some enquanto o traço do check se desenha no lugar dele
      const k = M.entre(t, T.checks[i] - 0.02, T.checks[i] + 0.2);
      const sai = clamp(mola(t - (T.checks[i] - 0.06), { resposta: 0.22, amortecimento: 1 }));
      it.num.style.opacity = f4(1 - sai);
      it.num.style.transform = `scale(${f4(1 - 0.5 * sai)})`;
      it.check.style.opacity = k > 0 ? "1" : "0";
      it.checkP.style.strokeDashoffset = f4(1 - M.ease.saida(k));
      const pop = M.passos(t, [[0, 1], [T.checks[i] + 0.1, 1.18, { resposta: 0.2, amortecimento: 1 }], [T.checks[i] + 0.2, 1, { resposta: 0.4, amortecimento: 0.85 }]]);
      it.check.style.transform = `scale(${f4(pop)})`;
      it.check.style.transformOrigin = "50% 55%";
    });
    // marcador de leitura: passa de item em item em «cada um desses itens»
    const lista = [[0, G.itens[0].y]];
    const alturas = [[0, G.itens[0].h]];
    for (let i = 1; i < 4; i++) {
      lista.push([T.itens[i], G.itens[i].y, M.MOLA.agil]);
      alturas.push([T.itens[i], G.itens[i].h, M.MOLA.agil]);
    }
    const yl = M.passos(t, lista), hl = M.passos(t, alturas);
    const ol = M.presenca(t, T.itens[0] - 0.04, T.itens[3] + 0.62, { entra: M.MOLA.agil, sai: { resposta: 0.4, amortecimento: 1 } });
    E.listaLuz.style.opacity = f4(clamp(ol));
    E.listaLuz.style.transform = `translateY(${f2(yl)}px)`;
    E.listaLuz.style.height = f2(hl) + "px";
  }

  // "rgb(r,g,b)" ou "#rrggbb" → "#rrggbb"
  function rgbHex(c) {
    if (c[0] === "#") return c;
    const n = c.match(/\d+/g).map(Number);
    return "#" + n.map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  // cúbica de Bézier num eixo
  const bez = (a, c1, c2, d, s) => {
    const m = 1 - s;
    return m * m * m * a + 3 * m * m * s * c1 + 3 * m * s * s * c2 + s * s * s * d;
  };

  // Pílulas: entram uma por palavra; em «coloco eles aqui» voam em arco para o seletor. "vídeo" e "site" são
  // absorvidas (encolhem e somem nele); "código" é o elemento compartilhado: no voo ela vira o próprio seletor
  // (altura, raio, corpo do texto e cor interpolam, o glifo </> sai e as setas ⇄ entram) e pousa exatamente
  // sobre ele.
  function poePilulas(t) {
    const S = { x: G.sel.x + G.sel.w / 2, y: G.sel.y + G.sel.h / 2 };
    const ultima = PILULAS.length - 1;
    E.pilulas.forEach((p, i) => {
      const g = G.pil[i];
      const pa = mola(t - T.pilulas[i], M.MOLA.agil);
      const u = VOO(M.entre(t, T.voo[i], T.voo[i] + VOO_DUR));
      if (pa <= 0.002 || t >= T.voo[i] + VOO_DUR) {
        p.el.style.visibility = "hidden";
        return;
      }
      const P0 = { x: g.x0 + g.w / 2, y: g.y0 + g.h / 2 };
      const C1 = { x: P0.x, y: P0.y - 70 };
      const C2 = { x: S.x + 30, y: S.y - 190 };
      const cx = bez(P0.x, C1.x, C2.x, S.x, u), cy = bez(P0.y, C1.y, C2.y, S.y, u);
      const subida = 22 * (1 - pa);
      const entra = lerp(0.92, 1, clamp(pa));
      let op = clamp(pa * 1.5);
      const st = p.el.style;
      if (i < ultima) {
        const escala = lerp(1, G.sel.h / g.h, u) * entra;
        op *= 1 - M.ease.meio(M.entre(u, 0.72, 1.0));
        st.transform = `translate(${f2(cx - (g.w / 2) * escala)}px, ${f2(cy - (g.h / 2) * escala + subida)}px) scale(${f4(escala)})`;
      } else {
        // a forma vira o seletor na segunda metade do voo
        const m = M.ease.meio(M.entre(u, 0.3, 0.93));
        const h = lerp(g.h, G.sel.h, m);
        st.height = f2(h) + "px";
        st.borderRadius = f2(lerp(PIL.r, 12, m)) + "px";
        st.paddingLeft = f2(lerp(PIL.padL, 18, m)) + "px";
        st.paddingRight = f2(lerp(PIL.padR, 14, m)) + "px";
        st.fontSize = f2(lerp(PIL.fonte, 30, m)) + "px";
        st.background = mistura("#43423e", COR.seletor, m);
        st.boxShadow = `inset 0 0 0 1px rgba(255,255,255,${f4(0.12 * (1 - m))}), 0 18px 40px rgba(0,0,0,${f4(0.34 * (1 - m))}), 0 4px 12px rgba(0,0,0,${f4(0.2 * (1 - m))})`;
        p.glifo.style.width = f2(PIL.glifo * (1 - m)) + "px";
        p.glifo.style.marginRight = f2(PIL.glifoGap * (1 - m)) + "px";
        p.glifo.style.opacity = f4(1 - clamp(m * 1.8));
        p.setas.style.width = f2(28 * m) + "px";
        p.setas.style.marginLeft = f2(10 * m) + "px";
        p.setas.style.opacity = f4(clamp((m - 0.35) / 0.65));
        const w = p.el.offsetWidth;
        // sem desbotar: no fim do voo a pílula é idêntica ao seletor e a troca acontece num quadro só
        st.transform = `translate(${f2(cx - (w / 2) * entra)}px, ${f2(cy - (h / 2) * entra + subida)}px) scale(${f4(entra)})`;
      }
      if (op <= 0.002) {
        st.visibility = "hidden";
        return;
      }
      st.visibility = "visible";
      st.opacity = f4(op);
    });
  }

  // ponteiro do mouse: posições no espaço da coluna; desloca com mola criticamente amortecida (mão no mouse)
  const MOLA_PT = { resposta: 0.5, amortecimento: 1 };
  function poePonteiro(t) {
    const st = E.ponteiro.style;
    // fora do quadro (canto de baixo à direita, além da base da janela): a vista o recorta
    const FORA = { x: 1000, y: 1010 };
    if (t < T.ptSeletor || t > T.ptSome + 1.2) {
      st.visibility = "hidden";
      return;
    }
    // a ponta repousa entre "código" e ⇄, embaixo: o corpo da seta cai para fora do seletor e não cobre a
    // palavra que a fala pede para ler (nem as setas que trocam de lado no hover)
    const S = { x: G.sel.x + G.sel.w * 0.74, y: G.sel.y + G.sel.h * 0.72 };
    const B = { x: G.botao.x + G.botao.w * 0.5 - 1, y: G.botao.y + G.botao.h * 0.6 };
    const pos = (eixo) =>
      M.passos(t, [
        [0, FORA[eixo]],
        [T.ptSeletor, S[eixo], MOLA_PT],
        [T.ptSai, FORA[eixo], MOLA_PT],
        [T.ptBotao, B[eixo], MOLA_PT],
        [T.ptSome, FORA[eixo], MOLA_PT],
      ]);
    const x = pos("x"), y = pos("y");
    // clique: a seta encolhe um pouco e volta
    const clique = pulso(t, T.ptClique, 0.07);
    st.visibility = "visible";
    // a ponta da seta (2,2; 1,6 no desenho de 20×30, escala 1,7) fica exatamente em (x, y)
    st.transform = `translate(${f2(x - 3.7)}px, ${f2(y - 2.7)}px) scale(${f4(1 - 0.1 * clique)})`;
  }

  // cursor de texto do campo (o campo está em foco): pisca com bordas suaves, ~0,53 s aceso e 0,53 s apagado
  function poeCursor(t) {
    const fase = Math.cos((2 * Math.PI * (t - T.abre)) / 1.06);
    E.cursor.style.opacity = f4(clamp((fase + 0.15) * 2.4) * 0.9);
  }

  function poeAviso(t) {
    const pa = mola(t - T.aviso, MOLA_AVISO);
    const ps = mola(t - T.avisoSai, M.MOLA.saida);
    const op = clamp(pa * 1.4) * (1 - clamp(ps * 1.15));
    if (op <= 0.002 || t < T.aviso) {
      E.aviso.style.display = "none";
      return;
    }
    E.aviso.style.display = "block";
    E.aviso.style.opacity = f4(op);
    const dx = 72 * (1 - pa) + 96 * ps;
    E.aviso.style.transform = `translateX(${f2(dx)}px) scale(${f4(lerp(0.96, 1, clamp(pa)))})`;
  }

  M.cena("claudecode", {
    z: 20,
    init(raiz) {
      tempos();
      monta(raiz);
      mede();
      // instantes em que cada pílula pousa no seletor (a última é o próprio seletor: o pulso vem logo depois da troca)
      G.pousos = T.voo.map((tv, i) => tv + (i === PILULAS.length - 1 ? VOO_DUR : VOO_DUR * 0.86));
      raiz.style.display = "none";
    },
    update(t) {
      const ativo = t >= T.abre && t <= T.fim;
      E.raiz.style.display = ativo ? "" : "none";
      if (!ativo) return;
      E.vista.style.display = "block";
      const ps = poeVista(t);
      if (ps > 0.998) {
        E.vista.style.display = "none";
        E.aviso.style.display = "none";
        return;
      }
      const { pl } = poeLayout(t, camera(t));
      poeFaixa(t, pl);
      poePilulas(t);
      poePonteiro(t);
      poeCursor(t);
      poeAviso(t);
    },
  });
})();
