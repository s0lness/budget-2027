import { PIB, type Piece } from "./donnees";
import { encre, sprites } from "./glyphes";
import { creuse, deficit, nombre } from "./lien";

const L = 1200,
  H = 630,
  FOND = [251, 250, 247],
  TONS = [
    [29, 28, 26],
    [107, 104, 96],
    [201, 113, 28],
    [43, 122, 75],
    [87, 168, 120],
    [58, 143, 95],
    [185, 58, 44],
    [215, 106, 92],
    [163, 55, 43],
  ],
  [ENCRE, DOUX, ORANGE, VERT] = [0, 1, 2, 3];
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
const bloc = (nom: string, corps: Uint8Array) => {
  const s = new Uint8Array(corps.length + 12),
    v = new DataView(s.buffer);
  v.setUint32(0, corps.length);
  for (let i = 0; i < 4; i++) s[4 + i] = nom.charCodeAt(i);
  s.set(corps, 8);
  let c = 0xffffffff;
  for (let i = 4; i < s.length - 4; i++) c = table[(c ^ s[i]!) & 255]! ^ (c >>> 8);
  v.setUint32(s.length - 4, c ^ 0xffffffff);
  return s;
};
const passer = async (d: Uint8Array<ArrayBuffer>, par: GenericTransformStream) =>
  new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(par as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());

export async function image(pieces: Piece[]) {
  const pixels = new Uint8Array((L + 1) * H),
    niveaux = await passer(
      Uint8Array.from(atob(encre), (c) => c.charCodeAt(0)),
      new DecompressionStream("gzip"),
    ),
    lettres = new Map<string, [number, number, number, number, number, number]>();
  let debut = 0;
  for (const [cle, x, y, w, h, avance] of sprites) {
    lettres.set(cle, [x, y, w, h, avance, debut]);
    debut += w * h;
  }
  const ecrire = (cles: string[], x: number, y: number, ton: number) => {
    for (const cle of cles) {
      const [dx, dy, w, h, avance, ou] = lettres.get(cle)!;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const c = niveaux[ou + j * w + i]!,
            n = c > 96 ? c - 87 : c - 48;
          if (n) pixels[(y + dy + j) * (L + 1) + 1 + x + dx + i] = ton * 16 + n;
        }
      x += avance;
    }
    return x;
  };
  const rect = (x: number, y: number, w: number, h: number, couleur: number) => {
    for (let j = y; j < y + h; j++) pixels.fill(couleur, j * (L + 1) + 1 + x, j * (L + 1) + 1 + x + w);
  };
  const reste = deficit(pieces),
    dixieme = Math.round(Math.abs(reste) * 10) / 10,
    ton = reste > 0 && dixieme ? ORANGE : VERT;
  ecrire(["Budget 2027"], 64, 92, DOUX);
  if (dixieme) {
    ecrire([reste > 0 ? "Déficit" : "Excédent"], 64, 194, ENCRE);
    ecrire(
      [...nombre(dixieme)].map((c) => "G" + c),
      56,
      366,
      ton,
    );
    ecrire(["milliards"], 64, 450, ENCRE);
    ecrire(
      ["% du PIB"],
      ecrire(
        [...nombre((Math.abs(reste) / PIB) * 100)].map((c) => "M" + c),
        64,
        560,
        ENCRE,
      ) + 20,
      560,
      ENCRE,
    );
  } else ecrire(["Équilibre"], 60, 350, VERT);

  const posees = pieces.filter((p) => !creuse(p)).sort((a, b) => b.v - a.v),
    fin = posees.reduce((a, p) => a + p.v, 0),
    total = Math.max(1, Math.round(fin + Math.max(0, reste))),
    n = Math.ceil(Math.sqrt(total)),
    c = Math.floor(502 / n),
    X = L - 64 - n * c,
    Y = Math.round((H - Math.ceil(total / n) * c) / 2),
    a: number[] = [];
  let i = 0,
    cumul = 0;
  posees.forEach((p, rang) => {
    cumul += p.v;
    for (; i < total && i + 0.5 <= cumul; i++) a.push(rang);
  });
  while (a.length < total) a.push(-1);
  const teinte = posees.map((p, r) => (p.g === "rp" ? 3 : 6) + (posees.slice(0, r).filter((q) => q.g === p.g).length % 3));
  a.forEach((r, k) => {
    const x = X + (k % n) * c,
      y = Y + Math.floor(k / n) * c,
      couleur = (r < 0 ? ORANGE : teinte[r]!) * 16;
    rect(x, y, c, c, couleur + 15);
    const trait = (autre: number | undefined, x: number, y: number, w: number, h: number) => {
      if (autre === undefined) return;
      autre === r ? rect(x, y, w === 3 ? 1 : w, h === 3 ? 1 : h, couleur + 10) : rect(x, y, w, h, 0);
    };
    if (k % n) trait(a[k - 1], x, y, 3, c);
    if (k >= n) trait(a[k - n], x, y, c, 3);
  });

  const palette = new Uint8Array(TONS.length * 48);
  TONS.forEach((t, k) => {
    for (let v = 0; v < 16; v++) for (let q = 0; q < 3; q++) palette[(k * 16 + v) * 3 + q] = FOND[q]! + ((t[q]! - FOND[q]!) * v) / 15;
  });
  const tete = new Uint8Array(13),
    v = new DataView(tete.buffer);
  v.setUint32(0, L);
  v.setUint32(4, H);
  tete.set([8, 3], 8);
  return new Blob(
    [
      Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10),
      bloc("IHDR", tete),
      bloc("PLTE", palette),
      bloc("IDAT", await passer(pixels, new CompressionStream("deflate"))),
      bloc("IEND", new Uint8Array()),
    ],
    { type: "image/png" },
  );
}
