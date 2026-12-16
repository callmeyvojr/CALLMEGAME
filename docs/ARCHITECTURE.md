# Architecture CALLMEGAME

- `src/core/` : `EventBus`, `BaseGame` (cycle de vie, pause/reprise, nettoyage timers/listeners) et `Canvas2DGame`.
- `src/services/` : `ScoreService` (`localStorage`), `SoundService` (Web Audio API sans dépendance externe) et `AdService` (emplacements centralisés).
- `src/data/gamesCatalog.js` : source unique des 20 jeux (`CALLMESNAKE` à `CALLMEWORD`).
- `src/pages/` & `src/components/` : routes `#/`, `#/catalogue`, `#/jeu/:id`, `#/jouer/:id` avec import dynamique des jeux (`import()`).
- `games/callme*/index.js` : chaque jeu est isolé dans son propre dossier.
