"""Tira das raras as palavras de scripts/retiradas.txt, sem refazer os desafios.

Uso: python3 scripts/retirar_palavras.py
Use este, e não gerar_anagramas.py, para cortar palavras: a numeração dos desafios e o progresso salvo não mudam.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
fora = {p for l in (RAIZ / "scripts/retiradas.txt").read_text(encoding="utf-8").splitlines() if l[:1] != "#" for p in l.split()}
sairam = set()
for arq in (RAIZ / "public/dados/anagramas").glob("*.json"):
    desafios = json.loads(arq.read_text(encoding="utf-8"))
    for d in desafios:
        sairam |= fora & {p for w in d["r"] for p in w.split("/")}
        d["r"] = [w for w in ("/".join(p for p in e.split("/") if p not in fora) for e in d["r"]) if w]
    arq.write_text(json.dumps(desafios, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(sairam), "palavras retiradas")
