# La Borne

Le portail de quatre jeux de devinettes gratuits, présenté comme une borne d'arcade : on tourne le manche pour choisir, on appuie sur le bouton pour jouer. En français et en anglais.

| Jeu | Thème | Dossier attendu |
| --- | --- | --- |
| **Oracle Hextech** | League of Legends, 25 jeux | `../oracle-hextech/` |
| **Hautes Herbes** | Pokémon, 21 jeux | `../hautes-herbes/` |
| **Escales** | Géographie, 26 jeux | `../escales/` |
| **Apogée** | Espace, 41 jeux | `../apogee/` |

## Dans la borne

- **Le quadruplé du jour** : un défi par jeu, le même pour tout le monde. Les quatre réussis donnent une capsule dorée
- **Traversée** : une pièce dans le monnayeur, et la borne lance son propre jeu de course, à un seul bouton
- **Le distributeur** : les jetons ramassés achètent des capsules, avec 20 jouets à collectionner

Chaque jeu possède un lien de retour vers la borne. Les cinq sites sont faits pour être hébergés côte à côte : les liens sont relatifs, il n'y a aucune adresse à configurer.

## Détails

- Les scènes de l'écran sont dessinées pixel par pixel dans un `canvas`, sans aucune image
- Les flèches gauche et droite, le balayage et la touche Entrée fonctionnent aussi
- Quand les jeux partagent la même adresse, la page affiche les scores enregistrés dans le navigateur
- Les animations s'arrêtent si le système demande moins de mouvement

## Vie privée

Pas de compte, pas de serveur, pas de publicité ni de mesure d'audience. Seules les polices viennent de l'extérieur (Google Fonts).

## Lancer le projet

Il faut Node.js 20 ou plus récent.

```bash
npm install
npm run dev      # http://localhost:5184
npm run build    # vérifie les types et construit le site dans dist/
```

En local, le portail cherche les jeux sur les ports 5181, 5182, 5183 et 5185.

Le workflow `.github/workflows/deploy.yml` publie le site sur GitHub Pages à chaque envoi sur `main`.

## Mentions

Projets de fans, non officiels. Oracle Hextech n'est ni approuvé ni sponsorisé par Riot Games. Hautes Herbes n'est ni approuvé ni sponsorisé par Nintendo, Game Freak ou The Pokémon Company. Le planisphère du globe vient de Natural Earth (domaine public).

Le code est sous licence MIT (voir `LICENSE`).
