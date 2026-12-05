# GSAP et ScrollTrigger — 3.13.0

Copies non modifiées de la distribution npm officielle `gsap@3.13.0`, récupérées depuis jsDelivr :

- https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js
- https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js
- Les deux fichiers `.map` viennent du même répertoire de distribution.

Les en-têtes de copyright et de licence d'origine sont conservés. La licence indiquée par le paquet est la [licence standard GSAP](https://gsap.com/standard-license).

Le moteur `commun/projet-core.js` charge ces fichiers locaux en premier, puis essaie le CDN si nécessaire. Pour mettre à jour, remplacer ensemble les deux bibliothèques et leurs source maps, changer la version dans le moteur et relancer les tests navigateur. Ne pas éditer les fichiers minifiés.
