# MiniQuotable

Générateur de citations aléatoires : filtrer par tag ou auteur, garder ses citations favorites, les partager ou les enregistrer en image. Sans compte ni publicité. L'interface et les citations sont en anglais.

## Installation

Prérequis : Node.js 22.12 ou plus récent.

```bash
npm ci
npm run dev
```

Ouvrir http://localhost:5173.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types et build dans `dist/` |
| `npm run preview` | Servir le build en local |
| `npm run lint` | Analyse du code |
| `npm test` | Tests unitaires |
| `npm run test:e2e` | Build puis tests dans un navigateur |
| `npm run check` | Lint, tests unitaires et tests navigateur |
| `npm run check:sources` | Tester les API et leur autorisation CORS depuis votre machine |
| `npm run icons` | Régénérer les icônes depuis `public/favicon.svg` |

Avant la première exécution des tests navigateur ou des icônes : `npx playwright install chromium`.

## Déploiement (Vercel)

Importer le dépôt dans Vercel : le build, les en-têtes de sécurité (`vercel.json`) et la fonction `api/proxy.ts` sont pris en compte. Les variables facultatives sont décrites dans `.env.example`.

Sur un autre hébergeur statique, publier `dist/` et reproduire les en-têtes de `vercel.json`. Le relais CORS n'y est pas disponible : l'application passe alors à la source suivante.

## Documentation

- [Guide d'utilisation](docs/GUIDE_UTILISATION.md)
- [Description du projet](docs/DESCRIPTION_PROJET.md)
- [Architecture](docs/ARCHITECTURE.md)

## Auteur

Marie-Joel Allohan : [GitHub](https://github.com/MJoel-Neel), [LinkedIn](https://linkedin.com/in/joel-allohan)
