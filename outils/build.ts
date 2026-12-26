import { cp, mkdir, rename, rm } from "node:fs/promises";
import { onRequestGet } from "../functions/b/[code]";
import { numeros, pieces } from "../src/donnees";

const src = `${import.meta.dir}/../src`;
const dist = `${import.meta.dir}/../dist`;

const sans = pieces.filter((p) => !numeros.includes(p.id)).map((p) => p.id);
if (sans.length || new Set(numeros).size !== numeros.length) throw new Error("numeros, à compléter en fin de liste : " + sans.join(" "));
await rm(dist, { recursive: true, force: true });
await mkdir(dist);
const { success } = await Bun.build({ entrypoints: [`${src}/app.ts`], outdir: dist, minify: true });
if (!success) process.exit(1);
for (const fichier of ["index.html", "style.css", "icone.svg", "apercu.png", "404.html", "_headers"])
  await cp(`${src}/${fichier}`, `${dist}/${fichier}`);
for (const fichier of ["app.js", "style.css"]) {
  const nom = fichier.replace(".", `.${Bun.hash(await Bun.file(`${dist}/${fichier}`).arrayBuffer()).toString(36)}.`);
  await rename(`${dist}/${fichier}`, `${dist}/${nom}`);
  for (const [ou, avant, apres] of [
    ["index.html", `"/${fichier}"`, `"/${nom}"`],
    ["_headers", `/${fichier}`, `/${nom}`],
  ] as const)
    await Bun.write(`${dist}/${ou}`, (await Bun.file(`${dist}/${ou}`).text()).replace(avant, apres));
}
if (process.argv.includes("--servir")) {
  const politique = (await Bun.file(`${src}/_headers`).text()).match(/Content-Security-Policy: (.*)/i)![1];
  const serveur = Bun.serve({
    hostname: "127.0.0.1",
    port: 8429,
    fetch: (requete) => {
      const url = new URL(requete.url),
        fichier = async (u: URL) =>
          new Response(Bun.file(`${dist}${u.pathname === "/" ? "/index.html" : u.pathname}`), {
            headers: { "Content-Security-Policy": politique },
          }),
        code = url.pathname.match(/^\/b\/([^/]+)$/)?.[1];
      return code ? onRequestGet({ request: requete, params: { code }, env: { ASSETS: { fetch: fichier } } }) : fichier(url);
    },
  });
  console.log(serveur.url.href);
}
