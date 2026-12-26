import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const chrome = process.env.CHROME;
if (!chrome) {
  console.error("Indiquer où est Chrome : CHROME=/chemin/vers/chrome bun outils/glyphes.ts");
  process.exit(1);
}

const dossier = await mkdtemp(`${tmpdir()}/glyphes-`);
const page = `<body><script>
const lots = [["G", 190, "0123456789,"], ["M", 76, "0123456789,"]], mots = [["Déficit", 60], ["Excédent", 60], ["milliards", 60], ["% du PIB", 76], ["Équilibre", 112], ["Budget 2027", 34]];
const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), sorties = [];
const sprite = (cle, texte, taille) => {
  x.canvas.width = 700; x.canvas.height = 300;
  x.font = "700 " + taille + "px 'Segoe UI'"; x.fillText(texte, 10, 220);
  const avance = x.measureText(texte).width, d = x.getImageData(0, 0, 700, 300).data, a = (i, j) => d[(j * 700 + i) * 4 + 3];
  let g = 700, r = 0, h = 300, b = 0;
  for (let j = 0; j < 300; j++) for (let i = 0; i < 700; i++) if (a(i, j) > 8) { g = Math.min(g, i); r = Math.max(r, i + 1); h = Math.min(h, j); b = Math.max(b, j + 1); }
  const n = [];
  for (let j = h; j < b; j++) for (let i = g; i < r; i++) n.push(Math.round(a(i, j) / 17).toString(16));
  sorties.push([cle, g - 10, h - 220, r - g, b - h, Math.round(avance), n.join("")]);
};
for (const [cle, taille, signes] of lots) for (const s of signes) sprite(cle + s, s, taille);
for (const [m, taille] of mots) sprite(m, m, taille);
document.body.textContent = JSON.stringify(sorties);
</script>`;
await Bun.write(`${dossier}/g.html`, `<!doctype html><meta charset="utf-8">${page}`);
const dom = await new Response(
  Bun.spawn([chrome, "--headless", `--user-data-dir=${dossier}/profil`, "--dump-dom", pathToFileURL(`${dossier}/g.html`).href], {
    stderr: "ignore",
  }).stdout,
).text();
const sprites = JSON.parse(dom.slice(dom.indexOf("[["), dom.lastIndexOf("]]") + 2)) as [
  string,
  number,
  number,
  number,
  number,
  number,
  string,
][];
const donnees = Buffer.from(Bun.gzipSync(Buffer.from(sprites.map((s) => s[6]).join("")))).toString("base64");
await Bun.write(
  `${import.meta.dir}/../src/glyphes.ts`,
  `export const sprites: [string, number, number, number, number, number][] = ${JSON.stringify(sprites.map((s) => s.slice(0, 6)))};\nexport const encre =\n  "${donnees}";\n`,
);
