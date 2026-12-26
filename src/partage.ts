import { PIB, TROU, type Piece } from "./donnees";
import { deficit, nombre, total } from "./lien";

const CASES = 10;
const signe = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + nombre(Math.abs(v));

export function resultat(pieces: Piece[], adresse: string, recu: boolean) {
  const somme = (g: Piece["g"]) => total(pieces.filter((p) => p.g === g).map((p) => p.v)),
    recettes = total([somme("rp"), -somme("rm")]),
    depenses = total([somme("dp"), -somme("dm")]),
    reste = deficit(pieces),
    trouve = Math.round((TROU - reste) * 10) / 10,
    part = Math.abs(trouve) / TROU,
    cases = Math.floor(part * CASES + 1e-9),
    pleines = trouve > 0 ? Math.min(CASES, cases) : 0,
    aide = [Math.max(0, recettes), Math.max(0, -depenses)] as const,
    rondes = pleines && Math.round((pleines * aide[0]) / (aide[0] + aide[1])),
    carrees = pleines - rondes,
    plus = trouve > 0 ? cases - pleines : cases,
    trop = trouve > 0 ? "🟦" : "🟧",
    rangs = ["🟢".repeat(rondes) + "🟩".repeat(carrees) + "⬜".repeat(CASES - pleines)];
  for (let n = plus; n > 0; n -= CASES) rangs.push(trop.repeat(Math.min(n, CASES)));
  const pour = part > 0 && part < 0.01 ? "moins de 1 %" : Math.floor(part * 100 + 1e-9) + " %",
    [m, t] = [nombre(Math.abs(trouve)), nombre(TROU)],
    unite = Math.abs(trouve) < 2 ? "milliard" : "milliards",
    phrase =
      trouve > 0
        ? `${recu ? "Ce budget trouve" : "J’ai trouvé"} ${m} ${unite} ${trouve > TROU ? "pour" : "sur"} les ${t} qui manquent`
        : trouve < 0
          ? `${recu ? "Ce budget ajoute" : "J’ai ajouté"} ${m} ${unite} aux ${t} qui manquent`
          : `${recu ? "Ce budget ne change rien" : "Je n’ai rien changé"} aux ${t} milliards qui manquent`,
    coche = (oui: boolean) => (oui ? "✅" : "❌"),
    legende = [
      rondes && "🟢 recettes",
      carrees && "🟩 dépenses",
      pleines < CASES && "⬜ ce qui manque",
      plus && `${trop} ${trouve > 0 ? "excédent" : "déficit ajouté"}`,
    ].filter(Boolean);
  return {
    texte: [
      "🏛️ Budget 2027",
      phrase,
      `${rangs.join("\n")} ${trouve < 0 && part >= 0.01 ? "+" : ""}${pour}`,
      `${rondes ? "🟢 " : ""}Recettes : ${signe(recettes)}  ${carrees ? "🟩 " : ""}Dépenses : ${signe(depenses)}`,
      `Sous 3 % du PIB ${coche(reste <= PIB * 0.03)}  Équilibre ${coche(trouve >= TROU)}`,
      adresse,
    ].join("\n"),
    note: `1 case = 10 % du déficit de 2025, environ ${Math.round(TROU / CASES)} milliards, arrondi en dessous. ${legende.join(", ")}.`,
  };
}
