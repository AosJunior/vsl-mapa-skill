# Checklist medido

Nos comandos, `V` é o arquivo da VSL montada, `L` é a pasta `partes/` do projeto e `S` é a pasta desta skill. Os
valores de referência foram medidos na v5.2, em 14/12/2026. Os comandos foram testados no Mac em 14/12, salvo onde
está dito.

Quando rodar: no piloto, os itens 2 a 11 na janela dele; em cada parte, "Por parte"; na VSL montada, os 15 itens; numa
lead, a divisão do passo 8 de `leads.md`.

## Os 15 itens

| # | Item | Passa se | v5.2 |
|---|---|---|---|
| 1 | Formato | h264 1080x1920 a 30 q/s, AAC; a duração é a soma do mapa de tempos | 1548,6 s, ok |
| 2 | Volume e pico | I = −14 ±0,5 LUFS; true peak ≤ −1,5 dBTP | −14,0 / −1,7 / LRA 3,0 |
| 3 | Saltos de volume | nenhuma subida > 6 LU em 2 s fora de ponto marcado; os 10 maiores vão para a escuta | maior: 5,5 LU em 12:21 |
| 4 | Voz clara sobre a trilha | "Trilha embaixo da fala" ≥ 20 e `ouvir.py` ≥ 95% (skill `sonorizar`), ou Whisper ≥ 99% das palavras | 99,4% |
| 5 | Quadro preto | nenhum nas emendas; cada achado foi olhado | 1 quadro em 12:43,05, começo de fade intencional |
| 6 | Emendas | 1 s em volta de cada início do mapa de tempos, sem salto, preto nem silêncio no meio da fala | conferido na v5 |
| 7 | Repetição de fala | a lista está vazia ou cada achado foi decidido; as marcas do dono foram ouvidas | 5 cortadas na v5 |
| 8 | Olhar | ele nunca aparece olhando para fora da câmera | sem medida desde a v4 |
| 9 | Rostos | todo terceiro com desfoque sutil, criança desfocada, o Guilherme nítido | conferido por quadros no gancho |
| 10 | App na abertura | nenhuma tela de celular na abertura | 0 até 4:48 |
| 11 | Texto e fontes | zero aspas angulares, zero travessão, só as duas fontes, sem itálico; prints olhados; `hyperframes check` sem erro | sem medida na v5.2 |
| 12 | Fala × tela | cada número e nome do `fala-x-tela.md` conferido no quadro (65,0% do IBGE, "11 mil", preços) | lista apagada |
| 13 | Créditos | o arquivo tem o nome da versão; nenhuma linha "não verificada" sem decisão do dono; as fontes batem com os créditos | nome errado (`CREDITOS-v4.md`) |
| 14 | Escuta humana | alguém ouviu o gancho (0:00 a 0:45), as emendas e os 10 saltos do item 3 (3 a 5 min) | pendente: 0:00 a 0:41 |
| 15 | Entrega | LEIA-ME com no máximo 5 decisões; no Mac, arquivo selecionado no Finder e pasta do Drive aberta | ok |

## Comandos

**1. Formato**
```sh
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of compact "$V"
```

**2. Volume e pico** (cerca de 4 s para 26 min)
```sh
ffmpeg -nostats -i "$V" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A16 Summary
```

**3. Saltos de volume** (cerca de 4 s para 26 min). Lista as 10 maiores subidas, com a janela de 3 s do ebur128; o
tempo impresso fica até 2 s depois do começo da subida.
```sh
python3 -I "$S/scripts/saltos.py" "$V"
```

**4. Voz sobre a trilha.** "Trilha embaixo da fala" e `ouvir.py` saem da skill `sonorizar` (passos 5 e 6 dela); o
`ouvir.py` sozinho não basta, porque dá 100% até quando a pessoa já não entende a fala.

**5. Quadro preto e quase preto** (cerca de 50 s para 26 min)
```sh
ffmpeg -nostats -i "$V" -an -vf "scale=270:-2,blackdetect=d=0.03:pix_th=0.10" -f null - 2>&1 | grep -o "black_start:[0-9.]*"
```

**6. Emendas.** Para cada início `T` do mapa de tempos, uma folha de 6 quadros (1 s em volta) e o nível do som.
```sh
ffmpeg -v error -ss $(echo "$T-0.5" | bc) -t 1 -i "$V" -vf "fps=6,scale=270:-2,tile=6x1" -frames:v 1 -y emenda-$T.jpg
ffmpeg -nostats -ss $(echo "$T-0.05" | bc) -t 0.1 -i "$V" -map 0:a -af astats -f null - 2>&1 | grep "RMS level dB" | tail -1
```

**7. Repetição de fala.** Whisper large-v3, nunca o turbo: duas passadas de janelas de 12 s, a segunda deslocada 5 s,
com prompt literal. Na v5, esse recorte e esse prompt acharam as repetições. Ressalvas:
- O laço pela VSL inteira não foi medido. Ele recarrega o modelo a cada janela; para uso frequente, vale a versão em
  Python que carrega o modelo uma vez (a da VPS, abaixo, faz isso).
- O cache do large-v3 não está mais no Mac: o primeiro uso baixa cerca de 3 GB.
- Numa lead, troque `0` e `$D` pelo começo e pelo fim da janela.

Mac:
```sh
D=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$V" | cut -d. -f1)
ffmpeg -v error -i "$V" -ac 1 -ar 16000 vsl.wav && mkdir -p janelas
for s in $(seq 0 10 $D) $(seq 5 10 $D); do
  ffmpeg -v error -y -ss $s -t 12 -i vsl.wav janelas/w$s.wav
  mlx_whisper janelas/w$s.wav --model mlx-community/whisper-large-v3-mlx --language pt \
    --word-timestamps True --condition-on-previous-text False \
    --initial-prompt "Transcrição literal, com todas as repetições e hesitações: é, é... a a gente, que que, pra pra ele, um um ateu, de de fé." \
    --output-format json --output-dir janelas --verbose False >/dev/null 2>&1
done
python3 -I "$S/scripts/repeticoes.py" janelas/w*.json
```

VPS (**não testado**; precisa do large-v3 completo, que o `scripts/instalar_vps.sh --aplicar` baixa). Corte as janelas com o mesmo laço, sem a
linha do `mlx_whisper`, e transcreva todas com um processo só:
```python
# janelas_vps.py · uso na VPS (o python3 do sistema não tem faster-whisper; ele mora no cache do uv):
#   uv run --with faster-whisper==1.2.1 --with av==15.1.0 python janelas_vps.py janelas/w*.wav
#   (o av fica fixo: o 16 quebra o faster-whisper 1.2.1, e o av<15 não instala na VPS)
import json, os, sys
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
P = "Transcrição literal, com todas as repetições e hesitações: é, é... a a gente, que que, pra pra ele, um um ateu, de de fé."
for wav in sys.argv[1:]:
    segs, _ = m.transcribe(wav, language="pt", word_timestamps=True,
                           condition_on_previous_text=False, initial_prompt=P)
    out = {"segments": [{"words": [{"word": w.word, "start": w.start} for w in (s.words or [])]} for s in segs]}
    json.dump(out, open(os.path.splitext(wav)[0] + ".json", "w"), ensure_ascii=False)
```
Antes de confiar nele, rode num bruto em que o dono marcou repetição e confira que ela aparece na lista.

O `repeticoes.py` achou 4 das 5 repetições conhecidas da v5; o "E o, e o" de 4:10 só apareceu em outra rodada do
modelo. A lista ajuda, mas não garante: as marcas do dono se conferem de ouvido, de 6 s antes até 2 s depois.

**8 a 10. Olhar, rostos e app na abertura.** Folhas de quadros, olhadas uma por uma.
```sh
# olhar: 4 quadros/s no trecho de câmera de A a B segundos
ffmpeg -v error -ss A -to B -i "$V" -vf "fps=4,scale=180:-2,tile=12x4" olhar-%02d.jpg
# rostos: 1 quadro a cada 2 s na VSL inteira (cerca de 17 folhas)
ffmpeg -v error -i "$V" -vf "fps=1/2,scale=270:-2,tile=8x6" rostos-%02d.jpg
# app na abertura: 1 quadro/s até o fim da abertura (288 s na v5.2)
ffmpeg -v error -t 288 -i "$V" -vf "fps=1,scale=180:-2,tile=12x8" abertura-%d.jpg
```

**11. Texto e fontes**, nas composições, antes do render. O primeiro comando acha travessão, meia-risca e aspas
angulares sem que esses caracteres apareçam no próprio comando. A busca não vê texto dentro de imagem: os prints se
olham.
```sh
perl -CSD -ne 'print "$ARGV:$.: $_" if /[\x{2013}\x{2014}\x{AB}\x{BB}]/; close ARGV if eof' $L/*/motion/*.html $L/*/motion/compositions/*.html
grep -rhoE "font-family:[^;}]+" $L/*/motion --include=*.html --include=*.css | sort | uniq -c
grep -rniE "bodoni|italic" $L/*/motion --include=*.html --include=*.css
cd $L/<parte>/motion && npx hyperframes check --json
```

**12. Fala × tela.** Um quadro por linha do `fala-x-tela.md`: `ffmpeg -ss <t> -i "$V" -frames:v 1 q-<t>.png`.

**13. Créditos.** O nome bate com a versão, e nenhuma linha fica sem decisão:
`grep -n -i "não verificad" <pasta da versão>/CREDITOS-<versão>.md`.

**15. Entrega no Mac.** `open -R "$V"` abre o Finder com o arquivo selecionado (comando padrão do macOS, não rodado
nesta sessão).

## Por parte, antes da montagem

- **Corte não come palavra.** Para cada corte `T`, transcreva 2 s em volta e compare com o texto esperado. Faltou
  palavra: o corte é reprovado. (Não testado como laço.)
  ```sh
  ffmpeg -v error -y -ss $(echo "$T-1" | bc) -t 2 -i "<parte>" -ac 1 -ar 16000 corte-$T.wav
  mlx_whisper corte-$T.wav --model mlx-community/whisper-large-v3-mlx --language pt --output-format txt --output-dir . --verbose False
  ```
- **Punch-in no quadro do corte.** Em 3 cortes de cada parte, a folha quadro a quadro mostra o enquadramento mudando no
  mesmo quadro da troca de fala:
  `ffmpeg -v error -ss $(echo "$T-0.2" | bc) -t 0.4 -i "<parte>" -vf "fps=30,scale=180:-2,tile=12x1" -frames:v 1 -y punch-$T.jpg`
- **Zoom não corta o objeto.** Um quadro no instante em que a fala cita o objeto.
- **Número animado.** Na pasta do motion da parte, `npx hyperframes check --json` sem erro e
  `npx hyperframes snapshot --at <meio>,<fim> --no-end` em cada número; o texto fica dentro dos 80% da largura.
- **Letreiro depois de corte.** Cada letreiro do trecho cortado fica pelo menos 2 s (a confirmar com o dono).

## Sem comando testado ainda

- **Olhar automático.** Não existe estimativa de direção do olhar. O `desfocar_rostos.py` (YuNet) dá os pontos do rosto
  e está só na VPS, em `trabalho/lead-04/motion/ferramentas/` da pasta da VSL. Até lá, vale a folha do item 8.
- **Ritmo.** A régua de ritmo de `regras-do-mapa.md` pode ser medida pelas telas paradas
  (`npx --yes hyperframes@0.9.6 measure events "<V>" --start A --end B --map`, como na `black-motion`), mas isso nunca
  rodou numa VSL de 26 min.

## Revisão final

- **Quem:** um agente novo, que não fez nenhuma parte, em Opus 5.5 medium, lançado pelo diretor e nunca por quem fez. Um
  revisor só.
- **Lê:** `regras-do-mapa.md`, o `PEDIDOS-DO-DONO.md`, o `MANIFESTO.md` e o mapa de tempos da versão, e este checklist.
  Não lê os relatórios de quem fez: relato não vale como conferência, vale o quadro.
- **Como:**
  - roda ou lê as medidas dos 15 itens;
  - percorre cada linha do `PEDIDOS-DO-DONO.md`, regras e pedidos, no minuto da versão nova, com quadro exato ou folha;
  - olha quadro a quadro (4 q/s) o gancho, cada emenda e cada minuto citado pelo dono;
  - passa a folha de 1 quadro a cada 2 s na VSL inteira atrás de imagem que não casa, rosto e texto.
- **Imagem feia ou que não casa com a frase é quebra de regra, não gosto: reprove.** "Não reprove por gosto" foi a ordem
  que deixou passar a imagem sem sentido em três rodadas.
- **Cobertura declarada.** O que não olhou, diz que não olhou.
- **Devolve:**
  1. a lista BLOQUEANTE, MENOR e OK: tempo, o que está errado (uma frase), a regra ou o pedido que quebra e o dono
     provável;
  2. os 15 itens, cada um com a evidência em uma linha;
  3. uma linha de veredito: "pode entregar" ou "N bloqueantes".

  Bloqueante: quebra de regra do Mapa ou de pedido do dono, medida fora da faixa, palavra cortada, preto em emenda.
