"""Desenha as pixel arts das espécies em public/especies/ (requer Pillow).

Uso: python3 scripts/desenhar_especies.py [arquivo.png para uma folha de conferência]
"""
import math, random, sys
from pathlib import Path
from PIL import Image, ImageDraw

SAIDA = Path(__file__).resolve().parent.parent / "public/especies"
CONTORNO = (38, 46, 44, 255)
CREME = (255, 251, 232, 255)
OLHO, BOCHECHA = "#262e2c", "#f58fa0"
MATA = ("#235c3c", "#36844c", "#62b058")
CLARO = ("#3d7f3a", "#62a942", "#9bd05a")
AZULADO = ("#20594f", "#2f7d68", "#59aa84")
TRONCO = ("#5d3d30", "#85593f", "#a97a55")


class Tela:
    def __init__(self, w, h, semente=1):
        self.im = Image.new("RGBA", (w, h))
        self.d = ImageDraw.Draw(self.im)
        self.d.fontmode = "1"
        self.r = random.Random(semente)
        self.w, self.h = w, h

    def px(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.im.putpixel((int(x), int(y)), tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,))

    def elipse(self, cx, cy, rx, ry, c):
        self.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=c)

    def linha(self, pts, c, w=1):
        self.d.line(pts, fill=c, width=w)

    def poli(self, pts, c):
        self.d.polygon(pts, fill=c)

    def copa(self, cx, cy, rx, ry, tons=MATA, pontos=None):
        """Tufo de folhas com sombra embaixo e luz em cima à esquerda."""
        self.elipse(cx, cy, rx, ry, tons[0])
        self.elipse(cx - 1, cy - 1, rx - 1, max(1, ry - 2), tons[1])
        self.elipse(cx - rx * .3, cy - ry * .45, rx * .45, ry * .3, tons[2])
        for _ in range(pontos if pontos is not None else int(rx * ry / 6)):
            a, q = self.r.random() * math.tau, math.sqrt(self.r.random()) * .85
            self.px(cx + math.cos(a) * rx * q, cy + math.sin(a) * ry * q, tons[self.r.choice((0, 2, 2))])

    def tronco(self, x, y0, y1, w, tons=TRONCO):
        self.d.rectangle((x, y0, x + w - 1, y1), fill=tons[1])
        self.linha((x + w - 1, y0, x + w - 1, y1), tons[0])
        if w > 2:
            self.linha((x, y0, x, y1), tons[2])

    def rosto(self, x, y, vao=5):
        """Olhinhos e bochechas; x é o olho esquerdo."""
        for ox in (x, x + vao):
            self.d.rectangle((ox, y, ox + 1, y + 1), fill=OLHO)
            self.px(ox, y, "#ffffff")
        self.px(x + vao // 2 + 1, y + 2, OLHO)
        self.px(x - 1, y + 2, BOCHECHA)
        self.px(x + vao + 2, y + 2, BOCHECHA)

    def fim(self, contorno=CONTORNO):
        """Contorno escuro de um pixel, para ler bem sobre qualquer fundo."""
        g = Image.new("RGBA", (self.w + 2, self.h + 2))
        g.paste(self.im, (1, 1))
        fora = g.copy()
        for y in range(g.height):
            for x in range(g.width):
                if g.getpixel((x, y))[3]:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a, b = x + dx, y + dy
                    if 0 <= a < g.width and 0 <= b < g.height and g.getpixel((a, b))[3]:
                        fora.putpixel((x, y), contorno)
                        break
        return fora.crop(fora.getbbox())


def mapa(texto, cores, contorno=CONTORNO):
    ls = [l for l in texto.strip("\n").split("\n")]
    t = Tela(max(map(len, ls)), len(ls))
    for y, l in enumerate(ls):
        for x, c in enumerate(l):
            if c not in " .":
                t.px(x, y, cores[c])
    return t.fim(contorno)


# ---------- flora da serra ----------
def araucaria():
    t = Tela(56, 76, 3)
    t.tronco(26, 18, 75, 4)
    for y in range(24, 74, 5):
        t.px(27, y, TRONCO[0]); t.px(28, y + 2, TRONCO[2])
    # galhos em candelabro, com tufos nas pontas viradas para cima
    for y, alcance in ((36, 15), (28, 21), (20, 24)):
        for s in (-1, 1):
            x = 27 + s * alcance
            t.linha((27, y + 4, 27 + s * alcance * .6, y + 3, x, y - 2), TRONCO[1], 2)
            t.copa(x, y - 4, 5, 4, AZULADO, 4)
            t.copa(27 + s * alcance * .55, y - 2, 5, 4, AZULADO, 4)
    t.copa(27, 9, 11, 5, AZULADO)
    t.copa(16, 13, 6, 4, AZULADO, 4); t.copa(39, 13, 6, 4, AZULADO, 4)
    for x, y in ((13, 17), (41, 17), (27, 15)):   # pinhas
        t.elipse(x, y, 2, 2, "#a8622f"); t.px(x - 1, y - 1, "#d9934e")
    t.rosto(25, 8)
    return t.fim()


def imbuia():
    t = Tela(56, 52, 5)
    t.tronco(24, 28, 51, 8)
    t.poli([(20, 51), (24, 44), (24, 51)], TRONCO[1]); t.poli([(35, 51), (31, 44), (31, 51)], TRONCO[0])
    t.linha((27, 32, 14, 24), TRONCO[1], 3); t.linha((28, 32, 42, 23), TRONCO[0], 3)
    for x, y, a, b in ((12, 22, 11, 8), (43, 22, 11, 8), (20, 12, 12, 9), (36, 11, 13, 9), (28, 20, 14, 9)):
        t.copa(x, y, a, b)
    t.rosto(26, 36)
    return t.fim()


def bracatinga():
    t = Tela(34, 50, 7)
    cinza = ("#6d625a", "#978a7d", "#beb2a2")
    t.linha((17, 49, 16, 30, 17, 14), cinza[1], 3); t.linha((18, 49, 18, 14), cinza[0])
    t.linha((17, 32, 8, 20), cinza[1], 2); t.linha((17, 28, 26, 18), cinza[0], 2)
    prata = ("#517a58", "#7da373", "#abc795")
    for x, y, a, b in ((8, 17, 7, 5), (26, 16, 7, 5), (17, 9, 10, 7)):
        t.copa(x, y, a, b, prata)
    for x, y in ((5, 15), (10, 19), (13, 5), (21, 7), (16, 12), (25, 13), (29, 17), (23, 18), (9, 12)):
        t.d.rectangle((x, y, x + 1, y + 1), fill="#ffd94f")
    t.rosto(14, 7, 5)
    return t.fim()


def fronde(t, x, y, dx, dy, tons, n=9, folha=3):
    """Folha arqueada de samambaia ou palmeira, com folíolos pendentes."""
    for i in range(n + 1):
        q = i / n
        a, b = x + dx * q, y + dy * math.sin(q * math.pi * .62) + abs(dx) * .55 * q * q
        tam = round(folha * math.sin((q * .85 + .12) * math.pi))
        t.linha((a, b, a - (1 if dx > 0 else -1), b + tam), tons[0])
        t.linha((a + (1 if dx > 0 else -1), b, a, b + tam - 1), tons[1])
        t.px(a, b, tons[2]); t.px(a + (1 if dx > 0 else -1), b, tons[2])


def xaxim():
    t = Tela(46, 44, 2)
    marrom = ("#3f2a24", "#5e4034", "#7f5a45")
    for y in range(18, 44):
        w = 3 + (y - 18) // 9
        t.linha((23 - w, y, 22 + w, y), marrom[1])
        for x in range(23 - w, 23 + w):
            if t.r.random() < .3:
                t.px(x, y, marrom[t.r.choice((0, 2))])
    for dx, dy in ((-20, -8), (20, -8), (-15, -13), (15, -13), (-9, -16), (9, -16)):
        fronde(t, 23, 18, dx, dy, CLARO, 12, 4)
    t.linha((23, 17, 23, 10, 25, 9, 25, 11), CLARO[2])  # broto enrolado
    t.rosto(20, 29)
    return t.fim()


def erva_mate():
    t = Tela(34, 38, 4)
    t.tronco(15, 26, 37, 4, ("#7b756b", "#a59f92", "#c9c4b4"))
    for x, y, a, b in ((10, 21, 9, 7), (24, 21, 9, 7), (17, 11, 11, 10), (17, 20, 12, 8)):
        t.copa(x, y, a, b)
    for x, y in ((8, 23), (9, 16), (22, 9), (27, 21), (14, 6), (20, 25), (25, 16)):
        t.px(x, y, "#d8344e"); t.px(x + 1, y, "#8f1f3b")
    t.rosto(15, 15)
    return t.fim()


def flor_px(t, x, y, petala, miolo):
    for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
        t.d.rectangle((x + dx * 2 - (dy != 0), y + dy * 2 - (dx != 0), x + dx * 2 + (dy != 0), y + dy * 2 + (dx != 0)), fill=petala)
    t.d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=petala)
    t.px(x, y, miolo)


def goiabeira():
    t = Tela(38, 36, 9)
    t.linha((18, 35, 18, 24, 11, 18), TRONCO[1], 3); t.linha((19, 28, 26, 19), TRONCO[0], 2)
    cinza = ("#4b7a63", "#75a383", "#a8c9a5")
    for x, y, a, b in ((10, 17, 9, 7), (27, 17, 9, 7), (18, 10, 12, 9), (18, 18, 10, 7)):
        t.copa(x, y, a, b, cinza)
    for x, y in ((8, 15), (28, 11), (17, 4), (30, 20)):
        flor_px(t, x, y, "#ffd9e4", "#c61f42")
        t.px(x - 1, y - 1, "#c61f42"); t.px(x + 1, y - 1, "#c61f42")
    for x, y in ((12, 22), (23, 21)):
        t.elipse(x, y, 1.5, 2, "#9bcf4f")
    t.rosto(16, 13)
    return t.fim()


# ---------- flora do litoral ----------
def embauba():
    t = Tela(50, 66, 6)
    casca = ("#8f8b82", "#bdb9ad", "#e0dccd")
    t.tronco(23, 11, 65, 4, casca)
    for y in range(26, 64, 5):
        t.linha((23, y, 26, y), casca[0])
    t.linha((25, 32, 12, 21), casca[1], 2); t.linha((25, 28, 38, 18), casca[0], 2)
    folha = ("#3f7d52", "#69ab6b", "#b5dcae")
    for cx, cy, r in ((11, 18, 10), (39, 16, 10), (25, 9, 12)):
        for g in range(-200, 21, 27):   # folhas em forma de mão aberta
            a = math.radians(g)
            fx, fy = cx + math.cos(a) * r, cy + math.sin(a) * r * .72 + 1
            t.linha((cx, cy, fx, fy), folha[0], 4); t.linha((cx, cy - 1, fx, fy - 1), folha[1], 3)
        for g in range(-186, 7, 54):
            a = math.radians(g)
            t.linha((cx, cy - 1, cx + math.cos(a) * r * .8, cy + math.sin(a) * r * .55), folha[2])
    t.rosto(23, 9)
    return t.fim()


def guaimbe():
    t = Tela(50, 38, 8)
    t.tronco(22, 26, 37, 5)
    for x in (18, 30):
        t.linha((24, 28, x, 33, x, 37), TRONCO[2])
    folha = ("#1f6a40", "#36944f", "#76c662")
    for g, r in ((178, 19), (2, 19), (212, 21), (-32, 21), (244, 20), (-64, 20), (270, 16)):
        a = math.radians(g)
        cx, cy = 24, 24
        fx, fy = cx + math.cos(a) * r, cy + math.sin(a) * r
        t.linha((cx, cy, fx, fy), folha[2])
        nx, ny = -math.sin(a), math.cos(a)
        for i in range(7):            # lobos recortados dos dois lados da nervura
            q = .38 + i * .105
            bx, by = cx + math.cos(a) * r * q, cy + math.sin(a) * r * q
            tam = (6.5, 7, 6.5, 5.5, 4.5, 3, 1.5)[i]
            for s in (-1, 1):
                ex, ey = bx + nx * s * tam + math.cos(a) * 2.4, by + ny * s * tam + math.sin(a) * 2.4
                t.linha((bx, by, ex, ey), folha[1 if (s < 0) == (math.cos(a) >= 0) else 0], 2)
        t.linha((cx + math.cos(a) * r * .3, cy + math.sin(a) * r * .3, fx, fy), folha[2])
    t.elipse(24, 26, 5, 4, folha[1])
    t.rosto(22, 25)
    return t.fim()


def manaca():
    t = Tela(42, 48, 12)
    t.tronco(19, 28, 47, 4)
    t.linha((20, 32, 10, 24), TRONCO[1], 2); t.linha((21, 32, 31, 23), TRONCO[0], 2)
    for x, y, a, b in ((10, 21, 9, 8), (31, 21, 9, 8), (20, 12, 14, 11), (20, 22, 12, 8)):
        t.copa(x, y, a, b)
    # a mesma árvore com flores brancas, rosa e roxas
    cores = (("#ffffff", "#f1b9d5"), ("#f58bc0", "#fff0a8"), ("#a24fc0", "#ffe27a"))
    for i, (x, y) in enumerate(((7, 18), (13, 8), (24, 4), (31, 11), (35, 20), (27, 25), (12, 26), (4, 24), (20, 27), (10, 13), (34, 27))):
        flor_px(t, x, y, *cores[i % 3])
    t.rosto(19, 15)
    return t.fim()


def bromelia():
    t = Tela(34, 34, 1)
    f = ("#2f7d46", "#4da656", "#93d169")
    for s in (-1, 1):
        for ex, ey in ((16, 21), (15, 14), (11, 9)):
            t.poli([(16 - s * 2, 32), (16 + s * 4, 29), (16 + s * ex, ey), (16 + s * ex * .55, (ey + 24) / 2 - 2)], f[1 if s < 0 else 0])
            t.linha((16, 30, 16 + s * ex * .55, (ey + 24) / 2 - 1, 16 + s * ex, ey), f[2])
    for i, y in enumerate(range(24, 2, -3)):    # espiga de brácteas vermelhas
        w = 4 - i // 3
        t.poli([(16, y + 3), (16 - w - 1, y), (16, y + 1), (16 + w + 1, y)], "#e23a3f" if i % 2 else "#f4603f")
        t.px(16 - w - 1, y - 1, "#ffd64f"); t.px(16 + w + 1, y - 1, "#ffd64f")
    t.linha((16, 2, 16, 24), "#c02a3c")
    t.elipse(16, 28, 5, 4, f[1])
    t.rosto(14, 27)
    return t.fim()


def laelia():
    return mapa("""
.......PP..............
......PppP.............
..PP..PppP..PP.........
.PpppPPppPPpppP........
.PppppPppPppppP........
..PpppppppppPP.........
...PPpprrppPP..........
..PpppRrrRpppP.........
.PpppRRyyRRpppP........
.PppPRRRRRRPppP........
..PP.RVRRVR.PP.........
.....RRVVRR............
......RRRR....G........
.......RR....Gg........
.......g....Ggg........
.......g...Gggd........
.......gg..Gggd........
........g.Ggggd........
........ggGggd.........
...G.....gGggd.........
...Gg...GggGgd.........
...Ggg..GeggegG........
....Ggd.GggeggdGb......
....Gggdbggggdbbb......
.....bbbbbbbbbbb.......
.......b..b..b.........
""", {"P": "#e9a6dc", "p": "#fbdcf4", "R": "#a51d72", "r": "#d14f9f", "V": "#6f1156", "y": "#ffd65c",
      "G": "#86c65c", "g": "#4f9f4f", "d": "#2f7341", "e": OLHO, "b": "#a97a55"})


def jucara():
    t = Tela(54, 74, 10)
    t.tronco(25, 24, 73, 3, ("#8d7a68", "#b09c86", "#d3c1a8"))
    for y in range(30, 72, 6):
        t.linha((25, y, 27, y), "#8d7a68")
    t.d.rectangle((25, 15, 27, 25), fill="#5fb04e"); t.linha((27, 15, 27, 25), "#3d7f3a")  # palmito
    for dx, dy in ((-24, -8), (24, -8), (-20, -15), (20, -15), (-11, -17), (11, -17)):
        fronde(t, 26, 17, dx, dy, MATA, 15, 6)
    for x, y in ((22, 27), (21, 29), (23, 30), (22, 32), (30, 27), (31, 29), (29, 30), (30, 32)):
        t.d.rectangle((x, y, x + 1, y + 1), fill="#43265f")
    t.copa(26, 14, 6, 5, MATA, 3)
    t.rosto(24, 13)
    return t.fim()


def livro():
    return mapa("""
.vvvvvvvvvvv..
vVVVVVVVVVVVp.
vVVVVVVVVVVVp.
vVVVVggVVVVVp.
vVVVggGGgVVVp.
vVVggGGgGVVVp.
vVVgGGgGGVVVp.
vVVVGgGGVVVVp.
vVVVVgVVVVVVp.
vVVVVgVVVVVVp.
vVVVVVVVVVVVp.
vvvvvvvvvvvvp.
.pppppppppppp.
""", {"v": "#8f3f2c", "V": "#c9623f", "p": "#fff3dc", "g": "#2f7d46", "G": "#93d169"})


def muda():
    t = Tela(12, 11)
    t.linha((5, 10, 5, 5), "#4da656", 2)
    t.elipse(2, 4, 2, 2, "#62b058"); t.elipse(9, 3, 2, 2, "#93d169")
    t.linha((4, 5, 7, 5), "#4da656")
    return t.fim()


# ---------- fauna ----------
def gralha():
    return mapa("""
......kkkk..............
.....kkkkkk.............
....kkkkkkkk............
....kkwekkkk............
.KKKkkeekkkkb...........
KKKKkkkkkkkbbb..........
....ckkkkkbbbbb.........
.....kkkkbbbbbbbb.......
.....kkkbbBBBBbbbb......
.....bbbbBBBBBBbbbb.....
.....bbbbBBBBBBBBbbb....
......bbbbBBBBBBBBBbbb..
.......bbbbbBBBBBBBBbbbb
........bbbbbbbbb..bbbbb
.........bbbbbb......bbb
..........K..K..........
.........KK.KK..........
""", {"k": "#23263a", "K": "#3b4058", "w": "#ffffff", "e": "#0d0f18", "b": "#2f7fe0", "B": "#63aef5", "c": BOCHECHA})


def cutia():
    return mapa("""
...oo...................
..oooo..................
.ooooooo................
oooeooooo..mmmmmm.......
nooooooooommmmmmmmm.....
.oocoooooommmmmmmmmmm...
..ooooooooommmmmmmmmmm..
....oooooooommmmmmmmmdd.
.....loooooooommmmmmddd.
.....lloooooooommmmddd..
......llllooooooodddd...
......oo.oo.....oo.dd...
......oo.oo.....oo.dd...
.....ooo.ooo...ooo.ddd..
""", {"o": "#c9823f", "m": "#a9632c", "d": "#7e4522", "l": "#f0c58a", "e": OLHO, "n": "#4a2b22", "c": BOCHECHA})


def quati():
    return mapa("""
......................mm..
.....................dddd.
.....................mmmm.
....m.m..............dddd.
...mmmmm.............mmm..
..mmwmmmm............ddd..
.mmwemmmmmmmmmmmm...mmm...
kdddmmmmmmmmmmmmmmmmddd...
.ddcwmmmmmmmmmmmmmmmmm....
...wwwmmmmmmmmmmmmmmm.....
.....llmmmmmmmmmmmmm......
.....lllllllllllmmmm......
.....dd.dd.....dd.dd......
.....dd.dd.....dd.dd......
.....kk.kk.....kk.kk......
""", {"m": "#a5653a", "d": "#57352a", "w": "#fff3e0", "l": "#d99a62", "e": OLHO, "k": "#2b1d1a", "c": BOCHECHA})


def papagaio():
    return mapa("""
.....rrgg.........
....rrgggg........
...rrwegggg.......
..RRggegggg.......
..RRgcggggg.......
...R.vvvvggg......
.....vVvVvggg.....
....vvVvVvgggg....
....vVvVvvgGGgg...
....vvVvvggGGGgg..
.....vvvggGGGGgg..
.....gggggGGGrgg..
......gggggGGrrg..
.......gggggGGbb..
.....kk.kk.ggGbb..
...........gggg...
............ggg...
.............gg...
""", {"g": "#3f9f4c", "G": "#6cc760", "r": "#e0393f", "R": "#d9564e", "w": "#ffffff", "e": OLHO, "v": "#a56bc4",
      "V": "#7a429e", "b": "#3a6fd0", "k": "#6b5a55", "c": BOCHECHA})


def saira():
    return mapa("""
....tttt...........
...tttttt..........
..kttettyy.........
kkktteetyyy........
..kkttctyyyk.......
...kkkkkyykkk......
...bbbbbkkkkkkk....
..bbbbbbbkkgggkk...
..btttttbkgggggkk..
..ttttttttkggggkkk.
...gggggggokkkkkkkk
....gggggoooo..kkkk
.....ggggg.......kk
......n.n..........
.....nn.nn.........
""", {"t": "#3fd0c4", "k": "#23263a", "e": "#0d0f18", "y": "#c9e34a", "b": "#2b62d9", "g": "#69c84f",
      "o": "#ff9a35", "n": "#5b4a48", "c": BOCHECHA})


def tucano():
    return mapa("""
..........kkkkk........
.........kkkkkkk.......
.........krrrkkkk......
..GGGGGGkrrerkkkk......
.GGGLLLGkrrrrkkkkk.....
GGLLLGGGkyyykkkkkk.....
GG.GGGG.yyycykkkkkk....
G.......yyyyykkkkkkk...
........oyyyyKkkkkkkk..
.........ooookKKkkkkk..
.........rrrrkkKKkkkkk.
..........rrrrkkkkkkkkk
...........rrrkkkkkkkkk
............rrkk..kkkkk
...........n.n......kkk
..........nn.nn......kk
""", {"k": "#23263a", "K": "#454b69", "G": "#5fa53c", "L": "#b0dc62", "r": "#e2403c", "e": "#0d0f18",
      "y": "#ffd84f", "o": "#ff9a35", "n": "#5d7a9a", "c": "#f58fa0"})


def tamandua():
    return mapa("""
......y.y.................
....yyyyyy................
..yyyeyyyyy...............
yyyyycyyyyykkkk...........
nyyy.yyyyyykkkkkkkk.......
......yyyyyykkkkkkkkk.....
.......yyyyyykkkkkkkkyy...
.......yyyyyyykkkkkkyyyyy.
.......yyyyyyyykkkkyyy.yyy
.......yyyyyyyyyyyyyyy..yy
.......yyy.yyy..yyyyyy..yy
.......yy...yy..yy..yy.yy.
.......yy...yy..yy..yy.y..
......dyy..dyy.dyy.dyy....
""", {"y": "#f0cf8a", "k": "#4a3530", "e": OLHO, "n": "#4a3530", "d": "#8a6a4c", "c": BOCHECHA})


def bugio(cores=("#a8471f", "#cf6a2c", "#e8963f", "#7d3218")):
    """Sentado de lado no galho, com barba cheia e o rabo pendurado."""
    r, o, l, d = cores
    return mapa("""
.....rrrrrr.............
....rrooooorr...........
...rroffffoorr..........
...rffffffforr..........
...fwffffwfforr.........
...fefffeffforrr........
...cffnnffcfdorrrr......
....fnnnnffddoorrrrr....
....dffffdddooorrrrrr...
....dddddddoolloorrrrr..
.....dddddoollllorrrrr..
......dddooolllloorrrr..
.......oorooolloorrrrr..
......oorroooooorrrrrr..
......oor.roooorrrrrrr..
.....oorr.rroorrrrrrrr..
.....nnn..nnnnnnnrrrrrr.
gggggggggggggggggggggrrg
GGGGGGGGGGGGGGGGGGGGGrrG
.....................rr.
.....................rr.
................rr..rrr.
................rrrrrr..
.................rrrr...
""", {"o": o, "r": r, "l": l, "d": d, "f": "#4a3533", "w": "#ffffff", "e": "#16100f", "n": "#2b1d1a", "c": BOCHECHA, "g": "#a97a55", "G": "#7c5039"})


# ---------- insetos ----------
def espelho(texto, cores):
    """Desenha só a metade esquerda e espelha."""
    ls = texto.strip("\n").split("\n")
    w = max(map(len, ls))
    return mapa("\n".join(l.ljust(w, ".") + l.ljust(w, ".")[::-1] for l in ls), cores)


def borboleta():
    """Morpho helenor: base preta, faixa azul e borda preta larga com pontinhos."""
    return espelho("""
........k...
.kkkkk...k..
kwkkbbkk..kd
kkkbBBbkk.kd
kwkbBBBbkkke
.kkkBBBbbkkd
.kwkbBBBbkkd
..kkkbBBbkkd
...kkbBBbkkd
..kkbBBBbkkd
..kkbBBbbkkd
..kwkbbbkk.d
...kkwkkk...
....kkk.....
""", {"k": "#262b45", "b": "#2f8fe8", "B": "#7cd0ff", "d": "#5b4a48", "e": "#5b4a48", "w": "#ffffff"})


def jatai():
    return mapa("""
.......www..www...
......wwwwwwwww...
......wwwwwwww....
.k.....wwwwww.....
..k.yyy.wwww......
...yyyyyyyoooo....
..yeyyyyyyoyyoyo..
..yyycyyyyoyyoyyo.
...yyyyyyyoyyoyo..
.....y..y..oo.....
....y..y..y.......
""", {"w": "#dff3fb", "y": "#ffc93d", "o": "#a8622f", "e": OLHO, "k": "#5b4a48", "c": BOCHECHA})


def formiga():
    return mapa("""
.k..k.................
..k..k................
...rrrr.......rrrrr...
..rrrrrr.rrr.rrrrrrr..
..rwerrrrrrrrrrRRrrrr.
..reerrrrrrrrrrrrrrrr.
..rrcrrr.rrrr.rrrrrr..
...rrr..r.r.r..rrrr...
.......r..r..r........
......r...r...r.......
""", {"r": "#8a4030", "R": "#c97a58", "k": "#5b2a22", "e": OLHO, "w": "#ffffff", "c": BOCHECHA})


def vagalume():
    return mapa("""
.k.....................
..k....................
...ooo.kkkkkkkk........
..oooookkKKKkkkkk...g..
.oeooookkkkkkkkkkgg....
.oocoookkkkkkkkkgGGg.g.
..oooo.mmmmmmmmgGGGg...
.......m..m..m.ggGgg...
......m..m..m....g..g..
""", {"o": "#f08a3e", "k": "#3a3550", "K": "#625c86", "m": "#6b4a43", "g": "#d9f25a", "G": "#fbffd0", "e": OLHO, "c": BOCHECHA})


def donzelinha():
    return mapa("""
.......ww......ww.......
......wWWw....wWWw......
.......wWWw..wWWw.......
........wWWwwWWw........
.bb......wWWWWw.........
bebbbbbbbbwWWw..........
bbcbbbbbbbbttttttttttrr.
.bb..n.n.n.TTTTTTTTTTrr.
.....n.n.n..............
""", {"b": "#2fa9a0", "t": "#2a7f8c", "T": "#1f5f6e", "w": "#a9dff0", "W": "#e6f8ff", "r": "#f0603f", "n": "#4a5a5e", "e": OLHO, "c": BOCHECHA})


def louva():
    return mapa("""
..k..k...............
...kk................
.ggggg...............
.egggeg..............
..gcgg...............
...gG................
.gg.gG...............
g.gggG...............
g.g.gGG..............
gg...gGg.............
......ggGGGGg........
......ggggggGGGGg....
.......gdddggggGGGGg.
......g.g.dddddddgg..
.....g...g...g.......
....g....g...g.......
...gg...gg..gg.......
""", {"g": "#69b84a", "G": "#a5dd70", "d": "#3f8a3c", "k": "#5b7a3a", "e": OLHO, "c": BOCHECHA})


def bicho_pau():
    return mapa("""
k.k..........................
.k.k.........................
..ppp........................
.pepPp.......................
.ppcppp.........p............
....pPpp.......p.............
..p..pPppp....p..p...........
.p....ppPppppp..p............
p...pp..ppPPpppp.............
...p......pppPPpppp..........
..p........p.pppPPppppp......
...........p...pppppPPpppp...
..........p......p..pppppppp.
..........p......p......ppp..
.........p......p............
""", {"p": "#96653f", "P": "#c79763", "k": "#6e4830", "e": OLHO, "c": BOCHECHA})


def cigarra():
    return espelho("""
......kk
....gggg
...reggg
....gggG
...ggggG
..wwggGG
.wwWgkkk
.wWWwggG
wwWWwkkk
wWWWwggG
wWWWwwkk
wWWww.gG
wWWw...k
.ww.....
""", {"g": "#5f9a4c", "G": "#a3cf6d", "k": "#3d5a35", "r": "#e2603c", "e": OLHO, "w": "#a9cfd8", "W": "#e3f4f6"})


# ---------- marca ----------
CARA = """
....BBBBBBB....
..BBBBBBBBBBB..
.BBBFFFFFFFBBB.
.BBFkkkFkkkFBB.
BBFkwwwkwwwkFBB
BBFkwekFkwekFBB
BBFkwekFkwekFBB
BBFFkkkFkkkFFBB
bbFccFFFFFccFbb
bbFFFkFFFkFFFbb
.bbFFFkkkFFFbb.
.bbbFFFFFFFbbb.
..bbbbbbbbbbb..
....bbbbbbb....
"""
CORES_MARCA = {"s": "#1d4a33", "B": "#36944f", "b": "#287340", "l": "#4da656", "L": "#a5dd70", "t": "#287340",
               "F": "#ffe9a6", "k": "#262e2c", "w": "#ffffff", "e": "#262e2c", "c": BOCHECHA}


def lado_a_lado(blocos, vao=1):
    """Junta desenhos em ASCII alinhados pela base."""
    bs = [b.strip("\n").split("\n") for b in blocos]
    alto = max(map(len, bs))
    bs = [["." * len(b[0])] * (alto - len(b)) + b for b in bs]
    return "\n".join(("." * vao).join(b[y] for b in bs) for y in range(alto))


def marca():
    return mapa(lado_a_lado(["""
..sssssss
.ssssssss
sss......
sss......
ssssssss.
.ssssssss
......sss
......sss
ssssssss.
sssssss..
""", """
.sssssss.
.ssssssss
......sss
......sss
.ssssssss
sssssssss
sss...sss
sss...sss
sssssssss
.ssssssss
""", """
BBBBBBBB..
BBBBBBBBB.
BBB...BBBB
BBB....BBB
BBB...BBBB
BBBBBBBBB.
BBBBBBBBB.
bbb...bbbb
bbb....bbb
bbb....bbb
bbb...bbbb
bbbbbbbbbb
bbbbbbbbb.
bbbbbbbb..
""", """
lll...lll
lLLl.lLLl
.lLLtLLl.
..llttl..
....t....
.BBBBBBB.
.BBBBBBB.
...BBB...
...BBB...
...BBB...
...BBB...
...bbb...
...bbb...
...bbb...
...bbb...
...bbb...
...bbb...
.bbbbbbb.
.bbbbbbb.
""", CARA], 2), CORES_MARCA, CREME)


def icone():
    broto = """
..lll.....lll..
.lLLLl...lLLLl.
..lLLLltlLLLl..
...llll.llll...
.......t.......
"""
    return mapa(broto.replace("llll.llll", "lllltllll").strip("\n") + "\n" + CARA.strip("\n"), CORES_MARCA, CREME)


def som(mudo=False):
    t = mapa("""
.....ww.......
....www....w..
...wwww..w..w.
wwwwwww...w.w.
wwwwwww...w.w.
wwwwwww...w.w.
...wwww..w..w.
....www....w..
.....ww.......
""" if not mudo else """
.....ww.......
....www.......
...wwww.r...r.
wwwwwww..r.r..
wwwwwww...r...
wwwwwww..r.r..
...wwww.r...r.
....www.......
.....ww.......
""", {"w": "#ffffff", "r": "#ffb3a6"})
    return t


# ---------- restinga ----------
def salsa():
    t = Tela(54, 24, 21)
    t.linha((0, 20, 14, 18, 28, 20, 42, 18, 53, 20), "#8a5a4a", 2)
    for x, y in ((6, 13), (15, 15), (26, 13), (37, 15), (47, 13), (20, 20), (32, 20), (43, 21)):
        t.linha((x, y + 3, x, 19), CLARO[0])
        for s in (-1, 1):       # folha de duas pontas, como uma pata de cabra
            t.elipse(x + s * 2.5, y, 3, 3.5, FOLHA_SAL[1 if s > 0 else 2])
        t.linha((x, y - 1, x, y + 3), FOLHA_SAL[0])
    for x, y in ((11, 7), (32, 6), (43, 8)):
        t.linha((x, y + 3, x, y + 9), CLARO[0])
        t.elipse(x, y, 5, 4, "#e070b8"); t.elipse(x, y - 1, 3, 2, "#f3a6da"); t.elipse(x, y, 1, 1, "#8d2f7c")
    t.rosto(24, 14)
    return t.fim()


FOLHA_SAL = ("#2f7a3f", "#4a9e4a", "#7cc65c")
CINZENTO = ("#4d7d72", "#77a896", "#aed0b8")


def butia():
    t = Tela(58, 52, 22)
    t.poli([(24, 51), (25, 30), (33, 30), (34, 51)], TRONCO[1])
    for y in range(32, 51, 4):      # restos das folhas velhas
        t.linha((24, y + 2, 29, y, 34, y + 2), TRONCO[0]); t.linha((25, y + 1, 29, y - 1), TRONCO[2])
    for dx, dy in ((-26, 4), (26, 4), (-25, -8), (25, -8), (-17, -20), (17, -20), (-6, -24), (7, -24)):
        fronde(t, 29, 28, dx, dy, CINZENTO, 15, 6)
    for x, y in ((21, 32), (19, 35), (22, 36), (20, 39), (23, 40), (24, 34), (17, 38), (21, 43)):
        t.elipse(x, y, 1.5, 1.5, "#f59a2c"); t.px(x - 1, y - 1, "#ffd98a")
    t.copa(29, 27, 6, 5, CINZENTO, 3)
    t.rosto(27, 26)
    return t.fim()


def pitangueira():
    t = Tela(42, 42, 23)
    t.linha((20, 41, 19, 28, 12, 20), "#b08a6a", 3); t.linha((20, 32, 29, 21), "#8a6248", 2); t.linha((18, 40, 18, 30), "#d3b290")
    for x, y, a, b in ((11, 21, 9, 7), (30, 21, 9, 7), (20, 12, 13, 10), (20, 21, 12, 7)):
        t.copa(x, y, a, b, LUSTROSO)
    for x, y in ((8, 24), (14, 9), (27, 8), (33, 22), (13, 26), (27, 26), (22, 4)):
        t.d.rectangle((x - 1, y, x + 2, y + 2), fill="#e23a2e"); t.linha((x, y + 3, x + 1, y + 3), "#a81f24"); t.px(x, y, "#ffb39a")
    for x, y in ((18, 7), (31, 15), (9, 17)):
        t.d.rectangle((x, y, x + 1, y + 1), fill="#ffffff")
    t.rosto(18, 15)
    return t.fim()


LUSTROSO = ("#1f6440", "#2f8f4c", "#77cc62")


def aroeira():
    t = Tela(50, 46, 24)
    t.linha((24, 45, 23, 30, 13, 21), TRONCO[1], 4); t.linha((25, 34, 36, 22), TRONCO[0], 3); t.linha((23, 44, 22, 32), TRONCO[2])
    for x, y, a, b in ((12, 21, 11, 8), (38, 21, 10, 8), (25, 12, 16, 10), (25, 22, 15, 7)):
        t.copa(x, y, a, b)
    for x, y in ((8, 24), (17, 7), (32, 8), (40, 24), (17, 27), (32, 27), (42, 16)):
        for dx, dy in ((0, 0), (2, 1), (-2, 1), (1, 3), (-1, 3), (0, 5)):
            t.d.rectangle((x + dx, y + dy, x + dx + 1, y + dy + 1), fill="#e8466a" if (dx + dy) % 2 else "#ff7d92")
    t.rosto(23, 15)
    return t.fim()


def maria_farinha():
    """Os olhos ficam só nas hastes, escuros e compridos como os de verdade."""
    return espelho("""
......ee....
......we....
......ee....
......cc....
...ss.cccccc
..sss.cCCCCC
..ss.ccCCCCC
..sssccCCCCC
....cccCCCCC
.l..ccppCCmC
l.lllccpcccm
l.l..ccccccc
..l.lllccccc
.l..l..l.ccc
.l..l..l....
....l...l...
""", {"w": "#ffffff", "e": OLHO, "c": "#e2c48f", "C": "#f5e3b8", "s": "#fff3d6", "l": "#d8b678", "p": BOCHECHA, "m": "#9a6f3e"})


def mamangava():
    return mapa("""
.........aaaa.......
.......aaAAAaa......
......aAAAAAa..aaa..
......aAAAAa.aaAAa..
..k...aAAAa.aAAAa...
...k..kkkkaaAAAa....
..kkkkkkKKKKkkkk....
.kkkkkkyKKKKKkkkkk..
.kkwekkKKKKKkkKkkkk.
.kkeekkkkkkkkkKkkkkk
.kckkkkkkkkkkkKkkkkk
..kkkkkkkkkkkkkkkkk.
....kk.kkkkkkkkkkk..
....k..k.kk.kk......
...k...k..k..k......
""", {"k": "#2c2a38", "K": "#55506a", "y": "#55506a", "a": "#7a4a34", "A": "#c98a4a", "w": "#ffffff", "e": "#0c0c12", "c": BOCHECHA})


def coruja():
    return mapa("""
....bbbbbbbb....
...bbbbbbbbbb...
..bbwwwbbwwwbb..
..bwwyywwyywwb..
..bwyeeyyeeywb..
..bwyewyyewywb..
..bcwyynnyywcb..
..bbwwwnnwwwbb..
...bwwwwwwwwb...
..bbbbwwwwbbbb..
.bbdbwwbbwwbdbb.
.bdbwbbwwbbwbdb.
.bbdwwwbbwwwdbb.
.bdbwbbwwbbwbdb.
.bbdwwwwwwwwdbb.
..bbdwwbbwwdbb..
...bbwwwwwwbb...
....bwwwwwwb....
.....ww..ww.....
.....ll..ll.....
.....ll..ll.....
.....ll..ll.....
....lll..lll....
""", {"b": "#9a6b43", "d": "#d9b98a", "w": "#fff1d8", "y": "#ffd23e", "e": OLHO, "n": "#c9a25a", "l": "#e3cfa4", "c": BOCHECHA})


def lagartixa():
    return mapa("""
...ssss.........................
..ssssssss......................
.sswessssssddsssdds.............
.sseesssssssssssssssss..........
.scssssdssddssddssddsssss.......
..ssssssssssssssssssssssssss....
....lllllllllllllssssddsssssss..
......ss.lllll..ss....sssddssss.
.....ss........ss..........sssss
....sss.......sss..............s
""", {"s": "#dcc08a", "d": "#7a5b3c", "l": "#fff0cf", "w": "#ffffff", "e": OLHO, "c": BOCHECHA})


# ---------- manguezal ----------
def mangue_vermelho():
    t = Tela(52, 58, 25)
    casca = ("#6d3d33", "#a0604a", "#cb8a68")
    t.tronco(24, 24, 40, 4, casca)
    for dx, y in ((-21, 30), (-14, 34), (-8, 37), (8, 37), (15, 34), (22, 30)):   # raízes em arco
        pts = []
        for i in range(9):
            q = i / 8
            pts += [26 + dx * math.sin(q * math.pi / 2), y + (57 - y) * q ** 2.2]
        t.linha(pts, casca[1 if dx < 0 else 0], 2)
    for x, y, a, b in ((12, 20, 11, 8), (39, 20, 11, 8), (25, 11, 16, 10), (25, 21, 15, 7)):
        t.copa(x, y, a, b, LUSTROSO)
    for x, y in ((8, 25), (17, 26), (34, 26), (43, 24)):       # propágulos pendurados
        t.d.rectangle((x, y, x + 1, y + 1), fill="#8a5a3a"); t.linha((x, y + 2, x, y + 9), "#a9cf62", 2)
    t.rosto(23, 14)
    return t.fim()


def mangue_branco():
    t = Tela(46, 54, 26)
    casca = ("#7a6d62", "#a89b8c", "#d2c7b6")
    t.linha((22, 53, 21, 34, 12, 22), casca[1], 4); t.linha((23, 38, 33, 22), casca[0], 3); t.linha((20, 52, 20, 36), casca[2])
    for x, y, a, b in ((11, 20, 10, 9), (34, 20, 10, 9), (22, 11, 14, 10), (22, 23, 13, 7)):
        t.copa(x, y, a, b, ("#4b8a45", "#75b356", "#b7df80"))
    for x, y in ((7, 16), (17, 6), (30, 9), (37, 23), (15, 26), (28, 27)):
        t.linha((x, y, x + 3, y + 3), "#e06a5a"); t.d.rectangle((x + 3, y + 3, x + 4, y + 5), fill="#dfe9b0")
    t.rosto(20, 14)
    return t.fim()


def siriuba():
    t = Tela(56, 56, 27)
    casca = ("#5f594d", "#8d8570", "#bdb396")
    t.tronco(25, 24, 51, 5, casca)
    t.linha((27, 34, 16, 24), casca[1], 3); t.linha((28, 32, 39, 24), casca[0], 3)
    for i, x in enumerate(range(3, 55, 5)):      # raízes que respiram
        if not 22 < x < 32:
            t.linha((x, 55, x, 47 - (i * 5) % 4), casca[1], 2)
    t.linha((2, 54, 54, 54), casca[0], 2)
    for x, y, a, b in ((14, 20, 13, 8), (42, 20, 12, 8), (28, 11, 17, 10), (28, 21, 15, 7)):
        t.copa(x, y, a, b, ("#3b6b58", "#5f9277", "#a3c7a4"))
    for x, y in ((10, 17), (21, 5), (36, 8), (46, 21), (19, 24), (37, 25)):
        t.d.rectangle((x, y, x + 1, y + 1), fill="#ffffff"); t.px(x + 2, y + 1, "#ffd94f")
    t.rosto(26, 14)
    return t.fim()


def algodoeiro():
    t = Tela(50, 40, 28)
    for p in ((24, 39, 22, 28, 10, 20), (25, 39, 27, 26, 39, 19), (24, 39, 24, 20)):
        t.linha(p, TRONCO[1], 2)
    for x, y, a, b in ((10, 21, 10, 8), (39, 21, 10, 8), (24, 11, 15, 10), (24, 22, 14, 8)):
        t.copa(x, y, a, b, ("#3b7d4a", "#5fa758", "#a2d678"))
    for x, y in ((9, 15), (32, 6), (40, 24), (16, 27)):
        t.elipse(x, y, 4.5, 4, "#ffd23e"); t.elipse(x - 1, y - 1, 2.5, 2, "#fff09a"); t.elipse(x, y + 1, 1, 1, "#8d2f3c")
    t.rosto(22, 14)
    return t.fim()


def chama_mare(macho=True):
    corpo = """
............................
............................
............................
................we...we.....
................ee...ee.....
................c.....c.....
..............cccccccccc....
............ccCCCCCCCCCcc...
...........cCCCCCCCCCCCCCc..
...........ccCCCmCCCmCCCcc..
...........ccpCCCmmmCCpcc...
............ccccccccccccc.g.
.........l.l.ccccccccccc.gg.
........l.l.l..l.l..l.l.lg..
........l.l.l..l.l..l.l..l..
"""
    # a pinça do macho: braço comprido, palma estreita e dois dedos longos e claros
    pinca = """
.f..........................
ff.....f....................
f.....ff....................
f.....f.....................
ff...ff.....................
.ff..ff.....................
..ffff......................
..GGGG......................
..HGGG......................
..HGGG......................
...GGG......................
....GGG.....................
.....GGGGGGG................
............................
............................
"""
    linhas = [list(l) for l in corpo.strip("\n").split("\n")]
    if macho:
        for y, l in enumerate(pinca.strip("\n").split("\n")):
            for x, c in enumerate(l):
                if c != ".":
                    linhas[y][x] = c
    else:                       # na fêmea as duas pinças são pequenas e iguais
        for x, y in ((9, 11), (9, 12), (8, 12), (9, 13), (10, 13)):
            linhas[y][x] = "g"
    return mapa("\n" + "\n".join("".join(l) for l in linhas) + "\n", {"G": "#e8553a", "H": "#ff8a62", "f": "#fbeedd", "g": "#e39a52", "c": "#4c6a5c", "C": "#7fa08a", "l": "#a07a86", "w": "#ffffff", "e": OLHO, "p": BOCHECHA, "m": "#2f473d"})


def uca():
    return espelho("""
..........w..e..
..pp...pp.wb.e..
.ppp...ppp.bbb..
.pp.....pp.bBBBB
.ppp..pppbbBBBBB
..pppppp.bBBBBBB
....ppp.bbBBBBBB
.....rrbbbBweBBB
..rr..rbbbBeeBBB
.rrrrrrbbbcBBBBB
rr....rrbbbbBBBB
r..rrrrrrbbbbbbb
..rr..rrr.bbbbbb
..r..rr..rr.....
.r...r...r......
.....r...r......
""".replace("e..\n", "...\n", 2).replace("w..", "...", 1), {"p": "#d9b7c8", "b": "#40698a", "B": "#6f9fc0", "r": "#9a3f5a", "w": "#ffffff", "e": OLHO, "c": BOCHECHA})


def guara():
    return mapa("""
.......rrrr...............
......rrrrrr..............
.....RrrwerrR.............
...kkkrreerrr.............
..kkk..rrcrrr.............
.kk.......rrrr............
kk.........rrr............
k..........rrrrrrrrr......
k.........rrrRRRRRRrrr....
..........rrRRRRRRRRRrrr..
..........rrrRRRRRRRRRrrrk
...........rrrRRRRRRRrrrkk
............rrrrrrrrrrkkk.
..............rrrrrrr.....
...............l...l......
...............l...l......
...............l...l......
...............l...l......
...............l...l......
..............ll..ll......
""", {"r": "#e8402f", "R": "#ff7a5c", "k": "#2e2730", "w": "#ffffff", "e": OLHO, "l": "#d98a86", "c": "#ffb0a8"})


def mao_pelada():
    return mapa("""
...gg....gg.............kkk.
...ggg..ggg............kkkkk
...gggggggg............ttttt
..ggwwggwwgg...........kkkk.
..wkkkkkkkkwgggggggg...tttt.
..kkwekkwekkggggggggggkkkk..
..wkeekkeekwggggggggggttt...
...wwwnnwwwgggggggggggkk....
...cwwwwwwcggggggggggg......
....gwwwwggggggggggggg......
.....ggggggggggggggggg......
.....dddgddggggggdddgg......
.....dd..dd......dd.dd......
.....dd..dd......dd.dd......
.....dd..dd......dd.dd......
....ddd.ddd.....ddd.ddd.....
""", {"g": "#a08d78", "k": "#3a302e", "w": "#f6ead6", "t": "#cdb799", "e": "#0d0b0b", "n": "#241c1c", "d": "#4b3d38", "c": BOCHECHA})


# ---------- enfeites do caderno ----------
def deco_ramo():
    """Ramo comprido com folhas alternadas e frutinhos, para o canto da página."""
    t = Tela(70, 52, 11)
    pts = [(4 + i, 48 - 42 * (i / 62) ** 1.4) for i in range(0, 63)]
    t.linha([c for p in pts for c in p], TRONCO[1], 2)
    for k, i in enumerate((8, 16, 24, 32, 40, 48, 56)):
        x, y = pts[i]
        dx, dy = ((-3, -11) if k % 2 else (11, 3))
        px, py = -dy * .3, dx * .3
        ponta, meio = (x + dx, y + dy), (x + dx * .45, y + dy * .45)
        t.poli([(x, y), (meio[0] + px, meio[1] + py), ponta, (meio[0] - px, meio[1] - py)], MATA[1])
        t.poli([(x, y), (meio[0] + px, meio[1] + py), ponta], CLARO[1])
        t.linha((x, y, *ponta), MATA[0])
    for i in (12, 28, 44):
        x, y = pts[i]
        t.linha((x, y, x + 1, y + 4), TRONCO[1]); t.elipse(x + 1, y + 6, 2, 2, "#d9403a"); t.px(x, y + 5, "#ffffff")
    return t.fim()


def deco_samambaia():
    t = Tela(50, 50, 12)
    for (dx, dy) in ((44, -14), (34, -36), (10, -46)):
        for i in range(1, 12):
            q = i / 12
            x, y = 2 + dx * q, 48 + dy * q + 8 * q * q
            n = 7 * (1 - q) + 2
            t.linha((x, y, x + n * .3, y - n), CLARO[1]); t.linha((x, y, x + n, y + n * .3), CLARO[0])
        t.linha((2, 48, 2 + dx * .5, 48 + dy * .5 + 2, 2 + dx, 48 + dy + 8), CLARO[2])
    return t.fim()


def deco_cogumelos():
    return mapa("""
....rrrrr........
..rrrwwrrrr......
.rrrrwwrrrrr.....
.rwrrrrrrwwr.....
rrrrrrrrrwwrr....
..ppppppppp..rrr.
....cccc....rwrrr
....ceec....rrrwr
....cccc.....ppp.
....cccc.....cc..
...gcccc.g..gccg.
.gggggggggggggggg
""", {"r": "#d9503f", "w": "#fff3e0", "p": "#f3d9b8", "c": "#fff3dc", "e": OLHO, "g": "#4da656"})


ESPECIES = {
    "bracatinga": bracatinga, "xaxim": xaxim, "erva-mate": erva_mate, "goiabeira-serrana": goiabeira,
    "imbuia": imbuia, "araucaria": araucaria,
    "embauba": embauba, "guaimbe": guaimbe, "manaca-da-serra": manaca, "bromelia": bromelia,
    "laelia": laelia, "palmito-jucara": jucara,
    "cutia": cutia, "gralha-azul": gralha, "quati": quati, "papagaio-de-peito-roxo": papagaio,
    "saira-sete-cores": saira, "tucano-de-bico-verde": tucano, "tamandua-mirim": tamandua, "bugio-ruivo": bugio,
    "borboleta-morfo": borboleta, "jatai": jatai, "formiga-da-embauba": formiga, "vaga-lume": vagalume,
    "donzelinha": donzelinha, "louva-a-deus": louva, "bicho-pau": bicho_pau, "cigarra": cigarra,
    "salsa-da-praia": salsa, "butia-da-praia": butia, "pitangueira": pitangueira, "aroeira-vermelha": aroeira,
    "maria-farinha": maria_farinha, "mamangava": mamangava, "coruja-buraqueira": coruja, "lagartixa-da-praia": lagartixa,
    "mangue-vermelho": mangue_vermelho, "mangue-branco": mangue_branco, "siriuba": siriuba, "algodoeiro-da-praia": algodoeiro,
    "chama-mare": chama_mare, "caranguejo-uca": uca, "guara": guara, "mao-pelada": mao_pelada,
    "muda": muda, "caderno": livro, "deco-ramo": deco_ramo, "deco-samambaia": deco_samambaia, "deco-cogumelos": deco_cogumelos, "som": som, "mudo": lambda: som(True), "marca": marca, "icone": icone,
}

if __name__ == "__main__":
    SAIDA.mkdir(parents=True, exist_ok=True)
    ims = {n: f() for n, f in ESPECIES.items()}
    for n, im in ims.items():
        im.save(SAIDA / f"{n}.png", optimize=True)
        print(n, im.size)
    if len(sys.argv) > 1:
        folha = Image.new("RGBA", (8 * 60, 4 * 80), "#8fc98a")
        for i, im in enumerate(ims.values()):
            folha.alpha_composite(im, (i % 8 * 60 + (60 - im.width) // 2, i // 8 * 80 + 78 - im.height))
        folha.resize((folha.width * 3, folha.height * 3), Image.NEAREST).save(sys.argv[1])
