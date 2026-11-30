# Heroes

Jeu privé pour 9 joueurs (PWA).

- `web/` : le jeu (servi par Netlify).
- `functions/` : le serveur (Firebase Cloud Functions, région europe-west1). Toute action qui touche à une partie passe par la fonction `act`.
- `web/actions.js` : les règles appliquées par le serveur, partagées avec le mode local d'aperçu.
- `firestore.rules` : aucun client n'écrit directement dans la base.

Chaque push sur `main` qui touche au serveur le redéploie (GitHub Actions, secret `FIREBASE_SERVICE_ACCOUNT`).
