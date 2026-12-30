/** Balão com o significado, ao passar o mouse, focar ou tocar em uma palavra da lista. */
import { semAcento } from './regras';

type Leituras = [cabecalho: string, definicao: string][];
const arquivos = new Map<string, Promise<Record<string, Leituras>>>();

function buscar(base: string, palavra: string): Promise<Leituras | undefined> {
  const grupo = semAcento(palavra).slice(0, 2);
  let p = arquivos.get(grupo);
  if (!p) {
    p = fetch(`${base}dados/significados/${grupo}.json`).then((r) => {
      if (r.status === 404) return {}; // nenhuma palavra com esse começo tem verbete
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    p.catch(() => arquivos.delete(grupo)); // deixa tentar de novo
    arquivos.set(grupo, p);
  }
  return p.then((d) => (Object.hasOwn(d, palavra) ? d[palavra] : undefined));
}

export function criarBalao(balao: HTMLElement, area: HTMLElement, base: string) {
  const corpo = balao.querySelector<HTMLElement>('.balao-corpo')!;
  let alvo: HTMLAnchorElement | null = null;
  let abre = 0, fecha = 0;
  let porFoco = false; // só o balão aberto pelo teclado fecha quando o foco sai

  const no = (tag: string, classe: string, texto: string) => {
    const e = document.createElement(tag);
    e.className = classe;
    e.textContent = texto;
    return e;
  };

  function posicionar() {
    if (!alvo) return;
    const a = alvo.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = balao;
    const centro = a.left + a.width / 2;
    const x = Math.max(8, Math.min(innerWidth - w - 8, centro - w / 2));
    const embaixo = a.top - h - 10 < 8;
    balao.classList.toggle('embaixo', embaixo);
    balao.style.left = `${Math.round(x)}px`;
    balao.style.top = `${Math.round(embaixo ? a.bottom + 10 : a.top - h - 10)}px`;
    balao.style.setProperty('--ponta', `${Math.round(Math.max(16, Math.min(w - 16, centro - x)))}px`);
  }

  function esconder() {
    clearTimeout(abre);
    clearTimeout(fecha);
    alvo?.removeAttribute('aria-describedby');
    alvo = null;
    balao.hidden = true;
  }

  async function mostrar(a: HTMLAnchorElement) {
    clearTimeout(fecha);
    if (alvo === a) return;
    esconder();
    alvo = a;
    const palavra = a.textContent!;
    let miolo: Node[];
    try {
      const ls = await buscar(base, palavra);
      miolo = ls ? ls.map(([cab, def]) => {
        const p = no('p', 'leitura', '');
        if (cab) p.append(no('em', '', cab));
        p.append(def);
        return p;
      }) : [no('p', 'leitura', 'Esta é tão rara que ainda não temos o significado. Procure no Dicio.')];
    } catch {
      miolo = [no('p', 'leitura', 'O significado não carregou. Confira a conexão.')];
    }
    if (alvo !== a || !a.isConnected) return;
    const topo = no('div', 'balao-topo', '');
    const im = document.createElement('img');
    im.src = `${base}especies/${a.dataset.tipo === 'rara' ? 'borboleta-morfo' : 'muda'}.png`;
    im.alt = '';
    topo.append(im, no('strong', '', palavra));
    if (a.dataset.tipo === 'rara') topo.append(no('span', 'balao-rara', 'Rara'));
    const mais = document.createElement('a');
    mais.href = a.href;
    mais.target = '_blank';
    mais.rel = 'noopener noreferrer';
    mais.textContent = 'Ver no Dicio';
    mais.tabIndex = -1; // o teclado já abre o mesmo endereço pela própria palavra
    corpo.replaceChildren(topo, ...miolo, mais);
    balao.hidden = false;
    a.setAttribute('aria-describedby', balao.id);
    posicionar();
  }

  const daPalavra = (ev: Event) => (ev.target as HTMLElement).closest<HTMLAnchorElement>('a[data-tipo]');
  const adiar = () => { clearTimeout(abre); clearTimeout(fecha); fecha = window.setTimeout(esconder, 180); };

  area.addEventListener('pointerover', (ev) => {
    const a = daPalavra(ev);
    if (!a || ev.pointerType === 'touch') return;
    clearTimeout(abre);
    clearTimeout(fecha);
    abre = window.setTimeout(mostrar, balao.hidden ? 160 : 60, a);
  });
  area.addEventListener('pointerout', (ev) => { if (daPalavra(ev) && ev.pointerType !== 'touch') adiar(); });
  // dá para levar o mouse até o balão sem ele sumir
  balao.addEventListener('pointerenter', () => clearTimeout(fecha));
  balao.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch') adiar(); });
  area.addEventListener('focusin', (ev) => { const a = daPalavra(ev); porFoco = !!a?.matches(':focus-visible'); if (a && porFoco) mostrar(a); });
  area.addEventListener('focusout', (ev) => { if (daPalavra(ev) && porFoco) adiar(); });
  // no toque, a palavra abre o balão, e o link para o Dicio fica dentro dele
  let toque = false;
  document.addEventListener('pointerdown', (ev) => {
    toque = ev.pointerType === 'touch';
    if (!balao.hidden && !balao.contains(ev.target as Node) && !daPalavra(ev)) esconder();
  });
  area.addEventListener('click', (ev) => {
    const a = daPalavra(ev);
    if (a && toque) { ev.preventDefault(); mostrar(a); }
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') esconder(); });
  // ao rolar, o balão acompanha a palavra e some quando ela sai da tela
  addEventListener('scroll', () => {
    if (!alvo) return;
    const r = alvo.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) esconder(); else posicionar();
  }, { capture: true, passive: true });
  addEventListener('resize', esconder);
  return esconder;
}
