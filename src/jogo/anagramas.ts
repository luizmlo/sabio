import indice from '../dados/anagramas.json';
import {
  atualizar, avaliar, chave, completo, desafioDoDia, embaralhar, escreverProgresso, juntar, juntarDiario, lerDiario, lerProgresso, novoEstado, semAcento,
  type Desafio, type Estado, type Regiao,
} from './regras';
import { ABRE_COM, areaDe, ESPECIES, metas, porId, sortearRegiao, presentes, todas, type Especie } from './especies';
import { criarCena } from './cena';
import { criarCaderno } from './caderno';
import { criarBalao } from './significado';
import { alternarSom, somLigado, tocar } from './som';
import { chover, estourar, voar } from './efeitos';

const CHAVE = 'sabio:anagramas';
const CHAVE_ANTIGA = 'sabetudo:anagramas'; // nome anterior do site
/** Só um freio contra a tentação: qualquer pessoa pode ler isto no código do site. */
const SENHA = 'popota';
const DURACAO = 5 * 60_000;
const niveis = indice.niveis as Record<string, { total: number; minimo: number }>;
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const base = document.body.dataset.base!.replace(/\/?$/, '/');

let salvos: Record<string, Estado> = carregar();
let diario = lerDiario(guardado());
let nivel = 7;
let numero = 0;
let desafio: Desafio | null = null;
let fichas: { letra: string; usada: boolean }[] = [];
let escrita: number[] = []; // posições das fichas, na ordem digitada
let horas: number[] = []; // quando cada letra da mesa entrou
let marca = 0; // tamanho da palavra recusada no Enter que continua na mesa
let chaves: string[] = []; // todas as palavras do desafio, sem acento
let raras = new Set<string>();
let recente = '';
let pedido = 0;
let limpaAviso = 0;
/** Pausa antes de responder a uma rara ou repetida; com o mouse, cada letra demora mais. */
const PAUSA = { teclado: 700, mouse: 1500 };
let espera = 0;
let pousou = -1; // ficha que acabou de entrar na palavra, para animar só ela
let embalo = 0, ultimoAcerto = 0; // acertos seguidos sobem o tom
/** Resposta já dada à palavra da mesa. A aceita sai sozinha depois da pausa; a repetida e a recusada ficam. */
let situacao: '' | 'aceita' | 'repetida' | 'recusada' = '';

const id = () => `${nivel}-${numero}`;
const estado = () => salvos[id()] ?? novoEstado();
/** Achar todas as comuns não encerra: dá para seguir atrás das raras. */
const encerrado = () => !desafio || estado().f === 1;
const tudoAchado = () => !!desafio && completo(desafio, estado());

function guardado() {
  try { return localStorage.getItem(CHAVE) ?? localStorage.getItem(CHAVE_ANTIGA) ?? ''; } catch { return ''; }
}
function carregar() { return lerProgresso(guardado()) ?? {}; }
/** A área de um desafio. A região fica gravada na primeira jogada; antes disso, depende das regiões abertas. */
function areaEm(n: number, num: number) {
  const e = salvos[`${n}-${num}`];
  return areaDe(n, num, e ? e.r : sortearRegiao(n, num, completos.size));
}
const emTexto = () => escreverProgresso(salvos, diario);

function salvar(e?: Estado) {
  // Relê antes de gravar para não apagar o que outra aba salvou.
  const disco = carregar();
  for (const [k, v] of Object.entries(disco)) salvos[k] = salvos[k] ? juntar(salvos[k], v) : v;
  diario = juntarDiario(diario, lerDiario(guardado()));
  if (e) salvos[id()] = salvos[id()] ? e : { ...e, r: areaEm(nivel, numero).regiao };
  try { localStorage.setItem(CHAVE, emTexto()); }
  catch { avisar('Não foi possível salvar o progresso neste navegador.', 'erro'); }
}

let avisoPreso = false; // fica até a palavra da mesa mudar
function avisar(texto: string, tipo = '', preso = false) {
  avisoPreso = preso;
  const a = el('aviso');
  a.textContent = texto;
  a.className = tipo;
  clearTimeout(limpaAviso);
  if (texto && !preso && !encerrado()) limpaAviso = window.setTimeout(() => (a.textContent = ''), 3500);
}

// ---------- abrir desafio ----------
async function abrir(n: number, num: number) {
  const meu = ++pedido;
  cancelarEspera();
  nivel = n; numero = num; desafio = null; escrita = []; horas = []; marca = 0; fichas = []; chaves = []; raras.clear(); recente = '';
  mostrarDescoberta(null);
  avisar('');
  history.replaceState(null, '', `#${n}-${num + 1}`);
  desenhar();
  try {
    const r = await fetch(`${base}dados/anagramas/${n}-${Math.floor(num / indice.bloco)}.json`);
    if (!r.ok) throw new Error(String(r.status));
    const bloco: Desafio[] = await r.json();
    if (meu !== pedido) return;
    desafio = bloco[num % indice.bloco];
  } catch {
    if (meu === pedido) avisar('O desafio não carregou. Confira a conexão e recarregue a página.', 'erro');
    return;
  }
  if (salvos[id()]?.v) { salvos[id()] = atualizar(desafio, salvos[id()]); salvar(); }
  raras = new Set(desafio.r.map(chave));
  chaves = [...desafio.c.map(chave), ...raras];
  fichas = [...desafio.l].map((letra) => ({ letra, usada: false }));
  desenhar();
  verificarTempo();
}

function abrirOutro() {
  const { total } = niveis[nivel];
  let livres = [...Array(total).keys()].filter((i) => i !== numero && !salvos[`${nivel}-${i}`]);
  // Enquanto a coleção não está completa, prefere áreas onde ainda há o que descobrir.
  const ineditas = livres.filter((i) => {
    const a = areaEm(nivel, i);
    return [...a.plantas, ...a.insetos, a.bicho].some((s) => !encontros.has(s.id));
  });
  if (ineditas.length) livres = ineditas;
  const opcoes = livres.length ? livres : [...Array(total).keys()].filter((i) => i !== numero);
  abrir(nivel, opcoes[Math.floor(Math.random() * opcoes.length)]);
}

function lerEndereco(): [number, number] | null {
  const m = location.hash.match(/^#(\d+)-(\d+)$/);
  if (!m || !niveis[m[1]]) return null;
  const num = Number(m[2]) - 1;
  return num >= 0 && num < niveis[m[1]].total ? [Number(m[1]), num] : null;
}

// ---------- jogar ----------
const escritaAtual = () => escrita.map((i) => fichas[i].letra).join('');
/** Existe alguma palavra que começa assim? */
const leva = (comeco: string) => chaves.some((p) => p.startsWith(comeco));
/** Já é uma palavra pronta: achada antes ou rara que ainda vai contar. */
const pronta = (p: string) => { const e = estado(); return e.a.includes(p) || e.x.includes(p) || raras.has(p); };
/** Onde a mesa pode ser dividida: depois de cada palavra pronta ou recusada. */
function cortes(): number[] {
  const p = escritaAtual();
  return escrita.map((_, i) => i + 1).filter((t) => t === marca || pronta(p.slice(0, t)));
}
function cancelarEspera() {
  clearTimeout(espera);
  espera = 0;
  situacao = '';
}
/** Quem parou de digitar recebe a resposta. A rara conta e sai da mesa; a repetida fica, para poder crescer. */
function pausou() {
  const palavra = escritaAtual();
  cancelarEspera();
  if (!desafio || encerrado()) return;
  if (avaliar(palavra, desafio, estado(), niveis[nivel].minimo) === 'rara') {
    if (!registrar(palavra, 'rara')) return;
    situacao = 'aceita';
    espera = window.setTimeout(limpar, PAUSA.teclado);
  }
  else {
    situacao = 'repetida';
    avisar(`Você já achou “${palavra}”.`, 'erro', true);
    tocar('repetida');
  }
  desenharMesa();
}
/** Tira da mesa as primeiras letras; o que sobra é o começo da próxima palavra. */
function soltar(quantas: number) {
  cancelarEspera();
  for (const i of escrita.slice(0, quantas)) fichas[i].usada = false;
  escrita = escrita.slice(quantas);
  horas = horas.slice(quantas);
  marca = 0;
}
/** Recebe uma letra do teclado ou, com `qual`, a ficha clicada. */
function jogar(letra: string, qual?: number) {
  if (!desafio || encerrado()) return;
  const livre = () => (qual !== undefined && !fichas[qual].usada ? qual : fichas.findIndex((f) => !f.usada && f.letra === letra));
  const atual = escritaAtual();
  const presa = qual !== undefined && fichas[qual].usada ? escrita.indexOf(qual) : -1; // só volta com o corte depois dela
  if (presa >= 0 || livre() < 0 || !leva(atual + letra)) {
    // A letra não continua o que está na mesa: vê onde a palavra anterior acabou.
    const possiveis = cortes().filter((t) => t > presa);
    const agora = Date.now();
    const pausa = (t: number) => (t === marca ? Infinity : (horas[t] ?? agora) - horas[t - 1]);
    const bons = possiveis.filter((t) => leva(atual.slice(t) + letra)).sort((a, b) => pausa(b) - pausa(a) || b - a);
    const corte = bons[0] ?? possiveis.filter((t) => presa >= 0 || t === atual.length).pop();
    if (corte) {
      const anterior = atual.slice(0, corte);
      if (avaliar(anterior, desafio, estado(), niveis[nivel].minimo) === 'rara') registrar(anterior, 'rara');
      if (encerrado()) return;
      soltar(corte);
    }
  }
  const i = livre();
  if (i < 0) { desenharMesa(); tocar('nada'); return sacudir(el('letras')); }
  usar(i, qual === undefined ? PAUSA.teclado : PAUSA.mouse);
}
function usar(i: number, pausa: number) {
  if (!desafio) return;
  cancelarEspera();
  if (avisoPreso) avisar('');
  fichas[i].usada = true;
  escrita.push(i);
  horas.push(Date.now());
  pousou = escrita.length - 1;
  tocar('tecla', 0, pousou);
  // Comuns entram na hora. Raras e repetidas esperam a pausa, porque
  // muitas aparecem no meio de outra palavra que ainda está sendo digitada.
  const palavra = escritaAtual();
  const r = avaliar(palavra, desafio, estado(), niveis[nivel].minimo);
  if (r === 'comum' && registrar(palavra, r)) {
    situacao = 'aceita';
    espera = window.setTimeout(limpar, pausa); // sai sozinha se ninguém a continuar (casa, casal)
  }
  if (r === 'rara' || r === 'repetida') espera = window.setTimeout(pausou, pausa);
  desenharMesa();
  pousou = -1;
}
/** Tira uma letra da palavra; sem posição, a última. */
function apagar(pos = escrita.length - 1) {
  cancelarEspera();
  if (avisoPreso) avisar('');
  const [i] = escrita.splice(pos, 1);
  horas.splice(pos, 1);
  if (pos < marca) marca = 0;
  if (i !== undefined) { fichas[i].usada = false; tocar('apagar', 0, pos); }
  desenharMesa();
}
function limpar() {
  if (avisoPreso) avisar('');
  soltar(escrita.length);
  desenharMesa();
}
function misturar() {
  if (!desafio) return;
  const atuais = escrita.map((i) => fichas[i]);
  fichas = embaralhar(fichas);
  escrita = atuais.map((f) => fichas.indexOf(f));
  desenharMesa();
  tocar('embaralhar');
  reanimar(el('letras'), 'mexe');
}
/** Conta uma palavra válida. Devolve false se o tempo acabou antes. */
function registrar(palavra: string, r: 'comum' | 'rara'): boolean {
  verificarTempo();
  if (!desafio || encerrado()) return false;
  const e = estado();
  const lista = r === 'comum' ? desafio.c : desafio.r;
  const bonita = lista.find((w) => chave(w) === palavra)!.split('/').join(' ou ');
  recente = palavra;
  salvar(r === 'comum' ? { ...e, a: [...e.a, palavra] } : { ...e, x: [...e.x, palavra] });
  desenhar();
  // só a parte da mesa onde há letras
  const letras = el('palavra'), ini = (letras.firstElementChild ?? letras).getBoundingClientRect(), fimLetras = (letras.lastElementChild ?? letras).getBoundingClientRect();
  const origem = new DOMRect(ini.left, ini.top, fimLetras.right - ini.left, ini.height);
  const agora = Date.now();
  embalo = agora - ultimoAcerto < 12_000 ? embalo + 1 : 0;
  ultimoAcerto = agora;
  reanimar(el('contagem'), 'sobe');
  const ineditas = anotar(id(), todas(vivosEm(desafio, estado(), nivel, numero)), true);
  if (ineditas.length) {
    const hoje = new Date(), dia = [hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()].map((v) => String(v).padStart(2, '0')).join('-');
    for (const s of ineditas) diario[s.id] ??= [dia, bonita, id()];
    salvar();
  }
  // `abriu` espera a janela da área restaurada; uma rara logo em seguida não pode apagá-lo
  if (tudoAchado() && !completos.has(id())) {
    completos.add(id());
    if (completos.size === ABRE_COM.manguezal) abriu = 'manguezal';
  }
  desenharArea();
  if (ineditas.length) mostrarDescoberta(ineditas[ineditas.length - 1]);
  if (r === 'comum' && tudoAchado()) {
    avisar(`Área restaurada! Quem voltou: ${areaEm(nivel, numero).bicho.nome.toLowerCase()}.`, 'total');
    setTimeout(celebrar, 1100, id());
  }
  else if (palavra.length === nivel) avisar(`${bonita}: você usou todas as letras!`, 'total');
  else avisar(r === 'rara' ? `${bonita}: palavra rara` : bonita, r);
  mostrarNova();
  const inteira = palavra.length === nivel, fim = r === 'comum' && tudoAchado();
  if (fim) tocar('restaurada', 0.08);
  else if (inteira) tocar('inteira', 0.05);
  else if (r === 'rara') tocar('rara', 0.05);
  else tocar('acerto', 0.05, palavra.length, embalo);
  estourar(origem, r === 'rara' ? ['petala', 'brilho'] : inteira ? ['folha', 'brilho'] : ['folha'], inteira ? 22 : 9, inteira ? 1.4 : 1);
  const destino = document.querySelector(r === 'rara' ? `#raras [data-palavra="${palavra}"]` : '.nova');
  if (destino) voar(origem, destino.getBoundingClientRect(), r === 'rara' ? 'petala' : 'folha');
  const chegou = document.querySelector('.meta.chegou');
  if (chegou) estourar(chegou.getBoundingClientRect(), ['brilho', r === 'rara' ? 'petala' : 'folha'], 12);
  if (ineditas.length && !fim) tocar('descoberta', 0.4, ineditas[ineditas.length - 1].tipo);
  return true;
}
function enviar() {
  if (!desafio || encerrado() || !escrita.length) return;
  if (situacao) return limpar(); // a resposta já foi dada: Enter abre espaço para a próxima
  const minimo = niveis[nivel].minimo;
  const palavra = escritaAtual();
  const r = avaliar(palavra, desafio, estado(), minimo);
  if (r === 'comum' || r === 'rara') {
    registrar(palavra, r);
    limpar();
    return;
  }
  // depois de uma recusa, as letras seguintes podem ser já a próxima palavra
  if (r === 'desconhecida' && marca && marca < escrita.length
    && ['comum', 'rara', 'repetida'].includes(avaliar(palavra.slice(marca), desafio, estado(), minimo))) {
    soltar(marca);
    return enviar();
  }
  const textos = {
    repetida: `Você já achou “${palavra}”.`,
    curta: `“${palavra}” é curta: use pelo menos ${minimo} letras.`,
    letras: 'Essas letras não estão no desafio.',
    desconhecida: `“${palavra}” não está no dicionário.`,
  };
  cancelarEspera();
  situacao = r === 'repetida' ? 'repetida' : 'recusada';
  marca = escrita.length;
  avisar(textos[r], 'erro', true);
  tocar(r === 'repetida' ? 'repetida' : 'erro');
  desenharMesa();
  sacudir(el('palavra'));
}
/** Recomeça uma animação de CSS mesmo que ela ainda esteja rodando. */
function reanimar(alvo: HTMLElement, classe: string) {
  alvo.classList.remove('sacode', 'mexe', 'sobe');
  void alvo.offsetWidth;
  alvo.classList.add(classe);
}
const sacudir = (alvo: HTMLElement) => reanimar(alvo, 'sacode');
/** Leva a lista até a palavra nova. No celular a lista fica embaixo da mesa, e rolar tiraria as letras da tela. */
function mostrarNova() {
  if (matchMedia('(min-width: 861px)').matches) document.querySelector('.nova')?.scrollIntoView({ block: 'nearest' });
}
function dica() {
  if (!desafio || encerrado()) return;
  const e = estado();
  const faltam = desafio.c.map(chave).filter((p) => !e.a.includes(p) && (e.d[p] ?? 0) < p.length - 1);
  if (!faltam.length) return avisar('Não há mais dicas para as palavras que faltam.');
  const menos = Math.min(...faltam.map((p) => e.d[p] ?? 0));
  const p = embaralhar(faltam.filter((q) => (e.d[q] ?? 0) === menos))[0];
  recente = p;
  salvar({ ...e, d: { ...e.d, [p]: menos + 1 } });
  desenhar();
  mostrarNova();
  tocar('dica');
  const casa = document.querySelector('.nova');
  if (casa) estourar(casa.getBoundingClientRect(), ['gota'], 7, 0.6);
}
function encerrar(motivo: string) {
  if (!desafio || encerrado()) return;
  salvar({ ...estado(), f: 1 });
  limpar();
  desenhar();
  avisar(motivo);
  tocar('fim');
}

// ---------- tempo ----------
function verificarTempo() {
  const { t } = estado();
  if (!t || encerrado() || tudoAchado()) return;
  if (Date.now() >= t) encerrar('Acabou o tempo. Veja as que faltaram.');
  else {
    desenharTitulo();
    const s = Math.ceil((t - Date.now()) / 1000);
    if (s <= 10 && s !== segundo) tocar('segundo');
    segundo = s;
  }
}
let segundo = 0;
setInterval(verificarTempo, 500);

// ---------- desenhar ----------
function ficha(letra: string, rotulo: string, aoClicar: () => void, usada = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ficha';
  b.textContent = letra;
  b.disabled = usada;
  b.setAttribute('aria-label', rotulo);
  b.addEventListener('click', aoClicar);
  return b;
}
function desenharMesa() {
  document.body.style.setProperty('--n', String(nivel));
  for (const s of ['aceita', 'repetida', 'recusada']) el('palavra').classList.toggle(s, situacao === s);
  el('letras').classList.remove('mexe');
  // com uma palavra pronta na mesa, as letras dela já servem para começar a próxima
  const corte = encerrado() ? 0 : Math.max(0, ...cortes());
  el('letras').replaceChildren(...fichas.map((f, i) => {
    const volta = f.usada && escrita.indexOf(i) < corte;
    const b = ficha(f.letra, volta ? `Letra ${f.letra}, começa outra palavra` : `Letra ${f.letra}`, () => jogar(f.letra, i), f.usada && !volta);
    b.classList.toggle('volta', volta);
    return b;
  }));
  // convite só para quem ainda não achou nada
  el('palavra').dataset.convite = desafio && !encerrado() && !estado().a.length && !estado().x.length ? 'Forme palavras com as letras abaixo' : '';
  el('palavra').replaceChildren(...escrita.map((i, pos) => ficha(fichas[i].letra, `Tirar ${fichas[i].letra}`, () => apagar(pos))));
  for (const caixa of [el('letras'), el('palavra')]) [...caixa.children].forEach((f, i) => (f as HTMLElement).style.setProperty('--i', String(i)));
  if (pousou >= 0) el('palavra').children[pousou]?.classList.add('pousa');
}
function desenharTitulo() {
  const { t } = estado();
  const hoje = numero === desafioDoDia(new Date(), niveis[nivel].total);
  let texto = `${hoje ? 'Desafio do dia' : `Desafio ${numero + 1}`}, ${LOCAL[areaEm(nivel, numero).regiao]}`;
  if (t && !encerrado() && !tudoAchado()) {
    const s = Math.max(0, Math.ceil((t - Date.now()) / 1000));
    texto += `, ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  if (el('titulo').textContent !== texto) el('titulo').textContent = texto;
}
const esconderBalao = criarBalao(el('balao'), document.querySelector<HTMLElement>('.lista')!, base);
function significado(entrada: string, classe: string, tipo: 'comum' | 'rara') {
  const span = document.createElement('span');
  span.className = classe;
  span.dataset.palavra = chave(entrada);
  entrada.split('/').forEach((forma, i) => {
    if (i) span.append(' ');
    const a = document.createElement('a');
    a.textContent = forma;
    a.dataset.tipo = tipo;
    a.href = `https://www.dicio.com.br/${semAcento(forma)}/`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    span.append(a);
  });
  return span;
}
// ---------- floresta ----------
const cena = criarCena(el<HTMLCanvasElement>('cena'), base);
const LOCAL = { serra: 'na serra', litoral: 'no litoral', restinga: 'na restinga', manguezal: 'no manguezal' };
const completos = new Set<string>();
let abriu: Regiao | null = null; // região que a última área restaurada abriu
/** espécie -> áreas (desafios) em que ela já apareceu */
const encontros = new Map<string, Set<string>>();
/** descobertas cuja ficha ainda não foi aberta */
const novas = new Set<string>();
const abrirCaderno = criarCaderno(el<HTMLDialogElement>('dlg-caderno'), el('caderno'), el('barra-caderno'), base, () => encontros, novas, () => diario, () => completos.size);

const vivosEm = (d: Desafio, e: Estado, n: number, num: number) =>
  presentes(areaEm(n, num), e.a.length, d.c.length, e.x.length);
/** Anota no caderno as espécies de uma área e devolve as inéditas. */
function anotar(k: string, especies: Especie[], aoVivo = false): Especie[] {
  return especies.filter((s) => {
    const inedita = !encontros.has(s.id);
    if (inedita && aoVivo) novas.add(s.id);
    encontros.set(s.id, (encontros.get(s.id) ?? new Set()).add(k));
    return inedita;
  });
}
function mostrarDescoberta(s: Especie | null) {
  const b = el('descoberta');
  b.hidden = !s;
  if (!s) return;
  const im = document.createElement('img');
  im.src = `${base}especies/${s.id}.png`;
  im.alt = '';
  im.className = s.tipo;
  const texto = document.createElement('span');
  const nome = document.createElement('strong');
  nome.textContent = s.nome;
  texto.append('Espécie nova', nome, 'Ver ficha');
  b.replaceChildren(im, texto);
  b.dataset.especie = s.id;
  b.style.animation = 'none'; // reinicia a entrada quando vem outra em seguida
  void b.offsetWidth;
  b.style.animation = '';
}
const contagem = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const andou = new Map<string, number>();
let voltaram = ''; // área e espécies já mostradas, para animar só as que acabaram de voltar
function desenharArea() {
  el('colecao').textContent = `${encontros.size}/${ESPECIES.length}`;
  el('abrir-caderno').classList.toggle('tem-nova', novas.size > 0);
  el('area').hidden = !desafio;
  if (!desafio) return;
  const e = estado();
  const lista = metas(areaEm(nivel, numero), e.a.length, desafio.c.length, e.x.length);
  const antes = voltaram.split(' ');
  el('metas').replaceChildren(...lista.map((m) => {
    const { especie: s } = m;
    const conhecida = encontros.has(s.id);
    const oque = s.tipo === 'inseto' ? contagem(m.faltam, 'rara', 'raras') : contagem(m.faltam, 'palavra', 'palavras');
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `meta ${s.tipo}${m.voltou ? ' voltou' : ''}`;
    if (m.voltou && antes[0] === id() && !antes.includes(s.id)) b.classList.add('chegou');
    const rotulo = `${conhecida ? s.nome : 'Espécie não descoberta'}${m.voltou ? ', já voltou' : `, falta: ${oque}`}`;
    b.title = rotulo;
    b.setAttribute('aria-label', rotulo);
    const im = document.createElement('img');
    im.src = `${base}especies/${s.id}.png`;
    im.alt = '';
    if (!conhecida) im.className = 'sombra';
    const barra = document.createElement('i');
    // parte de onde estava, para a barrinha crescer à vista
    barra.style.setProperty('--andado', String(antes[0] === id() ? andou.get(s.id) ?? 0 : m.andado));
    requestAnimationFrame(() => requestAnimationFrame(() => barra.style.setProperty('--andado', String(m.andado))));
    andou.set(s.id, m.andado);
    b.append(im, barra);
    b.addEventListener('click', () => { abrirCaderno(s.id); desenharArea(); });
    li.append(b);
    return li;
  }));
  voltaram = [id(), ...lista.filter((m) => m.voltou).map((m) => m.especie.id)].join(' ');

  const falta = (tipo: Especie['tipo']) => lista.find((m) => m.especie.tipo === tipo && !m.voltou);
  const planta = falta('planta'), inseto = falta('inseto'), bicho = falta('bicho');
  const frases: string[] = [];
  if (planta) frases.push(`Próxima planta com mais ${contagem(planta.faltam, 'palavra', 'palavras')}.`);
  else if (bicho) frases.push(`Um bicho maior volta com mais ${contagem(bicho.faltam, 'palavra', 'palavras')}.`);
  if (inseto) frases.push(`Próximo bichinho com mais ${contagem(inseto.faltam, 'rara', 'raras')}.`);
  el('proxima').textContent = encerrado() ? 'Este desafio terminou. Siga para a próxima área.'
    : frases.join(' ') || 'Todas as espécies desta área voltaram.';
}
function celebrar(k: string) {
  if (!desafio || k !== id() || !tudoAchado()) return;
  // não interrompe quem está digitando nem quem abriu outra janela
  const digitando = escrita.length > 0 && (!situacao || Date.now() - horas[horas.length - 1] < 900);
  if (digitando || document.querySelector('dialog[open]')) { setTimeout(celebrar, 900, k); return; }
  limpar();
  const { bicho, regiao } = areaEm(nivel, numero);
  const moldura = document.createElement('div');
  moldura.className = `moldura ${regiao}`;
  const im = document.createElement('img');
  im.className = `arte ${bicho.tipo}`;
  im.src = `${base}especies/${bicho.id}.png`;
  im.alt = '';
  moldura.append(im);
  const p = document.createElement('p');
  const nome = document.createElement('strong');
  nome.textContent = bicho.nome;
  p.append('Você devolveu mais um pedaço de natureza ', { serra: 'à serra', litoral: 'ao litoral', restinga: 'à restinga', manguezal: 'ao manguezal' }[regiao], '. Quem voltou para morar: ', nome, '.');
  const q = document.createElement('p');
  q.textContent = `Seu caderno tem ${encontros.size} de ${ESPECIES.length} espécies.`;
  const falta = ABRE_COM.manguezal! - completos.size;
  if (falta > 0) q.append(` Mais ${contagem(falta, 'área restaurada abre', 'áreas restauradas abrem')} o manguezal.`);
  el('restaurada').replaceChildren(moldura, p, q);
  if (abriu) {
    const r = document.createElement('p');
    r.className = 'abriu';
    r.append(Object.assign(document.createElement('strong'), { textContent: 'O manguezal abriu!' }), ' As próximas áreas podem ser na lama entre o rio e o mar, com caranguejos e guarás.');
    el('restaurada').append(r);
    tocar('descoberta', 0.5, 'bicho');
    abriu = null;
  }
  esconderBalao();
  el<HTMLDialogElement>('dlg-restaurada').showModal();
  chover();
}
function desenharCena() {
  if (!desafio) return cena.pintar(null);
  const area = areaEm(nivel, numero);
  const vivos = vivosEm(desafio, estado(), nivel, numero);
  cena.pintar(area, vivos, nivel * 7 + numero);
  const nomes = todas(vivos).map((s) => s.nome.toLowerCase());
  el('cena').setAttribute('aria-label', `Área ${LOCAL[area.regiao]}, ${Math.round(vivos.parte * 100)}% restaurada. ` +
    (nomes.length ? `Já voltaram: ${nomes.join(', ')}.` : 'Ainda não há espécies aqui.'));
}
function desenharLista() {
  esconderBalao();
  const e = estado();
  const fim = encerrado();
  el('contagem').textContent = desafio ? `${e.a.length} de ${desafio.c.length} palavras` : '';
  if (!desafio) { el('grupos').replaceChildren(); el('raras').replaceChildren(); return; }

  const porTamanho = new Map<number, string[]>();
  for (const w of desafio.c) {
    const t = chave(w).length;
    porTamanho.set(t, [...(porTamanho.get(t) ?? []), w]);
  }
  el('grupos').replaceChildren(...[...porTamanho].map(([t, palavras]) => {
    const grupo = document.createElement('section');
    const h = document.createElement('h2');
    const achadas = palavras.filter((w) => e.a.includes(chave(w))).length;
    h.textContent = `${t} letras`;
    const conta = document.createElement('span');
    conta.textContent = `${achadas}/${palavras.length}`;
    h.append(conta);
    const ul = document.createElement('ul');
    if (t === nivel) ul.className = 'todas';
    for (const w of palavras) {
      const k = chave(w);
      const li = document.createElement('li');
      if (k === recente) li.className = 'nova';
      if (e.a.includes(k)) li.append(significado(w, 'achada', 'comum'));
      else if (fim) li.append(significado(w, 'perdida', 'comum'));
      else {
        const dadas = e.d[k] ?? 0;
        const casas = document.createElement('span');
        casas.className = 'casas';
        casas.setAttribute('role', 'img');
        casas.setAttribute('aria-label', dadas ? `Falta, começa com ${k.slice(0, dadas)}` : 'Falta');
        for (let i = 0; i < t; i++) {
          const c = document.createElement('i');
          c.textContent = i < dadas ? k[i] : '';
          casas.append(c);
        }
        li.append(casas);
      }
      ul.append(li);
    }
    grupo.append(h, ul);
    return grupo;
  }));

  const h = document.createElement('h2');
  h.textContent = 'Raras';
  const conta = document.createElement('span');
  conta.textContent = `${desafio.r.filter((w) => e.x.includes(chave(w))).length}/${desafio.r.length}`;
  h.append(conta);
  const corpo = document.createElement('p');
  const mostrar = desafio.r.filter((w) => fim || e.x.includes(chave(w)));
  if (mostrar.length) for (const w of mostrar) corpo.append(significado(w, e.x.includes(chave(w)) ? 'achada' : 'perdida', 'rara'), ' ');
  else corpo.textContent = 'São palavras pouco usadas, que não precisa achar para completar. Elas trazem os bichinhos de volta: o primeiro vem com 1 palavra, o segundo com 4 e, em algumas áreas, um terceiro com 10.';
  el('raras').replaceChildren(h, corpo);
}
function desenhar() {
  document.querySelectorAll<HTMLElement>('[data-nivel]').forEach((b) =>
    b.setAttribute('aria-pressed', String(Number(b.dataset.nivel) === nivel)));
  const e = estado();
  const fim = encerrado();
  document.body.classList.toggle('fim', !!desafio && fim);
  el('relogio').hidden = !desafio || fim || e.t > 0 || e.a.length + e.x.length > 0 || Object.keys(e.d).length > 0;
  el('dica').hidden = fim || tudoAchado();
  el('desistir').hidden = fim;
  el('copiar').hidden = !desafio;
  desenharTitulo();
  desenharCena();
  desenharArea();
  desenharMesa();
  desenharLista();
}

// ---------- resultado e progresso ----------
async function copiar() {
  if (!desafio) return;
  const e = estado();
  const dicas = Object.values(e.d).reduce((s, v) => s + v, 0);
  const inteiras = desafio.c.filter((w) => chave(w).length === nivel);
  const achou = inteiras.filter((w) => e.a.includes(chave(w))).length;
  const texto = [
    `🌱 Sabio, ${nivel} letras, desafio ${numero + 1}${e.t ? ' (5 minutos)' : ''}`,
    `🌿 Palavras: ${e.a.length} de ${desafio.c.length}`,
    ...(inteiras.length ? [`🌳 Com todas as letras: ${achou} de ${inteiras.length}`] : []), // em poucas áreas só uma rara usa todas
    `🦋 Raras: ${e.x.length}`,
    `💧 Dicas: ${dicas}`,
    location.href,
  ].join('\n');
  try { await navigator.clipboard.writeText(texto); avisar('Resultado copiado.'); }
  catch { avisar('O navegador não deixou copiar o resultado.', 'erro'); }
}
function desenharProgresso() {
  el('tabela').replaceChildren(...Object.keys(niveis).map((n) => {
    const tr = document.createElement('tr');
    const lista = Object.entries(salvos).filter(([k]) => k.startsWith(`${n}-`));
    const soma = (f: (e: Estado) => number) => lista.reduce((s, [, e]) => s + f(e), 0);
    const cheios = lista.filter(([k]) => completos.has(k)).length;
    for (const v of [n, cheios, soma((e) => e.a.length), soma((e) => e.x.length)]) {
      const td = document.createElement('td');
      td.textContent = String(v);
      tr.append(td);
    }
    return tr;
  }));
}
/** Refaz o caderno e a conta de áreas a partir do progresso salvo. */
async function recontar() {
  const antigas = Object.values(salvos).some((e) => e.v);
  completos.clear();
  const blocos = new Map<string, string[]>();
  for (const [k, e] of Object.entries(salvos)) {
    if (!e.a.length && !e.x.length) continue;
    const [n, num] = k.split('-').map(Number);
    const b = `${n}-${Math.floor(num / indice.bloco)}`;
    blocos.set(b, [...(blocos.get(b) ?? []), k]);
  }
  await Promise.all([...blocos].map(async ([b, ks]) => {
    try {
      const lista: Desafio[] = await (await fetch(`${base}dados/anagramas/${b}.json`)).json();
      for (const k of ks) {
        const [n, num] = k.split('-').map(Number);
        const d = lista[num % indice.bloco];
        salvos[k] = atualizar(d, salvos[k]);
        if (completo(d, salvos[k])) completos.add(k);
        anotar(k, todas(vivosEm(d, salvos[k], n, num)));
      }
    } catch { /* sem conexão: o desafio só não entra na conta */ }
  }));
  if (antigas) salvar();
  // o que está no diário foi descoberto, mesmo que a área tenha mudado depois
  for (const [k, [, , area]] of Object.entries(diario)) if (porId.has(k)) anotar(area, [porId.get(k)!]);
}
async function abrirProgresso() {
  el('aviso-progresso').textContent = '';
  await recontar();
  desenharProgresso();
  const d = el<HTMLDialogElement>('dlg-progresso');
  if (!d.open) d.showModal();
}
function exportar() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([emTexto()], { type: 'application/json' }));
  a.download = 'sabio-anagramas.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function importar(campo: HTMLInputElement) {
  const arquivo = campo.files?.[0];
  if (!arquivo) return;
  const texto = await arquivo.text(), novo = lerProgresso(texto);
  campo.value = '';
  if (!novo) { el('aviso-progresso').textContent = 'Esse arquivo não é um progresso do Sabio. Escolha o arquivo exportado por aqui.'; return; }
  diario = juntarDiario(diario, lerDiario(texto));
  for (const [k, e] of Object.entries(novo)) salvos[k] = salvos[k] ? { ...juntar(salvos[k], e), ...(e.v ? { v: 1 } : {}) } : e;
  await recontar(); // atualiza as áreas que vieram das listas antigas
  salvar();
  desenhar();
  await abrirProgresso();
  desenharArea();
  el('aviso-progresso').textContent = 'Progresso importado e somado ao deste navegador.';
}

// ---------- eventos ----------
document.querySelectorAll<HTMLElement>('[data-nivel]').forEach((b) => b.addEventListener('click', () => {
  const n = Number(b.dataset.nivel);
  abrir(n, desafioDoDia(new Date(), niveis[n].total));
}));
el('apagar').addEventListener('click', () => apagar());
el('embaralhar').addEventListener('click', misturar);
el('enviar').addEventListener('click', enviar);
el('hoje').addEventListener('click', () => abrir(nivel, desafioDoDia(new Date(), niveis[nivel].total)));
el('outro').addEventListener('click', abrirOutro);
el('dica').addEventListener('click', dica);
el('copiar').addEventListener('click', copiar);
el('relogio').addEventListener('click', () => { salvar({ ...estado(), t: Date.now() + DURACAO }); desenhar(); });
el('abrir-progresso').addEventListener('click', abrirProgresso);
el('abrir-caderno').addEventListener('click', () => abrirCaderno());
el('dlg-caderno').addEventListener('close', desenharArea);
el('seguir').addEventListener('click', () => el<HTMLDialogElement>('dlg-restaurada').close());
el('proxima-area').addEventListener('click', () => { el<HTMLDialogElement>('dlg-restaurada').close(); abrirOutro(); });
el('descoberta').addEventListener('click', () => abrirCaderno(el('descoberta').dataset.especie));
el('fechar-caderno').addEventListener('click', () => el<HTMLDialogElement>('dlg-caderno').close());
el('exportar').addEventListener('click', exportar);
el('fechar').addEventListener('click', () => el<HTMLDialogElement>('dlg-progresso').close());
el<HTMLInputElement>('importar').addEventListener('change', (ev) => importar(ev.target as HTMLInputElement));
const dlgDesistir = el<HTMLDialogElement>('dlg-desistir');
el('desistir').addEventListener('click', () => { dlgDesistir.returnValue = ''; dlgDesistir.showModal(); });
dlgDesistir.addEventListener('close', () => { if (dlgDesistir.returnValue === 'sim') pedirSenha(); });

const dlgSenha = el<HTMLDialogElement>('dlg-senha');
const campoSenha = el<HTMLInputElement>('senha');
function pedirSenha() {
  campoSenha.value = '';
  el('aviso-senha').textContent = '';
  dlgSenha.showModal();
}
el('cancelar-senha').addEventListener('click', () => dlgSenha.close());
el('form-senha').addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (campoSenha.value.trim().toLowerCase() === SENHA) {
    dlgSenha.close();
    encerrar('Estas são as respostas.');
    return;
  }
  el('aviso-senha').textContent = 'Senha errada. Tente de novo.';
  tocar('erro');
  sacudir(campoSenha);
  campoSenha.select();
});

// Clicar no fundo fecha a janela. O clique precisa começar e terminar fora dela,
// para não fechar quando alguém seleciona um texto e solta o mouse do lado de fora.
document.querySelectorAll('dialog').forEach((d) => {
  const fora = (ev: MouseEvent) => {
    const r = d.getBoundingClientRect();
    return ev.target === d && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom);
  };
  let comecouFora = false;
  d.addEventListener('pointerdown', (ev) => { comecouFora = fora(ev); });
  d.addEventListener('click', (ev) => { if (comecouFora && fora(ev)) d.close(); });
});

// ---------- sons da interface e da cena ----------
const mostrarSom = () => {
  const b = el('som');
  b.setAttribute('aria-pressed', String(somLigado()));
  b.querySelector('img')!.src = `${base}especies/${somLigado() ? 'som' : 'mudo'}.png`;
};
el('som').addEventListener('click', () => { alternarSom(); mostrarSom(); });
mostrarSom();
// Estes já têm som próprio.
const COM_SOM = '.ficha, #apagar, #embaralhar, #enviar, #dica, #som';
document.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest?.('button, summary, .botao, .achada a, .perdida a');
  if (!b || b.matches(COM_SOM)) return;
  tocar(b.matches('.voltar, .vizinha, .cartao, .grupo') ? 'pagina' : 'clique');
}, true);
new MutationObserver((ms) => ms.forEach((m) => {
  const d = m.target as HTMLDialogElement;
  if (d.id !== 'dlg-restaurada' || !d.open) tocar(d.open ? 'abrir' : 'fechar', 0.02);
})).observe(document.body, { subtree: true, attributeFilter: ['open'] });

const AVES = new Set(['gralha-azul', 'papagaio-de-peito-roxo', 'saira-sete-cores', 'tucano-de-bico-verde']);
const telaCena = el<HTMLCanvasElement>('cena');
telaCena.addEventListener('pointermove', (ev) => { telaCena.style.cursor = cena.quem(ev.clientX, ev.clientY) ? 'pointer' : ''; });
telaCena.addEventListener('click', (ev) => {
  const c = cena.quem(ev.clientX, ev.clientY);
  if (!c) return;
  cena.cutucar(c.chave);
  const tipo = ESPECIES.find((s) => s.id === c.id)?.tipo ?? 'planta';
  tocar('voz', 0, tipo, AVES.has(c.id));
  estourar(new DOMRect(ev.clientX - 12, ev.clientY - 8, 24, 8), [tipo === 'planta' ? 'folha' : 'brilho'], 6, 0.7);
});

// Depois de um clique com o mouse, espaço e enter voltam a ser do jogo, e não do botão clicado.
document.addEventListener('click', (ev) => {
  if (ev.detail > 0 && !document.querySelector('dialog[open]')) (document.activeElement as HTMLElement)?.blur();
});
document.addEventListener('keydown', (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector('dialog[open]')) return;
  const emControle = (ev.target as HTMLElement).closest?.('button, a, input');
  if (ev.key === 'Backspace') { ev.preventDefault(); apagar(); }
  else if (ev.key === 'Escape') limpar();
  else if (ev.key === 'Enter' && (!emControle || escrita.length)) { ev.preventDefault(); if (!ev.repeat) enviar(); }
  else if (ev.key === ' ' && !emControle) { ev.preventDefault(); if (!ev.repeat) misturar(); }
  else if (ev.key.length === 1) {
    const letra = semAcento(ev.key);
    if (/^[a-z]$/.test(letra)) jogar(letra);
  }
});
window.addEventListener('hashchange', () => { const p = lerEndereco(); if (p) abrir(...p); });
window.addEventListener('storage', (ev) => { if (ev.key === CHAVE) { salvos = carregar(); desenhar(); } });

recontar().then(desenhar); // com as áreas contadas, sabe quais regiões estão abertas
const inicio = lerEndereco();
abrir(...(inicio ?? [nivel, desafioDoDia(new Date(), niveis[nivel].total)] as [number, number]));
