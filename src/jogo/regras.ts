/** Regras puras do jogo de anagramas (sem DOM). */
export interface Desafio { l: string; c: string[]; r: string[] }
export interface Estado {
  /** palavras comuns achadas, sem acento */ a: string[];
  /** palavras raras achadas, sem acento */ x: string[];
  /** quantas letras foram reveladas por palavra */ d: Record<string, number>;
  /** 1 quando as respostas foram abertas */ f: 0 | 1;
  /** horário em que o tempo acaba, no modo de 5 minutos */ t: number;
}
export type Resultado = 'comum' | 'rara' | 'repetida' | 'curta' | 'letras' | 'desconhecida';

export const novoEstado = (): Estado => ({ a: [], x: [], d: {}, f: 0, t: 0 });

export const semAcento = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** "roça/roca" -> "roca" */
export const chave = (entrada: string) => semAcento(entrada.split('/')[0]);

export function cabe(palavra: string, letras: string): boolean {
  const resto = [...letras];
  return [...palavra].every((c) => {
    const i = resto.indexOf(c);
    if (i < 0) return false;
    resto.splice(i, 1);
    return true;
  });
}

export function avaliar(palavra: string, d: Desafio, e: Estado, minimo: number): Resultado {
  const p = semAcento(palavra);
  if (p.length < minimo) return 'curta';
  if (!cabe(p, d.l)) return 'letras';
  if (e.a.includes(p) || e.x.includes(p)) return 'repetida';
  if (d.c.some((w) => chave(w) === p)) return 'comum';
  if (d.r.some((w) => chave(w) === p)) return 'rara';
  return 'desconhecida';
}

export const completo = (d: Desafio, e: Estado) => e.a.length === d.c.length;

/** Número do desafio do dia (a partir de 0), pela data de Brasília. */
export function desafioDoDia(agora: Date, total: number): number {
  const [a, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' })
    .format(agora).split('-').map(Number);
  const dias = Math.round((Date.UTC(a, m - 1, d) - Date.UTC(2026, 11, 30)) / 864e5);
  return ((dias % total) + total) % total;
}

export function embaralhar<T>(itens: T[]): T[] {
  const r = [...itens];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Confere um arquivo de progresso importado; devolve só o que é válido. */
export function lerProgresso(texto: string): Record<string, Estado> | null {
  let bruto: any;
  try { bruto = JSON.parse(texto); } catch { return null; }
  if (bruto?.jogo !== 'anagramas' || typeof bruto.desafios !== 'object' || !bruto.desafios) return null;
  const palavras = (v: unknown) =>
    Array.isArray(v) ? [...new Set(v.filter((p) => typeof p === 'string' && /^[a-z]{3,10}$/.test(p)))] : [];
  const saida: Record<string, Estado> = {};
  for (const [id, e] of Object.entries<any>(bruto.desafios)) {
    if (!/^(6|7|8|9|10)-\d{1,3}$/.test(id) || !e) continue;
    const d: Record<string, number> = {};
    for (const [k, v] of Object.entries(e.d ?? {})) if (/^[a-z]{3,10}$/.test(k) && Number.isInteger(v)) d[k] = v as number;
    saida[id] = { a: palavras(e.a), x: palavras(e.x), d, f: e.f ? 1 : 0, t: Number(e.t) || 0 };
  }
  return saida;
}

/** Junta dois progressos do mesmo desafio sem perder palavras. */
export const juntar = (p: Estado, q: Estado): Estado => ({
  a: [...new Set([...p.a, ...q.a])], x: [...new Set([...p.x, ...q.x])],
  d: { ...p.d, ...q.d }, f: p.f || q.f ? 1 : 0, t: p.t || q.t,
});
