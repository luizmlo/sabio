/**
 * Sons do jogo, sintetizados na hora: marimba para digitar, kalimba para acertar, sininho para as raras.
 * Tudo sai da mesma escala pentatônica, então qualquer sequência de teclas soa bem.
 */
import type { Especie } from './especies';

const ESCALA = [67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100];
const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const grau = (i: number) => freq(ESCALA[Math.max(0, Math.min(ESCALA.length - 1, i))]);

/** Parciais de cada instrumento: [múltiplo da nota, volume, fração da duração]. */
const TIMBRES = {
  marimba: [[1, 1, 1], [3.95, 0.16, 0.22]],
  kalimba: [[1, 1, 1], [2, 0.18, 0.6], [5.4, 0.1, 0.12]],
  sino: [[1, 1, 1], [2.76, 0.22, 0.5], [5.4, 0.08, 0.25]],
} as const;

/** Monta os instrumentos em um contexto de áudio. Separado do resto para dar para medir os sons nos testes. */
export function criarSons(ctx: BaseAudioContext) {
  const geral = ctx.createGain();
  geral.gain.value = 0.8;
  const macio = ctx.createBiquadFilter();
  macio.type = 'lowpass';
  macio.frequency.value = 6500;
  const teto = ctx.createDynamicsCompressor();
  teto.threshold.value = -14;
  teto.ratio.value = 6;
  geral.connect(macio).connect(teto).connect(ctx.destination);

  const ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const amostras = ruido.getChannelData(0);
  for (let i = 0; i < amostras.length; i++) amostras[i] = Math.random() * 2 - 1;

  // um eco curtinho, de clareira na mata
  const sala = ctx.createConvolver();
  const resposta = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.9), ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = resposta.getChannelData(c);
    let antes = 0;
    for (let i = 0; i < d.length; i++) { antes += ((Math.random() * 2 - 1) - antes) * 0.35; d[i] = antes * (1 - i / d.length) ** 4; }
  }
  sala.buffer = resposta;
  const molhado = ctx.createGain();
  molhado.gain.value = 0.09;
  sala.connect(molhado).connect(geral);

  const envelope = (t: number, vol: number, dur: number, ataque = 0.004) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, ataque + 0.02));
    g.connect(geral);
    return g;
  };
  function nota(t: number, f: number, timbre: keyof typeof TIMBRES, vol: number, dur: number, eco = true) {
    const afina = 1 + (Math.random() - 0.5) * 0.004; // nunca duas notas idênticas
    for (const [mult, v, d] of TIMBRES[timbre]) {
      const o = ctx.createOscillator(), g = envelope(t, vol * v, dur * d);
      o.frequency.value = f * mult * afina;
      if (eco) g.connect(sala);
      o.connect(g);
      o.start(t); o.stop(t + dur * d + 0.05);
    }
  }
  function desliza(t: number, de: number, ate: number, dur: number, vol: number, tipo: OscillatorType = 'sine') {
    const o = ctx.createOscillator(), g = envelope(t, vol, dur, Math.min(0.02, dur / 4));
    o.type = tipo;
    o.frequency.setValueAtTime(de, t);
    o.frequency.exponentialRampToValueAtTime(ate, t + dur * 0.8);
    g.connect(sala);
    o.connect(g);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function sopro(t: number, de: number, ate: number, dur: number, vol: number, q = 1.2) {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = envelope(t, vol, dur, dur * 0.3);
    s.buffer = ruido;
    s.loop = true;
    b.type = 'bandpass';
    b.Q.value = q;
    b.frequency.setValueAtTime(de, t);
    b.frequency.exponentialRampToValueAtTime(ate, t + dur);
    s.connect(b).connect(g);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const frase = (t: number, graus: number[], passo: number, timbre: keyof typeof TIMBRES, vol: number, dur: number) =>
    graus.forEach((g, i) => nota(t + i * passo, grau(g), timbre, vol, dur));

  return {
    /** cada letra sobe um degrau da escala */
    tecla(t: number, posicao = 0) { nota(t, grau(posicao), 'marimba', 0.42, 0.26, false); },
    apagar(t: number, posicao = 0) { nota(t, grau(posicao) / 2, 'marimba', 0.4, 0.16, false); },
    /** letra que não existe na mesa: um toquinho abafado */
    nada(t: number) { nota(t, 147, 'marimba', 0.5, 0.11, false); },
    clique(t: number) { nota(t, 523, 'marimba', 0.36, 0.09, false); sopro(t, 2400, 1500, 0.03, 0.09); },
    /** palavra comum; o embalo de acertos seguidos começa cada vez mais agudo */
    acerto(t: number, letras = 4, embalo = 0) {
      const i = 2 + Math.min(4, embalo);
      frase(t, letras > 5 ? [i, i + 2, i + 4, i + 5] : [i, i + 2, i + 4], 0.065, 'kalimba', 0.34, 0.6);
    },
    rara(t: number) {
      frase(t, [7, 9, 11, 14], 0.075, 'sino', 0.2, 0.9);
      desliza(t + 0.3, 2300, 3100, 0.09, 0.03);
    },
    /** usou todas as letras */
    inteira(t: number) {
      frase(t, [2, 4, 5, 7, 9, 12], 0.07, 'kalimba', 0.32, 0.8);
      frase(t + 0.45, [7, 9, 12], 0, 'sino', 0.08, 1.2);
    },
    repetida(t: number) { frase(t, [3, 3], 0.1, 'marimba', 0.32, 0.14); },
    erro(t: number) { nota(t, 233, 'marimba', 0.42, 0.18, false); nota(t + 0.11, 196, 'marimba', 0.42, 0.24, false); },
    /** pingo d'água */
    dica(t: number) { desliza(t, 520, 1250, 0.09, 0.3); desliza(t + 0.13, 700, 1650, 0.11, 0.24); },
    embaralhar(t: number) {
      for (let i = 0; i < 4; i++) sopro(t + i * 0.055, 2200 + i * 500, 3400, 0.09, 0.2);
      for (let i = 0; i < 4; i++) nota(t + i * 0.05, grau(1 + Math.floor(Math.random() * 6)), 'marimba', 0.2, 0.14, false);
    },
    pagina(t: number) { sopro(t, 900, 3600, 0.15, 0.3); nota(t + 0.09, 659, 'marimba', 0.18, 0.09, false); },
    abrir(t: number) { frase(t, [2, 5], 0.06, 'marimba', 0.26, 0.22); sopro(t, 1000, 3000, 0.14, 0.09); },
    fechar(t: number) { frase(t, [5, 2], 0.06, 'marimba', 0.24, 0.18); },
    /** uma espécie que nunca tinha aparecido */
    descoberta(t: number, tipo: Especie['tipo'] = 'planta') {
      if (tipo === 'planta') { sopro(t, 700, 2600, 0.35, 0.1); desliza(t, 260, 780, 0.3, 0.1); }
      if (tipo === 'inseto') for (let i = 0; i < 6; i++) nota(t + i * 0.045, grau(9 + (i % 2) * 2), 'sino', 0.06, 0.2);
      if (tipo === 'bicho') frase(t, [2, 2, 4], 0.11, 'marimba', 0.2, 0.2);
      frase(t + 0.32, [4, 5, 7, 9], 0.09, 'kalimba', 0.3, 0.9);
      frase(t + 0.68, [7, 9, 12], 0, 'sino', 0.1, 1.4);
    },
    restaurada(t: number) {
      frase(t, [2, 4, 5, 7], 0.12, 'kalimba', 0.22, 0.8);
      frase(t + 0.6, [5, 7, 9, 12], 0.12, 'kalimba', 0.22, 1);
      for (const g of [2, 5, 7, 9]) nota(t + 1.12, grau(g), 'kalimba', 0.15, 1.8);
      frase(t + 1.12, [9, 12, 14], 0.09, 'sino', 0.08, 1.6);
      for (const d of [1.45, 1.58, 1.95]) desliza(t + d, 2100, 3000, 0.08, 0.03);
    },
    segundo(t: number) { nota(t, 880, 'marimba', 0.4, 0.08, false); },
    fim(t: number) { frase(t, [7, 5, 4, 2], 0.16, 'kalimba', 0.3, 0.8); },
    /** o que se ouve ao tocar em quem mora na cena */
    voz(t: number, tipo: Especie['tipo'] = 'planta', ave = false) {
      if (tipo === 'planta') { sopro(t, 1800, 3200, 0.22, 0.24); nota(t, grau(Math.floor(Math.random() * 6)), 'kalimba', 0.26, 0.5); }
      else if (tipo === 'inseto') for (let i = 0; i < 5; i++) desliza(t + i * 0.05, 1250, 1500, 0.045, 0.16, 'triangle');
      else if (ave) { desliza(t, 1900, 2900, 0.09, 0.17); desliza(t + 0.12, 2300, 3200, 0.08, 0.17); desliza(t + 0.24, 2900, 2000, 0.13, 0.15); }
      else { desliza(t, 330, 440, 0.12, 0.28, 'triangle'); desliza(t + 0.15, 390, 520, 0.16, 0.28, 'triangle'); }
    },
  };
}

type Sons = ReturnType<typeof criarSons>;
const CHAVE = 'sabio:som';
let ligado = true;
try { ligado = localStorage.getItem(CHAVE) !== 'nao'; } catch { /* sem armazenamento: fica ligado */ }
let ctx: AudioContext | undefined;
let sons: Sons | undefined;
const ultimo: Partial<Record<keyof Sons, number>> = {};

// O navegador só libera áudio depois de um gesto da pessoa.
function acordar() {
  if (!ligado || typeof AudioContext === 'undefined') return;
  if (!ctx) { ctx = new AudioContext({ latencyHint: 'interactive' }); sons = criarSons(ctx); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
for (const ev of ['pointerdown', 'keydown'] as const) addEventListener(ev, acordar, { capture: true, passive: true });

/** Toca um som, com atraso opcional em segundos. */
export function tocar<K extends keyof Sons>(nome: K, atraso = 0, ...resto: Parameters<Sons[K]> extends [number, ...infer R] ? R : never) {
  if (!ligado || !ctx || !sons || document.hidden) return;
  const agora = ctx.currentTime;
  if (agora + atraso - (ultimo[nome] ?? -1) < 0.03) return; // tecla presa não vira metralhadora
  ultimo[nome] = agora + atraso;
  (sons[nome] as (t: number, ...r: unknown[]) => void)(agora + 0.005 + atraso, ...resto);
}
export const somLigado = () => ligado;
export function alternarSom() {
  ligado = !ligado;
  try { localStorage.setItem(CHAVE, ligado ? 'sim' : 'nao'); } catch { /* vale só para esta visita */ }
  if (ligado) { acordar(); tocar('acerto'); } else ctx?.suspend().catch(() => {});
  return ligado;
}
