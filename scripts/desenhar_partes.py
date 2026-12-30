"""Desenha as partes usadas na identificação (folha, flor, fruto...) em public/especies/partes/.

Uso: python3 scripts/desenhar_partes.py [arquivo.png para uma folha de conferência]
"""
import math, sys
from pathlib import Path
from PIL import Image
from desenhar_especies import AZULADO, BOCHECHA, CLARO, ESPECIES, MATA, OLHO, TRONCO, Tela, bugio, espelho, flor_px, mapa

SAIDA = Path(__file__).resolve().parent.parent / "public/especies/partes"
FOLHA = ("#2b6b45", "#45984f", "#a5d977")
LUSTRO = ("#1f5a3b", "#2f8049", "#8fce7a")
GALHO = "#85593f"
AMARELO, ROXO = "#ffd94f", "#4a2a63"


def eixo(a, b):
    n = math.hypot(b[0] - a[0], b[1] - a[1])
    return (b[0] - a[0]) / n, (b[1] - a[1]) / n, n


def lamina(t, a, b, larg, perfil=lambda q: math.sin(math.pi * q), tons=FOLHA, veias=0, dentes=0, nervura=True):
    """Folha de a (base) até b (ponta); perfil dá a largura ao longo do eixo."""
    ux, uy, n = eixo(a, b)
    lados = []
    for s in (1, -1):
        pts = []
        for i in range(25):
            q = i / 24
            w = larg * max(0, perfil(q)) * s
            if dentes and i % 2 and q > dentes:
                w *= .86
            pts.append((a[0] + ux * n * q - uy * w, a[1] + uy * n * q + ux * w))
        lados.append(pts)
        t.poli(pts + [b, a], tons[1 if s > 0 else 0])
    for i in range(1, veias + 1):
        q = i / (veias + 1.5)
        p = (a[0] + ux * n * q, a[1] + uy * n * q)
        for s in (1, -1):
            w = larg * perfil(min(1, q + .12)) * .75 * s
            t.linha((*p, p[0] + ux * n * .13 - uy * w, p[1] + uy * n * .13 + ux * w), tons[0 if s > 0 else 1])
    if nervura:
        t.linha((*a, *b), tons[2])


largo_na_ponta = lambda q: math.sin(math.pi * q ** 1.7) ** .8
oval = lambda q: math.sin(math.pi * q) ** .6
lanca = lambda q: math.sin(math.pi * q ** .75) ** .9


def bola(t, x, y, r, cor, luz, sombra=None):
    if sombra:
        t.elipse(x, y, r, r, sombra)
        t.elipse(x - .5, y - .5, r - 1, r - 1, cor)
    else:
        t.elipse(x, y, r, r, cor)
    t.px(x - r // 2, y - r // 2, luz); t.px(x - r // 2 + 1, y - r // 2, luz)


def casca(t, x0, x1, cor, fundo, luz):
    t.d.rectangle((x0, 0, x1, t.h - 1), fill=cor)
    t.d.rectangle((x1 - 3, 0, x1, t.h - 1), fill=fundo)
    t.linha((x0 + 1, 0, x0 + 1, t.h - 1), luz)


def T(s=1):
    return Tela(44, 40, s)


# ---------- serra ----------
def bracatinga_folha():
    t = T()
    t.linha((22, 39, 22, 8), FOLHA[1])
    for i, y in enumerate((31, 24, 17, 10)):
        for s in (-1, 1):
            x1, y1 = 22 + s * (18 - i * 2), y - 8
            t.linha((22, y, x1, y1), FOLHA[2])
            for k in range(2, 17 - i * 2, 2):
                q = k / (18 - i * 2)
                x, yy = 22 + s * (18 - i * 2) * q, y - 8 * q
                t.linha((x, yy - 2, x, yy + 2), FOLHA[1 if k % 4 else 0])
    return t


def bracatinga_flor():
    t = T(3)
    t.linha((6, 38, 20, 22, 36, 6), GALHO, 2)
    for x, y, r in ((12, 14, 7), (30, 24, 7), (17, 30, 5)):
        t.linha((20, 22, x, y), FOLHA[1])
        for g in range(0, 360, 24):
            a = math.radians(g)
            t.linha((x, y, x + math.cos(a) * r, y + math.sin(a) * r), "#e5b52e" if g % 48 else AMARELO)
        t.elipse(x, y, r - 3, r - 3, AMARELO)
        t.px(x - 1, y - 1, "#fff3b0")
    return t


def bracatinga_fruto():
    t = T()
    t.linha((4, 6, 10, 10), GALHO, 2)
    for i, (x, y) in enumerate(((13, 14), (22, 20), (33, 29))):
        t.poli([(x - 5, y - 3), (x + 2, y - 6), (x + 6, y + 2), (x - 1, y + 6)], ("#8a5a38", "#a06c44", "#8a5a38")[i])
        for dx, dy in ((-2, -1), (1, -3), (2, 2), (-1, 3)):
            t.px(x + dx, y + dy, "#c99663")
    t.elipse(34, 14, 3, 2, "#2a211f"); t.px(33, 13, "#ffffff")
    t.elipse(14, 32, 3, 2, "#2a211f"); t.px(13, 31, "#ffffff")
    return t


def bracatinga_casca():
    t = T(5)
    casca(t, 10, 33, "#8f7d6d", "#6f5f52", "#b5a391")
    for x, y, n in ((14, 2, 12), (20, 8, 16), (26, 0, 10), (16, 22, 14), (24, 20, 9), (28, 28, 11)):
        t.linha((x, y, x + 1, y + n // 2, x, y + n), "#54463c")
    for _ in range(26):
        t.px(t.r.randint(12, 31), t.r.randint(1, 38), "#c4b29e")
    return t


def erva_folha():
    t = T()
    lamina(t, (8, 36), (34, 5), 10, largo_na_ponta, LUSTRO, 5, .35)
    ux, uy, n = eixo((8, 36), (34, 5))
    for s in (1, -1):
        for i in range(10, 24, 2):
            q = i / 24
            w = 10 * largo_na_ponta(q) * s
            t.px(8 + ux * n * q - uy * w, 36 + uy * n * q + ux * w, "#16221b")
    t.linha((5, 39, 8, 36), "#8fce7a", 2)
    return t


def erva_flor():
    t = T()
    t.linha((4, 34, 40, 14), GALHO, 2)
    lamina(t, (22, 24), (36, 34), 5, largo_na_ponta, LUSTRO)
    lamina(t, (18, 26), (8, 10), 5, largo_na_ponta, LUSTRO)
    for x, y in ((20, 18), (27, 14), (25, 22)):
        flor_px(t, x, y, "#ffffff", "#a5d977")
    return t


def erva_fruto():
    t = T()
    t.linha((4, 34, 40, 12), GALHO, 2)
    lamina(t, (12, 29), (4, 12), 5, largo_na_ponta, LUSTRO)
    lamina(t, (32, 17), (41, 32), 5, largo_na_ponta, LUSTRO)
    for x, y, c in ((18, 21), (25, 17), (22, 27), (29, 23), (15, 31)) and ((18, 20, 0), (25, 16, 1), (22, 27, 0), (30, 22, 0), (15, 32, 1)):
        bola(t, x, y, 3, "#c9304a" if c else "#5b2a63", "#ffffff", "#8f1f3b" if c else "#3a1a45")
    return t


def erva_casca():
    t = T(9)
    casca(t, 10, 33, "#b8b1a2", "#958e80", "#dcd6c8")
    for x in (15, 21, 27):
        for y in range(3, 39, 5):
            t.d.rectangle((x, y + x % 3, x + 1, y + x % 3), fill="#7d766a")
    for y in (12, 27):
        t.linha((11, y, 22, y), "#958e80"); t.linha((20, y + 5, 31, y + 5), "#958e80")
    return t


def goiabeira_folha():
    t = T()
    t.linha((22, 39, 22, 2), GALHO, 2)
    lamina(t, (21, 30), (3, 20), 6, oval, LUSTRO, 3)
    lamina(t, (24, 30), (41, 20), 6, oval, ("#b9c9bb", "#dfe9dc", "#8fae96"), 3)   # verso esbranquiçado
    lamina(t, (21, 14), (7, 4), 5, oval, LUSTRO, 2)
    lamina(t, (24, 14), (37, 4), 5, oval, LUSTRO, 2)
    return t


def goiabeira_flor():
    t = T()
    t.linha((22, 39, 22, 28), FOLHA[0], 2)
    for cx, cy, a, b in ((9, 24, 8, 6), (35, 24, 8, 6), (15, 30, 7, 5), (29, 30, 7, 5)):
        t.elipse(cx, cy, a, b, "#fff4f7"); t.elipse(cx, cy - 1, a - 3, b - 3, "#d9739f")
    for i in range(-10, 11, 2):
        topo = 6 + abs(i) * .5
        t.linha((22 + i * .4, 27, 22 + i * 1.1, topo), "#c61f42" if i % 4 else "#a31537")
        t.d.rectangle((22 + i * 1.1 - .5, topo - 1, 22 + i * 1.1 + .5, topo), fill=AMARELO)
    t.linha((22, 26, 22, 3), "#8f1230")
    return t


def goiabeira_fruto():
    t = T()
    t.elipse(14, 20, 10, 14, "#4f8a45"); t.elipse(13, 18, 8, 11, "#74b057"); t.elipse(10, 12, 2, 3, "#b7dd8b")
    t.d.rectangle((9, 32, 19, 35), fill="#3f7a4a")
    for x in (9, 14, 19):
        t.poli([(x - 2, 35), (x + 2, 35), (x, 39)], "#3f7a4a")
    t.elipse(33, 24, 9, 12, "#5c9a4c"); t.elipse(33, 24, 7, 10, "#fbf6de"); t.elipse(33, 24, 4, 6, "#e9e6b4")
    for x, y in ((32, 20), (34, 23), (32, 26), (34, 28)):
        t.px(x, y, "#a98f4d")
    t.rosto(11, 20)
    return t


def xaxim_tronco():
    t = T(4)
    t.d.rectangle((11, 9, 32, 39), fill="#4d342b")
    for _ in range(170):
        x, y = t.r.randint(11, 32), t.r.randint(9, 37)
        t.linha((x, y, x + t.r.choice((-1, 0, 1)), y + 3), t.r.choice(("#33221d", "#6e4c3c", "#8a6550")))
    for x, dy in ((8, 0), (13, 4), (31, 4), (36, 0)):   # saia de folhas secas
        t.linha((22, 7, x, 14 + dy, x - (3 if x < 22 else -3), 27 + dy), "#a87a4b", 2)
    for dx in (-19, -13, 13, 19):
        t.linha((22, 8, 22 + dx * .6, 2, 22 + dx, 6), CLARO[1], 3)
    t.elipse(28, 32, 3, 2, CLARO[2])
    return t


def xaxim_fronde():
    t = T()
    for i in range(15):
        q = i / 14
        x, y = 5 + 34 * q, 34 - 28 * q + 6 * q * q
        comp = 11 * math.sin(math.pi * (q * .85 + .12))
        for s in (-1, 1):
            t.linha((x, y, x + s * comp * .55 + 2, y + s * comp), CLARO[1 if s < 0 else 0], 2)
    t.linha((2, 37, 20, 21, 40, 12), CLARO[2])
    for x, y in ((2, 34), (4, 37), (5, 32)):
        t.px(x, y, "#a5562f")
    return t


def xaxim_soros():
    t = T()
    t.poli([(0, 8), (30, 4), (42, 20), (30, 36), (0, 32)], CLARO[1])
    t.linha((0, 20, 42, 20), CLARO[2], 2)
    for x, y in ((8, 7), (19, 6), (30, 6), (38, 15), (38, 25), (30, 34), (19, 34), (8, 33)):
        t.elipse(x, y, 4, 3, "#7d4a2c"); t.elipse(x, y - 1, 3, 1, "#c98f55"); t.linha((x - 3, y + 1, x + 3, y + 1), "#3d2318")
    return t


def xaxim_broto():
    t = T(2)
    t.linha((13, 39, 13, 18), CLARO[1], 5)
    t.d.arc((8, 3, 28, 23), 150, 60, fill=CLARO[1], width=5)
    t.d.arc((13, 8, 24, 19), 0, 300, fill=CLARO[0], width=3)
    for _ in range(46):
        a = t.r.random() * math.tau
        x, y = 18 + math.cos(a) * 11, 13 + math.sin(a) * 11
        t.linha((x, y, x + math.cos(a) * 2, y + math.sin(a) * 2), t.r.choice(("#b5642f", "#d98a4a")))
    for y in range(22, 39, 2):
        t.linha((8, y, 11, y - 1), "#b5642f"); t.linha((15, y, 18, y - 1), "#d98a4a")
    t.linha((30, 38, 33, 30, 31, 24), "#b5642f")            # pelo: fio
    t.poli([(37, 38), (35, 31), (38, 24), (41, 31)], "#cdb08a")  # escama: lasca
    return t


def imbuia_folha():
    t = T()
    tons = ("#5b9a5c", "#7fb873", "#d6ebb0")
    lamina(t, (6, 35), (38, 5), 9, lanca, tons, 5)
    ux, uy, n = eixo((6, 35), (38, 5))
    for q in (.2, .32):
        x, y = 6 + ux * n * q, 35 + uy * n * q
        for s in (1, -1):
            t.elipse(x - uy * 3 * s, y + ux * 3 * s, 1.6, 1.6, "#b5502a")
    t.linha((2, 39, 6, 35), "#d6ebb0", 2)
    return t


def imbuia_tronco():
    t = T(8)
    t.poli([(10, 0), (33, 0), (36, 16), (32, 28), (40, 39), (3, 39), (9, 26), (5, 14)], "#85593f")
    t.poli([(28, 0), (33, 0), (36, 16), (32, 28), (40, 39), (30, 39), (27, 20)], "#5d3d30")
    for x, y, r in ((9, 15, 6), (31, 12, 7), (17, 29, 6)):
        t.elipse(x, y, r, r - 1, "#5d3d30"); t.elipse(x - 1, y - 1, r - 2, r - 2, "#a97a55"); t.d.arc((x - 3, y - 3, x + 2, y + 2), 0, 360, fill="#85593f")
    for x, y in ((20, 4), (22, 17), (27, 32), (14, 6)):
        t.linha((x, y, x + 1, y + 6), "#4a2f26")
    return t


def imbuia_fruto():
    t = T()
    t.linha((4, 6, 40, 8), GALHO, 2)
    lamina(t, (32, 8), (42, 26), 4, lanca, LUSTRO)
    for x, y, r in ((13, 25, 7), (29, 24, 6)):
        t.linha((x, 8, x, y - r - 3), FOLHA[1], 2)
        t.poli([(x - 5, y - r - 2), (x + 5, y - r - 2), (x + 3, y - r + 2), (x - 3, y - r + 2)], "#7fae55")
        bola(t, x, y, r, "#46305c", "#d9c4ee", "#2a1b3a")
    t.rosto(10, 24)
    return t


def imbuia_flor():
    t = T()
    lamina(t, (14, 34), (38, 30), 5, lanca, LUSTRO)
    t.linha((6, 39, 14, 34, 14, 2), GALHO, 2)
    t.linha((15, 30, 24, 16), "#b5803f")
    for x, y in ((21, 21), (28, 18), (22, 11), (30, 10), (17, 25)):
        t.linha((24, 16, x, y), "#b5803f")
        flor_px(t, x, y, "#fff6d6", "#e0a73c")
    return t


def araucaria_porte():
    t = T()
    t.tronco(11, 12, 39, 3)
    for y, r in ((8, 10), (14, 9), (20, 6)):
        for s in (-1, 1):
            t.linha((12, y + 5, 12 + s * r, y + 1), TRONCO[1])
            t.elipse(12 + s * r, y, 3, 2, AZULADO[1])
    t.elipse(12, 5, 9, 3, AZULADO[1]); t.elipse(10, 4, 5, 1, AZULADO[2])
    t.tronco(33, 34, 39, 2)
    t.poli([(34, 14), (43, 35), (25, 35)], AZULADO[1])
    for y in (20, 25, 30):
        t.linha((34 - (y - 14) * .42, y, 34 + (y - 14) * .42, y), AZULADO[0])
    return t


def araucaria_folha():
    t = T()
    t.linha((4, 36, 38, 6), GALHO, 3)
    ux, uy, n = eixo((4, 36), (38, 6))
    for i in range(9):
        q = .08 + i * .105
        x, y = 4 + ux * n * q, 36 + uy * n * q
        for s in (1, -1):
            lamina(t, (x, y), (x + ux * 9 - uy * 9 * s, y + uy * 9 + ux * 9 * s), 2.2, lambda q: (1 - q) ** .6 * min(1, q * 6), AZULADO)
    lamina(t, (34, 10), (43, 1), 2.5, lanca, AZULADO)
    return t


def pinhao():
    t = T()
    t.poli([(4, 34), (16, 13), (28, 5), (36, 8), (37, 16), (28, 26), (11, 37)], "#a5522b")
    t.poli([(4, 34), (16, 24), (37, 13), (37, 16), (28, 26), (11, 37)], "#7d3a20")
    t.poli([(4, 34), (9, 26), (14, 32), (11, 37)], "#e0b07a")
    t.poli([(33, 7), (40, 2), (37, 12)], "#c98a55")
    t.linha((17, 14, 27, 8), "#e39a63", 2)
    t.rosto(21, 16)
    return t


def pinha():
    t = T()
    t.linha((0, 4, 43, 4), GALHO, 3)
    t.elipse(15, 22, 13, 13, "#4d7a3d")
    for y in range(12, 34, 4):
        for x in range(4, 28, 5):
            xx = x + (y // 4 % 2) * 2
            if (xx - 15) ** 2 + (y - 22) ** 2 < 130:
                t.poli([(xx - 2, y), (xx + 2, y), (xx, y + 3)], "#7fae55"); t.px(xx, y + 3, "#a5522b")
    t.rosto(12, 21)
    t.d.rounded_rectangle((33, 7, 39, 32), 3, fill="#a97a55")
    for y in range(10, 31, 3):
        t.linha((33, y, 39, y + 2), "#7c5039")
    return t


# ---------- litoral ----------
def embauba_folha():
    t = T()
    t.linha((22, 20, 22, 39), "#b5dcae", 2)
    for i in range(10):
        a = math.radians(108 + i * 36 - 90 + 18) if False else math.radians(-90 + (i - 4.5) * 33)
        fx, fy = 22 + math.cos(a) * 14, 19 + math.sin(a) * 13
        t.elipse(fx, fy, 4.5, 4.5, FOLHA[0 if i % 2 else 1])
        t.linha((22, 19, fx, fy), FOLHA[0 if i % 2 else 1], 6)
    t.elipse(22, 19, 11, 10, FOLHA[1])
    for i in range(10):
        a = math.radians(-90 + (i - 4.5) * 33)
        t.linha((22, 19, 22 + math.cos(a) * 16, 19 + math.sin(a) * 15), FOLHA[2])
    return t


def embauba_estipula():
    t = T()
    t.tronco(18, 26, 39, 7, ("#8f8b82", "#bdb9ad", "#e0dccd"))
    t.linha((20, 28, 6, 14), "#7fb873", 2); t.linha((23, 28, 38, 16), "#7fb873", 2)
    t.poli([(16, 27), (15, 17), (20, 6), (27, 1), (28, 14), (26, 27)], "#9c2436")
    t.poli([(23, 27), (25, 12), (27, 1), (28, 14), (26, 27)], "#6e1526")
    t.linha((18, 23, 19, 13, 23, 6), "#d95a68")
    t.rosto(18, 17)
    return t


def embauba_tronco():
    t = T()
    c = ("#8f8b82", "#bdb9ad", "#e0dccd")
    t.tronco(17, 0, 30, 10, c)
    for y in range(4, 30, 7):
        t.linha((17, y, 26, y), c[0]); t.linha((18, y + 1, 25, y + 1), c[2])
    for x, w in ((6, 2), (12, 2), (30, 2), (37, 2)):
        t.linha((21, 25, x, 39), c[1 if x < 20 else 0], 3)
    t.d.rectangle((17, 28, 26, 39), fill=c[1])
    return t


def embauba_fruto():
    t = T()
    t.linha((22, 0, 22, 12), "#7fb873", 2)
    for i, x in enumerate((8, 15, 22, 29, 36)):
        y = 34 - abs(i - 2) * 2
        t.linha((22, 11, x, 17), "#7fb873", 3)
        t.d.rounded_rectangle((x - 2, 15, x + 2, y), 2, fill="#8aa35a")
        t.linha((x - 1, 17, x - 1, y - 2), "#bcd08a")
        for k in range(18, y - 1, 3):
            t.px(x + 1, k, "#667c40")
    return t


def flor5(t, x, y, r, cor, sombra, miolo=AMARELO, ganchos=None):
    for i in range(5):
        a = math.radians(-90 + i * 72)
        t.elipse(x + math.cos(a) * r * .6, y + math.sin(a) * r * .6, r * .5, r * .5, cor)
        t.linha((x + math.cos(a) * r * .4, y + math.sin(a) * r * .4, x + math.cos(a) * r * .85, y + math.sin(a) * r * .85), sombra)
    t.elipse(x, y, 1.5, 1.5, miolo)
    if ganchos:
        for g in (-60, -20, 20, 200, 240):
            a = math.radians(g)
            t.px(x + math.cos(a) * 3, y + math.sin(a) * 3, ganchos); t.px(x + math.cos(a) * 4, y + math.sin(a) * 4, ganchos)


def manaca_flor():
    t = T()
    t.linha((4, 38, 22, 26, 40, 34), FOLHA[0], 2)
    flor5(t, 11, 12, 11, "#ffffff", "#f3d5e6", ganchos="#d95aa0")
    flor5(t, 33, 12, 11, "#f58bc0", "#d9649f", ganchos="#7a2f7f")
    flor5(t, 22, 27, 11, "#9a48bd", "#74309a", ganchos="#ffd0f0")
    return t


def manaca_folha():
    t = T()
    a, b = (5, 35), (38, 5)
    lamina(t, a, b, 10, oval, LUSTRO, nervura=False)
    ux, uy, n = eixo(a, b)
    for w in (-6.5, -3.2, 0, 3.2, 6.5):   # cinco nervuras curvas, da base à ponta
        pts = []
        for i in range(17):
            q = i / 16
            k = w * math.sin(math.pi * q) ** .7
            pts += [a[0] + ux * n * q - uy * k, a[1] + uy * n * q + ux * k]
        t.linha(pts, LUSTRO[2])
    return t


def manaca_fruto():
    t = T()
    t.linha((22, 39, 22, 27), GALHO, 2)
    t.poli([(12, 12), (32, 12), (30, 25), (25, 29), (19, 29), (14, 25)], "#a06c44")
    t.poli([(27, 12), (32, 12), (30, 25), (25, 29)], "#7c5039")
    for x in (12, 17, 22, 27, 32):
        t.poli([(x - 2, 13), (x + 2, 13), (x, 6)], "#8a5a38")
    for x, y in ((8, 4), (19, 1), (27, 3), (36, 6), (38, 13), (5, 11)):
        t.px(x, y, "#5b3a28"); t.px(x + 1, y, "#5b3a28")
    t.rosto(18, 18)
    return t


def manaca_porte():
    t = T(6)
    t.tronco(20, 26, 39, 4)
    for x, y, a, b in ((11, 19, 10, 8), (32, 19, 10, 8), (21, 11, 13, 10)):
        t.copa(x, y, a, b)
    for i, (x, y) in enumerate(((6, 18), (13, 10), (22, 4), (31, 9), (38, 18), (28, 23), (15, 23), (21, 14))):
        flor_px(t, x, y, ("#ffffff", "#f58bc0", "#a24fc0")[i % 3], AMARELO)
    return t


def guaimbe_folha():
    t = T()
    c, p = (22, 34), (22, 1)
    t.linha((22, 39, 22, 34), "#76c662", 2)
    for i, (y, w) in enumerate(((33, 13), (28, 19), (22, 20), (16, 17), (11, 13), (7, 8))):
        for s in (-1, 1):
            cor = FOLHA[1 if s < 0 else 0]
            fx, fy = 22 + s * w, y - 5 + (8 if i == 0 else 0)
            t.linha((22, y, fx, fy), cor, 4)
            t.linha((22 + s * w * .55, y - 3 + (4 if i == 0 else 0), 22 + s * w * .75, y - 8 + (6 if i == 0 else 0)), cor, 3)
    t.linha((22, 34, 22, 2), FOLHA[1], 4)
    for y, w in ((28, 17), (22, 18), (16, 15), (11, 11)):
        for s in (-1, 1):
            t.linha((22, y, 22 + s * w, y - 4), FOLHA[2])
    t.linha((22, 36, 22, 2), FOLHA[2])
    return t


def guaimbe_tronco():
    t = T()
    t.d.rectangle((9, 0, 34, 39), fill="#8f7a55"); t.d.rectangle((29, 0, 34, 39), fill="#6b5a3e")
    for x, y in ((15, 7), (27, 13), (15, 20), (27, 27), (15, 33)):
        t.elipse(x, y, 5, 4, "#6b5a3e"); t.elipse(x, y, 4, 3, "#e0d3ab"); t.elipse(x, y, 2, 1, "#a8946a")
    for x, y in ((25, 4), (13, 13), (28, 20), (13, 27), (26, 35)):
        t.poli([(x - 2, y + 2), (x + 2, y + 2), (x, y - 2)], "#b7d99a")
    return t


def guaimbe_flor():
    t = T()
    t.poli([(14, 39), (9, 28), (12, 19), (9, 10), (20, 1), (33, 9), (32, 19), (35, 28), (29, 39)], "#4d8a45")
    t.poli([(18, 37), (14, 28), (16, 19), (14, 11), (21, 4), (29, 10), (28, 19), (31, 28), (27, 37)], "#fbf3d6")
    t.d.rounded_rectangle((19, 9, 25, 35), 3, fill="#f0dfa0")
    for y in range(11, 34, 3):
        t.px(20 + y % 2, y, "#c9ae62"); t.px(23 + y % 2, y + 1, "#c9ae62")
    t.rosto(19, 21, 4)
    return t


def guaimbe_fruto():
    t = T()
    t.poli([(13, 39), (9, 28), (22, 33), (35, 28), (31, 39)], "#4d8a45")
    t.d.rounded_rectangle((13, 2, 31, 34), 8, fill="#d9a765")
    for y in range(5, 33, 5):
        for x in range(15, 31, 5):
            xx = x + (y // 5 % 2) * 2 - 1
            t.elipse(xx, y, 2, 2, "#fbe6bd"); t.px(xx + 1, y + 1, "#eeb377")
    return t


def bromelia_flor():
    t = T()
    t.linha((22, 39, 22, 4), "#a62334", 2)
    for i, y in enumerate((33, 26, 19, 12)):
        for s in (-1, 1):
            w = 12 - i
            yy = y - (3 if s > 0 else 0)
            t.poli([(22, yy + 3), (22 + s * w, yy - 1), (22 + s * (w - 1), yy - 7), (22 + s * (w - 5), yy - 6), (22, yy - 3)], "#e2373f" if s < 0 else "#c0293a")
            t.linha((22 + s * w, yy - 1, 22 + s * (w - 1), yy - 7, 22 + s * (w - 4), yy - 6), AMARELO)
            t.linha((22 + s * 2, yy, 22 + s * (w - 2), yy - 3), "#f77a62")
    t.poli([(18, 8), (22, 1), (26, 8)], "#e2373f")
    t.linha((33, 19, 41, 14), AMARELO, 3); t.linha((40, 14, 42, 13), "#6fb552", 3)
    return t


def bromelia_folha():
    t = T()
    f = ("#2f7d46", "#4da656", "#a5dd70")
    for s in (-1, 1):
        for ex, ey in ((20, 20), (18, 10), (11, 3)):
            lamina(t, (22, 38), (22 + s * ex, ey), 3.6, lambda q: min(1, q * 5 + .5) * (1 - q ** 5), (f[0], f[1], f[2]))
    lamina(t, (22, 39), (22, 6), 5, lambda q: min(1, q * 5 + .6) * (1 - q ** 4), f)
    t.elipse(22, 30, 5, 3, "#5cb8cf"); t.px(20, 29, "#ffffff"); t.px(21, 29, "#ffffff")
    return t


def bromelia_fruto():
    t = T()
    t.poli([(10, 38), (8, 20), (15, 6), (18, 20), (15, 38)], "#5d9a4a")
    t.poli([(16, 38), (20, 20), (26, 9), (26, 24), (20, 38)], "#478039")
    t.poli([(14, 34), (15, 14), (22, 14), (18, 34)], "#e8dcb8")
    for x, y in ((31, 8), (36, 18), (30, 27)):
        for g in range(-150, -20, 26):
            a = math.radians(g)
            t.linha((x, y, x + math.cos(a) * 7, y + math.sin(a) * 7), "#ffffff")
        t.linha((x, y, x + 1, y + 4), "#7c5039", 2)
    return t


def laelia_flor():
    t = T()
    rosa, claro = "#e9a6dc", "#fce6f7"
    for g, w in ((-90, 3), (30 + 5, 3), (150 - 5, 3)):
        a = math.radians(g)
        lamina(t, (22, 18), (22 + math.cos(a) * 19, 18 + math.sin(a) * 18), w, oval, (rosa, claro, "#ffffff"))
    for s in (-1, 1):
        lamina(t, (22, 18), (22 + s * 20, 8), 7, oval, (rosa, claro, "#ffffff"))
    t.elipse(22, 28, 9, 7, "#7a1a5c"); t.elipse(22, 27, 7, 5, "#a3297c")
    for x in range(14, 31, 3):
        t.elipse(x, 34 - abs(x - 22) // 3, 2, 1.5, "#8f2169")
    t.elipse(22, 22, 5, 4, "#c9499f"); t.elipse(22, 23, 3, 3, AMARELO)
    for x in (20, 22, 24):
        t.linha((x, 21, x, 25), "#7a1a5c")
    return t


def bulbo(t, x, base, folhas=1):
    t.poli([(x - 2, base), (x - 4, base - 10), (x - 3, base - 15), (x + 3, base - 15), (x + 4, base - 10), (x + 2, base)], "#7fae55")
    t.linha((x - 2, base - 4, x - 2, base - 13), "#b7dd8b")
    for i in range(folhas):
        s = 0 if folhas == 1 else (-1, 1)[i]
        lamina(t, (x, base - 14), (x + 2 + s * 7, base - 34), 3.6, lambda q: min(1, q * 4 + .4) * (1 - q ** 6), LUSTRO)


def laelia_folha():
    t = T()
    bulbo(t, 14, 38)
    lamina(t, (17, 24), (22, 11), 2.5, lanca, ("#7fae55", "#a5d977", "#d6ebb0"))    # bainha-de-faca
    t.elipse(35, 31, 4, 3, "#fce6f7")
    t.linha((26, 38, 33, 32), "#7fae55", 2)
    return t


def laelia_porte():
    t = T()
    t.d.rectangle((0, 33, 43, 39), fill=TRONCO[1]); t.linha((0, 39, 43, 39), TRONCO[0], 2); t.linha((0, 33, 43, 33), TRONCO[2])
    for x in (8, 20, 32):
        bulbo(t, x, 34)
        t.linha((x, 34, x - 3, 38), "#ffffff"); t.linha((x + 1, 34, x + 4, 39), "#ffffff")
    t.linha((8, 34, 34, 34), "#7fae55", 2)
    return t


def jucara_tronco():
    t = T()
    t.tronco(18, 18, 39, 7, ("#8d7a68", "#b09c86", "#d3c1a8"))
    for y in (23, 29, 35):
        t.linha((18, y, 24, y), "#8d7a68")
    t.poli([(17, 19), (17, 8), (19, 4), (24, 4), (26, 8), (26, 19)], "#74b04f")
    t.d.rectangle((23, 6, 26, 19), fill="#d98f3f"); t.linha((18, 8, 18, 17), "#b7dd8b")
    for ex, ey in ((2, 8), (8, 1), (36, 1), (42, 8)):
        t.linha((21, 5, (21 + ex) / 2, ey - 1, ex, ey + 4), MATA[1], 2)
    return t


def jucara_folha():
    t = T()
    for i in range(1, 17):
        q = i / 17
        x, y = 3 + 37 * q, 30 - 26 * q + 12 * q * q
        n = 12 * math.sin(math.pi * (q * .8 + .1))
        t.linha((x, y, x - 3, y - n * .8), MATA[1]); t.linha((x + 1, y, x - 2, y - n * .8), MATA[2])
        t.linha((x, y, x + 4, y + n * .9), MATA[1]); t.linha((x + 1, y, x + 5, y + n * .9), MATA[0])
    t.linha((0, 32, 14, 21, 28, 15, 42, 15), "#a5dd70", 2)
    return t


def cacho(t, bola_cor, luz, fio, r):
    t.linha((22, 0, 22, 6), "#74b04f", 4)
    for i, x in enumerate((3, 12, 22, 32, 41)):
        fim = 36 - abs(i - 2) * 3
        t.linha((22, 5, x, 11 + abs(i - 2), x, fim), fio)
        for j, y in enumerate(range(12 + abs(i - 2), fim + 1, 5 if r > 1 else 3)):
            for s in (-1, 1):
                t.elipse(x + s * 2, y + (s > 0) * 2, r, r, bola_cor)
                t.px(x + s * 2 - 1, y + (s > 0) * 2 - 1, luz)


def jucara_fruto():
    t = T(); cacho(t, ROXO, "#b79ad6", "#c9a56b", 2); return t


def jucara_flor():
    t = T(); cacho(t, "#fbe9a0", "#ffffff", "#d9c77a", 1); return t


# ---------- fauna: setas de guia de campo ----------
SETA = "#ff5fa8"
DIRECOES = {"baixo": (0, -1), "cima": (0, 1), "direita": (-1, 0), "esquerda": (1, 0)}


def dobro(im, k=2):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def com_seta(im, x, y, sentido):
    """Seta rosa com a ponta em (x, y) do desenho, no sentido dado."""
    m = 10
    g = Image.new("RGBA", (im.width + 2 * m, im.height + 2 * m))
    g.alpha_composite(im, (m, m))
    dx, dy = DIRECOES[sentido]
    pts = [(i, 0) for i in range(8)] + [(i, j) for i in (1, 2) for j in range(-i, i + 1)]
    pos = {(x + m + dx * i + dy * j, y + m + dy * i + dx * j) for i, j in pts}
    borda = {(a + i, b + j) for a, b in pos for i in (-1, 0, 1) for j in (-1, 0, 1)}
    for c, conj in ((( 38, 46, 44, 255), borda), ((255, 95, 168, 255), pos)):
        for a, b in conj:
            if 0 <= a < g.width and 0 <= b < g.height:
                g.putpixel((a, b), c)
    return dobro(g.crop(g.getbbox()))


def sinal(especie, x, y, sentido):
    return lambda: com_seta(ESPECIES[especie](), x, y, sentido)


def juntos(*itens, w=44, h=40, k=1):
    """Vários desenhos prontos na mesma tela: (imagem, x, y)."""
    g = Image.new("RGBA", (w, h))
    for im, x, y in itens:
        g.alpha_composite(im, (x, y))
    return dobro(g.crop(g.getbbox()), k)


def tingir(im, troca):
    im = im.copy()
    t = {tuple(int(a[i:i + 2], 16) for i in (1, 3, 5)): tuple(int(b[i:i + 2], 16) for i in (1, 3, 5)) for a, b in troca.items()}
    im.putdata([(*t.get(p[:3], p[:3]), p[3]) for p in im.get_flattened_data()])
    return im


def regua(especie):
    def f():
        im = ESPECIES[especie]()
        t = Tela(im.width + 2, 5)
        t.d.rectangle((0, 0, t.w - 1, 4), fill="#ffd94f")
        for x in range(2, t.w - 1, 3):
            t.linha((x, 0, x, 3 if x % 2 else 1), "#7a5238")
        return juntos((im, 0, 0), (t.fim(), 0, im.height + 2), k=2)
    return f


def pegada(almofada, dedos, garras=(), extra=None):
    """Marca escura na terra."""
    t = T()
    t.d.rounded_rectangle((3, 0, 40, 39), 6, fill="#d9b48a")
    for x, y in ((7, 6), (36, 9), (8, 33), (35, 35), (37, 22), (6, 20)):
        t.px(x, y, "#b98f63"); t.px(x + 1, y, "#f0d3ad")
    for x, y, a, b in almofada + dedos:
        t.elipse(x, y, a, b, "#7a5238"); t.elipse(x, y + .5, max(.5, a - 1), max(.5, b - 1), "#8f6445")
    for g in garras:
        t.linha(g, "#7a5238", 2)
    if extra:
        extra(t)
    return t


# insetos
MARROM = ("#4a3230", "#6b4a3c", "#a5795a")


def morfo_baixo(folhas=False):
    t = T()
    if folhas:
        for x, y, c in ((7, 36, "#b5763d"), (18, 37, "#8f5a30"), (30, 36, "#c98f4f"), (38, 37, "#8f5a30")):
            t.elipse(x, y, 7, 3, c); t.linha((x - 6, y, x + 6, y), "#6b4326")
    t.poli([(24, 24), (10, 4), (28, 1), (40, 6), (38, 20)], MARROM[1])
    t.poli([(24, 22), (38, 18), (40, 28), (33, 36), (20, 35), (14, 27)], MARROM[0])
    t.linha((11, 5, 28, 3, 38, 7, 37, 19), "#d8b98a"); t.linha((38, 21, 38, 28, 32, 34, 20, 33), "#d8b98a")
    for x, y, r in ((29, 9, 3), (33, 15, 2), (22, 27, 3), (29, 29, 3), (34, 24, 2)):
        t.elipse(x, y, r, r, "#f0c85a"); t.elipse(x, y, r - 1, r - 1, "#1d1716"); t.px(x, y, "#ffffff")
    t.linha((12, 34, 24, 22), "#2f2523", 3); t.linha((23, 22, 17, 14), "#2f2523")
    return t


def morfo_voo():
    a = ESPECIES["borboleta-morfo"]()
    f = morfo_baixo().fim()
    f = f.resize((f.width * 5 // 9, f.height * 5 // 9), Image.NEAREST)
    t = Tela(76, 40)
    for x in range(4, 74, 5):
        t.d.rectangle((x, 38 - (x // 5 % 2) * 2, x + 1, 38 - (x // 5 % 2) * 2 + 1), fill="#8fb09a")
    return juntos((t.im, 0, 0), (a, 0, 14), (f, 28, 0), (a, 51, 14), w=78, h=42)


def jatai_ninho(guardas=False):
    t = T(3)
    t.d.rectangle((0, 0, 15, 39), fill=TRONCO[1]); t.linha((15, 0, 15, 39), TRONCO[0], 2)
    for y in range(3, 39, 7):
        t.linha((3, y, 5, y + 4), TRONCO[0]); t.linha((10, y + 2, 11, y + 5), TRONCO[2])
    t.elipse(14, 24, 4, 6, "#3a2620")
    t.linha((14, 24, 23, 23, 27, 16), "#f3dca0", 6); t.linha((15, 26, 25, 25, 29, 17), "#d9b867")
    t.elipse(27, 13, 4, 3, "#f3dca0"); t.elipse(27, 13, 2, 1, "#5b3a28")
    base = t.fim()
    abelha = mapa(".ww.\nkyyo\n.yyo", {"w": "#dff3fb", "y": "#ffc93d", "o": "#a8622f", "k": "#3a2620"})
    pos = ((29, 1), (36, 8), (34, 18), (37, 28)) if guardas else ((22, 5), (31, 8))
    return juntos((base, 0, 0), *((abelha, x, y) for x, y in pos))


def jatai_lado():
    t = T()
    for a in (-1, 1):
        t.poli([(20, 14), (30 + a * 3, 0), (43, 2 + a), (36, 12)], "#dff3fb")
    t.elipse(34, 22, 9, 6, "#e59a35"); t.linha((31, 17, 31, 27), "#a8622f", 2); t.linha((37, 17, 37, 27), "#a8622f", 2)
    t.elipse(19, 20, 9, 8, "#2a2422"); t.linha((12, 15, 25, 13), "#ffd94f")
    t.elipse(7, 21, 6, 6, "#2a2422"); t.elipse(5, 20, 2, 3, "#6b5a56"); t.linha((3, 16, 0, 10), "#2a2422")
    for x in (14, 19, 24):
        t.linha((x, 27, x - 3, 33, x - 1, 38), "#e59a35", 2)
    t.d.ellipse((13, 14, 26, 27), outline=SETA, width=2)
    return t


def formiga_mini():
    return mapa("k..k....\n.kkkmMMm\n.mkkmMMm\n..k.k.k.", {"k": "#6b2c22", "m": "#8f3f2e", "M": "#b85d40"})


def formiga_casa():
    t = T()
    c = ("#8f8b82", "#bdb9ad", "#e0dccd")
    t.tronco(10, 0, 39, 24, c); t.d.rectangle((15, 0, 29, 39), fill="#4a3a32")
    for y in (0, 13, 26, 39):
        t.linha((15, y, 29, y), "#e0dccd", 2)
    f = formiga_mini()
    return juntos((t.fim(), 0, 0), (f, 16, 5), (f.transpose(Image.FLIP_LEFT_RIGHT), 18, 18), (f, 16, 31), w=46, h=42)


def formiga_furo():
    t = T()
    t.tronco(8, 0, 39, 28, ("#8f8b82", "#bdb9ad", "#e0dccd"))
    for y in (4, 36):
        t.linha((8, y, 35, y), "#8f8b82", 2)
    t.elipse(24, 20, 5, 5, "#e0dccd"); t.elipse(24, 20, 4, 4, "#231a17")
    f = formiga_mini()
    return juntos((t.fim(), 0, 0), (f, 10, 11), (f, 24, 19), (f, 11, 27), w=46, h=42)


def formiga_bolinhas():
    t = T(4)
    t.linha((22, 22, 41, 2), "#7fb873", 7)
    t.d.rectangle((3, 30, 40, 39), fill="#bdb9ad")
    t.elipse(20, 25, 12, 8, "#7d4f35")
    for x, y in ((12, 24), (16, 20), (21, 19), (26, 22), (15, 28), (20, 25), (25, 29), (29, 26), (20, 31)):
        t.elipse(x, y, 1.5, 1.5, "#fff8df")
    return juntos((t.fim(), 0, 0), (formiga_mini(), 1, 12), w=46, h=42)


def vaga_cabeca():
    t = T()
    t.linha((17, 8, 11, 0), "#3a332f", 2); t.linha((27, 8, 33, 0), "#3a332f", 2)
    t.d.rounded_rectangle((11, 14, 33, 39), 5, fill="#3b3550"); t.linha((22, 16, 22, 39), "#1f1b2e")
    t.linha((12, 18, 12, 37), "#c9a35a"); t.linha((32, 18, 32, 37), "#c9a35a")
    t.elipse(22, 13, 12, 8, "#f0c06a"); t.elipse(22, 13, 5, 5, "#a34a35")
    t.rosto(19, 11, 4)
    return t


def vaga_asas():
    t = T()
    t.poli([(20, 16), (4, 20), (1, 34), (12, 37)], "#cfd9e6"); t.poli([(24, 16), (40, 20), (43, 34), (32, 37)], "#cfd9e6")
    t.d.rectangle((17, 13, 27, 34), fill="#7c5039")
    for y in (18, 23):
        t.linha((17, y, 27, y), "#5b3a28")
    t.d.rectangle((17, 28, 27, 35), fill="#eaff8f")
    t.poli([(20, 12), (8, 14), (3, 28), (8, 30), (17, 20)], "#3b3550"); t.poli([(24, 12), (36, 14), (41, 28), (36, 30), (27, 20)], "#3b3550")
    t.elipse(22, 9, 8, 6, "#f0c06a"); t.elipse(22, 9, 3, 3, "#a34a35")
    return t


def vaga_ritmo():
    t = T()
    t.d.rounded_rectangle((0, 0, 43, 39), 4, fill="#1d2b4a")
    for x in (5, 16, 33):
        t.poli([(x - 7, 39), (x, 22), (x + 7, 39)], "#16351f")
    for x in (4, 13, 22, 31):
        t.d.rectangle((x, 8, x + 3, 9), fill="#eaff8f")
    t.linha((4, 18, 16, 15, 28, 19, 39, 15), "#b4f56a", 2)
    return t


def donzela_asas():
    t = T()
    t.linha((0, 33, 43, 33), "#4d8a45", 3)
    t.linha((8, 25, 42, 25), "#22292b", 3)
    for x in range(16, 41, 5):
        t.d.rectangle((x, 24, x, 26), fill="#cfe9c4")
    t.poli([(11, 22), (20, 12), (41, 14), (40, 20), (20, 22)], "#dff3fb"); t.linha((11, 22, 40, 17), "#8fb9c9")
    t.linha((20, 13, 39, 15), "#8fb9c9"); t.d.rectangle((36, 15, 38, 16), fill="#22292b")
    t.elipse(9, 24, 5, 4, "#22292b"); t.linha((6, 23, 12, 22), "#b9dc5a")
    t.elipse(3, 23, 3, 3, "#3f9fb0"); t.px(2, 22, "#ffffff")
    for x in (7, 10, 13):
        t.linha((x, 27, x + 1, 32), "#22292b")
    return t


def donzela_olhos():
    """Olhos separados (donzelinha) e quase juntos (libélula)."""
    t = Tela(60, 28)
    t.d.rectangle((6, 11, 22, 18), fill="#2f4a4f"); t.elipse(5, 13, 5, 6, "#3fb0b8"); t.elipse(23, 13, 5, 6, "#3fb0b8")
    t.elipse(14, 18, 4, 4, "#b9dc5a"); t.px(3, 10, "#ffffff"); t.px(21, 10, "#ffffff"); t.linha((12, 18, 16, 18), OLHO)
    t.elipse(41, 12, 7, 9, "#a5522b"); t.elipse(53, 12, 6, 9, "#a5522b"); t.elipse(47, 20, 5, 4, "#e0b07a")
    t.px(38, 8, "#ffffff"); t.px(50, 8, "#ffffff"); t.linha((45, 21, 49, 21), OLHO)
    return t


def donzela_abdome():
    t = T()
    t.linha((8, 8, 42, 36), "#22292b", 4)
    for i in range(6):
        x, y = 16 + i * 4.6, 14.5 + i * 3.8
        t.linha((x - 1, y + 1, x + 1, y - 1), "#dff0c4", 2)
    t.linha((38, 33, 42, 36), "#5cb8e8", 4)
    t.elipse(8, 8, 7, 6, "#22292b"); t.linha((4, 5, 12, 9), "#b9dc5a", 2)
    return t


def donzela_bromelia():
    return juntos((bromelia_folha().fim(), 0, 6), (ESPECIES["donzelinha"](), 12, 0), w=48, h=48)


V = ("#3d7f3a", "#62a942", "#a5dd70")


def louva_cabeca():
    t = T()
    t.linha((17, 10, 9, 0), V[0]); t.linha((27, 10, 35, 0), V[0])
    t.poli([(6, 9), (38, 9), (26, 32), (18, 32)], V[1]); t.poli([(24, 9), (38, 9), (26, 32), (22, 32)], V[0])
    t.elipse(7, 12, 6, 7, V[2]); t.elipse(37, 12, 6, 7, V[2])
    t.d.rectangle((7, 12, 9, 14), fill=OLHO); t.d.rectangle((34, 12, 36, 14), fill=OLHO)
    t.linha((20, 27, 24, 27), OLHO); t.px(14, 20, BOCHECHA); t.px(30, 20, BOCHECHA); t.px(15, 20, BOCHECHA); t.px(29, 20, BOCHECHA)
    t.linha((22, 32, 22, 39), V[1], 5)
    return t


def louva_pata():
    t = T()
    t.linha((38, 4, 14, 14), V[1], 6); t.linha((14, 14, 34, 25), V[1], 7); t.linha((34, 25, 15, 34), V[0], 5); t.linha((15, 34, 7, 30), V[0], 2)
    for x, y in ((20, 21), (24, 23), (28, 25)):
        t.linha((x, y, x - 2, y + 4), "#7a5238", 2)
    for x, y in ((29, 25), (24, 28), (19, 30)):
        t.linha((x, y, x - 1, y - 3), "#7a5238")
    t.linha((37, 3, 15, 12), V[2])
    return t


def louva_asas():
    t = Tela(44, 40)
    t.linha((22, 0, 22, 12), V[1], 5)
    t.poli([(21, 10), (12, 16), (11, 32), (20, 39), (22, 30)], V[1]); t.poli([(23, 10), (32, 16), (33, 32), (24, 39), (22, 30)], V[0])
    t.linha((20, 13, 16, 34), V[2]); t.linha((24, 13, 28, 34), V[2])
    for y in (18, 23, 28):
        t.linha((18, y, 13, y + 3), V[2]); t.linha((26, y, 31, y + 3), V[1])
    t.poli([(33, 14), (43, 20), (42, 30), (34, 30)], "#e8f3d6"); t.poli([(11, 14), (1, 20), (2, 30), (10, 30)], "#e8f3d6")
    return t


def pau(t, x, y0, y1, w, asa=False):
    t.linha((x, y0, x, y1), "#8f6440", w); t.linha((x - w // 2, y0, x - w // 2, y1), "#c49a68")
    for y in range(int(y0) + 5, int(y1), 7):
        t.linha((x - w // 2, y, x + w // 2, y), "#6b4a30")
    for y, d in ((y0 + 4, -5), (y0 + 9, 3), (y0 + 14, 7)):
        for s in (-1, 1):
            t.linha((x, y, x + s * 7, y + d, x + s * 9, y + d + 5), "#6b4a30")
    t.linha((x, y0, x - 3, y0 - 5), "#6b4a30"); t.linha((x, y0, x + 3, y0 - 5), "#6b4a30")
    if asa:
        t.poli([(x - 1, y0 + 9), (x - 3, y0 + 18), (x, y0 + 22), (x + 3, y0 + 18), (x + 1, y0 + 9)], "#dcc9a0")


def pau_casal():
    t = Tela(52, 50); pau(t, 12, 6, 49, 5); pau(t, 38, 22, 49, 2, True); return t


def pau_asa():
    t = T()
    t.linha((4, 8, 40, 34), "#8f6440", 4); t.linha((4, 7, 39, 32), "#c49a68")
    t.poli([(13, 13), (22, 9), (36, 22), (33, 28)], "#dcc9a0"); t.linha((14, 13, 34, 26), "#a8814f"); t.linha((20, 11, 35, 23), "#a8814f")
    for x, y in ((9, 12), (19, 20), (28, 27)):
        t.linha((x, y, x - 5, y + 9, x - 3, y + 13), "#6b4a30", 2)
    return t


def pau_pernas():
    """Pernas iguais (bicho-pau) e perna de salto (falso bicho-pau)."""
    t = Tela(66, 34)
    for x0, cor in ((2, "#8f6440"), (36, "#6f8f3f")):
        t.linha((x0, 12, x0 + 27, 12), cor, 4); t.linha((x0, 11, x0 + 27, 11), "#c4a468")
    for x in (7, 14, 21):
        t.linha((x, 13, x - 3, 21, x - 1, 32), "#6b4a30", 2)
    for x in (40, 46):
        t.linha((x, 13, x - 2, 22, x, 31), "#4d6b2a", 2)
    t.linha((53, 14, 63, 1), "#6f8f3f", 4); t.linha((63, 1, 60, 31), "#4d6b2a", 2)
    return t


def cigarra_som():
    t = Tela(60, 30)
    t.d.rounded_rectangle((0, 0, 59, 29), 4, fill="#fbe3c0")
    for i, x in enumerate((4, 11, 17, 22, 26, 29, 32)):
        t.d.rectangle((x, 15 - 4 - i, x + 1, 15 + 4 + i), fill="#e0663f")
    t.d.rectangle((36, 5, 55, 25), fill="#e0663f"); t.d.rectangle((36, 5, 55, 7), fill="#f59a6a")
    return t


def cigarra_asa():
    t = Tela(56, 28)
    t.poli([(1, 16), (14, 4), (36, 1), (54, 10), (52, 19), (38, 26), (12, 23)], "#e6f4f6")
    t.linha((1, 16, 14, 4, 36, 1, 54, 10), "#7a5238", 2)
    for p in ((4, 16, 24, 9, 48, 10), (4, 17, 26, 16, 50, 15), (6, 18, 24, 21, 42, 22), (24, 9, 26, 16), (38, 9, 39, 16), (26, 16, 24, 21), (40, 16, 38, 22)):
        t.linha(p, "#8f7a5a")
    for x, y in ((39, 8), (45, 11)):
        t.d.rectangle((x, y, x + 2, y + 3), fill="#2b2320")
    return t


def cigarra_casca():
    t = T()
    t.d.rectangle((0, 0, 11, 39), fill=TRONCO[1]); t.linha((11, 0, 11, 39), TRONCO[0], 2)
    t.elipse(24, 24, 9, 13, "#d9a05a"); t.elipse(24, 10, 7, 6, "#e8b873")
    for y in (24, 28, 32):
        t.linha((17, y, 31, y), "#a86f35")
    t.linha((24, 6, 24, 21), "#5b3520", 3)
    for y, y2 in ((14, 8), (20, 20), (26, 30)):
        t.linha((18, y, 13, y2), "#b57a3f", 4 if y == 14 else 2)
    t.elipse(18, 8, 1.5, 1.5, "#fff0cf"); t.elipse(30, 8, 1.5, 1.5, "#fff0cf")
    return t


# bichos maiores
def cutia_come():
    c = {"o": "#c67a3c", "O": "#a55f2c", "l": "#e6b277", "e": OLHO, "c": BOCHECHA, "p": "#a5522b", "P": "#e0b07a", "n": "#5b3520", "d": "#7d4824"}
    return dobro(mapa("""
....oo.oo.....
...ooooooo....
..oooeooooO...
.nooooocooO...
..oooooooOOO..
...lllooOOOOO.
.pp.llooOOOOOO
PpppooooOOOOOd
.pp.lllooOOOdd
....llllooOOdd
.....lllooOOdd
....ooooooodd.
...nnnn.nnnn..
""", c), 2)


def cutia_pegada():
    return pegada([(22, 29, 5, 5)], [(13, 17, 2.5, 6), (22, 13, 3, 8), (31, 17, 2.5, 6)], [(13, 9, 13, 7), (22, 3, 22, 2), (31, 9, 31, 7)])


def gralha_olho():
    """Gralha-azul, de olho escuro, e gralha-picaça, de olho amarelo e peito claro."""
    t = Tela(64, 36)
    for x, olho, peito, topete in ((14, "#4a2f26", "#2f7fe0", 2), (46, "#ffd94f", "#fff6e0", 4)):
        t.poli([(x - 9, 24), (x + 9, 24), (x + 13, 35), (x - 13, 35)], peito)
        t.elipse(x, 16, 10, 10, "#23263a")
        t.elipse(x + 2, 7 - topete // 2, 5, topete, "#23263a")
        t.poli([(x - 9, 14), (x - 14, 18), (x - 8, 20)], "#4a4f66")
        t.elipse(x - 3, 14, 3, 3, olho); t.d.rectangle((x - 4, 13, x - 3, 15), fill="#0e0f18"); t.px(x - 4, 13, "#ffffff")
    return t


def bando(especie, n=3):
    im = ESPECIES[especie]()
    return lambda: juntos(*((im, (i % 2) * (im.width - 4) + (i // 2) * 12, (i // 2) * (im.height - 2) + (i % 2) * 5) for i in range(n)), w=90, h=80)


def quati_pegada():
    return pegada([(22, 28, 9, 6)], [(10, 19, 2.5, 3), (16, 15, 2.5, 3), (22, 14, 2.5, 3), (28, 15, 2.5, 3), (34, 19, 2.5, 3)],
                  [(9, 12, 8, 8), (15, 8, 15, 4), (22, 7, 22, 3), (29, 8, 29, 4), (35, 12, 36, 8)])


def peito_escamas():
    t = T()
    t.d.rounded_rectangle((2, 0, 41, 39), 8, fill="#4a9a52")
    t.d.rounded_rectangle((6, 0, 37, 34), 10, fill="#5b2f78")
    for j, y in enumerate(range(3, 33, 6)):
        for x in range(10 + (j % 2) * 4, 36, 8):
            t.elipse(x, y, 3, 3, "#a566c2"); t.elipse(x, y - 1, 2, 1.5, "#cfa0e0")
    return t


def saira_casal():
    m = ESPECIES["saira-sete-cores"]()
    f = tingir(m, {"#23263a": "#6f9a5a", "#3fd0c4": "#7cc4b4", "#2b62d9": "#5f86b8"})
    return juntos((m, 0, 0), (f, 24, 6), w=50, h=30, k=1)


def saira_galho():
    t = Tela(50, 34)
    t.linha((0, 5, 49, 9), GALHO, 3)
    for x, y in ((8, 14), (13, 17), (9, 20), (42, 17), (38, 20)):
        t.linha((x, 8, x, y), FOLHA[1]); bola(t, x, y, 2, "#5b2a63", "#ffffff")
    lamina(t, (30, 6), (44, 0), 4, oval, LUSTRO)
    s = ESPECIES["saira-sete-cores"]().transpose(Image.FLIP_TOP_BOTTOM)
    return juntos((t.fim(), 0, 0), (s, 15, 9), w=52, h=36)


def tucano_bico():
    t = Tela(56, 28)
    t.elipse(48, 13, 9, 13, "#23253a")
    t.poli([(44, 3), (24, 2), (6, 9), (1, 19), (5, 20), (14, 16), (44, 20)], "#6fae3f")
    t.poli([(44, 3), (24, 2), (6, 9), (22, 7), (44, 8)], "#b9dc5a")
    t.linha((7, 17, 16, 13, 43, 13), "#c93a36", 2)
    for x in range(14, 42, 4):
        t.px(x, 13, "#fff3d6")
    t.linha((43, 2, 43, 21), "#16171f", 3)
    return t


def tucano_olho():
    t = T()
    t.d.rounded_rectangle((1, 1, 42, 38), 10, fill="#23253a")
    t.elipse(22, 20, 16, 14, "#d9403a"); t.elipse(22, 20, 11, 10, "#5c9fd9"); t.elipse(22, 20, 8, 7, "#c9d95a")
    t.elipse(22, 20, 5, 5, OLHO); t.d.rectangle((18, 16, 20, 18), fill="#ffffff")
    return t


def tucano_casal():
    m = ESPECIES["tucano-de-bico-verde"]()
    f = m.copy()
    cab = m.crop((3, 0, 9, m.height))          # bico da fêmea, mais curto
    f.paste((0, 0, 0, 0), (0, 0, 9, m.height)); f.paste(cab, (3, 0)); 
    return juntos((m, 0, 0), (f.crop((3, 0, f.width, f.height)), 28, 4), w=56, h=30)


def tamandua_pegada():
    return pegada([(12, 24, 6, 5), (32, 24, 5, 9)], [(28, 11, 1.6, 2), (31, 10, 1.6, 2), (34, 11, 1.6, 2), (37, 13, 1.6, 2)],
                  [(9, 17, 14, 10, 20, 12)])


def tamandua_defesa():
    c = {"a": "#efce8b", "A": "#cfa561", "k": "#4a3330", "e": OLHO, "c": BOCHECHA, "n": "#5b3520", "g": "#6b5a4a"}
    return dobro(mapa("""
........aaa........
.......aaaaa.......
.......aeaea.......
g......caaac......g
ggaa....aaa....aagg
.gaaaaaakkkaaaaaag.
g..aaaaakkkaaaaa..g
.......kkkkk.......
.......kkkkk.......
.......kkkkk.......
.......akkka.......
......aaaaaaa......
......aaa.aaaAAA...
......aaa.aaa..AA..
.....nnnn.nnnn..AA.
""", c), 2)


FEMEA = ("#3a2a26", "#523b33", "#6d5045", "#2a1d1a")


def bugio_casal():
    return juntos((ESPECIES["bugio-ruivo"](), 0, 0), (bugio(FEMEA), 26, 0), w=54, h=28)


def bugio_ronco():
    t = T()
    t.elipse(17, 20, 15, 16, "#a8471f"); t.elipse(17, 32, 12, 7, "#7d3218"); t.elipse(17, 17, 10, 10, "#4a3533")
    t.elipse(17, 25, 4, 5, "#f58fa0"); t.elipse(17, 25, 3, 4, "#16100f")
    t.linha((10, 14, 13, 15), "#16100f", 2); t.linha((21, 15, 24, 14), "#16100f", 2)
    for r in (6, 11):
        t.d.arc((30 - r, 24 - r, 30 + r, 24 + r), -50, 50, fill="#ffb84d", width=2)
    return t


def bugio_grupo():
    return juntos((ESPECIES["bugio-ruivo"](), 0, 10), (bugio(FEMEA), 24, 0), (bugio(FEMEA), 48, 12), w=76, h=40)


s = sinal
PARTES = {
    "bracatinga": [bracatinga_folha, bracatinga_flor, bracatinga_fruto, bracatinga_casca],
    "erva-mate": [erva_folha, erva_flor, erva_fruto, erva_casca],
    "goiabeira-serrana": [goiabeira_folha, goiabeira_flor, goiabeira_fruto, None],
    "xaxim": [xaxim_tronco, xaxim_fronde, xaxim_soros, xaxim_broto],
    "imbuia": [imbuia_folha, imbuia_tronco, imbuia_fruto, imbuia_flor],
    "araucaria": [araucaria_porte, araucaria_folha, pinhao, pinha],
    "embauba": [embauba_folha, embauba_estipula, embauba_tronco, embauba_fruto],
    "manaca-da-serra": [manaca_flor, manaca_folha, manaca_fruto, manaca_porte],
    "guaimbe": [guaimbe_folha, guaimbe_tronco, guaimbe_flor, guaimbe_fruto],
    "bromelia": [bromelia_flor, bromelia_folha, bromelia_fruto],
    "laelia": [laelia_flor, laelia_folha, laelia_porte],
    "palmito-jucara": [jucara_tronco, jucara_folha, jucara_fruto, jucara_flor],
    "borboleta-morfo": [s("borboleta-morfo", 6, 1, "baixo"), morfo_baixo, morfo_voo, lambda: morfo_baixo(True)],
    "jatai": [jatai_ninho, lambda: jatai_ninho(True), regua("jatai"), jatai_lado],
    "formiga-da-embauba": [formiga_casa, formiga_furo, formiga_bolinhas, s("formiga-da-embauba", 10, 3, "baixo")],
    "vaga-lume": [s("vaga-lume", 17, 10, "cima"), vaga_cabeca, vaga_asas, vaga_ritmo],
    "donzelinha": [donzela_asas, donzela_olhos, donzela_abdome, donzela_bromelia],
    "louva-a-deus": [louva_pata, louva_cabeca, s("louva-a-deus", 8, 7, "esquerda"), louva_asas],
    "bicho-pau": [pau_casal, pau_asa, pau_pernas, s("bicho-pau", 5, 1, "esquerda")],
    "cigarra": [cigarra_som, cigarra_asa, regua("cigarra"), cigarra_casca],
    "cutia": [s("cutia", 24, 7, "esquerda"), s("cutia", 15, 3, "baixo"), cutia_come, cutia_pegada],
    "gralha-azul": [s("gralha-azul", 6, 13, "direita"), s("gralha-azul", 9, 0, "baixo"), gralha_olho, bando("gralha-azul", 4)],
    "quati": [s("quati", 1, 7, "baixo"), s("quati", 21, 3, "direita"), bando("quati", 4), quati_pegada],
    "papagaio-de-peito-roxo": [peito_escamas, s("papagaio-de-peito-roxo", 2, 1, "direita"), s("papagaio-de-peito-roxo", 11, 5, "esquerda"), regua("papagaio-de-peito-roxo")],
    "saira-sete-cores": [s("saira-sete-cores", 9, 4, "esquerda"), saira_casal, s("saira-sete-cores", 11, 13, "cima"), saira_galho],
    "tucano-de-bico-verde": [tucano_bico, s("tucano-de-bico-verde", 8, 11, "direita"), tucano_olho, tucano_casal],
    "tamandua-mirim": [s("tamandua-mirim", 16, 4, "baixo"), s("tamandua-mirim", 1, 6, "cima"), tamandua_pegada, tamandua_defesa],
    "bugio-ruivo": [bugio_casal, bugio_ronco, s("bugio-ruivo", 22, 21, "esquerda"), bugio_grupo],
}

if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    ims = []
    for especie, fs in PARTES.items():
        for i, f in enumerate(fs):
            if f:
                im = f()
                im = im.fim() if isinstance(im, Tela) else im
                im.save(SAIDA / f"{especie}-{i + 1}.png", optimize=True)
                ims.append(im)
    print(len(ims), "partes")
    if len(sys.argv) > 1:
        ims = [im if max(im.size) < 90 else im.resize((im.width // 2, im.height // 2), Image.NEAREST) for im in ims]
        folha = Image.new("RGBA", (8 * 82, -(-len(ims) // 8) * 82), "#edf5ef")
        for i, im in enumerate(ims):
            folha.alpha_composite(im, (i % 8 * 82 + (82 - im.width) // 2, i // 8 * 82 + max(0, (82 - im.height) // 2)))
        folha.resize((folha.width * 2, folha.height * 2), Image.NEAREST).save(sys.argv[1])
