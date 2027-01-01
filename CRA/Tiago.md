Semaine du 5/10/2026 au 11/10/2026 :

- Réflexion sur les tâches à réaliser côté frontend et discussion en équipe afin de définir par où commencer le projet.

Semaine du 12/10/2026 au 18/10/2026 :

- Création et configuration du frontend avec React, Vite et TypeScript, ainsi que le début de la conception de la maquette Figma pour définir l’aspect visuel du frontend.

Semaine du 19/10/2026 au 25/10/2026 :

- Travail sur la maquette Figma du frontend

Semaine du 26/10/2026 au 01/11/2026 :

- Mise en place de l'architecture du frontend (React + TypeScript, Vite) :
- screens/ : un dossier par écran (accueil, hub, modules, choix, fins…)
- components/ : composants réutilisables (ui/ pour les briques visuelles, game/ pour ceux liés au jeu)
- hooks/, services/, types/, styles/
- Styles globaux : variables de couleurs, police JetBrains Mono embarquée pour un fonctionnement hors ligne.
- Game.tsx : affichage de l'écran selon la phase de la partie (gérée localement pour le moment).
- Premiers composants : Prompt.tsx (ligne de terminal + curseur) et Bouton.tsx, avec CSS Modules.
- Page d'accueil : texte qui s'écrit lettre par lettre, curseur clignotant, bouton « LANCER ».
- Cadre de développement en 1024×600 pour simuler l'écran du deck.

Semaine du 01/11/2026 au 08/11/2026 :

- Rien cette semaine, je me suis concentré sur les DST

Semaine du 09/11/2026 au 15/11/2026 :

- Réalisation de l'écran Hub, relié au backend : l'état de la partie est reçu en temps réel par le WebSocket (hook useGame).
  - Panneau « MODULES » : état de chaque module (réparé / en cours / en panne), avec un code couleur.
  - Chrono de la mise à jour forcée, mis à jour chaque seconde, et nombre de réponses restantes.
  - Panneau « MESSAGE DE LUCY » avec le nombre de fragments révélés.
  - Bouton d'ouverture du module suivant, relié à l'API.
- Création d'un composant réutilisable Panneau (cadre avec titre sur la bordure), qui servira aux autres écrans.

Semaine du 16/11/2026 au 22/11/2026 :

- Module 2 (Capteurs) : écran de la balance relié au backend, avec le poids affiché en direct et le bouton d'indice. Testé de bout en bout avec le simulateur Arduino.
- Module 1 (Contrôles) : jeu de mémoire sur la manette Xbox 360 (API Gamepad), avec une séquence de couleurs qui s'allonge et un son par touche.
- Module 3 (Données) : explorateur de clé USB et lecture des fichiers, avec un champ pour saisir le message déchiffré.
- Création de composants partagés (barre de statut, sons) pour les écrans de jeu.

Semaine du 22/11/2026 au 29/11/2026 :

- Module 4 (Système) : saisie du mot de passe final, message « accès refusé » en cas d'erreur et bouton d'indice.
- Choix éthique : offre de mise à jour Premium d'Arasaka, avec les boutons Installer et Refuser.
- Écrans de fin : fin libre (message de Lucy), fin fermée (conséquences) et défaite (ce que le joueur aurait découvert), avec un texte écrit lettre par lettre.
- Écran Grace Hopper et explication du cyberdeck, avec un bouton Rejouer qui relance une partie.
- Module 3 : message « message incorrect » quand le joueur se trompe.
- Une partie complète se joue maintenant de l'accueil jusqu'à la fin, sans écran manquant.
- Vérification du projet après l'ajout de la mascotte : partie complète testée en 1024×600, corrections d'affichage (texte de Grace Hopper qui débordait, libellé du module 3, nombre de modules affiché).

Semaine du 30/11/2026 au 06/12/2026 :

- Mise à jour des tests du moteur : nouveau dossier backend/tests avec 27 tests (au lieu de 17 tests qui ne passaient plus), proposés par une pull request.
- Rédaction de la page d'accueil du wiki

Semaine du 07/12/2026 au 13/12/2026 :

- Rédaction du reste du wiki

Semaine du 14/12/2026 au 20/12/2026 :

- Mise en place des tests du frontend avec Vitest et React Testing Library, et du rapport de couverture (npm run coverage).
- Écriture de 78 tests frontend : utilitaires et hooks (chrono, sons, manette, connexion au backend), traduction FR/EN, composants (Prompt, Button, Panneau, barre de statut, mascotte), écrans des modules 1 à 4, accueil, hub, choix éthique, fins, Grace Hopper et écran principal.
- Pull request #72 vers main, en attente de relecture (ferme l'issue #12).

Semaine du 21/12/2026 au 27/12/2026 :

- Pull request #72 des tests frontend : mise à jour avec les derniers commits de main (ajout de la musique), résolution des conflits sur package.json, test du bouton musique, puis fusion. L'issue #12 est fermée.
- Mise à jour de la page d'accueil du wiki (stack, traduction FR/EN, tests). L'issue #26 est fermée.
- Intégration continue avec GitHub Actions (PR #73, issue #13) : à chaque push sur main et à chaque pull request, le frontend est vérifié (lint, 78 tests avec couverture, build) ainsi que le backend (59 tests pytest). Le rapport de couverture est téléchargeable dans les artefacts.
- Bouton INDICE commun aux 4 modules (issue #19) : un composant Indice et un hook useIndice partagés, ajout du bouton sur les modules 1 et 3.
- Écran « module réparé » entre un module et le hub (issue #20) : numéro et nom du module, fragment de Lucy récupéré, avancement, fermeture avec CONTINUER ou au bout de 4 secondes. Textes en FR et en EN.
- 10 tests ajoutés pour ces deux fonctionnalités (88 tests frontend au total). PR #74 fusionnée.

Semaine du 28/12/2026 au 03/01/2027 :

- BIT déplacé dans un bandeau en haut à gauche (issue #58) : les écrans du jeu prennent maintenant toute la largeur.
- Module 1 jouable sans distinguer les couleurs (issue #67) : une forme par touche, et une touche allumée reconnaissable à sa luminosité. PR #75 fusionnée.
- Fragments du message de Lucy affichés dans le hub, en FR et en EN (issue #18, PR #76 fusionnée).
- Correction du 4e fragment, qui n'était jamais visible : chaque fragment s'affiche maintenant sur l'écran « module réparé » (issue #77, PR #78 fusionnée).
- Nouvel écran titre : logo CYBERDECK en pixel art, BIT qui se réveille au lancement et phrase d'accroche (issue #57, PR #79 fusionnée).
- Écran de réglages : son, volume de la musique et des effets, langue, BIT et effet vieil écran, enregistrés dans le navigateur (issue #55, PR #80 fusionnée). La partie administrateur sera faite avec l'issue #21.
- Tests de bout en bout avec Playwright (issue #70) : 5 tests jouent dans un vrai navigateur avec le vrai backend (partie complète, fin fermée, pause, langue, défaite). Ils sont aussi lancés sur chaque pull request. PR #81 en attente de relecture.
- Intégration continue : correction du workflow pour que les vérifications de main ne soient plus annulées quand deux PR sont fusionnées à la suite (dans la PR #81).
- 18 tests frontend ajoutés cette semaine (106 au total).

Semaine du 03/01/2027 au 10/01/2027 :
