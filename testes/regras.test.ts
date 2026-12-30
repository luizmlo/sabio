import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avaliar, cabe, chave, desafioDoDia, juntar, lerProgresso, novoEstado } from '../src/jogo/regras.ts';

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
