"""Baixa as fotos livres listadas em scripts/fotos.json, recorta em 4:3 e dá a todas o mesmo tratamento leve de cor.

Uso: python3 scripts/preparar_fotos.py PASTA_DE_CACHE
`foco` é [x, y, zoom]: o centro do recorte, de 0 a 1, e quanto aproximar.
Gera public/especies/fotos/{id}.webp e src/dados/fotos.json, com os créditos.
Faz o mesmo com as partes de cada espécie (scripts/fotos-partes.json), menores, em public/especies/fotos/partes,
e com as espécies parecidas (scripts/fotos-parecidas.json, com legenda), em public/especies/fotos/parecidas.
"""
import json, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
CACHE = Path(sys.argv[1]); CACHE.mkdir(parents=True, exist_ok=True)
SAIDA = RAIZ / "public/especies/fotos"; SAIDA.mkdir(parents=True, exist_ok=True)
PARTES = SAIDA / "partes"; PARTES.mkdir(exist_ok=True)
PARECIDAS = SAIDA / "parecidas"; PARECIDAS.mkdir(exist_ok=True)


def tratar(im: Image.Image) -> Image.Image:
    x = np.asarray(im, np.float32) / 255
    # níveis: usa a faixa toda, sem estourar claros nem escuros
    lum = x @ np.array([.2126, .7152, .0722], np.float32)
    lo, hi = np.percentile(lum, [.5, 99.5])
    lo, hi = min(lo, .08), max(hi, .82)
    x = np.clip((x - lo) / (hi - lo), 0, 1)
    # puxa o tom médio para um ponto comum, pela metade do caminho
    m = float(np.median(x @ np.array([.2126, .7152, .0722], np.float32)))
    alvo = m + (.42 - m) * .5
    x = x ** np.clip(np.log(alvo) / np.log(max(m, .02)), .62, 1.35)
    # contraste em S bem suave
    x = x * .75 + (x * x * (3 - 2 * x)) * .25
    # cor: reforça só o que está apagado, e luz levemente morna
    lum = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    sat = x.max(-1, keepdims=True) - x.min(-1, keepdims=True)
    x = lum + (x - lum) * (1 + .1 * (1 - sat))
    x = x * (1 + lum * np.array([.018, .004, -.022], np.float32))
    return Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))


def fazer(par):
    i, f, pasta, (L, A) = par
    arq = CACHE / re.sub(r"[^\w.-]", "_", "-".join([i, *f["url"].split("/")[-2:]]))[-150:]
    if not arq.exists():
        req = urllib.request.Request(f["url"], headers={"User-Agent": "photo-picker/1.0"})
        arq.write_bytes(urllib.request.urlopen(req, timeout=20).read())
    im = ImageOps.exif_transpose(Image.open(arq)).convert("RGB")
    x, y, z = f["foco"]
    w = min(im.width, im.height * L / A) / z
    h = w * A / L
    e = min(max(x * im.width - w / 2, 0), im.width - w)
    t = min(max(y * im.height - h / 2, 0), im.height - h)
    im = im.resize((L, A), Image.LANCZOS, box=(e, t, e + w, t + h))
    tratar(im).filter(ImageFilter.UnsharpMask(1, 45, 2)).save(pasta / f"{i}.webp", quality=76, method=6)


for origem, pasta, tam in (("fotos", SAIDA, (720, 540)), ("fotos-partes", PARTES, (640, 480)), ("fotos-parecidas", PARECIDAS, (640, 480))):
    fotos = json.loads((RAIZ / f"scripts/{origem}.json").read_text())
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(fazer, [(i, f, pasta, tam) for i, f in fotos.items()]))
    creditos = {i: {k: f[k] for k in ("autor", "licenca", "termos", "pagina", "taxon", "legenda") if k in f} for i, f in fotos.items()}
    (RAIZ / f"src/dados/{origem}.json").write_text(json.dumps(creditos, ensure_ascii=False, separators=(",", ":")))
    print(origem, len(fotos), "fotos,", sum(p.stat().st_size for p in pasta.glob("*.webp")) // 1024, "KB")
