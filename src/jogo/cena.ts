/** Pinta a área do desafio em pixel art: do pasto degradado à mata fechada. */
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
  const por = (id: string, x: number, chao: number) => {
    const im = imagem(id);
    if (im) ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(chao - im.height));
  };

  function pintar() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const escala = r.width < 500 ? 2 : 3;
    const W = Math.ceil(r.width / escala), H = Math.ceil(r.height / escala);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    ctx.imageSmoothingEnabled = false;
    const verde = atual ? Math.round(atual.vivos.parte * 8) / 8 : 0;
    const semente = atual?.semente ?? 0;
    const serra = atual?.area.regiao !== 'litoral';
    const chao = H - 34;

    // céu em faixas
    const faixas = 5;
    for (let i = 0; i < faixas; i++) {
      ctx.fillStyle = mistura(mistura('#d8dcd0', '#8fd3ec', verde), mistura('#f0e6d2', '#e3f6ee', verde), i / (faixas - 1));
      ctx.fillRect(0, Math.floor((chao * i) / faixas), W, Math.ceil(chao / faixas) + 1);
    }
    ctx.fillStyle = '#ffe9a0';
    const sx = Math.round(W * 0.78), sy = Math.round(chao * 0.36);
    for (let y = -7; y <= 7; y++) { const l = Math.floor(Math.sqrt(52 - y * y)); if (l) ctx.fillRect(sx - l, sy + y, l * 2, 1); }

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
    morro(mistura('#c3bfa9', '#8bbfb4', verde), serra ? 40 : 46, serra ? 34 : 22, semente, 0);
    if (!serra) {
      ctx.fillStyle = mistura('#a9c4c0', '#5cb8cf', verde); ctx.fillRect(0, chao - 13, W, 14);
      ctx.fillStyle = '#e8fbf7';
      for (let i = 0; i < 9; i++) ctx.fillRect((i * 37 + quadro % 2 * 2 + semente * 11) % W, chao - 11 + (i * 5) % 9, 5, 1);
    }
    morro(mistura('#c2a874', '#4e9a68', verde), serra ? 22 : 9, serra ? 21 : 30, semente * 1.7 + 1, Math.round(verde * 4));

    // chão: terra batida que vira serrapilheira e capim
    ctx.fillStyle = mistura('#bd8a58', '#6cb457', verde); ctx.fillRect(0, chao, W, H - chao);
    ctx.fillStyle = mistura('#a87546', '#4b9348', verde);
    for (let i = 0; i < W / 3; i++) {
      const x = (i * 53 + semente * 17) % W, y = chao + 2 + ((i * 29) % 31);
      ctx.fillRect(x, y, i % 3 ? 2 : 3, 1);
      if (verde > 0.3 && i % 3 === 0) ctx.fillRect(x + 1, y - 1, 1, 1);
    }
    // tocos do que foi cortado, que somem quando a mata fecha
    if (verde < 0.6) for (const q of [0.3, 0.72, 0.9]) {
      const x = Math.round(W * q), y = chao + 10;
      ctx.fillStyle = '#262e2c'; ctx.fillRect(x - 6, y - 7, 12, 9);
      ctx.fillStyle = '#7c5039'; ctx.fillRect(x - 5, y - 4, 10, 5);
      ctx.fillStyle = '#d9a873'; ctx.fillRect(x - 5, y - 6, 10, 3);
      ctx.fillStyle = '#a97a55'; ctx.fillRect(x - 2, y - 5, 4, 1);
    }
    if (!atual) return;

    const { vivos, area } = atual;
    const cheios = Math.min(LUGARES.length, Math.ceil(vivos.parte * LUGARES.length));
    const coisas: { id: string; x: number; y: number }[] = [];
    for (let i = 0; i < cheios; i++) {
      const p: Especie = area.plantas[QUEM[i]];
      coisas.push({ id: p.id, x: W * LUGARES[i], y: p.baixa ? chao + 19 + (i % 3) * 5 : chao + 4 + (i % 3) * 3 });
    }
    for (let i = cheios; i < Math.min(cheios + 2, LUGARES.length); i++) coisas.push({ id: 'muda', x: W * LUGARES[i], y: chao + 14 });
    if (vivos.bichos.length) coisas.push({ id: area.bicho.id, x: W * 0.36, y: H - 2 });
    coisas.sort((a, b) => a.y - b.y).forEach((c) => por(c.id, c.x, c.y));
    vivos.insetos.forEach((s, i) => {
      const x = W * [0.62, 0.17, 0.85][i];
      const sobe = s.voa ? 34 + i * 9 + ((quadro + i) % 2) : 0;
      por(s.id, x, H - 5 - sobe);
    });
  }

  new ResizeObserver(pintar).observe(canvas);
  setInterval(() => { if (!quieto.matches && !document.hidden) { quadro++; pintar(); } }, 600);
  return (area: Area | null, vivos?: Presentes, semente = 0) => {
    atual = area && vivos ? { area, vivos, semente } : null;
    pintar();
  };
}
