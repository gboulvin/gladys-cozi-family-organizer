# Cozi Family Organizer

Synchronise votre calendrier familial [Cozi](https://www.cozi.com) dans Gladys. Lecture seule : Gladys n'écrit jamais dans Cozi.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Cozi Family Organizer** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Chaque utilisateur active l'intégration pour lui-même, dans le bloc **Mes calendriers** de sa page, et renseigne :

- **E-mail Cozi** et **Mot de passe Cozi** : votre compte Cozi (le mot de passe est stocké comme un secret) ;
- **Fuseau horaire** (facultatif, ex. `Europe/Paris`) : le fuseau des heures Cozi. Vide : celui du serveur.

Le réglage **Intervalle de synchronisation** (de 15 minutes à 24 heures, 30 par défaut) fixe la fréquence de lecture de Cozi.

## Utilisation

L'intégration crée un calendrier **Cozi** par utilisateur : le mois dernier et les 12 mois à venir. Un nouveau calendrier est privé ; son interrupteur **sync** permet de l'ignorer et son interrupteur **partagé** de le montrer au foyer et à vos scènes. Tout apparaît dans la vue calendrier de Gladys, dans le déclencheur de scène `calendar.event-is-coming` et pour l'assistant. Un rendez-vous sans heure devient un événement sur la journée.

Remarques :

- Cozi ne publie pas d'API officielle : l'intégration utilise les points d'accès des applications Cozi, qui peuvent changer sans préavis.
- Seuls les rendez-vous sont synchronisés, pas les listes ni la liste de courses.
- Vos identifiants ne sont envoyés qu'à Cozi.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-cozi-family-organizer/issues).
