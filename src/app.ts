import {
  DEPENSES,
  details,
  entrees,
  debat,
  origines,
  sorts,
  P,
  PIB,
  pieces,
  RECETTES,
  sorties,
  TROU,
  type Groupe,
  type Origine,
  type Piece,
} from "./donnees";
import { coder, creuse, decoder, deficit, dixieme, nombre as f, total, VOTE, estVote } from "./lien";
import { resultat } from "./partage";

type Filtre = Origine | "debat";
const noms: Record<Filtre, string> = { debat: "Débat 2027 (tous les partis)", ...origines };

type Point = [number, number];
type Case = { id: string; cle: string };
type Geste = {
  id: string;
  deBoite: boolean;
  x: number;
  y: number;
  doigt: boolean;
  n: number;
  w: number;
  h: number;
  X: number;
  Y: number;
  vu: boolean;
};

const monte = (p: Piece) => p.g === "dp" || p.g === "rp",
  nature = (p: Piece) => (p.g[0] === "d" ? "Dépenses" : "Recettes"),
  coul = (p: Piece) => css(p.g[0] === "d" ? "--dep" : "--rec"),
  signe = (p: Piece) => (monte(p) ? "+" : "−") + f(p.v);
const $ = <E extends HTMLElement = HTMLElement>(i: string) => document.getElementById(i) as E,
  css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
const TETE = 18,
  BASE = Math.round(TROU),
  bureau = matchMedia("(min-width:960px)"),
  paysage = matchMedia("(orientation:landscape) and (min-width:560px) and (max-width:959px)");
let vu: [number, number] = [0, 0],
  H = 8,
  BOUT = Math.ceil(BASE / H),
  cote = 0;
const teintes: Record<Groupe, string[]> = { rm: [], dp: [], dm: ["#b93a2c", "#d76a5c", "#93291e"], rp: ["#2b7a4b", "#57a878", "#1f5f39"] };
let remplace: { id: string; texte: string } | null = null,
  ordre: string[] = [],
  couts: string[] = [],
  choisi: string | null = null,
  pointe: string | null = null,
  muet: string | null = null,
  doigt = false,
  tri: Groupe = "rp",
  origine: Filtre | "" = "",
  tenu: string | null = null,
  survol: number | null = null,
  ici = new Map<string, Point>(),
  depart: Map<string, Point> | null = null,
  t0 = 0,
  boucle = 0;
const toile = (c: HTMLCanvasElement, w: number, h: number) => {
  const d = Math.max(matchMedia("(pointer:coarse)").matches ? 3 : 1, devicePixelRatio);
  c.width = Math.round(w * d);
  c.height = Math.round(h * d);
  c.style.width = w + "px";
  c.style.height = h + "px";
  const x = c.getContext("2d")!;
  x.scale(d, d);
  return x;
};
const largeur = () => document.documentElement.clientWidth,
  W = () => {
    if (bureau.matches) return 448;
    const { paddingLeft, paddingRight } = getComputedStyle(document.body);
    return Math.max(248, document.body.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight));
  },
  fenetre = () => {
    vu = [innerWidth, vu[0] === innerWidth ? Math.min(vu[1], innerHeight) : innerHeight];
    return vu[1];
  },
  taille = () => cote,
  aCote = () => paysage.matches && ecran !== 3,
  espace = (): Point => {
    if (ecran === 3 && paysage.matches) return [$("socle").clientWidth, fenetre() - $("actions").offsetHeight - TETE - 20];
    if (ecran === 3 && !bureau.matches) {
      const pris = ["tete", "pas", "mesures", "actions"].reduce((a, i) => a + $(i).offsetHeight, 0);
      return [W(), Math.max(150, Math.min(fenetre() - pris - TETE - 62, W() * 1.1))];
    }
    if (paysage.matches) return [$("haut").clientWidth, Math.max(110, fenetre() - $("bas").offsetHeight - TETE - 24)];
    if (!bureau.matches) return [W(), (8 * W()) / 23];
    const colonne = $(ecran === 3 ? "socle" : "haut"),
      reste = colonne.offsetHeight - $("boite").offsetHeight;
    return [colonne.clientWidth, Math.max(200, innerHeight - reste - TETE - 16)];
  };
function cadrer(bout: number) {
  const [l, haut] = espace(),
    n = [BASE, 200, 260, 340, 460, 700].find((n) => n >= bout) || bout;
  let mieux: Point = [8, 0];
  if (bureau.matches || paysage.matches || ecran === 3)
    for (let h = 5; h <= 30; h++) {
      const c = Math.min(l / (Math.ceil(BASE / h) + (n > BASE ? 0.6 + Math.ceil((n - BASE) / h) : 0)), haut / h);
      if (c > mieux[1]) mieux = [h, c];
    }
  else {
    const cols = Math.ceil(bout > BASE ? BOUT + 1.6 + Math.floor((bout - 1 - BASE) / 8) : BOUT);
    mieux[1] = l / ([23, 30, 38, 48, 64, 90].find((n) => n >= cols) || cols);
  }
  if (mieux[0] === H && mieux[1] === cote) return;
  [H, cote] = mieux;
  BOUT = Math.ceil(BASE / H);
  ici = new Map<string, Point>();
  depart = null;
}
const place = (i: number): Point => {
  const a = i < BASE ? i : i - BASE,
    col = Math.floor(a / H),
    k = a % H;
  return [i < BASE ? col : BOUT + 0.6 + col, col % 2 ? H - 1 - k : k];
};
const xy = (i: number): Point => {
  const c = taille(),
    [a, b] = place(i);
  return [a * c, TETE + (H - 1 - b) * c];
};
const vus = (): [string[], string[]] => {
  let o = ordre.filter((id) => id !== tenu),
    k = couts.filter((id) => id !== tenu);
  if (tenu && survol !== null) {
    const c = P[tenu].contre || [];
    o = o.filter((id) => !c.includes(id));
    k = k.filter((id) => !c.includes(id));
    creuse(P[tenu]) ? k.push(tenu) : o.splice(Math.min(survol, o.length), 0, tenu);
  }
  return [o, k];
};
const somme = (l: string[]) => total(l.map((id) => P[id].v));
const chiffres = (o: string[], k: string[]) => {
  const de = (l: string[], t: (id: string) => boolean) => somme(l.filter(t));
  return {
    reste: deficit([...o, ...k].map((id) => P[id])),
    entre: RECETTES + de(o, (i) => P[i].g === "rp") - de(k, (i) => P[i].g === "rm"),
    sort: DEPENSES - de(o, (i) => P[i].g === "dm") + de(k, (i) => P[i].g === "dp"),
  };
};
function plan() {
  const [o, k] = vus(),
    cases = new Map<number, Case>(),
    couvre = new Map<number, string>();
  let s = BASE;
  for (const id of k) {
    const a = Math.round(s);
    s += P[id].v;
    for (let i = a; i < Math.round(s); i++) couvre.set(i, id);
  }
  s = 0;
  for (const id of o) {
    const a = Math.round(s);
    s += P[id].v;
    for (let i = a, n = 0; i < Math.round(s); i++, n++) cases.set(i, { id, cle: id + n });
  }
  return { o, k, cases, couvre, fin: Math.round(TROU + somme(k)), total: TROU + somme(k) };
}
const ton = (id: string) => teintes[P[id].g][vus()[0].filter((j) => P[j].g === P[id].g).indexOf(id) % 3];
type Miette = { id: string; i: number; X: number; Y: number; h: number };
function miettes(): Miette[] {
  if (ecran !== 3) return [];
  const { o, k, cases, couvre, fin } = plan(),
    c = taille(),
    vues = new Set([...couvre.values(), ...[...cases.values()].map((z) => z.id)]),
    ranger = (l: string[], de: number, max: number) =>
      l.flatMap((id) => {
        const a = de;
        de += P[id].v;
        if (vues.has(id)) return [];
        const i = Math.min(max, Math.floor((a + de) / 2)),
          bas = Math.min(0.9, Math.max(0, a - i)),
          h = Math.max(3, (Math.min(1, Math.max(bas + 0.1, de - i)) - bas) * c),
          [X, Y] = xy(i),
          descend = Math.floor((i < BASE ? i : i - BASE) / H) % 2;
        return [{ id, i, X, Y: descend ? Y + bas * c : Y + c - bas * c - h, h }];
      });
  return [...ranger(o, 0, Infinity), ...ranger(k, TROU, fin - 1)];
}
const actif = () => (tenu ? null : pointe || choisi);
function peindre() {
  const { o, cases, couvre, fin, total } = plan(),
    bout = Math.max(fin, ...[...cases.keys()].map((i) => i + 1));
  cadrer(bout);
  const c = taille(),
    [w, haut] = espace(),
    x = toile($<HTMLCanvasElement>("boite"), w, TETE + haut + 1),
    fond = css("--fond"),
    encre = css("--encre"),
    q = calme ? 1 : Math.min(1, (performance.now() - t0) / 180),
    e = 1 - (1 - q) ** 3;
  const cle = (a: number, b: number) => a.toFixed(1) + "," + b,
    grille = new Map<string, number>();
  for (let i = 0; i < bout; i++) grille.set(cle(...place(i)), i);
  const autour = (i: number) => {
    const [a, b] = place(i);
    return [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ].map(([u, v]) => grille.get(cle(a + u, b + v)));
  };
  const bord = (X: number, Y: number, n: number, d = 0) => {
    x.beginPath();
    const L = [
      [X + c - d, Y, X + c - d, Y + c],
      [X, Y + d, X + c, Y + d],
      [X + d, Y, X + d, Y + c],
      [X, Y + c - d, X + c, Y + c - d],
    ][n];
    x.moveTo(L[0], L[1]);
    x.lineTo(L[2], L[3]);
    x.stroke();
  };
  x.fillStyle = css("--trou");
  for (let i = 0; i < fin; i++) {
    const [X, Y] = xy(i);
    x.fillRect(X + 0.5, Y + 0.5, c - 1, c - 1);
  }
  x.lineWidth = 1.5;
  x.setLineDash([3, 2]);
  for (const [i, id] of couvre) {
    x.strokeStyle = coul(P[id]);
    const [X, Y] = xy(i);
    autour(i).forEach((j, n) => {
      if (j === undefined || couvre.get(j) !== id) bord(X, Y, n, 1);
    });
  }
  x.setLineDash([]);
  const pos = new Map<string, Point>();
  for (const [i, z] of cases) {
    const but = xy(i),
      d = depart?.get(z.cle) || but;
    pos.set(z.cle, [d[0] + (but[0] - d[0]) * e, d[1] + (but[1] - d[1]) * e]);
  }
  for (const z of cases.values()) {
    const [X, Y] = pos.get(z.cle)!;
    x.globalAlpha = z.id === tenu ? 0.55 : 1;
    x.fillStyle = ton(z.id);
    x.fillRect(X, Y, c + 0.3, c + 0.3);
  }
  x.globalAlpha = 1;
  for (const [i, z] of cases) {
    const [X, Y] = pos.get(z.cle)!;
    autour(i).forEach((j, n) => {
      const m = j !== undefined && cases.get(j)?.id === z.id;
      x.strokeStyle = m ? "rgba(255,255,255,.25)" : fond;
      x.lineWidth = m ? 1 : 2;
      bord(X, Y, n);
    });
  }
  const vif = actif(),
    petites = miettes();
  if (ecran === 3 && vif) {
    x.globalAlpha = 0.6;
    x.fillStyle = fond;
    for (const i of new Set([...cases.keys(), ...couvre.keys()]))
      if ((cases.get(i)?.id ?? couvre.get(i)) !== vif) x.fillRect(...xy(i), c, c);
    x.globalAlpha = 1;
  }
  if (ecran === 3 && c >= 20) {
    const prises = new Set(petites.map((m) => m.i)),
      dites = new Set<string>();
    x.font = `600 ${Math.min(14, c * 0.42)}px system-ui`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (const [i, id] of [...[...cases].map(([i, z]): [number, string] => [i, z.id]), ...[...couvre].filter(([i]) => !cases.has(i))]) {
      if (dites.has(id) || prises.has(i)) continue;
      dites.add(id);
      const [X, Y] = xy(i);
      x.globalAlpha = vif && id !== vif ? 0.45 : 1;
      x.fillStyle = creuse(P[id]) ? coul(P[id]) : fond;
      x.fillText(f(P[id].v), X + c / 2, Y + c / 2);
    }
    x.textBaseline = "alphabetic";
    x.globalAlpha = 1;
  }
  for (const { id, X, Y, h } of petites) {
    const cout = creuse(P[id]);
    x.globalAlpha = vif && id !== vif ? 0.4 : 1;
    x.fillStyle = cout ? css("--trou") : ton(id);
    x.fillRect(X, Y, c, h);
    x.strokeStyle = cout ? coul(P[id]) : fond;
    x.lineWidth = cout ? 1.5 : 1;
    x.setLineDash(cout ? [3, 2] : []);
    x.strokeRect(X + 0.5, Y, c - 1, h);
  }
  x.globalAlpha = 1;
  x.setLineDash([]);
  let coin: Point | null = null;
  if (vif) {
    x.strokeStyle = encre;
    x.lineWidth = 2.5;
    x.lineCap = "square";
    const m = creuse(P[vif]) ? couvre : new Map([...cases].map(([i, z]) => [i, z.id]));
    for (const [i, id] of m)
      if (id === vif) {
        const [X, Y] = m === couvre ? xy(i) : pos.get(cases.get(i)!.cle)!;
        if (!coin || Y < coin[1] - 1 || (Y < coin[1] + 1 && X + c > coin[0])) coin = [X + c, Y];
        autour(i).forEach((j, n) => {
          if (j === undefined || m.get(j) !== vif) bord(X, Y, n, 1);
        });
      }
    x.lineCap = "butt";
    for (const { id, X, Y, h } of petites) if (id === vif) x.strokeRect(X + 1, Y, c - 2, h);
  }
  const s = Math.round(total - PIB * 0.03);
  x.strokeStyle = encre;
  x.lineWidth = 2;
  x.setLineDash([5, 3]);
  for (let i = 0; i < s; i++)
    autour(i).forEach((j, n) => {
      if (j !== undefined && j >= s) bord(...xy(i), n);
    });
  x.setLineDash([]);
  x.font = "600 12px system-ui";
  x.fillStyle = encre;
  x.textAlign = "center";
  const mot = (t: string, i: number) => x.fillText(t, Math.min(w - 36, Math.max(36, xy(i)[0] + c / 2)), TETE - 6);
  mot("3 % du PIB", s);
  mot("équilibre", fin - 1);
  const croix = $("croix");
  croix.hidden = !coin || ecran === 3;
  if (vif && coin) {
    croix.setAttribute("aria-label", "Retirer : " + P[vif].nom);
    if (bureau.matches && !doigt) {
      croix.style.left = Math.min(w - 14, coin[0]) + "px";
      croix.style.top = coin[1] + "px";
    }
  }
  ici = pos;
  if (q < 1) boucle = requestAnimationFrame(peindre);
  else {
    boucle = 0;
    depart = null;
  }
}
function bouger(de?: [string, Point][] | null) {
  cancelAnimationFrame(boucle);
  depart = new Map(ici);
  if (de) for (const [a, b] of de) depart.set(a, b);
  t0 = performance.now();
  peindre();
  dire();
  bulle();
}
const compte = (n: number) => `${n} mesure${n > 1 ? "s" : ""}`;
let efface: [string[], string[]] | null = null;
function dire() {
  const [o, k] = vus(),
    { reste, entre, sort } = chiffres(o, k),
    seuil = PIB * 0.03;
  $("deficit").textContent = (reste < 0 ? "Excédent : " : "Déficit : ") + f(Math.abs(reste)) + " milliards";
  $("poses").textContent = o.length + k.length ? compte(o.length + k.length) : "";
  $("etat").textContent =
    reste <= 0
      ? "Les comptes sont équilibrés"
      : reste <= seuil
        ? `À ${f(reste)} milliards de l’équilibre`
        : `${f(reste - seuil)} milliards au-dessus de 3 % du PIB`;
  $("entre").textContent = "+" + f(Math.round(entre));
  $("sort").textContent = "−" + f(Math.round(sort));
  const pleine = ordre.length + couts.length > 0;
  $<HTMLButtonElement>("fin").disabled = $<HTMLButtonElement>("envoi").disabled = !pleine;
  if (pleine) efface = null;
  $<HTMLButtonElement>("vider").disabled = !pleine && !efface;
  $("vider").lastElementChild!.textContent = efface ? "Annuler" : "Recommencer";
  $("vider").classList.toggle("annule", !!efface);
  const r = $("reste"),
    ajoute = somme(k);
  r.hidden = bureau.matches || ecran === 3 || !(o.length + k.length);
  if (r.hidden) return;
  const titre = document.createElement("b"),
    suite = document.createElement("small");
  titre.textContent = reste > 0.05 ? "Il manque " + f(reste) + " Mds" : reste < -0.05 ? f(-reste) + " Mds de trop" : "Équilibre";
  suite.textContent = (ajoute && reste > ajoute ? `dont ${f(ajoute)} ajoutés · ` : "") + compte(o.length + k.length);
  r.replaceChildren(titre, suite);
  const { cases, fin } = plan(),
    c = taille(),
    droite = Math.max(...Array.from({ length: Math.max(fin, 1) }, (_, i) => xy(i)[0])) + c,
    gauche = Math.min(droite, Math.max(0, ...[...cases.keys()].map((i) => xy(i)[0] + c)));
  r.style.left = Math.max(0, Math.min(droite - r.offsetWidth - 4, (gauche + droite - r.offsetWidth) / 2)) + "px";
  r.style.top = TETE + (H * c - r.offsetHeight) / 2 + "px";
}
let dedans = false;
function silhouette(c: HTMLCanvasElement, id: string) {
  const cote = Math.min(14, (bureau.matches ? 44 : 54) / Math.max(...[...ordre, ...couts].flatMap((i) => boiteDe(P[i], 1)))),
    [w, h] = boiteDe(P[id], cote);
  dessine(toile(c, w + 1, h + 1), P[id], 0, 0, cote, creuse(P[id]) ? undefined : ton(id));
}
function marquer() {
  const id = actif(),
    rang = [...ordre, ...couts].indexOf(id!);
  for (const m of $("mesures").querySelectorAll<HTMLElement>(".mesure")) {
    m.classList.toggle("vive", m.dataset.id === id);
    m.setAttribute("aria-pressed", String(m.dataset.id === choisi));
  }
  $("forme").hidden = rang < 0 || !bureau.matches;
  if (!$("forme").hidden) silhouette($<HTMLCanvasElement>("forme"), id!);
  $("vliste").textContent = rang < 0 || bureau.matches ? titreListe : `${rang + 1} / ${ordre.length + couts.length}`;
}
function amener(id: string | null) {
  if (id && bureau.matches) $("mesures").querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: "nearest" });
}
function bulle() {
  if (ecran === 3) marquer();
  const b = $("bulle"),
    id = tenu || actif(),
    alerte = tenu ? echange("Enlèvera", [tenu], chasses(tenu)) : "",
    { cases, couvre, o, k } = plan(),
    places = [...couvre, ...[...cases].map(([i, z]): [number, string] => [i, z.id])]
      .filter((a) => a[1] === id)
      .map(([i]) => xy(i))
      .concat(miettes().flatMap((m): Point[] => (m.id === id ? [[m.X, m.Y]] : []))),
    vide = !tenu && !(o.length + k.length);
  b.hidden = (ecran === 3 && !(bureau.matches && dedans)) || (!vide && (!places.length || (!!tenu && !alerte)));
  b.classList.toggle("alerte", !!alerte);
  b.classList.toggle("doigt", doigt && !vide && !tenu);
  b.classList.toggle("fixe", !bureau.matches && !vide);
  b.classList.toggle("debut", vide);
  if (b.hidden) return;
  const [w, h] = espace(),
    c = taille();
  if (vide) {
    const titre = document.createElement("strong");
    titre.textContent = `Il manque ${f(TROU)} milliards`;
    b.replaceChildren(titre, "1 carré vide = 1 milliard à trouver.", document.createElement("br"), "Posez des mesures pour les remplir.");
    b.style.left = (w - b.offsetWidth) / 2 + "px";
    b.style.top = TETE + (Math.min(h, H * c) - b.offsetHeight) / 2 + "px";
    return;
  }
  const p = P[id!],
    fort = document.createElement("b");
  fort.textContent = `${nature(p)} ${signe(p)} milliard${p.v < 2 ? "" : "s"}`;
  fort.className = p.g;
  alerte ? b.replaceChildren(alerte) : b.replaceChildren(p.nom, fort);
  if (!alerte && remplace?.id === id) b.append(remplace!.texte);
  if (!bureau.matches) {
    const sommet = aCote() ? 0 : TETE + Math.min(h, H * c) + 6,
      gauche = aCote() ? w + 20 : 0;
    if (!alerte) {
      const texte = document.createElement("div"),
        nom = document.createElement("span"),
        suite = document.createElement("small");
      nom.textContent = p.nom;
      fort.textContent = signe(p);
      suite.textContent = remplace?.id === id ? remplace!.texte : "";
      texte.append(nom, suite);
      b.replaceChildren(texte, fort);
    }
    b.style.left = gauche + "px";
    b.style.top = sommet + "px";
    $("croix").style.left = gauche + w - 24 + "px";
    $("croix").style.top = sommet + b.offsetHeight / 2 + "px";
    return;
  }
  const X = places.map((a) => a[0]),
    Y = places.map((a) => a[1]),
    haut = Math.min(...Y) - b.offsetHeight - (doigt ? 8 : 18),
    dessus = haut >= 0,
    droite = Math.max(...X) + c + 22,
    cote = droite + b.offsetWidth <= w ? droite : Math.min(...X) - b.offsetWidth - 10,
    centre = (Math.min(...X) + Math.max(...X) + c - b.offsetWidth) / 2,
    gauche = Math.max(0, Math.min(w - b.offsetWidth, dessus ? centre : cote)),
    sommet = dessus ? haut : Math.min(...Y);
  b.style.left = gauche + "px";
  b.style.top = sommet + "px";
  if (doigt) {
    $("croix").style.left = gauche + b.offsetWidth - 4 + "px";
    $("croix").style.top = sommet + 4 + "px";
  }
}
const forme = (v: number): Point[] => {
  const n = Math.max(1, Math.round(v)),
    h = n > 35 ? 8 : n > 20 ? 6 : n > 12 ? 5 : n > 9 ? 4 : n > 3 ? 3 : n > 1 ? 2 : 1;
  return Array.from({ length: n }, (_, i) => [Math.floor(i / h), i % h]);
};
function dessine(x: CanvasRenderingContext2D, p: Piece, X: number, Y: number, c: number, teinte = teintes[p.g][0]): Point[] {
  const F = forme(p.v),
    h = Math.max(...F.map((a) => a[1])),
    pris = new Set(F.map(String)),
    cout = creuse(p);
  for (const [a, b] of F) {
    const u = X + a * c,
      v = Y + (h - b) * c;
    x.fillStyle = cout ? css("--trou") : teinte;
    x.fillRect(u, v, c + 0.3, c + 0.3);
    x.strokeStyle = cout ? css("--fond") : "rgba(255,255,255,.25)";
    x.lineWidth = 1;
    x.strokeRect(u + 0.5, v + 0.5, c - 1, c - 1);
    if (cout) {
      x.strokeStyle = coul(p);
      x.lineWidth = 1.5;
      x.setLineDash([3, 2]);
      x.beginPath();
      if (!pris.has(String([a + 1, b]))) {
        x.moveTo(u + c - 1, v);
        x.lineTo(u + c - 1, v + c);
      }
      if (!pris.has(String([a - 1, b]))) {
        x.moveTo(u + 1, v);
        x.lineTo(u + 1, v + c);
      }
      if (!pris.has(String([a, b + 1]))) {
        x.moveTo(u, v + 1);
        x.lineTo(u + c, v + 1);
      }
      if (!pris.has(String([a, b - 1]))) {
        x.moveTo(u, v + c - 1);
        x.lineTo(u + c, v + c - 1);
      }
      x.stroke();
      x.setLineDash([]);
    }
  }
  return F.map(([a, b]) => [X + a * c, Y + (h - b) * c]);
}
const boiteDe = (p: Piece, c = taille()): Point => {
  const F = forme(p.v);
  return [(Math.max(...F.map((a) => a[0])) + 1) * c, (Math.max(...F.map((a) => a[1])) + 1) * c];
};
const court = (dit: string) => {
  const debut = dit.split(/\. | ; /)[0],
    c = debut.match(/^.*?\b20\d\d/)?.[0] ?? debut;
  return c === dit ? c : c + "…";
};
function carte(p: Piece) {
  const d = document.createElement("div");
  d.className = "piece";
  d.dataset.id = p.id;
  d.innerHTML = `<button class="prise" aria-label="${p.nom}"><canvas></canvas></button><div><strong>${p.nom}</strong><span class="source"><button class="court" aria-label="Source : ${p.dit}">${court(p.dit)}</button><a href="${p.src}" target="_blank" rel="noopener">${p.dit}</a></span>${origine === "debat" ? `<a class="sort" href="${debat[p.id][1]}" target="_blank" rel="noopener">${sorts[debat[p.id][0]]}</a>` : ""}<span class="vire" hidden></span></div><b class="${p.g}">${signe(p)}</b>`;
  const c = bureau.matches ? W() / 23 : 9,
    [w, h] = boiteDe(p, c);
  dessine(toile(d.querySelector("canvas")!, w + 1, h + 1), p, 0, 0, c);
  return d;
}
const choisies = (o: Filtre) => pieces.filter((p) => (o === "debat" ? p.id in debat : p.de.includes(o)));
function mieux(l: Piece[]): number {
  if (!l.length) return 0;
  const lies = (p: Piece) => l.filter((a) => p.contre?.includes(a.id)),
    p = l.reduce((a, b) => (lies(b).length > lies(a).length ? b : a));
  if (!lies(p).length) return total(l.map((a) => a.v));
  const reste = l.filter((a) => a !== p);
  return Math.max(p.v + mieux(reste.filter((a) => !p.contre!.includes(a.id))), mieux(reste));
}
function bilanDebat() {
  const l = choisies("debat"),
    manque = TROU - mieux(l.filter((p) => !creuse(p)));
  return `${l.length} mesures. ${
    manque <= 0
      ? "Elles suffisent pour l’équilibre."
      : `Avec elles seules, il manque toujours au moins ${Math.floor(manque)} milliards : l’équilibre est impossible, ${manque > PIB * 0.03 ? "et 3 % du PIB aussi" : "mais 3 % du PIB est possible"}.`
  }`;
}
function lot() {
  const choix: string[] = [];
  if (!origine) return choix;
  for (const p of choisies(origine).sort((a, b) => b.v - a.v))
    if (!p.contre?.some((c) => choix.includes(c))) choix.push(p.id);
  return choix;
}
function liste() {
  document.querySelectorAll<HTMLElement>("#tri button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === tri)));
  $("tri").hidden = $("menu").hidden = !!origine;
  $("menu").replaceChildren(...[...document.querySelector(`#tri [data-t=${tri}]`)!.childNodes].map((n) => n.cloneNode(true)));
  $("lot").hidden = $("sansfiltre").hidden = !origine;
  $("filtre").querySelector("span")!.textContent = origine ? noms[origine].split(" (")[0] : "Filtrer";
  document.querySelectorAll<HTMLElement>("#choix button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.o === origine)));
  $("lotnote").textContent =
    origine === "adopte"
      ? "Seulement les principales mesures. Le vrai budget prévoit 158 milliards de déficit, car d’autres dépenses augmentent, comme les intérêts de la dette et les retraites."
      : origine === "debat"
        ? bilanDebat()
        : "Seulement les mesures de ce jeu, pas tout un programme.";
  const groupes: Groupe[] = origine ? ["rp", "rm", "dp", "dm"] : [tri];
  $("liste").replaceChildren(
    ...groupes.flatMap((g) => {
      const cartes = (origine ? choisies(origine) : pieces)
        .filter((p) => p.g === g)
        .sort((a, b) => b.v - a.v)
        .map(carte);
      if (!origine || !cartes.length) return cartes;
      const titre = document.createElement("h2");
      titre.textContent = document.querySelector(`#tri [data-t=${g}]`)!.textContent;
      return [titre, ...cartes];
    }),
  );
  posees();
}
const posee = (id: string) => ordre.includes(id) || couts.includes(id);
const chasses = (id: string) => (posee(id) ? [] : (P[id].contre || []).filter(posee));
const effet = (l: string[]) => total(l.map((id) => (creuse(P[id]) ? -P[id].v : P[id].v)));
const echange = (mot: string, viennent: string[], partent: string[]) => {
  if (!partent.length) return "";
  const net = effet(viennent) - effet(partent),
    bilan =
      Math.abs(net) < 0.05
        ? "rien ne change"
        : `${net > 0 ? "gain" : "perte"} de ${f(Math.abs(net))} milliard${Math.abs(net) < 2 ? "" : "s"}`;
  return `${mot} : ${partent.map((c) => P[c].nom).join(", ")}\nAu total, ${bilan}`;
};
function posees() {
  for (const d of document.querySelectorAll<HTMLElement>("#liste .piece")) {
    const id = d.dataset.id!,
      o = posee(id),
      alerte = echange("Enlèvera", [id], chasses(id)),
      vire = d.querySelector<HTMLElement>(".vire")!;
    vire.textContent = alerte;
    vire.hidden = !alerte;
    d.querySelector<HTMLElement>(".source")!.hidden = !!alerte;
    d.querySelector("button")!.setAttribute("aria-label", P[id].nom + (alerte && ". " + alerte));
    d.classList.toggle("posee", o);
    d.querySelector("button")!.setAttribute("aria-pressed", String(o));
  }
  const partants = echange(
    "Enlèvera",
    lot().filter((id) => !posee(id)),
    [...new Set(lot().flatMap(chasses))],
  );
  $("lotvire").textContent = partants;
  $("lotvire").hidden = !partants;
  $("tout").textContent = lot().every(posee) ? "Tout retirer" : "Tout poser";
  noter();
}
function oter(id: string) {
  if (pointe === id) pointe = null;
  ordre = ordre.filter((i) => i !== id);
  couts = couts.filter((i) => i !== id);
}
function poser(id: string, rang = ordre.length) {
  oter(id);
  const vires = (P[id].contre || []).filter(posee);
  vires.forEach(oter);
  remplace = vires.length ? { id, texte: echange("Remplace", [id], vires) } : null;
  creuse(P[id]) ? couts.push(id) : ordre.splice(rang, 0, id);
  choisi = bureau.matches ? id : null;
}
let armee = false;
let geste: Geste | null = null;
const main = $<HTMLCanvasElement>("main");
function saisir(e: PointerEvent, id: string, deBoite: boolean) {
  if (e.button) return;
  geste = { id, deBoite, x: e.clientX, y: e.clientY, doigt: e.pointerType !== "mouse", n: e.pointerId, w: 0, h: 0, X: 0, Y: 0, vu: false };
}
function suivre(e: PointerEvent) {
  if (!geste || e.pointerId !== geste.n) return;
  if (!tenu) {
    if (Math.hypot(e.clientX - geste.x, e.clientY - geste.y) < 6) return;
    tenu = geste.id;
    choisi = pointe = null;
    const [w, h] = boiteDe(P[tenu]);
    dessine(toile(main, w + 1, h + 1), P[tenu], 0, 0, taille());
    geste.w = w;
    geste.h = h;
    main.hidden = false;
    document.body.style.cursor = "grabbing";
  }
  const X = e.clientX - geste.w / 2,
    Y = e.clientY - geste.h / 2 - (geste.doigt ? 46 : 0);
  geste.X = X;
  geste.Y = Y;
  main.style.transform = `translate(${X}px,${Y}px)`;
  const r = $("boite").getBoundingClientRect(),
    cx = X + geste.w / 2 - r.left,
    cy = Y + geste.h / 2 - r.top,
    c = taille(),
    avant = survol;
  if (cx < -c || cx > r.width + c || cy < -c || cy > r.height + c) survol = null;
  else {
    const col = Math.max(0, Math.floor(cx / c)),
      b = Math.max(0, Math.min(H - 1, H - 1 - Math.floor((cy - TETE) / c))),
      i = col * H + (col % 2 ? H - 1 - b : b);
    let s = 0,
      r2 = 0;
    for (const id of ordre) {
      if (id === tenu || P[tenu].contre?.includes(id)) continue;
      if (s + P[id].v / 2 > i) break;
      s += P[id].v;
      r2++;
    }
    survol = r2;
  }
  if (survol !== avant || !geste.vu) {
    geste.vu = true;
    bouger();
  }
}
function lacher(e: PointerEvent) {
  if (!geste || e.pointerId !== geste.n) return;
  const g = geste;
  geste = null;
  if (!tenu) {
    if (e.type === "pointerup" && g.deBoite) {
      muet = choisi === g.id ? g.id : null;
      choisi = muet ? null : g.id;
      if (muet) pointe = null;
      bouger();
    }
    return;
  }
  const id = tenu,
    r = $("boite").getBoundingClientRect();
  main.hidden = true;
  document.body.style.cursor = "";
  const annule = e.type === "pointercancel";
  let de: [string, Point][] | null = null;
  if (!annule) {
    if (survol !== null) {
      const rang = survol;
      poser(id, rang);
      de = dessine(document.createElement("canvas").getContext("2d")!, P[id], g.X - r.left, g.Y - r.top, taille()).map((p, n) => [
        id + n,
        p,
      ]);
    } else oter(id);
  }
  tenu = survol = null;
  fini = performance.now();
  bouger(de);
  posees();
}
let fini = -1000;
const filtres = $<HTMLDialogElement>("filtres");
$("choix").append(
  ...(Object.entries(noms) as [Filtre, string][]).map(([o, nom]) => {
    const b = document.createElement("button"),
      k = document.createElement("span");
    b.dataset.o = o;
    k.className = "doux";
    k.textContent = String(choisies(o).length);
    b.append(nom, k);
    return b;
  }),
);
function filtrer(o: Filtre | "") {
  origine = o;
  filtres.close();
  liste();
}
$("filtre").onclick = () => filtres.showModal();
$("sansfiltre").onclick = () => filtrer("");
$("choix").onclick = (e) => {
  const o = (e.target as Element).closest("button")?.dataset.o as Filtre | undefined;
  if (o) filtrer(o === origine ? "" : o);
};
$("ffermer").onclick = () => filtres.close();
filtres.onclick = (e) => {
  if (e.target === filtres) filtres.close();
};
$("tout").onclick = () => {
  const l = lot(),
    pleins = l.every(posee);
  l.filter((id) => pleins || !posee(id)).forEach((id) => (pleins ? oter(id) : poser(id)));
  choisi = null;
  bouger();
  posees();
};
$("vider").onclick = () => {
  const avant: [string[], string[]] = [ordre, couts];
  [ordre, couts] = efface ?? [[], []];
  efface = efface ? null : avant;
  choisi = null;
  bouger();
  posees();
};
let appui = 0;
$("liste").onpointerdown = (e) => {
  appui = e.clientY;
  const cible = e.target as Element,
    d = cible.closest<HTMLElement>(".piece");
  if (!d || cible.closest(".source")) return;
  if (e.pointerType !== "mouse" && !cible.closest(".prise")) return;
  saisir(e, d.dataset.id!, false);
};
$("liste").onclick = (e) => {
  const cible = e.target as Element,
    d = cible.closest<HTMLElement>(".piece");
  const source = cible.closest(".source"),
    titre = !!source && !!e.detail && appui < source.getBoundingClientRect().top;
  if (titre) e.preventDefault();
  if (!titre && cible.closest(".court")) {
    d!.classList.add("ouverte");
    d!.querySelector("a")!.focus({ preventScroll: true });
    return;
  }
  if (!d || (!titre && cible.closest("a")) || performance.now() - fini < 250) return;
  const id = d.dataset.id!;
  if (posee(id)) {
    oter(id);
    choisi = null;
  } else poser(id);
  bouger();
  posees();
};
$("liste").ondragstart = (e) => e.preventDefault();
function trouver(e: MouseEvent, marge = 12) {
  const r = $("boite").getBoundingClientRect(),
    X = e.clientX - r.left,
    Y = e.clientY - r.top,
    c = taille(),
    { cases, couvre } = plan();
  const loin = (m: Miette) => Math.max(m.Y - Y, 0, Y - m.Y - m.h),
    petite = miettes()
      .filter((m) => X >= m.X && X < m.X + c && loin(m) <= (doigt ? 5 : 1))
      .sort((a, b) => loin(a) - loin(b))[0];
  if (petite) return petite.id;
  let d = marge,
    id: string | null = null;
  for (const [i, z] of [...cases].map(([i, z]): [number, string] => [i, z.id]).concat([...couvre].filter(([i]) => !cases.has(i)))) {
    const [a, b] = xy(i),
      l = Math.hypot(Math.max(a - X, 0, X - a - c), Math.max(b - Y, 0, Y - b - c));
    if (l < d) {
      d = l;
      id = z;
    }
  }
  return id;
}
$("boite").onclick = (e) => {
  if (ecran !== 3) return;
  const id = trouver(e);
  choisi = id === choisi ? null : id;
  dedans = true;
  peindre();
  bulle();
  amener(id);
};
$("boite").onpointerdown = (e) => {
  if (ecran === 3) return;
  armee = false;
  const id = trouver(e, choisi ? 1 : 12);
  if (id) saisir(e, id, true);
  else if (choisi) {
    choisi = null;
    bouger();
  }
};
function pointer(id: string | null) {
  if (id === pointe) return;
  pointe = id;
  if (!boucle) peindre();
  bulle();
}
$("boite").onpointermove = (e) => {
  if (e.pointerType !== "mouse" || geste) return;
  const id = trouver(e);
  $("boite").style.cursor = id ? (ecran === 3 ? "pointer" : "grab") : "";
  if (id !== muet) muet = null;
  const autre = id !== pointe || !dedans;
  dedans = true;
  pointer(muet ? null : id);
  if (ecran === 3 && autre) {
    bulle();
    amener(actif());
  }
};
$("cadre").onpointerleave = () => {
  muet = null;
  dedans = false;
  pointer(null);
  if (ecran === 3) bulle();
};
$("croix").onpointerdown = () => {
  armee = true;
};
$("croix").onclick = (e) => {
  const id = actif(),
    voulu = armee || !e.detail;
  armee = false;
  if (!id || !voulu) return;
  oter(id);
  if (choisi === id) choisi = null;
  bouger();
  posees();
};
addEventListener("pointermove", suivre);
addEventListener("pointerup", lacher);
addEventListener("pointercancel", lacher);
addEventListener("pointerdown", (e: PointerEvent) => {
  const cible = e.target as Element;
  if (!choisi || cible.closest("#boite, #croix, #vider, #mesures, #pas, #actions") || (e.pointerType === "mouse" && cible.closest(".piece") && !cible.closest(".source")))
    return;
  choisi = null;
  bouger();
});
addEventListener("pointerdown", (e: PointerEvent) => void (doigt = e.pointerType !== "mouse"), true);
$("tri").onclick = (e) => {
  const t = (e.target as Element).closest("button")?.dataset.t;
  if (t) {
    tri = t as Groupe;
    liste();
    deplier(false);
  }
};
function deplier(oui: boolean) {
  $("tri").classList.toggle("ouvert", oui);
  $("menu").setAttribute("aria-expanded", String(oui));
}
$("menu").onclick = () => deplier(!$("tri").classList.contains("ouvert"));
let ferme = false;
addEventListener(
  "pointerdown",
  (e) => {
    ferme = $("tri").classList.contains("ouvert") && !(e.target as Element).closest("#tri, #menu");
    if (!ferme) return;
    e.stopPropagation();
    deplier(false);
  },
  true,
);
addEventListener(
  "click",
  (e: MouseEvent) => {
    if (!ferme || !e.detail) return;
    ferme = false;
    e.stopPropagation();
    e.preventDefault();
  },
  true,
);
addEventListener("keydown", (e) => {
  if ((e as KeyboardEvent).key === "Escape") deplier(false);
});
function jeton(x: CanvasRenderingContext2D, X: number, Y: number, c: number, col: string, rond: boolean, trait = 0) {
  const d = c - 1 - trait,
    p = trait / 2;
  x.beginPath();
  if (rond) x.arc(X + p + d / 2, Y + p + d / 2, d / 2, 0, 7);
  else x.rect(X + p, Y + p, d, d);
  if (trait) {
    x.strokeStyle = col;
    x.lineWidth = trait;
    x.stroke();
  } else {
    x.fillStyle = col;
    x.fill();
  }
}
type Colonne = { n: number; c: number; X: number };
const ENTRE = 14,
  COURTS: Record<string, string> = {
    "Cotisations sociales": "Cotisations",
    "Ventes, dividendes…": "Ventes, divers",
    "Autres impôts, taxes": "Autres taxes",
    "Impôt sur le revenu": "Impôt revenu",
    "Impôt sur les sociétés": "Impôt sociétés",
    "Taxes sur les salaires": "Taxes salaires",
    "Énergie, carburants": "Énergie",
    "Arrêts maladie, handicap": "Arrêts, handicap",
    "RSA, aides au loyer": "RSA, loyers",
    "Économie, transports": "Économie",
    "Services de l’État": "Services d’État",
    "Europe, autres pays": "Europe, monde",
    "Culture, sport, médias": "Culture, sport",
    "Construction, éclairage": "Construction",
    "Environnement, déchets": "Environnement",
    "Intérêts de la dette": "Dette (intérêts)",
    "Police, justice, pompiers": "Police, justice",
  };
const hautPile = () => {
  const libre = fenetre() - $("pile").offsetTop;
  return paysage.matches ? Math.max(345, libre - 12) : Math.max(420, Math.min(640, libre - 90));
};
function grille(): [number, number] {
  if (!bureau.matches) {
    const haut = hautPile(),
      bande = Math.max(18, (W() - ENTRE) / 2 - (paysage.matches ? 225 : 136)),
      n = Math.round(Math.sqrt((DEPENSES * bande) / haut));
    return [n, Math.floor(Math.min(bande / n, haut / Math.ceil(DEPENSES / n)) * 20) / 20];
  }
  const large = (Math.min(1500, largeur()) - 540) / 2,
    haut = innerHeight - 206;
  let mieux: [number, number] = [24, 5];
  for (let n = 24; n <= 80; n++) {
    const c = Math.floor(Math.min(large / n, haut / Math.ceil(DEPENSES / n)) * 10) / 10;
    if (c > mieux[1]) mieux = [n, c];
  }
  return mieux;
}
type Zone = { nom: string; v: number; col: string; rond: boolean; a: number; b: number };
type Jeton = { X: number; Y: number; c: number; a: number; col: string; rond: boolean; trait: number; zone: string };
type Etiquette = { y: number; m: number; v: number; rond: boolean };
type Scene = { jetons: Map<string, Jeton>; noms: Map<string, Etiquette>; haut: number };
type Cale = { el: HTMLElement; k: number; m: number; trait: number; dont: boolean };
const MANQUE = "Il manque";
let pourcent = false;
const part = (v: number, rond: boolean, precis = true) => {
  const p = (v / (rond ? RECETTES : DEPENSES)) * 100;
  return p > 0 && p < 0.05 ? "< 0,1\u00a0%" : f(precis ? p : Math.round(p)) + "\u00a0%";
};
const etiquette = (nom: string, v: number, rond: boolean) =>
  nom === MANQUE
    ? pourcent
      ? part(v, false, bureau.matches) + (bureau.matches ? " des dépenses" : "")
      : f(v)
    : pourcent
      ? part(v, rond, bureau.matches)
      : f(Math.round(v));
let zones: Zone[] = [],
  cales: Cale[] = [],
  vise = "",
  ouvert = "",
  vue: Scene | null = null,
  image = 0,
  maille = { n: 1, c: 1, h: 0, w: 0, marge: 0, coupe: 0, place: 0, propre: 0, autre: 0 },
  colonnes: Colonne[] = [];
const zoneOuverte = () => zones.find((z) => z.nom === ouvert),
  coupee = (rond: boolean) => {
    const z = zoneOuverte();
    return !!z && (z.rond === rond || !bureau.matches);
  },
  decalage = (rond: boolean) => (zoneOuverte()?.rond === rond ? maille.propre : maille.autre);
function sous(e: MouseEvent) {
  const r = $("deux").getBoundingClientRect(),
    { h, marge, coupe, place } = maille,
    X = e.clientX - r.left - marge,
    droite = X >= colonnes[0].X,
    { n, c, X: gauche } = colonnes[+!droite],
    col = Math.floor((X - gauche) / c);
  let Y = e.clientY - r.top;
  if (coupee(!droite) && Y >= coupe) {
    if (Y < coupe + place) return;
    Y -= decalage(!droite);
  }
  const i = Math.floor((h - Y) / c) * n + col;
  return col < 0 || col >= n ? undefined : zones.find((z) => z.rond !== droite && z.nom !== ouvert && i >= z.a && i < z.b);
}
function viser(nom: string) {
  if (nom === vise) return;
  vise = nom;
  if (!image && vue) tracer(vue);
}
function caler(y: number[], pas: number, h: number) {
  const tas: { s: number; n: number }[] = [];
  y.forEach((v, i) => {
    tas.push({ s: v - i * pas, n: 1 });
    for (let k = tas.length - 1; k && tas[k - 1].s / tas[k - 1].n > tas[k].s / tas[k].n; k--) {
      tas[k - 1].s += tas[k].s;
      tas[k - 1].n += tas[k].n;
      tas.pop();
    }
  });
  let i = 0;
  for (const { s, n } of tas)
    for (let k = 0; k < n; k++, i++) y[i] = Math.min(h - pas * (y.length - i - 0.5), Math.max(pas * (i + 0.5), s / n + i * pas));
  return y;
}
function etiquettes(rond: boolean) {
  const { h, coupe, place } = maille,
    { n, c } = colonnes[+rond],
    milieu = (z: { a: number; b: number }) => h - ((z.a + z.b) / 2 / n) * c,
    l = zones.filter((z) => z.rond === rond && z.nom !== ouvert).reverse();
  if (rond) l.unshift({ nom: MANQUE, v: TROU, col: "", rond, a: Math.round(RECETTES), b: Math.round(DEPENSES) });
  const pas = bureau.matches ? Math.min(20, h / (l.length + 1)) : 19,
    ranger = (l: Zone[], de: number, a: number, plus: number) =>
      caler(
        l.map((z) => milieu(z) + plus - de),
        Math.min(pas, (a - de) / Math.max(1, l.length)),
        a - de,
      ).map((y, i): [string, Etiquette] => [l[i].nom, { y: y + de, m: milieu(l[i]) + plus, v: l[i].v, rond }]);
  if (!coupee(rond)) return ranger(l, 0, h, 0);
  const plus = decalage(rond),
    dessus = l.filter((z) => milieu(z) < coupe).length,
    tient = Math.min(dessus, Math.floor(coupe / pas)),
    k = zoneOuverte()!.rond === rond ? dessus : tient;
  return [...ranger(l.slice(k - tient, k), 0, coupe, 0), ...ranger(l.slice(k), coupe + place, h + plus, plus)];
}
function remplir(z: Zone, large: number, c: number) {
  const { parts, note, src, retraites, autre } = details[z.nom];
  $("dnom").textContent = `${z.nom} : ${pourcent ? `${part(z.v, z.rond)} des ${z.rond ? "recettes" : "dépenses"}` : f(z.v) + " milliards"}`;
  $("dnote").textContent = note;
  $("dnote").hidden = !note;
  $("dsource").textContent = src?.[0] || "Insee, comptes de 2025";
  $<HTMLAnchorElement>("dsource").href = src?.[1] || "https://www.insee.fr/fr/statistiques/" + (z.rond ? "8988845" : "8988847");
  cales = [];
  const bloc = (nom: string, v: number, sous: [string, number][] = [], dont = false, retrait = 0) => {
    const b = document.createElement("div"),
      tete = document.createElement("div"),
      titre = document.createElement("span"),
      montant = document.createElement("b"),
      el = document.createElement("div"),
      k = v && Math.max(1, Math.round(Math.abs(v))),
      m = Math.floor((large - retrait) / c);
    cales.push({ el, k, m, trait: dont || v < 0 ? 1.5 : 0, dont: dont || v < 0 });
    el.style.height = Math.ceil(k / m) * c + "px";
    titre.textContent = nom;
    montant.textContent = pourcent ? part(v, z.rond) : f(v);
    tete.append(titre, montant);
    b.append(tete, el);
    for (const [nom, v] of sous) {
      const s = bloc("Dont " + nom, v, [], true, 16);
      s.className = "sous";
      b.append(s);
    }
    return b;
  };
  $("dparts").replaceChildren(...parts.map(([nom, v, sous]) => bloc(nom, v, sous)));
  if (autre) {
    const h = document.createElement("h3"),
      deja = cales.length;
    h.textContent = autre[0];
    $("dparts").append(h, ...autre[1].map(([nom, v, sous]) => bloc(nom, v, sous)));
    for (const k of cales.slice(deja)) k.dont = true;
  }
  if (retraites) {
    const b = bloc("Dont retraites des agents, déjà comptées ci-dessus", retraites[0], [], true),
      a = document.createElement("a");
    b.className = "dont";
    [a.textContent, a.href, a.target, a.rel] = [retraites[1], retraites[2], "_blank", "noopener"];
    b.append(a);
    $("dparts").append(b);
  }
}
function composer(): Scene {
  const [n, c] = grille(),
    w = bureau.matches ? 2 * n * c + 24 : W(),
    h = Math.ceil(DEPENSES / n) * c,
    marge = bureau.matches ? Math.max(0, 380 - n * c) : 0;
  maille = { n, c, h, w, marge, coupe: 0, place: 0, propre: 0, autre: 0 };
  colonnes = [
    { n, c, X: bureau.matches ? w - n * c : (w + ENTRE) / 2 - 4 },
    { n, c, X: bureau.matches ? 0 : (w - ENTRE) / 2 - 4 - n * c },
  ];
  zones = [];
  for (const [blocs, total, rond] of [
    [entrees, RECETTES, true],
    [sorties, DEPENSES, false],
  ] as const) {
    let s = 0,
      a = 0;
    for (const [nom, v, col] of blocs) {
      s += v;
      const b = Math.min(Math.round(total), Math.round(s));
      zones.push({ nom, v, col, rond, a, b });
      a = b;
    }
  }
  const z = zoneOuverte(),
    d = $("detail"),
    gros = Math.max(9, c);
  d.hidden = !z;
  if (z) {
    const large = bureau.matches ? n * c + marge : w,
      libre = (Math.floor(z.b / n) - Math.ceil(z.a / n)) * c;
    maille.coupe = h - Math.floor(z.b / n) * c;
    d.style.width = large + "px";
    d.style.left = (bureau.matches && !z.rond ? w - n * c : -marge) + "px";
    d.style.top = maille.coupe + "px";
    remplir(z, large, gros);
    maille.place = Math.max(d.offsetHeight, libre);
    maille.propre = maille.place - libre;
    maille.autre = bureau.matches ? 0 : maille.place;
  }
  const jetons = new Map<string, Jeton>(),
    poser = (i: number, col: string, rond: boolean, zone: string, trait = 0) => {
      const { n, c, X } = colonnes[+rond],
        r = Math.floor(i / n),
        bas = coupee(rond) && (z!.rond === rond ? i < z!.a : h - (r + 0.5) * c > maille.coupe);
      jetons.set((rond ? "e" : "s") + i, {
        X: X + (i % n) * c,
        Y: h - (r + 1) * c + (bas ? decalage(rond) : 0),
        c,
        a: 1,
        col,
        rond,
        trait: Math.min(trait, c / 4),
        zone,
      });
    };
  for (const y of zones) if (y !== z) for (let i = y.a; i < y.b; i++) poser(i, y.col, y.rond, y.nom);
  for (let i = Math.round(RECETTES); i < Math.round(DEPENSES); i++) poser(i, css("--manque"), true, MANQUE, 1.5);
  if (z) {
    const r = $("pile").getBoundingClientRect(),
      base = { c: gros, a: 1, col: z.col, rond: z.rond, zone: z.nom };
    const libres = Array.from({ length: z.b - z.a }, (_, i) => z.a + i).sort((p, q) => Math.floor(q / n) - Math.floor(p / n) || p - q);
    let plus = 0,
      fin: Jeton | null = null;
    for (const { el, k, m, trait, dont } of cales) {
      const { left, top } = el.getBoundingClientRect();
      for (let j = 0; j < k; j++) {
        const pion = { ...base, trait, X: left - r.left + (j % m) * gros, Y: top - r.top + Math.floor(j / m) * gros };
        if (dont || !libres.length) jetons.set("x" + plus++, pion);
        else {
          jetons.set((z.rond ? "e" : "s") + libres.shift(), pion);
          fin = pion;
        }
      }
    }
    if (fin) for (const i of libres) jetons.set((z.rond ? "e" : "s") + i, { ...fin, a: 0 });
  }
  return { jetons, noms: new Map([...etiquettes(true), ...etiquettes(false)]), haut: h + Math.max(maille.propre, maille.autre) };
}
function tracer({ jetons, noms, haut }: Scene) {
  const { n, c, w, marge } = maille,
    fond = $<HTMLCanvasElement>("manque"),
    devant = $<HTMLCanvasElement>("deux"),
    vide = toile(fond, w + 2 * marge, haut),
    x = toile(devant, w + 2 * marge, haut);
  fond.style.left = -marge + "px";
  devant.style.margin = `0 ${-marge}px`;
  vide.translate(marge, 0);
  x.translate(marge, 0);
  for (const j of jetons.values()) {
    const ou = j.zone === MANQUE ? vide : x;
    ou.globalAlpha = j.a * (vise && j.zone !== vise && j.zone !== ouvert && j.zone !== MANQUE ? 0.25 : 1);
    if (ou.globalAlpha > 0.01) jeton(ou, j.X, j.Y, j.c, j.col, j.rond, j.trait);
  }
  x.globalAlpha = 1;
  if (!$("noms").childElementCount) nommer();
  for (const b of $("noms").children as Iterable<HTMLElement> & HTMLCollection) {
    const e = noms.get(b.dataset.nom!);
    b.style.visibility = e ? "" : "hidden";
    b.classList.toggle("pale", !!vise && b.dataset.nom !== vise);
    if (!e) continue;
    b.style.top = e.y - 12 + "px";
    if (bureau.matches) {
      b.style[e.rond ? "right" : "left"] = w + 10 + "px";
      continue;
    }
    const { X } = colonnes[+e.rond],
      sens = e.rond ? -1 : 1,
      bord = e.rond ? X : X + n * c;
    b.style[e.rond ? "right" : "left"] = (e.rond ? w - bord : bord) + 16 + "px";
    x.strokeStyle = zones.find((z) => z.nom === b.dataset.nom)?.col ?? css("--manque");
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(bord + 2 * sens, e.m);
    x.lineTo(bord + 13 * sens, e.y);
    x.stroke();
  }
}
function nommer() {
  $("noms").replaceChildren(
    ...[
      { nom: MANQUE, v: TROU, col: "", rond: true },
      ...zones.filter((z) => z.rond).reverse(),
      ...zones.filter((z) => !z.rond).reverse(),
    ].map(({ nom, v, col, rond }) => {
      const b = document.createElement(col ? "button" : "span"),
        pion = document.createElement("i"),
        montant = document.createElement("b");
      b.className = rond ? "nom gauche" : "nom";
      b.dataset.nom = nom;
      montant.textContent = etiquette(nom, v, rond);
      pion.style.background = col;
      b.append(pion, montant, bureau.matches || paysage.matches ? nom : (COURTS[nom] ?? nom));
      return b;
    }),
  );
}
function deux() {
  cancelAnimationFrame(image);
  image = 0;
  vue = composer();
  $("detail").style.opacity = "";
  $("noms").style.opacity = "";
  tracer(vue);
}
function ouvrir(nom: string) {
  const avant = vue!,
    quitte = ouvert,
    clavier = !!document.activeElement?.matches("button:focus-visible"),
    y0 = scrollY,
    pile = $("pile").getBoundingClientRect().top + y0,
    ancien = pile + maille.coupe,
    page = document.documentElement.scrollHeight;
  cancelAnimationFrame(image);
  ouvert = nom;
  vise = "";
  $("deux").classList.remove("vise");
  const but = composer();
  let y1 = y0;
  if (nom) {
    const haut = pile + maille.coupe - 12;
    y1 = haut < y0 ? haut : y0 + Math.min(haut - y0, Math.max(0, haut + 28 + maille.place - y0 - innerHeight));
    if (clavier) $("dfermer").focus({ preventScroll: true });
  } else {
    if (quitte && ancien < y0) y1 = Math.max(0, ancien - 100);
    const nom = [...$("noms").children].find((b) => (b as HTMLElement).dataset.nom === quitte) as HTMLElement | undefined;
    if (clavier && nom) {
      nom.style.visibility = "";
      nom.focus({ preventScroll: true });
    }
  }
  y1 = Math.max(0, Math.min(y1, page + but.haut - avant.haut - innerHeight));
  const jetons = [...new Set([...but.jetons.keys(), ...avant.jetons.keys()])].map((k): [string, Jeton, Jeton] => {
    const a = avant.jetons.get(k),
      b = but.jetons.get(k);
    return [k, a || { ...b!, a: 0 }, b || { ...a!, a: 0 }];
  });
  const debut = performance.now(),
    pas = () => {
      const q = calme ? 1 : Math.min(1, (performance.now() - debut) / 480),
        e = q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2,
        entre = (a: number, b: number) => a + (b - a) * e;
      vue =
        q === 1
          ? but
          : {
              jetons: new Map(
                jetons.map(([k, a, b]) => [
                  k,
                  { ...b, X: entre(a.X, b.X), Y: entre(a.Y, b.Y), c: entre(a.c, b.c), a: entre(a.a, b.a), trait: entre(a.trait, b.trait) },
                ]),
              ),
              noms: new Map(
                [...but.noms].map(([k, b]) => [
                  k,
                  { ...b, y: entre(avant.noms.get(k)?.y ?? b.y, b.y), m: entre(avant.noms.get(k)?.m ?? b.m, b.m) },
                ]),
              ),
              haut: entre(avant.haut, but.haut),
            };
      $("detail").style.opacity = String(Math.max(0, q * 2 - 1));
      tracer(vue);
      if (y1 !== y0) scrollTo(0, entre(y0, y1));
      image = q < 1 ? requestAnimationFrame(pas) : 0;
    };
  pas();
}
$("dfermer").onclick = () => ouvrir("");
$("unite").onclick = () => {
  pourcent = !pourcent;
  $("unite").textContent = pourcent ? "En %" : "En Mds";
  $("noms").replaceChildren();
  deux();
};
$("deux").onpointermove = (e) => {
  if (e.pointerType !== "mouse") return;
  const z = sous(e);
  $("deux").classList.toggle("vise", !!z);
  viser(z?.nom || "");
};
$("deux").onpointerleave = () => viser("");
const nomme = (e: Event) => (e.target as Element).closest<HTMLElement>("button.nom")?.dataset.nom || "";
$("noms").onpointerover = (e) => {
  if (e.pointerType === "mouse" && !image) viser(nomme(e));
};
$("noms").onpointerleave = () => viser("");
$("vue1").onclick = (e) => {
  const cible = e.target as Element;
  if (cible.closest("#detail, #suite, #unite")) return;
  const nom = cible === $("deux") ? sous(e)?.nom || "" : nomme(e);
  if (nom !== ouvert) ouvrir(nom);
};
addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Escape" && ouvert) ouvrir("");
});
type Etape = { n: number; chemin: number[]; o: string[]; k: string[]; recu: boolean };
let recu = false,
  chemin = [1],
  ecran = 1;
history.scrollRestoration = "manual";
const etape = (): Etape => ({ n: ecran, chemin, o: ordre, k: couts, recu });
const adresse = () => (ecran === 3 ? "/b/" + coder([...ordre, ...couts]) : "/");
function noter() {
  if (JSON.stringify(history.state) !== JSON.stringify(etape())) history.replaceState(etape(), "", adresse());
}
function aller(n: number) {
  const recule = recu ? -1 : chemin.indexOf(n);
  if (recule >= 0) {
    if (recule < chemin.length - 1) history.go(recule - chemin.length + 1);
    else montrer(n);
    return;
  }
  chemin = recu ? [n] : [...chemin, n];
  recu = false;
  ecran = n;
  history.pushState(etape(), "", adresse());
  montrer(n);
}
function reprendre(e: Etape, pieces: boolean) {
  if (pieces) {
    ordre = e.o.filter((id) => P[id]);
    couts = e.k.filter((id) => P[id]);
  }
  chemin = e.chemin;
  recu = e.recu;
  choisi = efface = null;
}
function recevoir(pieces = decoder(location.pathname.match(/^\/b\/([^/]+)$/)?.[1] || location.hash.slice(1))) {
  if (!pieces.length) return false;
  pieces.sort((a, b) => +(b.g === "rp") - +(a.g === "rp") || b.v - a.v);
  ordre = pieces.filter((p) => !creuse(p)).map((p) => p.id);
  couts = pieces.filter(creuse).map((p) => p.id);
  chemin = [3];
  return (recu = true);
}
let titreListe = "";
function apres() {
  const tous = [...ordre, ...couts],
    { reste, entre } = chiffres(ordre, couts),
    ecart = dixieme(reste),
    recettes = dixieme(entre),
    depenses = dixieme(recettes + ecart),
    long = Math.max(recettes, depenses);
  const [ligneEntre, ligneSort] = ["ventre", "vsort"].map((i) => $(i).parentElement!);
  ecart < 0 && bureau.matches ? ligneEntre.before(ligneSort) : ligneSort.before(ligneEntre);
  $("ventre").textContent = (ecart < 0 && bureau.matches ? "+ " : "") + f(recettes);
  $("vsort").textContent = "− " + f(depenses);
  $("vnom").textContent = ecart > 0 ? "Déficit" : ecart < 0 ? "Excédent" : "Équilibre";
  $("vdeficit").textContent = "= " + f(Math.abs(ecart));
  $("vtexte").textContent = `En milliards. ${f(Math.abs(Math.round((reste / PIB) * 1000) / 10))} % du PIB. Au départ, il manquait ${f(TROU)}.`;
  $("bentre").style.width = (recettes / long) * 100 + "%";
  $("bsort").style.width = (depenses / long) * 100 + "%";
  $("becart").style.width = (Math.abs(ecart) / long) * 100 + "%";
  $("operation").classList.toggle("positif", ecart <= 0);
  titreListe = recu && bureau.matches && estVote(tous) ? `Ses ${tous.length} principales mesures` : compte(tous.length);
  const depuis = $("operation").getBoundingClientRect(),
    court = $(ecart > 0 ? "bentre" : "bsort").parentElement!.getBoundingClientRect(),
    bout = $("becart").getBoundingClientRect(),
    accolade = $("accolade");
  accolade.hidden = !ecart;
  accolade.style.left = bout.left - depuis.left - 3 + "px";
  accolade.style.width = bout.width + 6 + "px";
  accolade.style.top = court.top - depuis.top - 5 + "px";
  accolade.style.height = bout.top - court.top + 5 + "px";
  $("pied").scrollTop = 0;
  $("mesures").innerHTML = tous
    .map((id) => P[id])
    .map((p) => `<button class="mesure" data-id="${p.id}"><i${creuse(p) ? ` class="creuse ${p.g}"` : ""}></i><span>${p.nom}<small>Touche : ${p.qui}</small></span><b class="${p.g}">${signe(p)}</b></button>`)
    .join("");
  tous.forEach((id, i) => {
    const pion = $("mesures").children[i].firstElementChild as HTMLElement;
    if (bureau.matches) {
      if (!creuse(P[id])) pion.style.background = ton(id);
      return;
    }
    const c = document.createElement("canvas");
    silhouette(c, id);
    pion.className = "forme";
    pion.replaceChildren(c);
  });
  const formes = [...$("mesures").querySelectorAll<HTMLElement>(".forme")],
    large = Math.max(0, ...formes.map((i) => i.firstElementChild!.clientWidth));
  for (const i of formes) i.style.width = large + "px";
}
function montrer(n: number) {
  if (n !== 1) ouvert = "";
  for (const i of [1, 2, 3]) $("vue" + i).hidden = i !== n;
  document.body.classList.toggle("garde", n === 1);
  document.body.classList.toggle("jeu", n === 2);
  document.body.classList.toggle("bilan", n === 3);
  pointe = null;
  dedans = false;
  if (n === 2) $("bas").before($("cadre"));
  if (n === 3) $("socle").append($("cadre"));
  scrollTo(0, 0);
  ecran = n;
  noter();
  if (n === 1) {
    $("go").textContent = ordre.length + couts.length ? "Continuer" : "Construire mon budget";
    deux();
  }
  if (n === 2) {
    liste();
    ici = new Map<string, Point>();
    t0 = 0;
    dire();
    peindre();
    dire();
    bulle();
  }
  if (n === 3) {
    const vote = recu && estVote([...ordre, ...couts]);
    $("vtitre").textContent = vote ? "Le budget voté" : recu ? "Un budget partagé" : "Votre budget";
    $("zero").lastElementChild!.textContent = recu ? "Faire le mien" : "Recommencer";
    remplace = null;
    const tous = [...ordre, ...couts];
    if (!choisi || !tous.includes(choisi)) choisi = tous[0];
    apres();
    t0 = 0;
    peindre();
    dire();
    bulle();
  }
}
$("mesures").onpointerover = (e) => {
  if (e.pointerType === "mouse") pointer((e.target as Element).closest<HTMLElement>(".mesure")?.dataset.id ?? null);
};
$("mesures").onpointerleave = () => pointer(null);
const choisir = (id: string | null) => {
  choisi = id;
  peindre();
  bulle();
};
$("mesures").onclick = (e) => {
  const id = (e.target as Element).closest<HTMLElement>(".mesure")?.dataset.id;
  if (id && bureau.matches) choisir(id === choisi ? null : id);
};
$("mesures").addEventListener("focusin", (e) => {
  const m = e.target as HTMLElement;
  if (m.matches(":focus-visible")) pointer(m.dataset.id ?? null);
});
$("mesures").addEventListener("focusout", () => pointer(null));
$("pas").onclick = (e) => {
  const sens = Number((e.target as Element).closest<HTMLElement>("button")?.dataset.sens),
    tous = [...ordre, ...couts],
    i = tous.indexOf(choisi!);
  if (sens) choisir(tous[i < 0 ? (sens > 0 ? 0 : tous.length - 1) : (i + sens + tous.length) % tous.length]);
};
$("accueil").onclick = () => {
  choisi = null;
  aller(1);
};
$("go").onclick = () => aller(2);
$("vote").onclick = () => {
  recevoir(VOTE.map((id) => P[id]));
  chemin = [1, 3];
  ecran = 3;
  history.pushState(etape(), "", adresse());
  montrer(3);
};
$("fin").onclick = () => {
  choisi = null;
  aller(3);
};
$("reprendre").onclick = () => {
  choisi = null;
  aller(2);
};
const partage = $<HTMLDialogElement>("partage"),
  parTelephone = matchMedia("(pointer: coarse)").matches && !!navigator.share;
function partager() {
  const { texte, note } = resultat([...ordre, ...couts].map((id) => P[id]), location.origin + "/b/" + coder([...ordre, ...couts]), recu);
  $("ptitre").textContent = recu ? "Partager ce budget" : "Partager mon budget";
  $("ptexte").textContent = texte;
  $("pnote").textContent = note;
  $("penvoyer").hidden = !parTelephone;
  $("pcopier").className = parTelephone ? "grand sec" : "grand";
  $("pcopier").textContent = "Copier";
  partage.showModal();
}
async function copier() {
  $("pcopier").textContent = await navigator.clipboard.writeText($("ptexte").textContent!).then(
    () => "Copié",
    () => {
      getSelection()!.selectAllChildren($("ptexte"));
      return "Texte sélectionné, copiez-le";
    },
  );
}
$("envoi").onclick = $("partager").onclick = partager;
$("penvoyer").onclick = () =>
  navigator.share({ text: $("ptexte").textContent! }).catch((e: Error) => {
    if (!["AbortError", "InvalidStateError"].includes(e.name)) $("pcopier").textContent = "Le partage n’a pas marché. Copier";
  });
$("pcopier").onclick = copier;
$("pfermer").onclick = () => partage.close();
partage.onclick = (e) => {
  if (e.target === partage) partage.close();
};
addEventListener("popstate", () => {
  const e = history.state as Etape | null;
  if (e) {
    reprendre(e, e.recu || recu);
    montrer(e.n === 3 && !ordre.length && !couts.length ? 2 : e.n);
  } else if (recevoir()) montrer(3);
});
$("zero").onclick = () => {
  if (recu && chemin.length > 1) return history.back();
  const vers = recu ? 1 : 2;
  ordre = [];
  couts = [];
  choisi = null;
  tri = "rp";
  origine = "";
  aller(vers);
};
const refaire = () => montrer([1, 2, 3].find((i) => !$("vue" + i).hidden)!);
const cadre = () => largeur() + (bureau.matches ? "x" + innerHeight : "");
let lw = cadre();
addEventListener("resize", () => {
  if (cadre() !== lw) {
    lw = cadre();
    const y = scrollY;
    $("noms").replaceChildren();
    refaire();
    scrollTo(0, y);
  }
});
const debut = () => {
  const e = history.state as Etape | null;
  if (e) reprendre(e, true);
  if (e && e.n > 1) return montrer(e.n);
  if (!e && recevoir()) return montrer(3);
  noter();
  if (e) $("go").textContent = ordre.length + couts.length ? "Continuer" : "Construire mon budget";
  deux();
  for (const a of $("manque").getAnimations()) a.currentTime = Date.now() % 1600;
};
if (css("--manque")) debut();
else addEventListener("load", debut);
