"""Gera os desafios de anagramas em public/dados/anagramas/.

Uso: python3 scripts/gerar_anagramas.py <pasta com os clones de PortiLexicon-UD e pt-br>
  git clone --depth 1 https://github.com/LuceleneL/PortiLexicon-UD
  git clone --depth 1 https://github.com/fserb/pt-br

Atenção: rodar de novo com outros parâmetros muda a numeração dos desafios e
invalida o progresso salvo no navegador.
"""
import json, random, re, sys, unicodedata
from collections import defaultdict
from itertools import combinations
from pathlib import Path

FONTES = Path(sys.argv[1])
RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public/dados/anagramas"
POR_NIVEL = 400
BLOCO = 20  # desafios por arquivo
# letras: (tamanho mínimo da palavra, limite de raridade, mínimo e máximo de palavras comuns)
NIVEIS = {6: (3, 12.5, 12, 40), 7: (4, 13.0, 12, 45), 8: (4, 13.0, 20, 60),
          9: (5, 13.5, 20, 65), 10: (5, 13.5, 25, 80)}


def norm(p):
    return "".join(c for c in unicodedata.normalize("NFD", p) if not unicodedata.combining(c))


def linhas(caminho):
    return [l.rstrip("\n") for l in open(FONTES / caminho, encoding="utf-8")]


def valida(p):
    return p == p.lower() and 3 <= len(p) <= 10 and re.fullmatch("[a-z]+", norm(p))


raridade = {}
for l in linhas("pt-br/icf"):
    p, _, v = l.rpartition(",")
    if p:
        raridade[p] = float(v)
lexico = set(linhas("pt-br/lexico"))
bloqueio = {norm(p.strip().lower()) for p in linhas("pt-br/listas/negativas")}
bloqueio |= set((RAIZ / "scripts/bloqueio.txt").read_text(encoding="utf-8").split())

# curadoria feita à mão: cada palavra tem a mesma classificação em todas as áreas
curadoria = {c: set(ps) for c, ps in json.loads((RAIZ / "src/dados/curadoria.json").read_text(encoding="utf-8")).items()}
# grafias que nunca aparecem entre as raras: estrangeirismos, nomes, siglas e erros das fontes
retiradas = {p for l in (RAIZ / "scripts/retiradas.txt").read_text(encoding="utf-8").splitlines() if l[:1] != "#" for p in l.split()}
NOMES = {"marques", "veras", "file", "las"}  # têm a mesma escrita de marquês, verás, filé e lãs

lemas = defaultdict(set)
for classe in "NOUN ADJ VERB ADV PRON DET NUM ADP CCONJ SCONJ INTJ AUX".split():
    for l in linhas(f"PortiLexicon-UD/{classe}.tsv"):
        c = l.split("\t")
        if len(c) >= 3 and "Abbr" not in c[2] and valida(c[0]):
            lemas[c[0]].add(c[1])
aceitas = (set(lemas) | {p for p in lexico if p in raridade and valida(p)}) - NOMES


def lusitana(p):
    """Grafias como 'táctico', 'acção', que não se usam no Brasil."""
    return any(a in p and p.replace(a, b) in raridade and raridade[p.replace(a, b)] < raridade.get(p, 99)
               for a, b in (("ct", "t"), ("cç", "ç"), ("pt", "t"), ("pç", "ç"), ("cc", "c")))


def nota(p):
    """Raridade; palavras sem confirmação nas duas fontes nunca contam como comuns."""
    if p not in lemas or not (p in lexico or lemas[p] & lexico) or lusitana(p):
        return 99
    return raridade.get(p, 99)


grupos = defaultdict(list)  # sem acento -> grafias
for p in aceitas:
    grupos[norm(p)].append(p)
por_letras = defaultdict(list)
for chave, formas in grupos.items():
    formas.sort(key=lambda p: (nota(p), raridade.get(p, 99), p))
    melhor = nota(formas[0])
    uteis = [f for f in formas if f == formas[0] or nota(f) < 17][:3]
    por_letras["".join(sorted(chave))].append((chave, melhor, uteis))

rng = random.Random(20261230)
SAIDA.mkdir(parents=True, exist_ok=True)
for antigo in SAIDA.glob("*.json"):
    antigo.unlink()
indice = {}
for n, (minimo, limite, de, ate) in NIVEIS.items():
    bases = sorted(k for k, ws in por_letras.items() if len(k) == n
                   and any(m < limite and c not in bloqueio and f[0] in lexico for c, m, f in ws))
    rng.shuffle(bases)
    desafios = []
    for letras in bases:
        subs = {"".join(s) for t in range(minimo, n + 1) for s in combinations(letras, t)}
        comuns, raras = [], []
        for s in subs:
            for chave, m, formas in por_letras.get(s, ()):
                comum = chave in curadoria["comuns"] or (m < limite and chave not in bloqueio | curadoria["raras"])
                if not comum:
                    formas = [f for f in formas if f not in retiradas]
                if formas:
                    (comuns if comum else raras).append("/".join(formas))
        if de <= len(comuns) <= ate:
            ordem = lambda w: (len(w.split("/")[0]), norm(w))
            emb = list(letras)
            while "".join(emb) in grupos or emb == list(letras):
                rng.shuffle(emb)
            desafios.append({"l": "".join(emb), "c": sorted(comuns, key=ordem), "r": sorted(raras, key=ordem)})
            if len(desafios) == POR_NIVEL:
                break
    for i in range(0, len(desafios), BLOCO):
        (SAIDA / f"{n}-{i // BLOCO}.json").write_text(
            json.dumps(desafios[i:i + BLOCO], ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    indice[n] = {"total": len(desafios), "minimo": minimo}
    med = lambda k: sorted(len(d[k]) for d in desafios)[len(desafios) // 2]
    print(n, "bases", len(bases), "desafios", len(desafios), "comuns", med("c"), "raras", med("r"))
    for d in desafios[:3]:
        print("  ", d["l"], d["c"], "| raras:", d["r"][:12])
(RAIZ / "src/dados").mkdir(parents=True, exist_ok=True)
(RAIZ / "src/dados/anagramas.json").write_text(json.dumps({"bloco": BLOCO, "niveis": indice}, indent=2) + "\n")
