# Le hub de Seb

Toutes mes pages : https://sebmgn.github.io/

## Ajouter un site au hub

1. Dans `index.html`, copier une carte `<a class="site">` (elle s'ouvre dans un nouvel onglet), puis changer le dessin, le nom, le texte et `data-site` (l'identifiant du compteur, à garder même si le site change de nom).
2. Dans la page du nouveau site, juste avant `</body>` : `<script src="/visites.js" data-site="identifiant" defer></script>`.

Les visites sont comptées par `visites.js` avec [Abacus](https://v2.jasoncameron.dev/abacus), un service gratuit et sans compte.

## Ajouter un podium à un jeu

`podium.js` garde le top 3 d'un jeu avec un nom et une date, par catégorie si besoin. Le mode d'emploi est en tête du fichier. Les scores restent sur l'appareil du joueur.

## Les jeux de culture générale

Les huit jeux (`a-la-louche`, `trace-la-courbe`, `plus-grand-plus-petit`, `place-la-ville`, `cinq-indices`, `la-frise`, `vrai-ou-pipeau`, `quiz-du-jour`) partagent `jeux/commun/` : le style (`jeux.css`), les outils (`jeux.js`), les dessins (`dessins.svg`), les drapeaux et les données.

- « Plus grand, plus petit » compare les deux pays en dessin après chaque réponse. Les silhouettes (`silhouettes.json`) viennent de Natural Earth et se refont avec `node outils/silhouettes.mjs countries-10m.json` ; la surface dessinée suit celle de `stats.json`.
- Ajouter une question, un événement ou une anecdote : l'écrire avec sa source dans `outils/textes.py`, puis relancer `python3 outils/donnees_jeux.py dossier-des-sources`. Les fichiers à mettre dans ce dossier sont listés en tête du script. On peut aussi modifier directement les fichiers de `jeux/commun/donnees/`.
- Chaque chiffre affiché garde sa source. Drapeaux : [flag-icons](https://github.com/lipis/flag-icons) (MIT). Cartes et villes : [Natural Earth](https://www.naturalearthdata.com/).
