"""Gera os significados curtos em public/dados/significados/, um arquivo por par de letras iniciais.

Uso: python3 scripts/gerar_significados.py <pasta com PortiLexicon-UD e pt-br> <pt-extract.jsonl.gz> <pasta com pt_BR.dic e pt_BR.aff>
  curl -O https://kaikki.org/dictionary/downloads/pt/pt-extract.jsonl.gz
  curl -O https://raw.githubusercontent.com/LibreOffice/dictionaries/master/pt_BR/pt_BR.{dic,aff}

Ordem: scripts/significados_manuais.json, Wikcionário e, por fim, a flexão (o VERO diz de que palavra cada forma vem).

Os textos vêm do Wikcionário (CC BY-SA 4.0), extraídos pelo projeto wiktextract/kaikki.org.
Rode depois de gerar_anagramas.py: só entram palavras que existem nos desafios.
"""
import gzip, json, re, sys, unicodedata
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public/dados/significados"
CLASSES = {"noun": "substantivo", "adj": "adjetivo", "verb": "verbo", "adv": "advérbio", "pron": "pronome",
           "num": "numeral", "prep": "preposição", "conj": "conjunção", "intj": "interjeição", "article": "artigo",
           "det": "determinante", "contraction": "contração", "name": "nome próprio"}
UD = {"NOUN": "noun", "ADJ": "adj", "VERB": "verb", "AUX": "verb", "ADV": "adv", "PRON": "pron", "NUM": "num"}
VELHOS = {"archaic", "obsolete", "dated", "historical"}


def norm(p):
    return "".join(c for c in unicodedata.normalize("NFD", p) if not unicodedata.combining(c)).lower()


def limpar(g):
    g = re.sub(r"[⁽][^⁾]*[⁾]", "", g)
    g = re.sub(r"\s+", " ", g).strip(" ;:,.")
    if len(g) > 150:
        g = g[:150].rsplit(" ", 1)[0].rstrip(" ;:,.(") + "…"
    return g


def peso(s):
    """Sentidos antigos e remissões ('o mesmo que') vão para o fim."""
    return bool(VELHOS & set(s.get("tags", []))) + s["glosses"][-1].lower().startswith(("o mesmo que", "vide", "ver "))


verbetes = defaultdict(list)  # palavra -> [(classe, sentidos, antigo)]
for linha in gzip.open(sys.argv[2], "rt", encoding="utf-8"):
    d = json.loads(linha)
    if d.get("lang_code") != "pt" or d.get("pos") not in CLASSES:
        continue
    sentidos = [s for s in d.get("senses", []) if s.get("glosses") and not s.get("form_of")
                and "form-of" not in s.get("tags", []) and len(limpar(s["glosses"][-1])) > 2]
    if sentidos and not d.get("pos_title", "").startswith("Forma"):
        sentidos.sort(key=peso)
        verbetes[d["word"]].append((d["pos"], [limpar(s["glosses"][-1]) for s in sentidos], peso(sentidos[0]) > 0))

lemas = defaultdict(list)
for arq in UD:
    for linha in open(Path(sys.argv[1]) / f"PortiLexicon-UD/{arq}.tsv", encoding="utf-8"):
        c = linha.rstrip("\n").split("\t")
        if len(c) >= 3 and "Abbr" not in c[2]:
            lemas[c[0]].append((UD[arq], c[1], dict(x.split("=") for x in c[2].split("|") if "=" in x)))

TEMPOS = {("Ind", "Pres"): "presente", ("Ind", "Past"): "passado", ("Ind", "Imp"): "passado (imperfeito)",
          ("Ind", "Pqp"): "mais-que-perfeito", ("Ind", "Fut"): "futuro", ("Sub", "Pres"): "presente do subjuntivo",
          ("Sub", "Imp"): "imperfeito do subjuntivo", ("Sub", "Fut"): "futuro do subjuntivo"}
PESSOAS = {("1", "Sing"): "eu", ("2", "Sing"): "tu", ("3", "Sing"): "ele", ("1", "Plur"): "nós", ("2", "Plur"): "vós", ("3", "Plur"): "eles"}


def flexao(classe, lema, t):
    if classe == "verb":
        forma, quem = t.get("VerbForm"), PESSOAS.get((t.get("Person"), t.get("Number")))
        if forma == "Ger":
            return f"gerúndio de {lema}"
        if forma == "Part" or forma == "Par":
            return f"particípio de {lema}"
        if forma == "Inf":
            return f"infinitivo de {lema}" + (f", com {quem}" if quem else "")
        modo = t.get("Mood")
        tempo = "imperativo" if modo == "Imp" else "condicional" if modo == "Cnd" else TEMPOS.get((modo, t.get("Tense")), "")
        return f"verbo {lema}" + (f", {tempo}" if tempo else "") + (f", com {quem}" if quem else "")
    fem, plural = t.get("Gender") == "Fem", t.get("Number") == "Plur"
    # lema feminino (via, vias) não vira "feminino de"
    fem = fem and not any(c == classe and l == lema and x.get("Gender") == "Fem" for c, l, x in lemas[lema])
    nome = " ".join(n for n, usa in (("feminino", fem), ("plural", plural)) if usa) or "forma"
    return f"{nome} de {lema}"


ORDEM_MODO = {"Ind": 0, "Sub": 1, "Cnd": 1, "Imp": 2}


def leituras(p):
    """Até duas leituras: [cabeçalho, definição]."""
    seguras, incertas, flex = [], [], []
    for classe, gs, antigo in verbetes.get(p, ()):
        confirmada = any(c == classe and l == p for c, l, _ in lemas[p])
        (seguras if confirmada and not antigo else incertas).append([CLASSES[classe], gs])
    vistos = set()
    for classe, lema, t in sorted(lemas[p], key=lambda x: ORDEM_MODO.get(x[2].get("Mood"), 0)):
        if lema == p or (classe, lema) in vistos:
            continue
        vistos.add((classe, lema))
        alvo = [gs for c, gs, _ in verbetes.get(lema, ()) if c == classe]
        if alvo:
            flex.append([flexao(classe, lema, t), alvo[0]])
    todas, defs = [], set()
    for cab, gs in seguras + flex + incertas:
        if gs[0] not in defs:
            defs.add(gs[0])
            todas.append((cab, gs))
    if len(todas) == 1 and len(todas[0][1]) > 1:   # uma leitura só: cabe mais um sentido
        cab, gs = todas[0]
        return [[cab, gs[0]], ["", gs[1]]]
    return [[cab, gs[0]] for cab, gs in todas[:2]]


# ---------- flexões que o PortiLexicon não traz ----------
def ler_vero(pasta):
    """forma -> palavras de origem, pelas regras de sufixo do VERO."""
    regras, origem = defaultdict(list), defaultdict(set)
    for l in open(pasta / "pt_BR.aff", encoding="utf-8-sig"):
        p = l.split()
        if len(p) >= 5 and p[0] == "SFX":
            regras[p[1]].append((p[2] if p[2] != "0" else "", p[3].split("/")[0] if p[3][0] != "0" else "", re.compile(p[4] + "$")))
    for l in open(pasta / "pt_BR.dic", encoding="utf-8-sig"):
        w, _, marcas = (l.split() or [""])[0].partition("/")
        if w and w == w.lower():
            for m in marcas:
                for tira, poe, cond in regras.get(m, ()):
                    if w.endswith(tira) and cond.search(w):
                        origem[w[:len(w) - len(tira)] + poe].add(w)
    return origem


PRES, PASS, IMPF, MQP, FUT = "presente", "passado", "passado (imperfeito)", "mais-que-perfeito", "futuro"
SUB, SIMP, SFUT, COND = "presente do subjuntivo", "imperfeito do subjuntivo", "futuro do subjuntivo", "condicional"
QUEM = ("eu", "tu", "ele", "nós", "vós", "eles")
TERMINA = {
    "ar": {PRES: "o as a amos ais am", PASS: "ei aste ou - astes aram", SUB: "- es e emos eis em", IMPF: "- avas ava ávamos áveis avam", MQP: "- aras ara áramos áreis -",
           SIMP: "- asses asse ássemos ásseis assem", FUT: "arei arás ará aremos areis arão", COND: "- arias aria aríamos aríeis ariam", SFUT: "- ares - armos ardes arem", "imperativo": "- - - - ai -"},
    "er": {PRES: "o es e emos eis em", PASS: "i este eu - estes eram", SUB: "- as a amos ais am", IMPF: "- ias ia íamos íeis iam", MQP: "- eras era êramos êreis -",
           SIMP: "- esses esse êssemos êsseis essem", FUT: "erei erás erá eremos ereis erão", COND: "- erias eria eríamos eríeis eriam", SFUT: "- eres - ermos erdes erem", "imperativo": "- - - - ei -"},
    "ir": {PRES: "o es e imos is em", PASS: "i iste iu - istes iram", SUB: "- as a amos ais am", IMPF: "- ias ia íamos íeis iam", MQP: "- iras ira íramos íreis -",
           SIMP: "- isses isse íssemos ísseis issem", FUT: "irei irás irá iremos ireis irão", COND: "- irias iria iríamos iríeis iriam", SFUT: "- ires - irmos irdes irem"}}
FORMAS = {c: [(f, f", {tempo}, com {quem}") for tempo, fs in ts.items() for f, quem in zip(fs.split(), QUEM) if f != "-"] for c, ts in TERMINA.items()}
for c, part in (("ar", "ado"), ("er", "ido"), ("ir", "ido")):
    FORMAS[c] += [(c[0] + "ndo", "gerúndio")] + [(part[:-1] + g, "particípio") for g in ("o", "a", "os", "as")]


def radicais(v):
    """Radical do infinitivo e a grafia que ele ganha antes de e/i ou de a/o: ficar, fiquei; caçar, cacei."""
    r, c = v[:-2], v[-2:]
    if c == "ar":
        troca = r[:-1] + {"c": "qu", "ç": "c", "g": "gu"}[r[-1]] if r[-1:] in ("c", "ç", "g") else r
        return lambda f: troca if f[0] in "eéiíê" else r
    troca = r[:-2] + "g" if r.endswith("gu") else r[:-1] + {"c": "ç", "g": "j"}[r[-1]] if r[-1:] in ("c", "g") else r
    return lambda f: troca if f[0] in "aáo" else r


def conjugar(v):
    """forma -> descrição, só para o que é regular."""
    r, saida = radicais(v), {}
    for f, desc in FORMAS[v[-2:]]:
        saida.setdefault(r(f) + f, f"{desc} de {v}" if desc[0] != "," else f"verbo {v}{desc}")
    if v.endswith("ear"):   # passear, passeio
        for f, desc in FORMAS["ar"]:
            if f in ("o", "as", "a", "am", "es", "e", "em"):
                saida.pop(v[:-2] + f, None); saida[v[:-2] + "i" + f] = f"verbo {v}{desc}"
    return saida


origem = ler_vero(Path(sys.argv[3]))
lexico = {l.strip() for l in open(Path(sys.argv[1]) / "pt-br/lexico", encoding="utf-8")}
infinitivos = {v for v in lexico | {o for os in origem.values() for o in os} | set(verbetes) if re.fullmatch("[a-zà-ú]{2,}(ar|er|ir)", v)
               and (v in verbetes and any(c == "verb" for c, *_ in verbetes[v]) or any(v in origem.get(v[:-2] + f, ()) for f in ("ou", "eu", "iu")))}
conjugadas = defaultdict(list)
for v in sorted(infinitivos):
    for forma, desc in conjugar(v).items():
        conjugadas[forma].append((v, desc))


def por_flexao(p):
    """Explica a forma pela palavra de origem; a definição só vem quando o Wikcionário tem a da origem."""
    def definicao(lema, classes):
        return next((gs[0] for c, gs, _ in verbetes.get(lema, ()) if c in classes), "")
    saida = []
    for o in sorted(origem.get(p, ()), key=lambda o: (o not in verbetes, o)):
        if o == p or o in infinitivos:
            continue
        sing = p[:-1] if p.endswith("s") else p
        if p == o + "s" or p in (o + "es", o[:-1] + "ns", o[:-1] + "is", o[:-2] + "ões", o[:-2] + "ães", o[:-2] + "eis", o[:-2] + "éis", o[:-2] + "óis"):
            nome = "plural"
        elif o[-1] == "o" and sing in (o[:-1] + "a", o[:-2] + "ã", o[:-2] + "ona"):
            nome = "feminino" + (" plural" if sing != p else "")
        elif re.search("z?inh[oa]s?$", p):
            nome = "diminutivo"
        else:
            continue
        saida.append([f"{nome} de {o}", definicao(o, ("noun", "adj"))])
    verbais = [(v, d) for v, d in conjugadas.get(p, ()) if v in origem.get(p, ()) or p not in origem]
    saida += [[d, definicao(v, ("verb",))] for v, d in sorted(verbais, key=lambda x: (x[0] not in verbetes, x[0]))]
    saida.sort(key=lambda s: not s[1])
    return saida[:2] if len(saida) > 1 and saida[1][1] else saida[:1]


manuais = json.loads((RAIZ / "scripts/significados_manuais.json").read_text(encoding="utf-8"))
palavras = set()
for arq in (RAIZ / "public/dados/anagramas").glob("*.json"):
    for d in json.loads(arq.read_text(encoding="utf-8")):
        for w in d["c"] + d["r"]:
            palavras.update(w.split("/"))
grupos = defaultdict(dict)
for p in sorted(palavras):
    if ls := ([manuais[p]] if p in manuais else leituras(p) or por_flexao(p)):
        grupos[norm(p)[:2]][p] = ls
SAIDA.mkdir(parents=True, exist_ok=True)
for velho in SAIDA.glob("*.json"):
    velho.unlink()
for g, dados in grupos.items():
    (SAIDA / f"{g}.json").write_text(json.dumps(dados, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("palavras", len(palavras), "com significado", sum(map(len, grupos.values())), "arquivos", len(grupos),
      "maior", max(f.stat().st_size for f in SAIDA.glob("*.json")) // 1024, "KB")
for p in "casa pula cantei vias avós roça amaro valioso vais saíram feita bugio alio aios".split():
    print(p, grupos[norm(p)[:2]].get(p))
