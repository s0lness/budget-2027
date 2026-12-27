import { numeros, P, pieces as toutes, TROU, type Piece } from "./donnees";

const LETTRES = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const creuse = (p: Piece) => p.g === "dp" || p.g === "rm";
export const dixieme = (m: number) => (Math.sign(m) * Math.round(+(Math.abs(m) * 10).toFixed(6))) / 10 || 0;
export const nombre = (m: number) =>
  ((n) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1, minimumFractionDigits: n % 1 && Math.abs(n) < 1000 ? 1 : 0 }))(
    dixieme(m),
  );
export const total = (valeurs: number[]) => valeurs.reduce((a, v) => a + Math.round(v * 100), 0) / 100;
export const deficit = (pieces: Piece[]) => total([TROU, ...pieces.map((p) => (creuse(p) ? p.v : -p.v))]);
export const coder = (ids: string[]) => {
  let avant = -1;
  return ids
    .map((id) => numeros.indexOf(id))
    .sort((a, b) => a - b)
    .map((n) => {
      const saut = n - avant - 1;
      avant = n;
      return "-".repeat(Math.floor(saut / 62)) + LETTRES[saut % 62];
    })
    .join("");
};
export const VOTE = toutes.filter((p) => p.de.includes("adopte")).map((p) => p.id);
export const estVote = (ids: string[]) => coder(ids) === coder(VOTE);
export function decoder(code: string) {
  const pieces: Piece[] = [];
  if (!/^[0-9A-Za-z-]{1,200}$/.test(code)) return pieces;
  let n = -1;
  for (const l of code) {
    if (l === "-") {
      n += 62;
      continue;
    }
    n += LETTRES.indexOf(l) + 1;
    const p = P[numeros[n]!];
    if (p && !pieces.some((q) => p.contre?.includes(q.id))) pieces.push(p);
  }
  return pieces;
}
