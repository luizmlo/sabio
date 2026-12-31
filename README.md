# Sabio

saBIO, de sábio e de biologia: um jogo de anagramas em que cada palavra ajuda a
restaurar um pedaço da Mata Atlântica catarinense.

    npm install
    npm run dev      # desenvolvimento
    npm test         # regras e conferência de todos os desafios
    npm run build    # gera dist/

- `src/jogo/`: regras (`regras.ts`), tela (`anagramas.ts`), espécies e progressão
  (`especies.ts`), cena em pixel art (`cena.ts`) e caderno de campo (`caderno.ts`).
- `src/jogo/som.ts` e `efeitos.ts`: sons sintetizados no navegador (sem arquivos de áudio) e
  as folhinhas que voam pela tela.
- `public/especies/`: pixel arts originais, geradas por `scripts/desenhar_especies.py`.
- `src/dados/identificacao.json`: guia de identificação de cada espécie, com as fontes; os
  desenhos das partes saem de `scripts/desenhar_partes.py`.
- `public/dados/anagramas/`: desafios prontos, gerados por `scripts/gerar_anagramas.py`.
- `scripts/bloqueio.txt`: palavras que nunca são exigidas (continuam valendo como raras).

Gerar os desafios de novo muda a numeração e invalida o progresso salvo.

## Dados

- [PortiLexicon-UD](https://github.com/LuceleneL/PortiLexicon-UD), MIT, © 2023 Lucelene Lopes.
- [fserb/pt-br](https://github.com/fserb/pt-br), © 2021 Fernando Serboncini, MIT.

- Significados: [Wikcionário](https://pt.wiktionary.org/), extraído por
  [kaikki.org](https://kaikki.org/) / wiktextract. Os arquivos de `public/dados/significados/`
  são resumos desses verbetes e seguem a licença
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br). São gerados por
  `scripts/gerar_significados.py`.

Os textos das outras licenças estão em `licencas/`.

## Fotos das espécies

A lista, com autoria e licença, fica em `scripts/fotos.json`. `python3 scripts/preparar_fotos.py PASTA_DE_CACHE` (precisa de Pillow e NumPy) baixa, recorta e ajusta as cores, e gera `public/especies/fotos/` e `src/dados/fotos.json`. As fotos seguem a licença de cada autor (CC0, CC BY ou CC BY-SA).
