import { PIB, PREVU } from "../../src/donnees";
import { image } from "../../src/image";
import { deficit, decoder, estVote, nombre } from "../../src/lien";

type Contexte = { request: Request; params: { code: string }; env: { ASSETS: { fetch: (u: URL) => Promise<Response> } } };

export async function onRequestGet({ request, params, env }: Contexte) {
  const [, code, png] = params.code.match(/^(.*?)(\.png)?$/)!,
    pieces = decoder(code!),
    url = new URL(request.url);
  if (!pieces.length) return Response.redirect(url.origin + "/", 302);
  if (png)
    return new Response(await image(pieces), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
      },
    });
  const vote = estVote(pieces.map((p) => p.id)),
    reste = deficit(pieces),
    montant = nombre(Math.abs(reste)),
    titre = vote ? `Budget 2027 voté : ${montant} milliards de déficit dans le jeu` : montant === "0" ? "Budget 2027 : équilibre" : `Budget 2027 : ${reste > 0 ? "déficit" : "excédent"} de ${montant} milliards`,
    page = await env.ASSETS.fetch(new URL("/", url)),
    lien = `${url.origin}/b/${code}`,
    meta = (html: string, nom: string, valeur: string) =>
      html.replace(new RegExp(`(property="${nom}"\\s+content=")[^"]*`), (_, debut: string) => debut + valeur);
  let html = await page.text();
  html = meta(html, "og:title", titre);
  html = meta(html, "og:description", vote ? `${PREVU} prévus en vrai. Et vous, que feriez-vous ?` : `${nombre((Math.abs(reste) / PIB) * 100)} % du PIB. Et vous, que feriez-vous ?`);
  html = meta(html, "og:url", lien);
  if (!vote) html = meta(html, "og:image", `${lien}.png?${Math.round(reste * 10)}`);
  const entetes = new Headers(page.headers);
  for (const e of ["ETag", "Content-Length", "Content-Encoding"]) entetes.delete(e);
  return new Response(html, { headers: entetes });
}
