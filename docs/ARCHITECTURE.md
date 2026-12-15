# Architecture

Application d'une seule page (React, TypeScript, Vite, Tailwind CSS, variables de thème daisyUI). Pas de base de données ; une fonction serverless facultative.

## Dossiers

```text
src/
  api/          accès aux sources : erreurs, requêtes, adresses, relais, bascule, listes
    providers/  un adaptateur par source + la réserve locale
  context/      état des citations (historique, favoris, filtre)
  hooks/        minuterie, thème, raccourcis, visibilité de l'onglet
  components/   interface
  lib/          stockage, partage, image, thèmes, suivi des erreurs
  data/         reserve.json
api/proxy.ts    relais facultatif (Vercel)
vite/           service worker, fichiers SEO, relais local
public/         icônes, manifeste, robots.txt, images
tests/          unit/ (Vitest) et e2e/ (Playwright)
```

## Parcours d'une demande

1. L'interface appelle `QuoteProvider`, qui annule la demande précédente.
2. `quoteService` essaie les sources dans l'ordre, en repartant toujours de la première.
3. La réponse est normalisée en `{ content, author, tags, source }`.
4. La citation entre dans l'historique et la minuterie repart.

## Règles de bascule

| Situation | Effet |
| --- | --- |
| Réseau, délai de 6 s dépassé, erreur serveur, réponse illisible | Source mise de côté 60 s |
| Limite atteinte (429) | Source mise de côté 15 min |
| Filtre sans résultat (400, 404) | Essai de la suivante, sans pénalité |
| Retour du réseau | Toutes les sources redeviennent disponibles |

## CORS et proxy

Le navigateur n'accepte une réponse d'un autre domaine que si ce domaine l'autorise. L'application appelle d'abord la source directement. Si l'appel n'aboutit pas (un refus CORS a cet aspect), `api/source.ts` le refait par `/api/proxy`, sur la même origine.

Le relais existe sur Vercel (`api/proxy.ts`) et en local avec `npm run dev` ou `npm run preview` (`vite/devProxy.ts`). Il n'accepte qu'une liste fixe d'adresses et deux paramètres (`tags`, `authors`). Pour QuoteSlate il demande 50 citations à la fois, avec un cache de 2 minutes sur Vercel.

Avec `VITE_API_PROXY=true`, tout passe par le relais. `npm run check:sources` indique quelles API répondent et autorisent le navigateur.

Le relais ne ressuscite pas une source en panne : la suivante, puis la réserve locale, prennent le relais.

## Ajouter une source

1. Ajouter son adresse dans `src/api/endpoints.ts` (et dans `api/proxy.ts`).
2. Écrire un adaptateur dans `src/api/providers/`.
3. L'ajouter à `defaultProviders` dans `quoteService.ts`.
4. Ajouter son domaine à `connect-src` dans `vercel.json`.

## Stockage local

| Clé | Contenu |
| --- | --- |
| `mini-quotable-theme` | thème |
| `mini-quotable-interval` | délai en secondes |
| `mini-quotable-history` | 50 dernières citations |
| `mini-quotable-favorites` | favoris |

Si le stockage est bloqué, l'application fonctionne sans mémoriser.

## Hors ligne

`vite/pwa.ts` produit `sw.js` à chaque build avec la liste des fichiers. La page est demandée au réseau d'abord ; les citations des API ne sont jamais mises en cache.

## Tests

Les tests navigateur simulent les sources et servent le build avec les en-têtes de `vercel.json`. Ils ne prouvent pas que les services réels répondent.
