import { cp, mkdir, rm } from "node:fs/promises";
import { numeros, pieces } from "./src/donnees";

const src = `${import.meta.dir}/src`;
const dist = `${import.meta.dir}/dist`;

const sans = pieces.filter((p) => !numeros.includes(p.id)).map((p) => p.id);
if (sans.length || new Set(numeros).size !== numeros.length) throw new Error("numeros, à compléter en fin de liste : " + sans.join(" "));
await rm(dist, { recursive: true, force: true });
await mkdir(dist);
const { success } = await Bun.build({ entrypoints: [`${src}/app.ts`], outdir: dist, minify: true });
if (!success) process.exit(1);
for (const fichier of ["index.html", "style.css", "icone.svg", "apercu.png", "_headers"]) await cp(`${src}/${fichier}`, `${dist}/${fichier}`);
let page = await Bun.file(`${dist}/index.html`).text();
for (const fichier of ["app.js", "style.css"])
  page = page.replace(`"${fichier}"`, `"${fichier}?v=${Bun.hash(await Bun.file(`${dist}/${fichier}`).arrayBuffer()).toString(36)}"`);
await Bun.write(`${dist}/index.html`, page);
if (process.argv.includes("--servir")) {
  const politique = (await Bun.file(`${src}/_headers`).text()).match(/Content-Security-Policy: (.*)/i)![1];
  const serveur = Bun.serve({
    hostname: "127.0.0.1",
    port: 8429,
    fetch: (requete) => {
      const chemin = new URL(requete.url).pathname;
      return new Response(Bun.file(`${dist}${chemin === "/" ? "/index.html" : chemin}`), {
        headers: { "Content-Security-Policy": politique },
      });
    },
  });
  console.log(serveur.url.href);
}
