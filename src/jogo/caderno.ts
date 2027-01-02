/** Caderno de campo: a coleção de espécies descobertas. */
import type Fichas from '../dados/identificacao.json';
import FOTOS from '../dados/fotos.json';
import { criarFoto, type Foto } from './foto';
import { ABRE_COM, daRegiao, ESPECIES, GRUPOS, porId, type Especie } from './especies';
import type { Diario, Regiao } from './regras';

const TITULOS = { planta: 'Plantas', inseto: 'Insetos', bicho: 'Bichos maiores' } as const;
const ONDE = {
  serra: 'Mata com araucárias, na serra', litoral: 'Mata do litoral e das encostas',
  restinga: 'Restinga, atrás da praia', manguezal: 'Manguezal, onde o rio encontra o mar',
} as const;
const ORDEM: Regiao[] = ['restinga', 'litoral', 'serra', 'manguezal']; // do mar para a serra, e a que se abre depois
const REGIAO: Record<Regiao, { nome: string; sobre: string }> = {
  restinga: { nome: 'Restinga', sobre: 'Areia, sal e vento logo atrás da praia. As plantas rasteiras seguram as dunas, e os arbustos vêm em seguida.' },
  litoral: { nome: 'Litoral', sobre: 'A mata alta e úmida das encostas da Serra do Mar, cheia de palmeiras, bromélias e orquídeas.' },
  serra: { nome: 'Serra', sobre: 'A mata com araucárias do planalto, onde o inverno é frio e pode ter geada.' },
  manguezal: { nome: 'Manguezal', sobre: 'Lama salgada que a maré cobre e descobre, onde o rio encontra o mar. É berçário de peixes e caranguejos.' },
};
type Aba = Regiao | 'todas' | 'diario';
const COMO = {
  planta: 'Volta quando você acha palavras comuns.',
  inseto: 'Aparece quando você acha palavras raras.',
  bicho: 'Só volta quando todas as palavras comuns de uma área são achadas.',
} as const;

type Identificacao = (typeof Fichas)['araucaria'];
/** Só baixa o guia de identificação quando alguém abre uma ficha. */
const guia = () => Promise.all([import('../dados/identificacao.json'), import('../dados/fotos-partes.json'), import('../dados/fotos-parecidas.json')])
  .then(([g, f, p]) => [g.default as Record<string, Identificacao>, f.default as Record<string, Credito>, p.default as Record<string, Credito & { legenda: string }>] as const);
type Credito = (typeof FOTOS)['araucaria'];

function no<K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', texto = '') {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}

export function criarCaderno(dlg: HTMLDialogElement, corpo: HTMLElement, barra: HTMLElement, base: string, encontros: () => Map<string, Set<string>>, novas: Set<string>, diario: () => Diario, restauradas: () => number) {
  let aba: Aba = 'todas';
  const vezes = (id: string) => encontros().get(id)?.size ?? 0;
  let aberta = 0;           // descarta o guia que chega depois de trocar de página
  let vizinha: ((passo: number) => void) | undefined;
  let alturaCapa = 0;
  const fotosDaFicha = new Map<string, Foto>();
  const esconderFoto = criarFoto(dlg, base, (chave) => {
    const daFicha = fotosDaFicha.get(chave), e = porId.get(chave), f = FOTOS[chave as keyof typeof FOTOS];
    return daFicha ?? (e && f && vezes(chave) ? { ...f, arquivo: chave, titulo: e.nome, alt: `Foto de ${e.nome}` } : undefined);
  });
  const mostrar = (nos: Node[], navegacao: Node[] = []) => {
    esconderFoto();
    aberta++;
    vizinha = undefined;
    barra.replaceChildren(...navegacao);
    corpo.replaceChildren(...nos);
    corpo.scrollTop = 0;
    (barra.querySelector<HTMLElement>('.voltar') ?? barra.querySelector<HTMLElement>('[aria-pressed=true]') ?? corpo).focus({ preventScroll: true });
  };
  const botao = (classe: string, texto: string, acao: () => void) => {
    const b = no('button', classe, texto);
    b.type = 'button';
    b.addEventListener('click', acao);
    return b;
  };
  const arte = (e: Especie) => {
    const im = no('img', `arte ${e.tipo}${vezes(e.id) ? '' : ' sombra'}`);
    im.src = `${base}especies/${e.id}.png`;
    im.alt = '';
    return im;
  };
  const cartao = (e: Especie, voltar: () => void) => {
    const b = botao(`cartao de-${e.tipo}`, '', () => { if (voltar === capa) alturaCapa = corpo.scrollTop; ficha(e, voltar); });
    b.dataset.especie = e.id;
    if (vezes(e.id)) b.dataset.foto = e.id;
    if (novas.has(e.id)) b.append(no('em', 'selo', 'Nova'));
    b.append(arte(e), no('span', '', vezes(e.id) ? e.nome : '?'));
    if (!vezes(e.id)) b.setAttribute('aria-label', 'Espécie não descoberta');
    return b;
  };
  const grade = (lista: Especie[], voltar: () => void) => {
    const g = no('div', 'grade');
    g.append(...lista.map((e) => cartao(e, voltar)));
    return g;
  };

  const enfeite = (nome: string) => {
    const im = no('img', `arte enfeite ${nome}`);
    im.src = `${base}especies/deco-${nome}.png`;
    im.alt = '';
    return im;
  };

  /** Linha à mão: quando a espécie voltou e com que palavra. */
  const nota = (id: string, inicio: string) => {
    const [dia, palavra] = diario()[id];
    const [a, m, d] = dia.split('-').map(Number), p = no('p', 'nota');
    p.append(`${inicio} ${new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}, com a palavra `, no('b', '', palavra), '.');
    return p;
  };
  const trancada = (r: Regiao) => Math.max(0, (ABRE_COM[r] ?? 0) - restauradas());

  function capa() {
    const nomeDaAba = (a: Aba) => (a === 'todas' ? 'Todas' : a === 'diario' ? 'Diário' : REGIAO[a].nome);
    const listaDa = (a: Aba) => (a === 'todas' ? ESPECIES : a === 'diario' ? [] : daRegiao(a));
    const achou = ESPECIES.filter((e) => vezes(e.id)).length;
    const topo = no('div', 'capa-titulo'), titulo = no('div'), abas = no('div', 'abas');
    titulo.append(no('h2', '', 'Caderno de campo'), no('p', '', `${achou} de ${ESPECIES.length} espécies`));
    abas.setAttribute('role', 'group');
    abas.setAttribute('aria-label', 'Partes do caderno');
    for (const a of ['todas', ...ORDEM, 'diario'] as Aba[]) {
      const b = botao(`aba aba-${a}`, nomeDaAba(a), () => { aba = a; alturaCapa = 0; capa(); barra.querySelector<HTMLElement>(`.aba-${a}`)?.focus({ preventScroll: true }); });
      b.setAttribute('aria-pressed', String(a === aba));
      if (a !== 'todas' && a !== 'diario' && trancada(a)) { b.classList.add('fechada'); b.setAttribute('aria-label', `${nomeDaAba(a)}, ainda fechado`); }
      if (a !== 'todas' && listaDa(a).some((e) => novas.has(e.id))) b.classList.add('tem-nova');
      abas.append(b);
    }
    topo.append(titulo, abas);
    if (aba === 'diario') mostrar([paginasDoDiario()], [topo]);
    else {
      const mapa = no('div', `capa ${aba}`), nos: Node[] = [];
      if (aba !== 'todas') {
        const falta = trancada(aba), p = no('p', 'sobre-regiao', REGIAO[aba].sobre);
        if (falta) p.append(' ', no('strong', '', `Abre com ${ABRE_COM[aba]} áreas restauradas. ${falta === 1 ? 'Falta 1.' : `Faltam ${falta}.`}`));
        nos.push(p);
      }
      for (const tipo of ['planta', 'inseto', 'bicho'] as const) {
        const lista = listaDa(aba).filter((e) => e.tipo === tipo);
        const h = no('h3', '', tipo === 'inseto' && aba !== 'serra' && aba !== 'litoral' ? (aba === 'manguezal' ? 'Caranguejos' : 'Insetos e caranguejos') : TITULOS[tipo]);
        h.append(no('span', '', `${lista.filter((e) => vezes(e.id)).length}/${lista.length}`));
        const parte = no('section', tipo);
        parte.append(h, grade(lista, capa));
        mapa.append(parte);
      }
      mostrar([...nos, mapa], [topo]);
    }
    corpo.scrollTop = alturaCapa;
    // no celular as abas não cabem todas: a escolhida fica no meio
    const ativa = abas.querySelector('[aria-pressed=true]')!.getBoundingClientRect(), faixa = abas.getBoundingClientRect();
    abas.scrollLeft += ativa.left + ativa.width / 2 - (faixa.left + faixa.width / 2);
  }

  function paginasDoDiario() {
    const paginas = no('div', 'diario');
    const linhas = Object.entries(diario()).filter(([id]) => porId.has(id) && vezes(id)).reverse().sort((a, b) => b[1][0].localeCompare(a[1][0]));
    const antes = ESPECIES.filter((e) => vezes(e.id)).length - linhas.length;
    if (!linhas.length) paginas.append(no('h3', '', 'Diário em branco'), no('p', 'texto', 'Cada espécie nova fica anotada aqui, com o dia e a palavra que a trouxe de volta.'));
    else {
      const ul = no('ul');
      for (const [id] of linhas) {
        const e = porId.get(id)!, li = no('li'), b = botao(`entrada de-${e.tipo}`, '', () => { alturaCapa = corpo.scrollTop; ficha(e, capa); });
        const texto = no('div');
        b.dataset.especie = b.dataset.foto = id;
        texto.append(no('h4', '', e.nome), nota(id, 'Voltou em'));
        b.append(arte(e), texto);
        li.append(b);
        ul.append(li);
      }
      paginas.append(ul);
    }
    if (antes > 0) paginas.append(no('p', 'texto', antes === 1 ? 'Uma espécie voltou antes de este diário começar.' : `${antes} espécies voltaram antes de este diário começar.`));
    return paginas;
  }

  /** Como reconhecer, com o que se confunde, quando procurar e de onde veio. */
  function identificacao(e: Especie, g: Identificacao, fotos: Record<string, Credito>, semelhantes: Record<string, Credito & { legenda: string }>) {
    const guiaDe = no('section', 'identificacao');
    const chave = no('p', 'chave');
    chave.append(no('strong', '', 'O sinal que decide'), g.chave);
    const partes = no('ul', 'partes');
    g.partes.forEach((p, i) => {
      const chave = `${e.id}-${i + 1}`, f = fotos[chave];
      const li = no('li'), quadro = f ? botao('quadro', '', () => {}) : no('div', 'quadro'), im = no('img', 'arte'), txt = no('div');
      if (f) {
        fotosDaFicha.set(chave, { ...f, arquivo: `partes/${chave}`, titulo: p.nome, alt: `Foto de ${e.nome}: ${p.nome.toLowerCase()}` });
        quadro.dataset.foto = chave;
        quadro.setAttribute('aria-label', `Foto: ${p.nome}`);
      }
      im.alt = '';
      // amplia só em múltiplos inteiros, para o pixel não borrar
      im.addEventListener('load', () => { im.width = im.naturalWidth * Math.max(1, Math.floor(Math.min(156 / im.naturalWidth, 128 / im.naturalHeight))); });
      im.src = e.id === 'goiabeira-serrana' && i === 3 ? `${base}especies/${e.id}.png` : `${base}especies/partes/${chave}.png`;
      quadro.append(im);
      txt.append(no('h4', '', p.nome), no('p', '', p.dica));
      li.append(quadro, txt);
      partes.append(li);
    });
    const parecidas = no('ul', 'parecidas');
    const dasParecidas = g.parecidas.map((_, i) => [...'abc'].map((l) => `${e.id}-${i + 1}${l}`).filter((c) => semelhantes[c]));
    g.parecidas.forEach((p, i) => {
      const li = no('li'), h = no('h4', '', p.nome), tira = no('div', 'tira');
      h.append(' ', no('i', '', p.cientifico));
      for (const chave of dasParecidas[i]) {
        const f = semelhantes[chave], b = botao('mini', '', () => {}), im = no('img');
        fotosDaFicha.set(chave, { ...f, arquivo: `parecidas/${chave}`, titulo: p.nome, alt: `Foto de ${p.nome}: ${f.legenda}` });
        b.dataset.foto = chave;
        b.setAttribute('aria-label', `Foto de ${p.nome}: ${f.legenda}`);
        im.alt = ''; im.width = 640; im.height = 480; im.loading = 'lazy';
        im.src = `${base}especies/fotos/parecidas/${chave}.webp`;
        b.append(im);
        tira.append(b);
      }
      li.append(h, no('p', '', p.diferenca));
      if (tira.childElementCount) li.prepend(tira);
      parecidas.append(li);
    });
    guiaDe.append(no('h3', '', 'Como reconhecer'), chave, partes, no('h3', '', 'Não confunda com'), parecidas);
    const pe = no('div', 'pe');
    const bloco = (...nos: Node[]) => { const d = no('div'); d.append(...nos); pe.append(d); };
    if (g.epoca) bloco(no('h3', '', 'Quando procurar'), no('p', '', g.epoca));
    if (g.cuidado) bloco(no('h3', '', 'Cuidado'), no('p', '', g.cuidado));
    const fontes = no('details', 'fontes'), lista = no('ul'), f = FOTOS[e.id as keyof typeof FOTOS];
    const credito = no('li'), link = (t: string, url: string) => { const a = no('a', '', t); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
    const creditar = (li: HTMLElement, texto: string, c: Credito) => li.append(link(texto, c.pagina), `${c.autor ? `, por ${c.autor}` : ''}, `, link(c.licenca, c.termos), '. ');
    creditar(credito, `Foto de ${f.taxon}`, f);
    g.partes.forEach((p, i) => { const c = fotos[`${e.id}-${i + 1}`]; if (c) creditar(credito, `${p.nome} (${c.taxon})`, c); });
    g.parecidas.forEach((p, i) => { for (const c of dasParecidas[i]) creditar(credito, `${p.nome}, ${semelhantes[c].legenda.toLowerCase()} (${semelhantes[c].taxon})`, semelhantes[c]); });
    credito.append('Fotos recortadas e com cores ajustadas.');
    lista.append(credito);
    for (const [titulo, url] of g.fontes) {
      const li = no('li'), a = no('a', '', titulo);
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      li.append(a);
      lista.append(li);
    }
    fontes.append(no('summary', '', 'Fontes'), lista);
    guiaDe.append(pe, fontes);
    return guiaDe;
  }

  function ficha(e: Especie, voltar: () => void) {
    const n = vezes(e.id);
    novas.delete(e.id);
    const topo = no('div', 'ficha-topo');
    const moldura = no('div', `moldura ${e.id === 'vaga-lume' ? 'noite' : e.regiao ?? ''}`);
    moldura.append(arte(e));
    if (n) moldura.dataset.foto = e.id;
    const lado = no('div', 'ficha-lado');
    lado.append(no('h2', '', n ? e.nome : 'Não descoberta'));
    topo.append(moldura, lado);

    const descobertas = ESPECIES.filter((x) => vezes(x.id));
    const irPara = (passo: number) => {
      const i = descobertas.indexOf(e);
      if (i >= 0 && descobertas.length > 1) ficha(descobertas[(i + passo + descobertas.length) % descobertas.length], voltar);
    };
    const nav: Node[] = [botao('voltar', 'Voltar', voltar)];
    if (n && descobertas.length > 1) nav.push(botao('vizinha', 'Anterior', () => irPara(-1)), botao('vizinha', 'Próxima', () => irPara(1)));

    if (!n) {
      const onde = e.regiao ? ONDE[e.regiao] : 'Serra e litoral';
      const livro = no('div', 'livro'), esquerda = no('div', 'pagina'), direita = no('div', 'identificacao vazia');
      const dl = no('dl');
      dl.append(no('dt', '', 'Onde procurar'), no('dd', '', onde), no('dt', '', 'Como volta'), no('dd', '', COMO[e.tipo]));
      const falta = e.regiao ? trancada(e.regiao) : 0;
      if (falta) dl.append(no('dt', '', 'Quando abre'), no('dd', '', `Com ${ABRE_COM[e.regiao!]} áreas restauradas. ${falta === 1 ? 'Falta 1.' : `Faltam ${falta}.`}`));
      lado.append(dl);
      esquerda.append(topo);
      const partes = no('ul', 'partes');
      for (let i = 1; i <= 3; i++) {
        const li = no('li'), quadro = no('div', 'quadro'), im = no('img', 'arte sombra');
        im.alt = '';
        im.addEventListener('load', () => { im.width = im.naturalWidth * Math.max(1, Math.floor(Math.min(156 / im.naturalWidth, 128 / im.naturalHeight))); });
        im.src = `${base}especies/partes/${e.id}-${i}.png`;
        quadro.append(im);
        li.append(quadro);
        partes.append(li);
      }
      direita.append(no('h3', '', 'Página à espera'), no('p', '', 'Só dá para ver o rascunho por enquanto. Quando esta espécie voltar para a mata, a página se completa com os sinais para reconhecê-la e as parecidas que confundem.'), partes, enfeite('cogumelos'));
      livro.append(esquerda, direita);
      mostrar([livro], nav);
      return;
    }
    lado.append(no('p', 'cientifico', e.cientifico));
    if (e.ameacada) moldura.append(no('p', 'ameacada carimbo', e.ameacada === 'SC' ? 'Ameaçada em SC' : 'Ameaçada'));
    const dl = no('dl');
    const linha = (t: string, v: Node) => { const dd = no('dd'); dd.append(v); dl.append(no('dt', '', t), dd); };
    linha('Ordem', botao('grupo', e.ordem, () => grupo(e.ordem, 'Ordem', () => ficha(e, voltar))));
    linha('Família', botao('grupo', e.familia, () => grupo(e.familia, 'Família', () => ficha(e, voltar))));
    linha('Onde vive', document.createTextNode(e.regiao && !e.ambas ? ONDE[e.regiao] : 'Serra e litoral'));
    linha('Encontros', document.createTextNode(n === 1 ? '1 área' : `${n} áreas`));
    lado.append(dl);
    const livro = no('div', 'livro'), esquerda = no('div', 'pagina');
    esquerda.append(topo, no('p', 'texto', e.texto));
    if (diario()[e.id]) esquerda.append(nota(e.id, 'Voltou em'));
    esquerda.append(enfeite(e.regiao === 'serra' || e.regiao === 'restinga' ? 'ramo' : 'samambaia'));
    livro.append(esquerda);
    mostrar([livro], nav);
    vizinha = irPara;
    const esta = aberta;
    guia().then(([g, fotos, semelhantes]) => { if (esta === aberta) livro.append(identificacao(e, g[e.id], fotos, semelhantes)); })
      .catch(() => { if (esta === aberta) livro.append(no('p', 'texto', 'O guia de identificação não carregou. Confira a internet e abra a ficha de novo.')); });
  }

  function grupo(nome: string, nivel: 'Ordem' | 'Família', voltar: () => void) {
    const aqui = () => grupo(nome, nivel, voltar);
    const lista = ESPECIES.filter((e) => e.ordem === nome || e.familia === nome);
    const livro = no('div', 'livro'), esquerda = no('div', 'pagina'), direita = no('div', 'identificacao');
    esquerda.append(no('h2', '', `${nivel} ${nome}`), no('p', 'texto', GRUPOS[nome]), enfeite('samambaia'));
    direita.append(no('h3', '', lista.length === 1 ? 'Quem é desta turma no caderno' : 'Quem são desta turma no caderno'), grade(lista, aqui), enfeite('cogumelos'));
    livro.append(esquerda, direita);
    mostrar([livro], [botao('voltar', 'Voltar', voltar)]);
  }

  dlg.addEventListener('keydown', (ev) => {
    if (!vizinha || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (ev.key === 'ArrowLeft') vizinha(-1); else if (ev.key === 'ArrowRight') vizinha(1); else return;
    ev.preventDefault();
  });

  return (id?: string) => {
    const e = id ? porId.get(id) : undefined;
    alturaCapa = 0;
    aba = 'todas';
    if (!dlg.open) dlg.showModal();
    if (e) ficha(e, capa); else capa();
  };
}
