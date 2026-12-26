[![Construire le budget 2027](.github/entete.png)](https://budget-2027.sylve.org)

# budget-2027

**Un jeu pour construire le budget 2027 de la France : on pose des mesures
vraiment débattues, et on voit le déficit bouger.**

https://budget-2027.sylve.org

Un carré vaut un milliard d'euros. La page d'accueil montre ce qui entre et ce
qui sort, en 2025 ou dans le budget 2027 voté. Dans le jeu, chaque pièce est une mesure : une
hausse ou une baisse de recettes ou de dépenses. À la fin, le budget se partage
par une adresse courte. Rien n'est enregistré.

## D'où viennent les montants

- Recettes et dépenses de départ : Insee, comptes de la Nation, année 2025.
- Vue du budget 2027 voté de la page de garde : loi de finances pour 2027 et avis du Haut Conseil des finances publiques.
- Mesures : Cour des comptes, Haut Conseil des finances publiques, Sénat,
  ministères, Institut des politiques publiques, Institut Montaigne, FIPECO,
  programmes et amendements des partis.
- Chaque mesure affiche sa source et un lien vers la page où le montant est
  écrit.

## Ce qui garde ou écarte une mesure

La règle est la même pour tous les partis. Une mesure doit avoir été proposée
par quelqu'un, avec un montant publié. Elle reste si l'une de ces trois
conditions est remplie :

1. le montant vient d'un organisme qui ne propose pas la mesure ;
2. une deuxième source le confirme ;
3. un calcul simple le retrouve.

Un total annoncé par son seul auteur est écarté. Une fourchette large est
écrite sur la carte. Les mesures écartées, avec la raison, sont dans
[`AGENTS.md`](AGENTS.md).

Le jeu décrit, il ne conseille pas. Il ne compte pas les effets sur l'économie :
les gens et les entreprises réagissent, les vrais montants seront différents.

## Signaler un montant faux

Ouvrez une [issue](https://github.com/s0lness/budget-2027/issues/new) avec :

- le nom de la mesure ;
- le montant qui vous semble juste ;
- le lien vers la page où il est écrit.

## Lancer

Il faut [Bun](https://bun.sh).

```sh
bun install
bun run servir   # http://127.0.0.1:8429
bun run build    # vérifie les types, puis produit dist/
```

Après un changement, relancer `bun run servir`.

## Où est quoi

| Fichier | Rôle |
|---|---|
| `src/donnees.ts` | recettes, dépenses et mesures, avec leurs sources |
| `src/app.ts` | le jeu |
| `src/lien.ts` | l'adresse courte d'un budget partagé |
| `src/image.ts` | l'image d'aperçu d'un budget partagé |
| `functions/b/[code].ts` | sert un budget partagé (Cloudflare Pages) |
| `outils/glyphes.ts` | redessine les lettres de l'image d'aperçu |

Les règles d'affichage, les calculs et les pièges sont dans
[`AGENTS.md`](AGENTS.md).

## Licence

Code sous licence [MIT](LICENSE).
