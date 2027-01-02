/** Foto real da espécie, de uma parte dela ou de uma parecida, ao passar o mouse, focar ou tocar em uma entrada do caderno. */
export interface Foto { arquivo: string; titulo: string; legenda?: string; alt: string; autor: string; licenca: string; taxon: string }

export function criarFoto(dlg: HTMLDialogElement, base: string, buscar: (chave: string) => Foto | undefined) {
  const caixa = dlg.querySelector<HTMLElement>('#foto')!;
  let alvo: HTMLElement | null = null;
  let abre = 0;
  let toque = false;

  const no = (tag: string, texto = '', classe = '') => {
    const e = document.createElement(tag);
    e.textContent = texto;
    if (classe) e.className = classe;
    return e;
  };
  const daEntrada = (ev: Event) => (ev.target as Element).closest<HTMLElement>('[data-foto]');

  function esconder() {
    clearTimeout(abre);
    alvo?.removeAttribute('aria-describedby');
    alvo = null;
    if (caixa.matches(':popover-open')) caixa.hidePopover();
  }

  /** Ao lado da entrada, para não cobri-la; em tela estreita, embaixo ou em cima. Nunca sobre as abas e o botão de fechar. */
  function posicionar(a: DOMRect) {
    const { offsetWidth: w, offsetHeight: h } = caixa;
    const limite = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    const base = Math.max(8, innerHeight - h - 8);
    const teto = Math.min(base, dlg.querySelector('.barra')!.getBoundingClientRect().bottom + 6);
    let x = a.right + 10, y = a.top + a.height / 2 - h / 2;
    if (x + w > innerWidth - 8) x = a.left - w - 10;
    if (x < 8) {
      x = a.left + a.width / 2 - w / 2;
      y = a.bottom + h + 18 < innerHeight ? a.bottom + 10 : a.top - h - 10;
    }
    caixa.style.left = `${Math.round(limite(x, 8, innerWidth - w - 8))}px`;
    caixa.style.top = `${Math.round(limite(y, teto, base))}px`;
  }

  function mostrar(a: HTMLElement) {
    if (alvo === a || !a.isConnected) return;
    esconder();
    const f = buscar(a.dataset.foto!);
    if (!f) return;
    alvo = a;
    const im = document.createElement('img');
    im.width = 720; im.height = 540;
    im.alt = f.alt;
    im.src = `${base}especies/fotos/${f.arquivo}.webp`;
    im.addEventListener('error', () => { if (alvo === a) esconder(); });
    const legenda = no('div', '', 'legenda');
    legenda.append(no('strong', f.titulo), no('i', f.taxon));
    caixa.replaceChildren(im, legenda, ...(f.legenda ? [no('p', f.legenda, 'mostra')] : []), no('p', f.autor ? `Foto: ${f.autor}, ${f.licenca}` : `Foto em domínio público (${f.licenca})`));
    const cartao = a.matches('.cartao');
    caixa.classList.toggle('toque', toque);
    if (toque && cartao) {
      const b = no('button', 'Abrir ficha') as HTMLButtonElement;
      b.type = 'button';
      b.addEventListener('click', () => a.click());
      caixa.append(b);
    }
    a.setAttribute('aria-describedby', caixa.id);
    caixa.showPopover();
    posicionar(a.getBoundingClientRect());
  }

  dlg.addEventListener('pointerover', (ev) => {
    const a = daEntrada(ev);
    if (ev.pointerType === 'touch' || !a || a === alvo) return;
    clearTimeout(abre);
    abre = window.setTimeout(mostrar, alvo ? 60 : 220, a);
  });
  dlg.addEventListener('pointerout', (ev) => {
    const a = daEntrada(ev);
    if (ev.pointerType !== 'touch' && a && !a.contains(ev.relatedTarget as Node | null)) esconder();
  });
  dlg.addEventListener('focusin', (ev) => { const a = daEntrada(ev); if (a?.matches(':focus-visible') && !toque) mostrar(a); });
  dlg.addEventListener('focusout', (ev) => { if (daEntrada(ev) && !toque) esconder(); });
  dlg.addEventListener('pointerdown', (ev) => {
    toque = ev.pointerType === 'touch';
    if (toque && alvo && !caixa.contains(ev.target as Node) && daEntrada(ev) !== alvo) esconder();
  });
  // no toque, a primeira vez mostra a foto; tocar de novo ou no botão abre a ficha
  dlg.addEventListener('click', (ev) => {
    const a = daEntrada(ev);
    if (!a || !toque) return;
    if (alvo !== a) { ev.preventDefault(); ev.stopPropagation(); mostrar(a); }
    else if (!a.matches('.cartao')) esconder();
  }, { capture: true });
  dlg.addEventListener('scroll', esconder, { capture: true, passive: true });
  dlg.addEventListener('close', esconder);
  addEventListener('resize', esconder);
  return esconder;
}
