Semaine du 5/10/2026 au 11/10/2026 :

 - Réflexion sur l'architecture du backend à partir du GDD et de son schéma d'architecture (FastAPI, MQTT, WebSocket, SQLite).
 - Découpage du backend en composants : API REST, canal WebSocket, moteur de jeu (machine à états), client MQTT, détection des clés USB.
 - Création des squelettes de code du backend, commentés avec ce qu'il reste à faire dans chaque fichier.
 - Mise en ligne de ces squelettes sur ma branche abdellah.

Semaine du 12/10/2026 au 18/10/2026 :

 - Analyse du plan de projet (contrats API / MQTT / WebSocket, calendrier jusqu'au 4 décembre) pour préparer la réunion de lundi.
 - Implémentation du moteur de jeu : machine à états, chrono basé sur une heure de fin avec défaite automatique, validation du poids du module 2 (tolérance + stabilité 2 s), mot de passe final, indices à 3 niveaux limités à 2 réponses.
 - Première API REST FastAPI jouable sans matériel, et 17 tests unitaires du moteur avec pytest.

Semaine du 19/10/2026 au 25/10/2026 :

 - Discussion en équipe sur le matériel nécessaire au projet.
 - Remise en question et révision de l'architecture de notre programme.
 - Définition des prochaines étapes et des objectifs à atteindre pendant les vacances.

Semaine du 26/10/2026 au 01/11/2026 :

 - Intégration du backend avec le frontend : alignement du moteur de jeu sur les écrans de Tiago (phases ACCUEIL → HUB → modules → CHOIX, passage à 5 modules).
 - WebSocket temps réel : l'état de la partie et le chrono sont envoyés à l'écran après chaque action et chaque seconde.
 - Côté frontend : proxy Vite vers l'API, hook useGame pour se connecter au backend, bouton LANCER relié à l'API.

Semaine du 09/11/2026 au 15/11/2026 :

 - Création d'un simulateur de l'Arduino (balance, bouton, joystick, LEDs) pour tester sans le matériel.
 - Envoi du poids en direct au frontend par WebSocket pour l'écran du module 2.
 - Retour vers les LEDs (succès, défaite, jauge) depuis le moteur de jeu via MQTT.
 - Démarrage du backend même sans Mosquitto, pour pouvoir travailler sans le broker.

Semaine du 16/11/2026 au 22/11/2026 :

 - Installation de Mosquitto et test de toute la chaîne MQTT avec le simulateur : poids envoyé par la « carte » → backend → écran en direct, puis retour vers les LEDs (succès, jauge). Deux problèmes relevés à corriger : le backend ne se reconnecte pas si Mosquitto démarre après lui, et le poids n'a pas le même nom en MQTT (poids) et dans l'API REST (grams).
 - Création de lanceurs en un double-clic pour toute l'équipe : start.bat (Windows) et start.command (macOS). Ils vérifient Python et Node, installent les dépendances si besoin, démarrent Mosquitto avant le backend, puis ouvrent le backend, le frontend et le simulateur dans des fenêtres séparées et le jeu dans le navigateur.
 - Tests d'intégration des écrans de Tiago dans Chrome, partie complète de l'accueil jusqu'au choix éthique.
 - Backend du module 1 (Contrôles) : nouvelle route qui valide la séquence de la manette Xbox lue par l'écran (API Gamepad) et répare le module. Cela a débloqué la partie, qui restait bloquée sur le module 1 depuis l'activation des 5 modules.
 - Backend du module 3 (Données) : détection des clés USB branchées (Raspberry Pi, macOS et Windows), identifiées par leur nom de volume, avec lecture des fichiers .txt seulement et des limites de taille. La clé est envoyée en direct à l'écran par le WebSocket, et le message déchiffré est validé sans tenir compte des majuscules, espaces, ponctuation et accents.
 - Dossier fake_usb pour simuler des clés USB sans matériel.
 - Modules 1, 2 et 3 jouables de bout en bout (frontend et backend), testés dans le navigateur.
 - Analyse de l'avancement par rapport au MVP du GDD et répartition des tâches de la semaine prochaine pour chaque membre (écrans de fin, base de données SQLite, programme de la carte et LEDs, Raspberry Pi en mode kiosque).
 - Incohérences relevées dans le GDD à trancher en équipe : le module 4 attend un mot de passe dans le code mais un code à 6 chiffres dans le GDD, et le module 5 n'est pas défini.

Semaine du 23/11/2026 au 29/11/2026 :

 (CRA ajouté en retard : j'ai oublié de le mettre en ligne à la fin de la semaine.)

 - Correction du blocage de la partie au module 5, qui n'est pas encore défini : seuls les modules 1 à 4 sont actifs, et le choix éthique s'ouvre une fois les 4 réparés.
 - Écriture du service systemd du backend pour le Raspberry Pi (démarrage automatique après le réseau et Mosquitto, relance en cas d'arrêt). Il reste à le tester sur le Raspberry Pi.
 - Nouvelle interface pixel art : police, panneaux, boutons, effet d'écran cathodique, et chrono qui clignote pendant les deux dernières minutes.
 - Création de BIT, un robot en pixel art qui gagne des pièces à chaque module réparé et change d'expression selon la situation (bonne ou mauvaise réponse, indice, fin du chrono, choix éthique, fins du jeu).
 - Correction de l'écran Grace Hopper, dont le texte débordait sur le bouton REJOUER.
 - Rédaction du dossier du MVP en PDF : présentation, architecture, installation, règles du jeu, problèmes fréquents et déroulé de la démonstration.
 - Présentation du MVP le 26/11 et prise en note des retours : organisation sur GitHub (issues, Wiki), Trello, diagramme de Gantt, sauvegarde progressive et améliorations du jeu.
 - Partie complète rejouée dans Chrome après la présentation, des 4 modules jusqu'à la fin libre. Problèmes relevés à corriger : caractère invisible au début du message du module 3, module 5 encore affiché dans le hub, textes provisoires.

Semaine du 30/11/2026 au 06/12/2026 :

 - Travail sur les tests unitaires du backend avec pytest : 27 tests du moteur de jeu (enchaînement des phases, chrono et défaite, poids stable du module 2, ordre des modules, choix éthique, indices limités à 2 réponses), complétés par des tests pour le module 1 (séquence de la manette), le module 3 (message déchiffré sans tenir compte des majuscules, espaces, ponctuation et accents) et la lecture des clés USB simulées.
 - Regroupement des tests dans un dossier backend/tests et mise en ligne sur GitHub, comme demandé lors de la présentation du MVP.
 - Relecture des exigences du projet pour vérifier ce qui reste à faire par rapport à ce qui est attendu.

Semaine du 07/12/2026 au 13/12/2026 :

 - Rattrapage et mise en ligne de mes CRA en retard (semaines du 23/11 et du 30/11), des tests du backend et du dossier de présentation du MVP en PDF.
 - Fusion de mes tests avec ceux de Tiago (PR #7), qui avaient été déplacés dans backend/tests en même temps des deux côtés : une seule version de 31 tests qui reprend le meilleur des deux, ce qui a fermé l'issue #11.
 - Suite au mail de Mme Cantel, point sur ce qui est attendu côté gestion de projet (Projects / Kanban alimenté par les issues, traces des communications, comptes rendus de réunion, Wiki, diagramme de Gantt, CRA hebdomadaires) et sur ce qui manque encore dans GitHub.
 - Création de 22 issues (#49 à #70) avec labels et jalons : les demandes faites lors du point d'avancement du 26/11 (sauvegarde progressive, écran de réglages, musique d'ambiance, nouvel écran titre, BIT en haut à gauche, indices par IA, rendu en relief), les demandes du mail (comptes rendus de réunion, traces des communications), des bugs, et des idées pour enrichir le jeu (mode d'accueil automatique pour la JPO, tableau des meilleurs temps, niveaux de difficulté, énigmes variables d'une partie à l'autre, accessibilité du module 1 pour les joueurs daltoniens, QR code en fin de partie, sécurisation de Mosquitto, tests de bout en bout).
 - Bouton de retour à l'écran d'accueil (#49) : pendant une partie, le bouton ⌂ ACCUEIL met la partie en pause dans le moteur (chrono figé, modules réparés et réponses conservés). L'accueil propose alors CONTINUER, qui reprend au hub avec le temps restant, ou NOUVELLE PARTIE. Deux nouvelles routes dans l'API : /api/game/home et /api/game/new.
 - Changement de langue français / anglais (#50) : tous les textes du jeu sont regroupés dans un dictionnaire de traduction (écrans, modules, fins, écran Grace Hopper, bulles de BIT), avec un bouton FR | EN sur tous les écrans dont le choix est gardé dans le navigateur. Les indices envoyés par le backend suivent aussi la langue choisie.
 - Curseur personnalisé en pixel art (#51) : une flèche verte et une main cyan sur ce qui est cliquable, dessinées en SVG directement dans le CSS, sans image externe.
 - Corrections de bugs : caractère invisible (BOM de Windows) au début des fichiers lus sur la clé USB (#52) ; hub et accueil qui affichaient encore le module 5 et « / 5 », le backend envoie maintenant la liste des modules actifs (#53, en partie #17) ; reconnexion automatique du MQTT quand Mosquitto démarre après le backend ou redémarre (#8), avec un identifiant de client unique ; poids appelé « poids » partout au lieu de « grams » dans l'API (#9).
 - Rédaction des indices des modules 1 à 4 en français et en anglais (léger, précis, réponse) et des textes qui étaient encore provisoires (journal de Lucy au module 2, message de la fin libre), proposés à l'équipe pour relecture dans l'issue #22.
 - Mise à jour des dépendances de développement du frontend pour corriger les 4 alertes de sécurité de Dependabot, en gardant les informations du package-lock nécessaires à l'installation sur le Raspberry Pi.
 - Tests : 13 nouveaux tests du moteur (pause et reprise, nouvelle partie, langue des indices, modules actifs, fichiers USB), soit 40 tests au total ; test de la reconnexion MQTT avec un vrai Mosquitto arrêté puis relancé ; partie complète jouée automatiquement dans Chrome (30 vérifications : retour à l'accueil, reprise, passage en anglais, curseur, nouvelle partie).
 - Mise à jour du Wiki (pages API et Tests) et du README du backend avec les nouvelles routes et l'état de la partie.

Semaine du 14/12/2026 au 20/12/2026 :

 - Préparation du backend pour le test avec le matériel (#2) : réception du bouton et du joystick de la carte par MQTT, avec anti-rebond, puis envoi en direct aux écrans par le WebSocket. Les ordres envoyés aux LEDs sont maintenant garantis même si le Wi-Fi perd un paquet (QoS 1).
 - Lecture du poids plus tolérante, pour fonctionner avec une première version du programme de la carte : le message est accepté en JSON ou sous forme d'un simple nombre, et les valeurs invalides ou illisibles sont ignorées et comptées.
 - Outils pour le jour du test : une route de diagnostic (/api/admin/hardware) qui montre l'état de la connexion MQTT, le dernier poids reçu et les clés USB détectées, et une route (/api/admin/leds) qui envoie tous les ordres des LEDs un par un. Le poids cible, la tolérance, la durée de stabilité et l'adresse de Mosquitto se règlent par des variables d'environnement, sans modifier le code.
 - Rédaction dans le README du backend du format des messages MQTT entre la carte et le backend, et d'une liste d'étapes à suivre pour le test. Il reste à faire ce test avec la vraie carte.
 - Fins de ligne Linux imposées aux scripts du Raspberry Pi avec un fichier .gitattributes (#10), pour qu'ils ne soient plus convertis au format Windows.
 - Fragments du message de Lucy (#17) : chaque module réparé révèle un fragment, en français et en anglais, envoyé avec l'état de la partie. Ce travail est en ligne sur une branche séparée, pas encore fusionnée dans main. Les textes sont à relire en équipe (#22) et l'affichage dans le hub reste à faire (#18).
 - Musique d'ambiance (#56) : neuf pistes originales de style chiptune, jouées directement par le navigateur sans fichier audio ni droits d'auteur, pour l'accueil, le hub, les modules (une tonalité par module), les deux dernières minutes, le choix éthique, les trois fins et l'écran Grace Hopper. Les pistes s'enchaînent en fondu, et un bouton MUSIQUE permet de la couper, avec un choix gardé en mémoire.
 - Mise à jour de Vite (8.4.4) pour corriger une alerte de sécurité critique de Dependabot sur le serveur de développement.
 - Tests : 19 nouveaux tests sur les messages MQTT (poids, bouton, joystick), soit 59 tests du backend dans main, tous réussis, et 3 autres sur la branche des fragments.
