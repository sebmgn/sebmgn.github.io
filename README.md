# Le hub de Seb

Toutes mes pages : https://sebmgn.github.io/

## Ajouter un site au hub

1. Dans `index.html`, copier une carte `<a class="site">` (elle s'ouvre dans un nouvel onglet), puis changer le dessin, le nom, le texte et `data-site` (l'identifiant du compteur, à garder même si le site change de nom).
2. Dans la page du nouveau site, juste avant `</body>` : `<script src="/visites.js" data-site="identifiant" defer></script>`.

Les visites sont comptées par `visites.js` avec [Abacus](https://v2.jasoncameron.dev/abacus), un service gratuit et sans compte.
