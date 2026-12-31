/** Caderno de campo: a coleção de espécies descobertas. */
import type Fichas from '../dados/identificacao.json';
import FOTOS from '../dados/fotos.json';
import { criarFoto } from './foto';
import { ESPECIES, GRUPOS, porId, type Especie } from './especies';

const TITULOS = { planta: 'Plantas', inseto: 'Insetos', bicho: 'Bichos maiores' } as const;
const ONDE = {
  serra: 'Mata com araucárias, na serra', litoral: 'Mata do litoral e das encostas',
} as const;
const COMO = {
  planta: 'Volta quando você acha palavras comuns.',
  inseto: 'Aparece quando você acha palavras raras.',
  bicho: 'Só volta quando todas as palavras comuns de uma área são achadas.',
} as const;

type Identificacao = (typeof Fichas)['araucaria'];
/** Só baixa o guia de identificação quando alguém abre uma ficha. */
const guia = () => import('../dados/identificacao.json').then((m) => m.default as Record<string, Identificacao>);

function no<K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', texto = '') {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}

export function criarCaderno(dlg: HTMLDialogElement, corpo: HTMLElement, barra: HTMLElement, base: string, encontros: () => Map<string, Set<string>>, novas: Set<string>) {
  const vezes = (id: string) => encontros().get(id)?.size ?? 0;
  let aberta = 0;           // descarta o guia que chega depois de trocar de página
  let vizinha: ((passo: number) => void) | undefined;
  let alturaCapa = 0;
  const esconderFoto = criarFoto(dlg, base, (id) => vezes(id) > 0);
  const mostrar = (nos: Node[], navegacao: Node[] = []) => {
    esconderFoto();
    aberta++;
    vizinha = undefined;
    barra.replaceChildren(...navegacao);
    corpo.replaceChildren(...nos);
    corpo.scrollTop = 0;
    (barra.querySelector<HTMLElement>('.voltar') ?? corpo).focus({ preventScroll: true });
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

  function capa() {
    const achou = ESPECIES.filter((e) => vezes(e.id)).length;
    const titulo = no('div', 'capa-titulo'), mapa = no('div', 'capa');
    titulo.append(no('h2', '', 'Caderno de campo'), no('p', '', `${achou} de ${ESPECIES.length} espécies da Mata Atlântica descobertas`));
    for (const tipo of ['planta', 'inseto', 'bicho'] as const) {
      const lista = ESPECIES.filter((e) => e.tipo === tipo);
      const h = no('h3', '', TITULOS[tipo]);
      h.append(no('span', '', `${lista.filter((e) => vezes(e.id)).length}/${lista.length}`));
      const parte = no('section', tipo);
      parte.append(h, grade(lista, capa));
      mapa.append(parte);
    }
    mostrar([mapa], [titulo]);
    corpo.scrollTop = alturaCapa;
  }

  /** Como reconhecer, com o que se confunde, quando procurar e de onde veio. */
  function identificacao(e: Especie, g: Identificacao) {
    const guiaDe = no('section', 'identificacao');
    const chave = no('p', 'chave');
    chave.append(no('strong', '', 'O sinal que decide'), g.chave);
    const partes = no('ul', 'partes');
    g.partes.forEach((p, i) => {
      const li = no('li'), quadro = no('div', 'quadro'), im = no('img', 'arte'), txt = no('div');
      im.alt = '';
      // amplia só em múltiplos inteiros, para o pixel não borrar
      im.addEventListener('load', () => { im.width = im.naturalWidth * Math.max(1, Math.floor(Math.min(156 / im.naturalWidth, 128 / im.naturalHeight))); });
      im.src = e.id === 'goiabeira-serrana' && i === 3 ? `${base}especies/${e.id}.png` : `${base}especies/partes/${e.id}-${i + 1}.png`;
      quadro.append(im);
      txt.append(no('h4', '', p.nome), no('p', '', p.dica));
      li.append(quadro, txt);
      partes.append(li);
    });
    const parecidas = no('ul', 'parecidas');
    for (const p of g.parecidas) {
      const li = no('li'), h = no('h4', '', p.nome);
      h.append(' ', no('i', '', p.cientifico));
      li.append(h, no('p', '', p.diferenca));
      parecidas.append(li);
    }
    guiaDe.append(no('h3', '', 'Como reconhecer'), chave, partes, no('h3', '', 'Não confunda com'), parecidas);
    const pe = no('div', 'pe');
    const bloco = (...nos: Node[]) => { const d = no('div'); d.append(...nos); pe.append(d); };
    if (g.epoca) bloco(no('h3', '', 'Quando procurar'), no('p', '', g.epoca));
    if (g.cuidado) bloco(no('h3', '', 'Cuidado'), no('p', '', g.cuidado));
    const fontes = no('details', 'fontes'), lista = no('ul'), f = FOTOS[e.id as keyof typeof FOTOS];
    const credito = no('li'), link = (t: string, url: string) => { const a = no('a', '', t); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
    credito.append(link(`Foto de ${f.taxon}`, f.pagina), `${f.autor ? `, por ${f.autor}` : ''}, `, link(f.licenca, f.termos), '. Recortada e com cores ajustadas.');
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
    esquerda.append(topo, no('p', 'texto', e.texto), enfeite(e.regiao === 'serra' ? 'ramo' : 'samambaia'));
    livro.append(esquerda);
    mostrar([livro], nav);
    vizinha = irPara;
    const esta = aberta;
    guia().then((g) => { if (esta === aberta) livro.append(identificacao(e, g[e.id])); })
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
    if (!dlg.open) dlg.showModal();
    if (e) ficha(e, capa); else capa();
  };
}
