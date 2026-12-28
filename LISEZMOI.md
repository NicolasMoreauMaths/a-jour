# À jour : mise en ligne (une seule fois, environ 15 minutes)

L'ordre compte : les fichiers en dernier.

1. **Copie de sécurité.** Ouvre ta page Objectifs 2026 > Menu > Exporter une copie. Garde le fichier.
2. **Clé IA gratuite.** https://aistudio.google.com/apikey : connecte-toi, crée une clé, copie-la. N'ajoute pas de moyen de paiement.
3. **Dépôt.** Sur GitHub, crée un dépôt **public** nommé `a-jour`, avec un README.
4. **Pages.** Settings > Pages > Source : **GitHub Actions**.
5. **Secret.** Settings > Secrets and variables > Actions > New repository secret. Nom : `GEMINI_API_KEY`. Valeur : ta clé.
6. **Domaine Firebase.** https://console.firebase.google.com > projet `objectifs-perso` > Authentication > Paramètres > Domaines autorisés > Ajouter : `nicolasmoreaumaths.github.io`
7. **Fichiers.** Décompresse le zip. Add file > Upload files, glisse **tout le contenu** du dossier, valide.
   - Vérifie que `.github/workflows/edition.yml` est arrivé. Sinon : Add file > Create new file, tape ce chemin comme nom et colle le contenu de `COPIE-edition.yml.txt`.
8. **Premier lancement.** Automatique. Suis-le dans l'onglet Actions (2 à 4 minutes). L'adresse s'affiche à la fin.
9. **Téléphone.** Ouvre l'adresse. Android : menu de Chrome > Installer l'application. iPhone : Safari > Partager > Sur l'écran d'accueil.
10. **Tes listes.** Onglet Loisirs > Se connecter avec Google, avec le même compte que sur Objectifs.

11. **Notifications de bugs.** Dans l'appli **installée** sur ton téléphone : Moi > Projets > Bugs signalés > Activer, puis Tester. Rien à changer dans ton script Google ni dans Firebase.
12. **Éviter les doublons.** Une fois le test reçu, ouvre l'ancienne page Objectifs sur ce téléphone et coupe sa cloche.

Tu avais déjà mis une version précédente ? Fais les étapes 1, 6, 7, 10, 11 et 12. Les fichiers envoyés remplacent les anciens.

## Régler l'appli
- `robot/reglages.mjs` : sources, nombre d'infos, liste noire, ville, vacances.
- `robot/club.mjs` : films et animés conseillés.
- `robot/mots.mjs` et `robot/savoirs.mjs` : petits mots et infos du soir.
- Si tu modifies un fichier de l'appli (`app.js`, `perso.js`, `style.css`, `index.html`), augmente le numéro `V` en haut de `sw.js`.

## Si quelque chose cloche
- **Refaire l'édition du jour** : Actions > Édition du matin > Run workflow.
- **Une source en panne** : Réglages > État des sources. Le robot continue sans elle.
- **« Édition sans résumés »** : la clé manque ou le quota gratuit est atteint.
- **Erreur au déploiement** : vérifie l'étape 4, puis relance.
- **Récupérer tes listes d'origine** : Réglages > Ton compte > Copie de secours.

## À savoir
- Le dépôt et la page sont publics (GitHub Pages gratuit l'exige) : l'édition et ta ville sont visibles. Tes listes, tes notes et tes infos gardées ne le sont pas : elles restent dans ton Firebase, derrière ton compte Google.
- L'appli lit et écrit dans les mêmes données que Objectifs 2026. Les deux fonctionnent en parallèle.
- Restent sur l'ancienne page : relier ou renouveler PlayStation, importer un export Letterboxd, changer le script Google.

Voix du podcast : Piper, voix Siwis (CC BY 4.0). Logo et météo : Fluent Emoji de Microsoft (MIT).
