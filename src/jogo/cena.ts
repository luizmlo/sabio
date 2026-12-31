/** Pinta a área do desafio em pixel art: do pasto degradado à mata fechada. */
import { momento } from './momento';
import type { Area, Especie, Presentes } from './especies';

const LUGARES = [0.5, 0.17, 0.82, 0.33, 0.67, 0.93, 0.42, 0.06, 0.75, 0.25, 0.1, 0.6];
/** Qual das quatro plantas da área cresce em cada lugar. Combina com os marcos de especies.ts. */
const QUEM = [0, 0, 0, 1, 0, 1, 2, 1, 2, 3, 2, 3];
const imagens = new Map<string, HTMLImageElement>();
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

export function criarCena(canvas: HTMLCanvasElement, base: string) {
  const ctx = canvas.getContext('2d')!;
  let atual: { area: Area; vivos: Presentes; semente: number } | null = null;
  let quadro = 0;
  /** quem está na tela agora, com o retângulo que ocupa */
  let caixas: { chave: string; id: string; x: number; y: number; w: number; h: number }[] = [];
  const nasceu = new Map<string, number>(); // quem brotou e quando (negativo: já estava aqui)
  const cutucada = new Map<string, number>();
  let animando = false;

  const imagem = (id: string) => {
    let im = imagens.get(id);
    if (!im) {
      im = new Image();
      im.onload = pintar;
      im.src = `${base}especies/${id}.png`;
      imagens.set(id, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  };
  const mistura = (a: string, b: string, q: number) => {
    const n = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
    return '#' + [1, 3, 5].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * q).toString(16).padStart(2, '0')).join('');
  };
  /** Quem acabou de chegar brota do chão, passando um pouco do tamanho; quem foi cutucado dá uns pulinhos. */
  const por = (chave: string, id: string, x: number, chao: number, planta: boolean) => {
    const agora = performance.now();
    if (!nasceu.has(chave)) nasceu.set(chave, quieto.matches ? -1e4 : agora); // antes da imagem, que pode demorar
    const im = imagem(id);
    if (!im) return;
    const q = Math.min(1, (agora - nasceu.get(chave)!) / 550);
    const cresce = q < 1 ? 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2 : 1;
    const p = quieto.matches ? 1 : Math.min(1, (agora - (cutucada.get(chave) ?? -1e4)) / 480);
    const pulo = p < 1 ? Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p) : 0;
    const balanco = p < 1 && planta ? Math.round(Math.sin(p * Math.PI * 6) * 2 * (1 - p)) : 0;
    const h = Math.max(1, Math.round(im.height * cresce)), w = im.width;
    const px = Math.round(x - w / 2) + balanco, py = Math.round(chao - h - (planta ? 0 : pulo * 8));
    ctx.drawImage(im, px, py, w, h);
    caixas.push({ chave, id, x: px, y: py, w, h });
    if ((q < 1 || p < 1) && !animando) { animando = true; requestAnimationFrame(() => { animando = false; pintar(); }); }
  };

  function pintar() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    caixas = [];
    const escala = r.width < 500 ? 2 : r.width < 800 ? 3 : 4;
    const W = Math.ceil(r.width / escala), H = Math.ceil(r.height / escala);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    ctx.imageSmoothingEnabled = false;
    const verde = atual ? Math.round(atual.vivos.parte * 8) / 8 : 0;
    const semente = atual?.semente ?? 0;
    const regiao = atual?.area.regiao ?? 'serra';
    const serra = regiao === 'serra', restinga = regiao === 'restinga', mangue = regiao === 'manguezal';
    const chao = H - 34;
    const agora = momento(new Date()), { noite, aurora, estacao } = agora;

    // céu em faixas
    const faixas = 5;
    for (let i = 0; i < faixas; i++) {
      const q = i / (faixas - 1);
      const dia = mistura(mistura('#d8dcd0', '#8fd3ec', verde), mistura('#f0e6d2', '#e3f6ee', verde), q);
      ctx.fillStyle = mistura(mistura(dia, mistura('#8f9fd0', '#ffc48a', q), aurora), mistura('#1c2750', '#46588f', q), noite);
      ctx.fillRect(0, Math.floor((chao * i) / faixas), W, Math.ceil(chao / faixas) + 1);
    }
    if (noite > 0.5) {
      ctx.fillStyle = '#fff6d8';
      for (let i = 0; i < 34; i++) if ((i + quadro) % 11) ctx.fillRect((i * 67 + 13) % W, (i * 41 + 7) % Math.max(1, Math.round(chao * 0.7)), 1, 1);
    }
    ctx.fillStyle = mistura(mistura('#ffe9a0', '#ffb06a', aurora), '#f4f1dc', noite);
    const sx = Math.round(W * 0.56), sy = Math.round(chao * (0.24 + aurora * 0.22));
    for (let y = -7; y <= 7; y++) { const l = Math.floor(Math.sqrt(52 - y * y)); if (l) ctx.fillRect(sx - l, sy + y, l * 2, 1); }
    if (noite > 0.5) { ctx.fillStyle = '#cfcdbd'; ctx.fillRect(sx - 3, sy - 3, 3, 2); ctx.fillRect(sx + 1, sy + 1, 2, 2); ctx.fillRect(sx - 2, sy + 3, 2, 1); }

    // nuvens, que passam devagar
    ctx.fillStyle = mistura(mistura(mistura('#f1ece0', '#ffffff', verde), '#ffd9c0', aurora), '#5a6aa0', noite);
    for (let i = 0; i < 4; i++) {
      const L = 22 + (i * 7) % 15, x = (i * 71 + semente * 23 + Math.floor(quadro / 3)) % (W + 60) - 45, y = Math.round(chao * [0.42, 0.2, 0.56, 0.34][i]);
      ctx.fillRect(x, y, L, 3); ctx.fillRect(x + 4, y - 3, L - 11, 3); ctx.fillRect(x + 8, y - 5, Math.round(L / 3), 2);
    }

    // morros: campos de altitude na serra; Serra do Mar e o mar no litoral
    const morro = (cor: string, altura: number, onda: number, fase: number, copas: number) => {
      ctx.fillStyle = cor;
      for (let x = 0; x < W; x++) {
        let y = altura * (0.62 + 0.38 * Math.sin(x / onda + fase) * Math.cos(x / (onda * 2.3) + fase * 2));
        if (copas) y += Math.abs(Math.sin(x * 0.55 + fase)) * copas;
        const topo = Math.round(chao - y);
        ctx.fillRect(x, topo, 1, chao - topo + 1);
      }
    };
    morro(mistura('#c3bfa9', '#8bbfb4', verde), serra ? 40 : restinga ? 18 : mangue ? 30 : 46, serra ? 34 : 22, semente, 0);
    if (!serra) {
      ctx.fillStyle = mistura('#a9c4c0', mangue ? '#7fb3a6' : '#5cb8cf', verde); ctx.fillRect(0, chao - (restinga ? 17 : 13), W, 18);
      ctx.fillStyle = '#e8fbf7';
      for (let i = 0; i < 9; i++) ctx.fillRect((i * 37 + quadro % 2 * 2 + semente * 11) % W, chao - 11 + (i * 5) % 9, 5, 1);
    }
    // na restinga, dunas; no mangue, a fileira de árvores da outra margem
    if (restinga) morro(mistura('#e6d3a8', '#ecd9a6', verde), 8, 26, semente * 1.7 + 1, 0);
    else morro(mistura('#c2a874', mangue ? '#3f8062' : '#4e9a68', verde), serra ? 22 : 9, serra ? 21 : 30, semente * 1.7 + 1, Math.round(verde * 4));

    // chão: terra batida que vira serrapilheira e capim
    const seco = estacao === 'inverno' ? 0.22 : estacao === 'outono' ? 0.12 : 0; // o capim perde um pouco do verde no frio
    const [nu, vivo, nuEscuro, vivoEscuro] = restinga ? ['#e2cc9c', '#e6d49f', '#cbb07c', '#7fae5c'] : mangue ? ['#9c8468', '#7f6d58', '#87705a', '#665748'] : ['#bd8a58', mistura('#6cb457', '#b9b065', seco), '#a87546', mistura('#4b9348', '#948f4c', seco)];
    ctx.fillStyle = mistura(nu, vivo, verde); ctx.fillRect(0, chao, W, H - chao);
    if (mangue) { // canais que a maré deixa na lama
      for (let i = 0; i < 4; i++) {
        const y = chao + 5 + i * 8, L = Math.round(W * (0.35 + (i % 2) * 0.2)), x = (i * 97 + semente * 31) % W;
        ctx.fillStyle = mistura('#8fa39a', '#6fa79c', verde); ctx.fillRect(x, y, L, 3); ctx.fillRect(x - W, y, L, 3);
        ctx.fillStyle = '#cfe6dc'; ctx.fillRect((x + 6 + (quadro % 4) * 2) % W, y + 1, 5, 1);
      }
    }
    ctx.fillStyle = mistura(nuEscuro, vivoEscuro, verde);
    for (let i = 0; i < W / 3; i++) {
      const x = (i * 53 + semente * 17) % W, y = chao + 2 + ((i * 29) % 31);
      ctx.fillRect(x, y, i % 3 ? 2 : 3, 1);
      if (verde > 0.3 && i % 3 === 0) ctx.fillRect(x + 1, y - 1, 1, 1);
    }
    if (estacao === 'primavera' && verde > 0.3 && !mangue) for (let i = 0; i < W / 14; i++) {
      ctx.fillStyle = ['#f3a6da', '#ffffff', '#ffd25e'][i % 3];
      const x = (i * 61 + semente * 13) % W, y = chao + 5 + ((i * 17) % 26);
      ctx.fillRect(x, y, 2, 2);
    }
    if (estacao === 'inverno' && serra && (aurora > 0 || noite > 0.5)) { // geada
      ctx.fillStyle = '#e9f4f6';
      for (let i = 0; i < W / 4; i++) ctx.fillRect((i * 47 + semente * 7) % W, chao + ((i * 13) % 30), 2, 1);
    }
    // tocos do que foi cortado, que somem quando a mata fecha
    if (verde < 0.6 && !restinga) for (const q of [0.3, 0.72, 0.9]) {
      const x = Math.round(W * q), y = chao + 10;
      ctx.fillStyle = '#262e2c'; ctx.fillRect(x - 6, y - 7, 12, 9);
      ctx.fillStyle = '#7c5039'; ctx.fillRect(x - 5, y - 4, 10, 5);
      ctx.fillStyle = '#d9a873'; ctx.fillRect(x - 5, y - 6, 10, 3);
      ctx.fillStyle = '#a97a55'; ctx.fillRect(x - 2, y - 5, 4, 1);
    }
    if (!atual) return luz();

    const { vivos, area } = atual;
    const cheios = Math.min(LUGARES.length, Math.ceil(vivos.parte * LUGARES.length));
    const coisas: { chave: string; id: string; x: number; y: number }[] = [];
    for (let i = 0; i < cheios; i++) {
      const p: Especie = area.plantas[QUEM[i]];
      coisas.push({ chave: `${p.id}@${i}`, id: p.id, x: W * LUGARES[i], y: p.baixa ? chao + 19 + (i % 3) * 5 : chao + 4 + (i % 3) * 3 });
    }
    for (let i = cheios; i < Math.min(cheios + 2, LUGARES.length); i++) coisas.push({ chave: `muda@${i}`, id: 'muda', x: W * LUGARES[i], y: chao + 14 });
    if (vivos.bichos.length) coisas.push({ chave: area.bicho.id, id: area.bicho.id, x: W * 0.36, y: H - 2 });
    coisas.sort((a, b) => a.y - b.y).forEach((c) => por(c.chave, c.id, c.x, c.y, c.chave !== area.bicho.id));
    vivos.insetos.forEach((s, i) => {
      const x = W * [0.62, 0.17, 0.85][i];
      const sobe = s.voa ? 34 + i * 9 + ((quadro + i) % 2) : 0;
      por(s.id, s.id, x, H - 5 - sobe, false);
    });
    if (estacao === 'outono' && !restinga && verde > 0.3) for (let i = 0; i < 6; i++) { // folhas caindo
      ctx.fillStyle = i % 2 ? '#d98a3d' : '#c9a03f';
      ctx.fillRect((i * 59 + quadro * 2 + semente * 5) % W, (i * 37 + quadro * 3) % H, 2, 1);
    }
    luz();

    /** Escurece tudo de uma vez e acende os vaga-lumes. */
    function luz() {
      if (noite || aurora) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = mistura(mistura('#ffffff', '#ffe2c8', aurora), '#8f9ad0', noite);
        ctx.fillRect(0, Math.round(chao * 0.35), W, H);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (noite > 0.5 && verde > 0.2 && !quieto.matches) for (let i = 0; i < 9; i++) {
        if ((quadro + i * 3) % 7 > 2) continue;
        const x = Math.round((i * 83 + semente * 19 + Math.sin(quadro / 5 + i) * 6 + W) % W), y = chao - 26 + ((i * 23) % 48);
        ctx.fillStyle = '#6f9a4a'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);
        ctx.fillStyle = '#f4ff9a'; ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  new ResizeObserver(pintar).observe(canvas);
  setInterval(() => { if (!quieto.matches && !document.hidden) { quadro++; pintar(); } }, 600);
  return {
    pintar(area: Area | null, vivos?: Presentes, semente = 0) {
      const outra = !area || !atual || atual.semente !== semente;
      atual = area && vivos ? { area, vivos, semente } : null;
      if (outra) nasceu.clear();
      pintar();
      if (outra) for (const k of nasceu.keys()) nasceu.set(k, -1e4); // ao abrir a área, a mata já está crescida
    },
    /** Quem está neste ponto da janela. */
    quem(cx: number, cy: number) {
      const r = canvas.getBoundingClientRect();
      const x = ((cx - r.left) / r.width) * canvas.width, y = ((cy - r.top) / r.height) * canvas.height;
      return caixas.findLast((c) => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h);
    },
    cutucar(chave: string) { cutucada.set(chave, performance.now()); pintar(); },
  };
}
