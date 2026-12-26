import { PREVU, TROU, type Piece } from "./donnees";
import { deficit, estVote, nombre, total } from "./lien";

const CUBE = 5;
const RANG = 8;
const milliards = (v: number) => `${nombre(v)} milliard${v < 2 ? "" : "s"}`;

function repartir(parts: number[]) {
  const cubes = parts.map((v) => Math.floor(v / CUBE)),
    restes = parts.map((v, i) => v / CUBE - cubes[i]!);
  for (let n = Math.round(total(parts) / CUBE) - cubes.reduce((a, b) => a + b, 0); n > 0; n--) {
    const i = restes.indexOf(Math.max(...restes));
    cubes[i]!++;
    restes[i] = -1;
  }
  const manque = parts.length - 1;
  if (parts[manque]! > 0 && !cubes[manque]) {
    cubes[cubes.indexOf(Math.max(...cubes))]!--;
    cubes[manque] = 1;
  }
  return cubes;
}

export function resultat(pieces: Piece[], adresse: string, recu: boolean) {
  const somme = (g: Piece["g"]) => total(pieces.filter((p) => p.g === g).map((p) => p.v)),
    [plus, moins, perdu, ajoute] = [somme("rp"), somme("dm"), somme("rm"), somme("dp")],
    reste = Math.round(deficit(pieces) * 10) / 10,
    [vert, rouge, blanc] = repartir([plus, moins, Math.max(0, reste)]) as [number, number, number],
    cubes = [..."🟩".repeat(vert) + "🟥".repeat(rouge) + "⬜".repeat(blanc)],
    rangs = Array.from({ length: Math.ceil(cubes.length / RANG) }, (_, i) => cubes.slice(i * RANG, (i + 1) * RANG).join("")),
    vote = recu && estVote(pieces.map((p) => p.id)),
    inverse = [perdu && `−${nombre(perdu)} de recettes`, ajoute && `+${nombre(ajoute)} de dépenses`].filter(Boolean).join(", ");
  return {
    texte: [
      `🏛️ ${recu ? "Budget" : "Mon budget"} 2027${vote ? " voté" : ""}`,
      ...rangs,
      plus && `🟩 +${milliards(plus)} de recettes`,
      moins && `🟥 −${milliards(moins)} de dépenses`,
      inverse && `Creuse le déficit : ${inverse}`,
      reste > 0
        ? `⬜ ${milliards(reste)} de déficit${vote ? ` dans le jeu, ${nombre(PREVU)} prévus en vrai` : reste > TROU ? `, au lieu de ${nombre(TROU)}` : ""}`
        : `✅ Équilibre${reste < 0 ? `, ${milliards(-reste)} d’excédent` : ""}`,
      adresse,
    ]
      .filter(Boolean)
      .join("\n"),
    note: `1 cube = ${CUBE} milliards, arrondi. Au départ, il manque ${nombre(TROU)} milliards.`,
  };
}
