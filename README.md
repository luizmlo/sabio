# Sabetudo

Site estático de jogos em português. O primeiro jogo é o de anagramas.

    npm install
    npm run dev      # desenvolvimento
    npm test         # regras e conferência de todos os desafios
    npm run build    # gera dist/

- `src/jogo/`: regras (`regras.ts`), tela (`anagramas.ts`), espécies e progressão
  (`especies.ts`), cena em pixel art (`cena.ts`) e caderno de campo (`caderno.ts`).
- `public/especies/`: pixel arts originais, geradas por `scripts/desenhar_especies.py`.
- `public/dados/anagramas/`: desafios prontos, gerados por `scripts/gerar_anagramas.py`.
- `scripts/bloqueio.txt`: palavras que nunca são exigidas (continuam valendo como raras).

Gerar os desafios de novo muda a numeração e invalida o progresso salvo.

## Dados

- [PortiLexicon-UD](https://github.com/LuceleneL/PortiLexicon-UD), MIT, © 2023 Lucelene Lopes.
- [fserb/pt-br](https://github.com/fserb/pt-br), © 2021 Fernando Serboncini, MIT.

Os textos das licenças estão em `licencas/`.
