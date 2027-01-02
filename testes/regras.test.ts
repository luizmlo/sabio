import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { atualizar, avaliar, cabe, chave, completo, desafioDoDia, juntar, juntarDiario, lerDiario, lerProgresso, novoEstado } from '../src/jogo/regras.ts';

import { momento } from '../src/jogo/momento.ts';
import { ESPECIES, GRUPOS, abertas, areaDe, daRegiao, metas, presentes, sortearRegiao, todas } from '../src/jogo/especies.ts';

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
        assert.ok(todas.some((w) => w.length === Number(n)));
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
  for (const n of [6, 7, 8, 9, 10]) for (const restauradas of [0, 5]) {
    const vistas = new Set<string>();
    for (let i = 0; i < 80; i++) todas(presentes(areaDe(n, i, sortearRegiao(n, i, restauradas)), 10, 10, 10)).forEach((e) => vistas.add(e.id));
    const podem = new Set(abertas(restauradas).flatMap(daRegiao).map((e) => e.id));
    assert.deepEqual([...vistas].sort(), [...podem].sort(), `nível ${n}, ${restauradas} restauradas`);
  }
});

test('regiões novas não mudam as áreas já jogadas', () => {
  // divisão que valia antes: serra e litoral, alternadas
  for (const n of [6, 7, 8, 9, 10]) for (let i = 0; i < 400; i++) assert.equal(areaDe(n, i).regiao, (n + i) % 2 ? 'serra' : 'litoral');
  const a = areaDe(7, 3);
  assert.deepEqual([...a.plantas, ...a.insetos, a.bicho].map((e) => e.id), ['manaca-da-serra', 'guaimbe', 'laelia', 'palmito-jucara', 'donzelinha', 'cigarra', 'formiga-da-embauba', 'saira-sete-cores']);
  assert.deepEqual(abertas(4), ['litoral', 'serra', 'restinga']);
  assert.ok(abertas(5).includes('manguezal'));
  const texto = JSON.stringify({ jogo: 'anagramas', desafios: { '7-1': { a: ['roca'] }, '7-2': { a: ['amor'], r: 'restinga' }, '7-3': { a: [], r: 'lua' } } });
  const p = lerProgresso(texto)!;
  assert.deepEqual([p['7-1'].r, p['7-2'].r, p['7-3'].r], [undefined, 'restinga', undefined]);
  assert.equal(juntar(p['7-1'], p['7-2']).r, 'restinga');
});

test('o diário guarda a primeira vez e recusa lixo', () => {
  const d = lerDiario('{"diario":{"quati":["2026-12-30","roça","7-3"],"x":[1],"cutia":["ontem","a","7-1"]}}');
  assert.deepEqual(d, { quati: ['2026-12-30', 'roça', '7-3'] });
  assert.deepEqual(lerDiario('oi'), {});
  assert.equal(juntarDiario(d, { quati: ['2027-01-02', 'amor', '8-1'] }).quati[0], '2026-12-30');
  assert.equal(juntarDiario({ quati: ['2027-01-02', 'amor', '8-1'] }, d).quati[1], 'roça');
});

test('hora e estação seguem o relógio', () => {
  const m = (t: string) => momento(new Date(t));
  assert.equal(m('2026-12-30T12:00').noite, 0);
  assert.equal(m('2026-12-30T23:00').noite, 1);
  assert.equal(m('2026-12-30T03:00').noite, 1);
  assert.ok(m('2026-12-30T18:00').aurora === 1);
  assert.deepEqual(['2026-12-30', '2026-04-10', '2026-07-10', '2026-10-10'].map((d) => m(d + 'T12:00').estacao), ['verao', 'outono', 'inverno', 'primavera']);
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

test('toda foto de parte tem arquivo, parte correspondente e licença livre', () => {
  const guia = JSON.parse(readFileSync('src/dados/identificacao.json', 'utf8'));
  const fotos = JSON.parse(readFileSync('src/dados/fotos-partes.json', 'utf8'));
  for (const [chave, f] of Object.entries<Record<string, string>>(fotos)) {
    const [, id, n] = chave.match(/^(.+)-(\d)$/)!;
    assert.ok(guia[id]?.partes[+n - 1], chave);
    assert.ok(existsSync(`public/especies/fotos/partes/${chave}.webp`), chave);
    assert.match(f.licenca, /^(CC0|CC BY(-SA)? \d\.\d|Domínio público)/, chave);
    assert.ok(f.taxon && /^https:/.test(f.pagina) && /^https:/.test(f.termos) && (f.autor || /^(CC0|Dom)/.test(f.licenca)), chave);
  }
});

test('toda foto de parecida tem arquivo, legenda, parecida correspondente e licença livre', () => {
  const guia = JSON.parse(readFileSync('src/dados/identificacao.json', 'utf8'));
  const fotos = JSON.parse(readFileSync('src/dados/fotos-parecidas.json', 'utf8'));
  for (const [chave, f] of Object.entries<Record<string, string>>(fotos)) {
    const [, id, n] = chave.match(/^(.+)-(\d)[abc]$/)!;
    assert.ok(guia[id]?.parecidas[+n - 1], chave);
    assert.ok(existsSync(`public/especies/fotos/parecidas/${chave}.webp`), chave);
    assert.match(f.licenca, /^(CC0|CC BY(-SA)? \d\.\d|Domínio público)/, chave);
    assert.ok(f.legenda && f.taxon && /^https:/.test(f.pagina) && /^https:/.test(f.termos) && (f.autor || /^(CC0|Dom)/.test(f.licenca)), chave);
  }
  const sem = Object.keys(guia).flatMap((id) => guia[id].parecidas.map((_: unknown, i: number) => `${id}-${i + 1}`)).filter((c) => !fotos[`${c}a`]);
  assert.deepEqual(sem, ['bracatinga-3']); // nenhuma foto livre confiável da bracatinga-de-campo-mourão
});

const lista = (n: number, b: number) => JSON.parse(readFileSync(`public/dados/anagramas/${n}-${b}.json`, 'utf8'));
test('cada palavra tem a mesma classificação em todas as áreas', () => {
  const c = new Set<string>(), r = new Set<string>();
  for (const f of readdirSync('public/dados/anagramas')) for (const x of JSON.parse(readFileSync(`public/dados/anagramas/${f}`, 'utf8'))) {
    x.c.forEach((w: string) => c.add(chave(w)));
    x.r.forEach((w: string) => r.add(chave(w)));
  }
  assert.deepEqual([...c].filter((w) => r.has(w)), []);
  assert.ok(!c.has('girl') && !c.has('paloma') && c.has('mel') && c.has('nela') && c.has('blog') && c.has('internet'));
});

test('palavras retiradas não aparecem nas raras, e toda comum tem significado', () => {
  const fora = new Set(readFileSync('scripts/retiradas.txt', 'utf8').split('\n').filter((l) => l[0] !== '#').flatMap((l) => l.split(' ')).filter(Boolean));
  const sig: Record<string, unknown> = {};
  for (const f of readdirSync('public/dados/significados')) Object.assign(sig, JSON.parse(readFileSync(`public/dados/significados/${f}`, 'utf8')));
  assert.ok(fora.has('jira'));
  for (const f of readdirSync('public/dados/anagramas')) for (const x of JSON.parse(readFileSync(`public/dados/anagramas/${f}`, 'utf8'))) {
    for (const w of x.r) for (const p of w.split('/')) assert.ok(p && !fora.has(p), `${f} ${p}`);
    for (const w of x.c) assert.ok(sig[w.split('/')[0]], w);
  }
});

test('progresso de antes da curadoria não perde palavras, áreas nem espécies', () => {
  const cur = JSON.parse(readFileSync('src/dados/curadoria.json', 'utf8'));
  for (const n of [6, 7, 8, 9, 10]) lista(n, 0).forEach((d: any, i: number) => {
    const antiga = (parte: string[]) => parte.map(chave);
    // tudo o que era exigido, do jeito que ficava salvo: sem as que subiram, com as que desceram
    const a = antiga(d.c).filter((w) => !cur.comuns.includes(w)).concat(antiga(d.r).filter((w) => cur.raras.includes(w)));
    const ler = (e: object, extra = {}) => lerProgresso(JSON.stringify({ jogo: 'anagramas', ...extra, desafios: { [`${n}-${i}`]: e } }))![`${n}-${i}`];
    const novo = atualizar(d, ler({ a, x: [] }));
    assert.equal(completo(d, novo), true, `${n}-${i}`);
    assert.ok(!novo.v && antiga(d.c).every((w) => novo.a.includes(w)));
    const depois = ler({ a: antiga(d.c).slice(0, 3), x: [] }, { lista: 2 });
    assert.equal(atualizar(d, depois).a.length, 3); // progresso novo não ganha nada
  });
  const e = lerProgresso('{"jogo":"anagramas","desafios":{"6-1":{"a":["gato","girl"],"x":["aios","nela"]}}}')!['6-1'];
  assert.deepEqual([e.a, e.x], [['gato', 'nela'], ['aios', 'nela', 'girl']]);
});
