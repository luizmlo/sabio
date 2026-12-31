/** Folhinhas, pétalas e brilhos em pixel art que voam por cima da página. */
const FORMAS = {
  folha: ['.gG', 'gGG', 'Gg.'],
  petala: ['pP.', 'pPP', '.p.'],
  brilho: ['.y.', 'yWy', '.y.'],
  gota: ['.a.', 'aAa', '.a.'],
} as const;
export type Forma = keyof typeof FORMAS;
const CORES: Record<string, string> = {
  g: '#4da656', G: '#a5dd70', p: '#d95aa8', P: '#f8b6e0', y: '#ffd35a', W: '#ffffff', a: '#5cb8e8', A: '#d6f2ff',
};
interface Grao { x: number; y: number; vx: number; vy: number; g: number; vida: number; idade: number; forma: Forma; lado: number; alvo?: { x0: number; y0: number; x1: number; y1: number; fim: () => void } }

const LADO = 3; // tamanho de cada pixel
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
let tela: HTMLCanvasElement | undefined;
let graos: Grao[] = [];
let antes = 0;

function preparar() {
  if (!tela) {
    tela = document.createElement('canvas');
    tela.id = 'efeitos';
    tela.setAttribute('aria-hidden', 'true');
    tela.popover = 'manual'; // assim fica por cima até das janelas
    document.body.append(tela);
  }
  if (tela.width !== innerWidth || tela.height !== innerHeight) { tela.width = innerWidth; tela.height = innerHeight; }
  // reabrir leva para cima da janela que abriu por último
  if (!graos.length && tela.matches(':popover-open')) tela.hidePopover();
  if (!tela.matches(':popover-open')) tela.showPopover();
}
function quadro(agora: number) {
  const dt = Math.min(0.05, (agora - antes) / 1000);
  antes = agora;
  const c = tela!.getContext('2d')!;
  c.clearRect(0, 0, tela!.width, tela!.height);
  graos = graos.filter((p) => {
    p.idade += dt;
    if (p.idade < 0) return true;
    const q = p.idade / p.vida;
    if (q >= 1) { p.alvo?.fim(); return false; }
    if (p.alvo) {
      const { x0, y0, x1, y1 } = p.alvo, s = q * q * (3 - 2 * q);
      p.x = x0 + (x1 - x0) * s;
      p.y = y0 + (y1 - y0) * s - Math.sin(Math.PI * s) * 70;
    } else {
      p.vy += p.g * dt;
      p.vx *= 1 - 1.4 * dt;
      p.x += p.vx * dt + Math.sin(p.idade * 7 + p.lado) * 0.6;
      p.y += p.vy * dt;
      if (q > 0.7 && Math.floor(p.idade * 20) % 2) return true; // pisca antes de sumir
    }
    const vira = Math.floor(p.idade * 8 + p.lado) % 2;
    FORMAS[p.forma].forEach((linha, y) => [...linha].forEach((k, x) => {
      if (k === '.') return;
      c.fillStyle = CORES[k];
      c.fillRect(Math.round(p.x / LADO + (vira ? 1 - x : x - 1)) * LADO, Math.round(p.y / LADO + y - 1) * LADO, LADO, LADO);
    }));
    return true;
  });
  if (graos.length) requestAnimationFrame(quadro);
  else tela!.hidePopover();
}
function somar(novos: Grao[]) {
  if (quieto.matches || document.hidden) return;
  preparar();
  const parado = !graos.length;
  graos.push(...novos.slice(0, 160 - graos.length));
  if (parado) { antes = performance.now(); requestAnimationFrame(quadro); }
}
const sorte = (a: number, b: number) => a + Math.random() * (b - a);
const grao = (x: number, y: number, forma: Forma, mais: Partial<Grao>): Grao =>
  ({ x, y, vx: 0, vy: 0, g: 420, vida: 0.8, idade: 0, forma, lado: Math.floor(Math.random() * 9), ...mais });

/** Estoura a partir de um retângulo da tela. */
export function estourar(r: DOMRect, formas: Forma[], quantos: number, forca = 1) {
  somar(Array.from({ length: quantos }, (_, i) => grao(sorte(r.left, r.right), r.top + r.height / 2, formas[i % formas.length],
    { vx: sorte(-150, 150) * forca, vy: sorte(-260, -110) * forca, vida: sorte(0.55, 1) })));
}
/** Uma folha leva a palavra da mesa até o lugar dela na lista. */
export function voar(de: DOMRect, para: DOMRect, forma: Forma) {
  const alvo = { x0: de.left + de.width / 2, y0: de.top, x1: para.left + para.width / 2, y1: para.top + para.height / 2, fim: () => {} };
  somar([0, 0.05, 0.1].map((atraso, i) => grao(alvo.x0, alvo.y0, forma, {
    idade: -atraso, vida: 0.45, alvo: { ...alvo, fim: i ? () => {} : () => estourar(para, [forma, 'brilho'], 5, 0.5) },
  })));
}
/** Chuva mansa de folhas sobre a página toda. */
export function chover() {
  somar(Array.from({ length: 70 }, (_, i) => grao(sorte(0, innerWidth), sorte(-60, -10), (['folha', 'petala', 'folha', 'brilho'] as const)[i % 4],
    { vy: sorte(60, 150), g: 40, vx: sorte(-30, 30), vida: sorte(3, 4.5), idade: -sorte(0, 1.6) })));
}
