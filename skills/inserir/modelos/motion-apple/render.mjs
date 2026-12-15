// Render quadro a quadro da composição (sem HyperFrames, sem Remotion).
// Serve a pasta motion/ num servidor local, abre index.html no Chromium headless (Playwright),
// chama window.renderiza(t) em cada quadro e salva a imagem. O vídeo sai montado com FFmpeg.
//
// Uso (rode de dentro de motion/):
//   node render.mjs --tempos 1.5,3.3,9.8 --saida ../revisao/teste [--escala 0.5] [--fundo 540] [--debug] [--folha]
//   node render.mjs --video ../previas/teste-480p.mp4 --audio ../../decupagem/final.mp4 --escala 0.5 --largura 480
//   node render.mjs --video trecho.mp4 --de 8 --ate 16 --escala 0.5          (só um trecho, sem som)
// --escala 0.5 desenha em 540×960 (teste); 1 desenha em 1080×1920 (final, com --fundo 1080).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const require = createRequire("/Users/aosjunior/Developer/claude-descomplicado/package.json");
const { chromium } = require("playwright");

const RAIZ = path.dirname(fileURLToPath(import.meta.url)); // pasta motion/
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith("--")) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith("--") ? arr[i + 1] : "1"]);
    return acc;
  }, []),
);
const QPS = 30;
const ESCALA = Number(args.escala ?? 0.5);
const FUNDO = args.fundo ?? (ESCALA > 0.5 ? "1080" : "540");
const TRAB = Number(args.trabalhadores ?? 4);
const busca = new URLSearchParams({ fundo: FUNDO });
if (args.debug) busca.set("debug", "1");
if (args.rotulo) busca.set("rotulo", "1");

const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".otf": "font/otf", ".ttf": "font/ttf",
  ".woff2": "font/woff2", ".json": "application/json",
};
// a página também enxerga ../brutos/ (imagens baixadas) pelo caminho /brutos/...
const BRUTOS = path.resolve(RAIZ, "../brutos");
const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const alvo = url.startsWith("/brutos/") ? path.join(BRUTOS, url.slice(8)) : path.join(RAIZ, url);
  const dentro = alvo.startsWith(RAIZ) || alvo.startsWith(BRUTOS);
  if (!dentro || !fs.existsSync(alvo) || fs.statSync(alvo).isDirectory()) {
    res.writeHead(404); res.end("404"); return;
  }
  res.writeHead(200, { "content-type": TIPOS[path.extname(alvo).toLowerCase()] ?? "application/octet-stream" });
  fs.createReadStream(alvo).pipe(res);
});
await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
const PAGINA = `http://127.0.0.1:${servidor.address().port}/${args.pagina ?? "index.html"}?${busca}`;

async function abre() {
  const navegador = await chromium.launch({ args: ["--disable-lcd-text", "--font-render-hinting=none", "--force-color-profile=srgb"] });
  const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: ESCALA });
  const erros = [];
  pagina.on("pageerror", (e) => erros.push(String(e)));
  pagina.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") erros.push(m.text()); });
  pagina.on("requestfailed", (r) => erros.push("falhou: " + r.url()));
  pagina.on("response", (r) => { if (r.status() >= 400 && !/cenas\/.*\.(css|js)$/.test(r.url())) erros.push(`${r.status()}: ${r.url()}`); });
  await pagina.goto(PAGINA, { waitUntil: "domcontentloaded", timeout: 240000 });
  await pagina.evaluate(() => window.__pronto);
  return { navegador, pagina, erros };
}
const avisa = (erros, quem = "") => {
  const u = [...new Set(erros)];
  if (u.length) console.log(`avisos da página${quem}:\n  ` + u.slice(0, 30).join("\n  "));
};

const inicio = Date.now();
if (args.tempos) {
  // quadros soltos para conferir (JPG) e, com --folha, uma folha com todos lado a lado
  const SAIDA = path.resolve(process.cwd(), args.saida ?? "../revisao/quadros");
  fs.mkdirSync(SAIDA, { recursive: true });
  const tempos = args.tempos.split(",").map(Number);
  const { navegador, pagina, erros } = await abre();
  const arquivos = [];
  for (const t of tempos) {
    await pagina.evaluate((t) => window.renderiza(t), t);
    const arq = path.join(SAIDA, `t${t.toFixed(2).padStart(6, "0")}.jpg`);
    await pagina.screenshot({ path: arq, type: "jpeg", quality: 92, animations: "disabled", caret: "hide" });
    arquivos.push(arq);
  }
  await navegador.close();
  avisa(erros);
  if (args.folha) {
    const colunas = Number(args.colunas ?? Math.min(6, arquivos.length));
    const linhas = Math.ceil(arquivos.length / colunas);
    const lista = path.join(SAIDA, "lista.txt");
    fs.writeFileSync(lista, arquivos.map((a) => `file '${a}'\nduration 1`).join("\n") + "\n");
    await new Promise((ok, erro) => {
      const p = spawn("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista,
        "-vf", `scale=360:-2,tile=${colunas}x${linhas}:padding=6:color=white`, "-frames:v", "1", path.join(SAIDA, "folha.jpg")], { stdio: "inherit" });
      p.on("close", (c) => (c === 0 ? ok() : erro(new Error("folha " + c))));
    });
    console.log("folha: " + path.join(SAIDA, "folha.jpg"));
  }
} else {
  const VIDEO = path.resolve(process.cwd(), args.video ?? "../previas/teste.mp4");
  fs.mkdirSync(path.dirname(VIDEO), { recursive: true });
  const TMP = VIDEO + ".partes";
  fs.mkdirSync(TMP, { recursive: true });
  const duracao = await (async () => {
    if (args.ate) return Number(args.ate);
    const { navegador, pagina } = await abre();
    const d = await pagina.evaluate(() => window.DURACAO);
    await navegador.close();
    return d;
  })();
  const de = Math.round(Number(args.de ?? 0) * QPS), ate = Math.round(duracao * QPS);
  const total = ate - de, fatia = Math.ceil(total / TRAB);
  const escalaSaida = args.largura ? ["-vf", `scale=${args.largura}:-2:flags=lanczos`] : [];
  let feitos = 0;
  const trechos = [];
  await Promise.all(
    Array.from({ length: TRAB }, async (_, w) => {
      const a = de + w * fatia, b = Math.min(ate, a + fatia);
      if (a >= b) return;
      await new Promise((ok) => setTimeout(ok, w * 1500));
      const { navegador, pagina, erros } = await abre();
      const trecho = path.join(TMP, `trecho-${String(w).padStart(2, "0")}.mp4`);
      trechos[w] = trecho;
      const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(QPS), "-c:v", "png", "-i", "-",
        ...escalaSaida, "-c:v", "libx264", "-preset", "medium", "-crf", String(args.crf ?? 17), "-pix_fmt", "yuv420p",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-r", String(QPS), trecho], { stdio: ["pipe", "inherit", "inherit"] });
      const fim = new Promise((ok, erro) => ff.on("close", (c) => (c === 0 ? ok() : erro(new Error("ffmpeg " + c)))));
      for (let i = a; i < b; i++) {
        await pagina.evaluate((t) => window.renderiza(t), i / QPS);
        const png = await pagina.screenshot({ type: "png", animations: "disabled", caret: "hide" });
        if (!ff.stdin.write(png)) await new Promise((ok) => ff.stdin.once("drain", ok));
        if (++feitos % 90 === 0) {
          const s = (Date.now() - inicio) / 1000;
          console.log(`${feitos}/${total} quadros · ${s.toFixed(0)} s · ~${((s / feitos) * (total - feitos)).toFixed(0)} s restantes`);
        }
      }
      await navegador.close();
      ff.stdin.end();
      await fim;
      avisa(erros, ` (trabalhador ${w})`);
    }),
  );
  const lista = path.join(TMP, "trechos.txt");
  fs.writeFileSync(lista, trechos.filter(Boolean).map((t) => `file '${t}'`).join("\n") + "\n");
  const audio = args.audio ? ["-i", path.resolve(process.cwd(), args.audio)] : [];
  const comSom = audio.length
    ? ["-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-af", `apad,atrim=0:${(total / QPS).toFixed(3)}`]
    : [];
  await new Promise((ok, erro) => {
    const p = spawn("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista, ...audio, "-c:v", "copy",
      ...comSom, "-movflags", "+faststart", VIDEO], { stdio: "inherit" });
    p.on("close", (c) => (c === 0 ? ok() : erro(new Error("concat " + c))));
  });
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log("vídeo: " + VIDEO);
}
servidor.close();
console.log(`pronto em ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
