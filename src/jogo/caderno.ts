/** Caderno de campo: a coleção de espécies descobertas. */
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

function no<K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', texto = '') {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}

export function criarCaderno(dlg: HTMLDialogElement, corpo: HTMLElement, base: string, encontros: () => Map<string, Set<string>>, novas: Set<string>) {
  const vezes = (id: string) => encontros().get(id)?.size ?? 0;
  const mostrar = (...nos: Node[]) => {
    corpo.replaceChildren(...nos);
    corpo.scrollTop = 0;
    corpo.querySelector<HTMLElement>('.voltar')?.focus();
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
    const b = botao('cartao', '', () => ficha(e, voltar));
    b.dataset.especie = e.id;
    if (novas.has(e.id)) b.append(no('em', 'selo', 'Nova'));
    b.append(arte(e), no('span', '', vezes(e.id) ? e.nome : 'Não descoberta'));
    return b;
  };
  const grade = (lista: Especie[], voltar: () => void) => {
    const g = no('div', 'grade');
    g.append(...lista.map((e) => cartao(e, voltar)));
    return g;
  };

  function capa() {
    const achou = ESPECIES.filter((e) => vezes(e.id)).length;
    const nos: Node[] = [no('h2', '', 'Caderno de campo'), no('p', '', `${achou} de ${ESPECIES.length} espécies da Mata Atlântica descobertas`)];
    for (const tipo of ['planta', 'inseto', 'bicho'] as const) {
      const lista = ESPECIES.filter((e) => e.tipo === tipo);
      const h = no('h3', '', TITULOS[tipo]);
      h.append(no('span', '', `${lista.filter((e) => vezes(e.id)).length}/${lista.length}`));
      nos.push(h, grade(lista, capa));
    }
    mostrar(...nos);
  }

  function ficha(e: Especie, voltar: () => void) {
    const n = vezes(e.id);
    novas.delete(e.id);
    const topo = no('div', 'ficha-topo');
    const moldura = no('div', 'moldura');
    moldura.append(arte(e));
    const lado = no('div');
    lado.append(no('h2', '', n ? e.nome : 'Não descoberta'));
    if (n) lado.append(no('p', 'cientifico', e.cientifico));
    if (n && e.ameacada) lado.append(no('p', 'ameacada', 'Ameaçada de extinção'));
    topo.append(moldura, lado);
    const volta = botao('voltar', 'Voltar', voltar);
    const onde = e.regiao ? ONDE[e.regiao] : 'Serra e litoral';
    if (!n) { mostrar(volta, topo, no('p', '', `Onde procurar: ${onde.toLowerCase()}. ${COMO[e.tipo]}`)); return; }

    const dl = no('dl');
    const linha = (t: string, v: Node) => { const dd = no('dd'); dd.append(v); dl.append(no('dt', '', t), dd); };
    linha('Ordem', botao('grupo', e.ordem, () => grupo(e.ordem, 'Ordem', () => ficha(e, voltar))));
    linha('Família', botao('grupo', e.familia, () => grupo(e.familia, 'Família', () => ficha(e, voltar))));
    linha('Onde vive', document.createTextNode(onde));
    linha('Encontros', document.createTextNode(n === 1 ? '1 área' : `${n} áreas`));
    mostrar(volta, topo, no('p', 'texto', e.texto), dl);
  }

  function grupo(nome: string, nivel: 'Ordem' | 'Família', voltar: () => void) {
    const aqui = () => grupo(nome, nivel, voltar);
    const lista = ESPECIES.filter((e) => e.ordem === nome || e.familia === nome);
    mostrar(botao('voltar', 'Voltar', voltar), no('h2', '', `${nivel} ${nome}`), no('p', 'texto', GRUPOS[nome]),
      no('h3', '', 'No caderno'), grade(lista, aqui));
  }

  return (id?: string) => {
    const e = id ? porId.get(id) : undefined;
    if (!dlg.open) dlg.showModal();
    if (e) ficha(e, capa); else capa();
  };
}
