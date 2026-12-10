# Charcuterie Baraka

Site vitrine de Baraka – Charcuterie fine halal, publié sur https://baraka-charcuterie.be (GitHub Pages).

- `docs/` : le site en ligne (copie statique de la boutique Shopify cd70bx-gg.myshopify.com).
- `theme-shopify/` : copie du thème Shopify « Horizon - Structure Noir Blanc Rouge ».
- `outils/` : scripts pour refaire la copie.

## Mettre le site à jour après un changement sur Shopify

```bash
cd outils
npm install
node copier-site.mjs
node verifier.mjs
```

Puis envoyer les changements sur GitHub (`git add -A`, `git commit`, `git push`).

## Différences avec la boutique Shopify

- Pas de panier, de compte client ni de recherche (le site est statique).
- Le formulaire de contact ouvre la messagerie du visiteur avec un mail prérempli vers contact@baraka-charcuterie.be (adresse aussi affichée sous « 2. Par mail »).
- Les titres et métadonnées disent « Baraka » au lieu de « La boucherie » (nom de la boutique Shopify).
- Le formulaire newsletter du pied de page est retiré.
- Fait seulement ici (le 2026-12-07), pas sur Shopify : retirés du site les 4 produits « Bientôt disponible » (mini saucissons nature et piquants, saucissons en dés, saucissons gourmands en barquette) ; bouton gris « Bientôt disponible ! » à la place de « Nous contacter » sur le saucisson parmesan et truffe (cartes et fiche). À refaire après `node copier-site.mjs`.
- Icône du site (favicon, pour Google et les navigateurs) : `outils/icone.mjs`, lancé à la fin de `copier-site.mjs`. Fichiers dans `outils/icone/` (faits à partir du logo, fond blanc, tailles multiples de 48 comme Google le demande). Le fichier `googlea3de6977d44866e9.html` valide le site dans la Search Console : ne pas l'enlever.
- Page « Plan du site » (/pages/plan-du-site, lien dans le pied de page) : `outils/plan-du-site.mjs`, lancé à la fin de `copier-site.mjs`. Faite à partir des pages de docs/ (le 2026-12-10, la boutique Shopify répondait « Boutique indisponible »).
