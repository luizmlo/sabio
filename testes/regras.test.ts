import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { avaliar, cabe, chave, desafioDoDia, juntar, lerProgresso, novoEstado } from '../src/jogo/regras.ts';

import { ESPECIES, GRUPOS, areaDe, metas, presentes, todas } from '../src/jogo/especies.ts';

const indice = JSON.parse(readFileSync('src/dados/anagramas.json', 'utf8'));
const d = { l: 'oarmocd', c: ['roça/roca', 'cordão'], r: ['açor'] };

test('avalia palavras sem exigir acento', () => {
  const e = novoEstado();
  assert.equal(avaliar('cordao', d, e, 4), 'comum');
  assert.equal(avaliar('ROÇA', d, e, 4), 'comum');
  assert.equal(avaliar('acor', d, e, 4), 'rara');
  assert.equal(avaliar('cor', d, e, 4), 'curta');
  assert.equal(avaliar('carro', d, e, 4), 'letras');
  assert.equal(avaliar('mocad', d, e, 4), 'desconhecida');
  assert.equal(avaliar('roca', d, { ...e, a: ['roca'] }, 4), 'repetida');
});

test('o desafio do dia vira à meia-noite de Brasília', () => {
  assert.equal(desafioDoDia(new Date('2026-12-31T02:59:00Z'), 400), 0);
  assert.equal(desafioDoDia(new Date('2026-12-31T03:00:00Z'), 400), 1);
  assert.equal(desafioDoDia(new Date('2028-02-03T12:00:00Z'), 400), 0);
});

test('importação recusa lixo e junta sem perder palavras', () => {
  assert.equal(lerProgresso('oi'), null);
  assert.equal(lerProgresso('{"jogo":"outro"}'), null);
  const p = lerProgresso('{"jogo":"anagramas","desafios":{"7-3":{"a":["roca",5,"<b>"]},"zz":{}}}')!;
  assert.deepEqual(Object.keys(p), ['7-3']);
  assert.deepEqual(p['7-3'].a, ['roca']);
  assert.deepEqual(juntar(p['7-3'], { ...novoEstado(), a: ['amor'] }).a, ['roca', 'amor']);
});

test('todos os desafios têm solução coerente', () => {
  for (const [n, { total, minimo }] of Object.entries<any>(indice.niveis)) {
    let vistos = 0;
    const letras = new Set<string>();
    for (let b = 0; b < total / indice.bloco; b++) {
      for (const x of JSON.parse(readFileSync(`public/dados/anagramas/${n}-${b}.json`, 'utf8'))) {
        vistos++;
        letras.add([...x.l].sort().join(''));
        assert.equal(x.l.length, Number(n));
        const todas = [...x.c, ...x.r].map(chave);
        assert.equal(new Set(todas).size, todas.length);
        assert.ok(todas.every((w) => w.length >= minimo && cabe(w, x.l)));
        assert.ok(x.c.some((w: string) => chave(w).length === Number(n)));
      }
    }
    assert.equal(vistos, total);
    assert.equal(letras.size, total);
  }
});

test('toda espécie tem arte, verbetes e lugar para ser achada', () => {
  assert.equal(new Set(ESPECIES.map((e) => e.id)).size, ESPECIES.length);
  for (const e of ESPECIES) {
    assert.ok(existsSync(`public/especies/${e.id}.png`), e.id);
    assert.ok(GRUPOS[e.ordem] && GRUPOS[e.familia], e.id);
  }
  const usados = new Set(ESPECIES.flatMap((e) => [e.ordem, e.familia]));
  assert.deepEqual(Object.keys(GRUPOS).filter((g) => !usados.has(g)), []);
  for (const n of [6, 7, 8, 9, 10]) {
    const vistas = new Set<string>();
    for (let i = 0; i < 24; i++) todas(presentes(areaDe(n, i), 10, 10, 10)).forEach((e) => vistas.add(e.id));
    assert.equal(vistas.size, ESPECIES.length, `nível ${n}`);
  }
});

test('a área se recupera aos poucos', () => {
  const a = areaDe(7, 0);
  assert.equal(todas(presentes(a, 0, 20, 0)).length, 0);
  assert.equal(presentes(a, 2, 20, 1).plantas.length, 1);
  assert.equal(presentes(a, 2, 20, 1).insetos.length, 1);
  assert.equal(presentes(a, 19, 20, 0).bichos.length, 0);
  assert.equal(presentes(a, 20, 20, 0).bichos.length, 1);
});

test('as metas mostradas batem com as espécies que voltam', () => {
  for (const total of [12, 20, 25, 57, 80]) for (let achadas = 0; achadas <= total; achadas++) {
    const a = areaDe(8, achadas), raras = achadas % 12;
    const lista = metas(a, achadas, total, raras);
    assert.deepEqual(lista.filter((m) => m.voltou).map((m) => m.especie.id), todas(presentes(a, achadas, total, raras)).map((e) => e.id));
    assert.ok(lista.every((m) => m.voltou === (m.faltam === 0) && m.andado >= 0 && m.andado <= 1));
  }
});

test('quase toda palavra comum tem significado', () => {
  let tem = 0, total = 0;
  const cache = new Map<string, Record<string, string[][]>>();
  for (let b = 0; b < 20; b++) for (const x of JSON.parse(readFileSync(`public/dados/anagramas/7-${b}.json`, 'utf8'))) for (const w of x.c) {
    const p = w.split('/')[0], g = chave(w).slice(0, 2);
    if (!cache.has(g)) cache.set(g, existsSync(`public/dados/significados/${g}.json`) ? JSON.parse(readFileSync(`public/dados/significados/${g}.json`, 'utf8')) : {});
    const ls = cache.get(g)![p];
    total++;
    if (ls) { tem++; assert.ok(ls.length <= 2 && ls.every(([, d]) => d.length > 2 && d.length <= 152), p); }
  }
  assert.ok(tem / total > 0.95, `${tem}/${total}`);
});

test('toda espécie tem guia de identificação com desenho de cada parte', () => {
  const guia = JSON.parse(readFileSync('src/dados/identificacao.json', 'utf8'));
  assert.deepEqual(Object.keys(guia).sort(), ESPECIES.map((e) => e.id).sort());
  for (const e of ESPECIES) {
    const g = guia[e.id];
    assert.ok(g.chave && g.partes.length >= 3 && g.parecidas.length && g.fontes.length, e.id);
    g.partes.forEach((_: unknown, i: number) => assert.ok(existsSync(`public/especies/partes/${e.id}-${i + 1}.png`) || (e.id === 'goiabeira-serrana' && i === 3), `${e.id} ${i + 1}`));
    for (const [, url] of g.fontes) assert.match(url, /^https?:/);
  }
});
