"""Gera os significados curtos em public/dados/significados/, um arquivo por par de letras iniciais.

Uso: python3 scripts/gerar_significados.py <pasta com PortiLexicon-UD> <pt-extract.jsonl.gz>
  curl -O https://kaikki.org/dictionary/downloads/pt/pt-extract.jsonl.gz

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


palavras = set()
for arq in (RAIZ / "public/dados/anagramas").glob("*.json"):
    for d in json.loads(arq.read_text(encoding="utf-8")):
        for w in d["c"] + d["r"]:
            palavras.update(w.split("/"))
grupos = defaultdict(dict)
for p in sorted(palavras):
    if ls := leituras(p):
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
