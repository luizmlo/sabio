/** Hora e estação de agora, pelo relógio de quem joga (hemisfério sul). */
export function momento(d: Date) {
  const h = d.getHours() + d.getMinutes() / 60;
  const rampa = (de: number, ate: number) => Math.min(1, Math.max(0, (h - de) / (ate - de)));
  // em degraus, para as cores continuarem de pixel art
  const passo = (v: number) => Math.round(v * 6) / 6;
  const noite = passo(Math.max(1 - rampa(5, 6.25), rampa(18.25, 19.5)));
  const aurora = passo(Math.max(0, 1 - Math.abs(h - 6.25) / 1.25, 1 - Math.abs(h - 18) / 1.25));
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  const estacao = md >= 1221 || md < 320 ? 'verao' : md < 621 ? 'outono' : md < 923 ? 'inverno' : 'primavera';
  return { noite, aurora, estacao } as const;
}
