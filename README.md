<p align="center">
  <a href="https://sa-bio.pages.dev"><img src="docs/capa.gif" width="100%" alt="Uma área desmatada volta a ser mata conforme as palavras são escritas: nascem embaúbas, guaimbês e bromélias, chegam uma borboleta-azul e uma saíra, e o dia vira noite"></a>
</p>

<h1 align="center">Sabio</h1>

<p align="center">
  Jogo de anagramas em português, com plantas e bichos de Santa Catarina.<br>
  <a href="https://sa-bio.pages.dev">sa-bio.pages.dev</a>
</p>

## Como se joga

<img src="docs/partida.gif" width="100%" alt="Uma partida inteira: as palavras entram sozinhas, as espécies aparecem na cena e a saíra-sete-cores volta quando a área é restaurada">

Cada desafio dá de 6 a 10 letras embaralhadas, e o objetivo é formar palavras com elas. Palavras certas entram sozinhas, sem Enter. A cena começa desmatada e se recompõe conforme você joga:

| Palavras | O que aparece |
|---|---|
| Comuns | Plantas |
| Raras | Insetos e caranguejos |
| Todas as comuns do desafio | Um bicho maior, como a coruja ou o guará |

São 2.000 desafios, e todo dia um de cada tamanho é o desafio do dia. Há também dicas e um modo de 5 minutos.

## Regiões

Cada desafio se passa em uma de quatro regiões. O céu muda com a hora do seu relógio.

<table>
  <tr>
    <td width="50%"><img src="docs/cena-restinga.png" width="100%" alt="Restinga de manhã, com butiás, pitangueiras, salsa-da-praia e uma maria-farinha"><br><b>Restinga</b>, de manhã. Vegetação de areia, logo atrás da praia.</td>
    <td width="50%"><img src="docs/cena-litoral.png" width="100%" alt="Litoral ao entardecer, com embaúbas, manacás, bromélias, orquídeas e uma saíra"><br><b>Litoral</b>, ao entardecer. Mata úmida das encostas da Serra do Mar.</td>
  </tr>
  <tr>
    <td><img src="docs/cena-serra.png" width="100%" alt="Serra à noite, com araucárias, xaxins, bracatingas e um papagaio-de-peito-roxo"><br><b>Serra</b>, à noite. Mata com araucárias do planalto.</td>
    <td><img src="docs/cena-manguezal.png" width="100%" alt="Manguezal de dia, com raízes em arco, caranguejos e um mão-pelada"><br><b>Manguezal</b>, de dia. Abre depois de cinco desafios completos.</td>
  </tr>
</table>

## Caderno de campo

<img src="docs/caderno.gif" width="100%" alt="O caderno de campo: as abas de cada região, a foto real do guará e as fichas do guará e do mão-pelada">

As espécies que aparecem na cena ficam registradas no caderno. São 44, todas reais. Cada ficha explica como reconhecer a espécie, com quais ela se confunde e quando procurar, e cita as fontes. Passar o mouse mostra uma foto da espécie, de cada parte, como folha, flor, bico ou pegada, e das espécies parecidas. O Diário registra a data e a palavra que trouxe cada uma.

As que você ainda não encontrou ficam em silhueta:

<p align="center"><img src="docs/quem-e.gif" width="640" alt="Dezesseis silhuetas que se revelam uma a uma, do tucano-de-bico-verde à coruja-buraqueira"></p>

## Desenhos

<img src="docs/closes.png" width="100%" alt="Closes em pixel art: araucária, coruja-buraqueira, maria-farinha, bugio-ruivo, borboleta-azul, guará, laélia e mão-pelada">

Em cima: araucária, coruja-buraqueira, maria-farinha e bugio-ruivo. Embaixo: borboleta-azul, guará, laélia e mão-pelada.

Além das 44 espécies, há 173 desenhos de partes usadas na identificação, como folhas, flores, bicos e pegadas. Todos são gerados por scripts em Python.

<details open>
<summary><b>Restinga</b>, 8 espécies</summary>
<br>
<img src="docs/prancha-restinga.png" width="100%" alt="Prancha da restinga: salsa-da-praia, butiá-da-praia, pitangueira, aroeira-vermelha, maria-farinha, mamangava-de-chão, coruja-buraqueira e lagartixa-da-praia, cada uma com suas partes">
</details>

<details open>
<summary><b>Manguezal</b>, 8 espécies</summary>
<br>
<img src="docs/prancha-manguezal.png" width="100%" alt="Prancha do manguezal: mangue-vermelho, mangue-branco, siriúba, algodoeiro-da-praia, chama-maré, caranguejo-uçá, guará e mão-pelada, cada um com suas partes">
</details>

<details>
<summary><b>Litoral</b>, 10 espécies</summary>
<br>
<img src="docs/prancha-litoral.png" width="100%" alt="Prancha do litoral: embaúba, manacá-da-serra, guaimbê, bromélia, laélia, palmito-juçara, saíra-sete-cores, tucano-de-bico-verde, tamanduá-mirim e bugio-ruivo, cada um com suas partes">
</details>

<details>
<summary><b>Serra</b>, 10 espécies</summary>
<br>
<img src="docs/prancha-serra.png" width="100%" alt="Prancha da serra: bracatinga, erva-mate, goiabeira-serrana, xaxim, imbuia, araucária, cutia, gralha-azul, quati e papagaio-de-peito-roxo, cada um com suas partes">
</details>

<details>
<summary><b>Miúdos da serra e do litoral</b>, 8 insetos</summary>
<br>
<img src="docs/prancha-miudos.png" width="100%" alt="Prancha dos insetos: borboleta-azul, jataí, formiga-da-embaúba, vaga-lume, donzelinha-das-bromélias, louva-a-deus, bicho-pau e cigarra, cada um com suas partes">
</details>

## No celular

<table>
  <tr>
    <td width="42%"><img src="docs/celular.gif" width="100%" alt="O jogo no celular: letras tocadas com o dedo, bracatingas nascendo e a ficha da goiabeira-serrana"></td>
    <td>
      No celular, as palavras são formadas tocando nas letras.<br><br>
      O progresso fica salvo no navegador. Para passar a outro aparelho, exporte em Progresso e importe lá.
    </td>
  </tr>
</table>

## Por dentro

Site estático em [Astro](https://astro.build) e TypeScript, sem servidor e sem banco de dados. Até os sons são sintetizados na hora, sem nenhum arquivo de áudio.

```sh
npm install
npm run dev      # desenvolvimento
npm test         # regras e conferência de todos os desafios
npm run build    # gera dist/
```

| Onde | O quê |
|---|---|
| `src/jogo/anagramas.ts`, `regras.ts` | A tela e as regras do jogo |
| `src/jogo/especies.ts` | As espécies e a progressão de cada área |
| `src/jogo/cena.ts`, `momento.ts` | A paisagem, a hora do dia e a estação |
| `src/jogo/caderno.ts`, `foto.ts` | O caderno de campo e as fotos |
| `src/jogo/som.ts`, `efeitos.ts` | Os sons e as folhinhas que voam |
| `src/dados/identificacao.json` | O guia de identificação, com as fontes |
| `src/dados/curadoria.json` | Palavras que a revisão tornou comuns ou raras |
| `public/dados/anagramas/` | Os 2.000 desafios prontos |

<details>
<summary><b>Gerar os desenhos, os desafios e as fotos de novo</b></summary>
<br>

- `scripts/desenhar_especies.py` e `scripts/desenhar_partes.py` desenham toda a pixel art (precisam de Pillow).
- `scripts/gerar_anagramas.py` monta os desafios. **Gerar de novo muda a numeração e invalida o progresso salvo.** As palavras de `scripts/bloqueio.txt` só são exigidas se a curadoria as tornar comuns.
- `scripts/gerar_significados.py` resume os verbetes do Wikcionário.
- `scripts/preparar_fotos.py PASTA_DE_CACHE` baixa, recorta e ajusta as cores das fotos (precisa de Pillow e NumPy). As listas ficam em `scripts/fotos.json`, `fotos-partes.json` e `fotos-parecidas.json`.

</details>

## Créditos

- **Palavras:** [PortiLexicon-UD](https://github.com/LuceleneL/PortiLexicon-UD), MIT, © 2023 Lucelene Lopes, e [fserb/pt-br](https://github.com/fserb/pt-br), MIT, © 2021 Fernando Serboncini. As licenças estão em [`licencas/`](licencas/).
- **Significados:** [Wikcionário](https://pt.wiktionary.org/), via [kaikki.org](https://kaikki.org/) e wiktextract. Os arquivos de `public/dados/significados/` são resumos desses verbetes, sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br).
- **Fotos:** iNaturalist, Wikimedia Commons e Flickr, sob a licença de cada autor (CC0, CC BY ou CC BY-SA), recortadas e com cores ajustadas. Autoria e licença de todas estão nos arquivos `fotos*.json` de [`src/dados`](src/dados) e na ficha de cada espécie. As que aparecem nesta página trazem o crédito na própria imagem.

<p align="center"><br><img src="public/especies/icone.png" width="51" alt=""></p>
