# Guide d'administration du site Centr'All Games

Ce guide s'adresse aux membres qui gèrent le site : comptes, catalogue de jeux et emprunts.
Tout se passe dans l'**espace d'administration** : <https://centrallgames.rezoleo.fr/admin>
(lien « Connexion » dans le menu du site, puis « Admin » une fois connecté).

## Sommaire

1. [Se connecter](#se-connecter)
2. [Les rôles](#les-rôles)
3. [Gérer les comptes](#gérer-les-comptes)
4. [Gérer le catalogue](#gérer-le-catalogue)
5. [Enregistrer un emprunt](#enregistrer-un-emprunt)
6. [Les mails de rappel](#les-mails-de-rappel)
7. [Rendre un jeu et historique](#rendre-un-jeu-et-historique)
8. [En cas de problème](#en-cas-de-problème)

## Se connecter

- Deux possibilités : le bouton **« Se connecter avec CLA »**, ou votre adresse mail et votre mot
  de passe. La session dure **12 heures**.
- Si votre compte a la même adresse mail que votre compte CLA, les deux méthodes ouvrent le
  **même compte**, avec le même rôle.
- Après la connexion, vous arrivez sur la page d'accueil : le lien « Admin » du menu mène à l'espace
  d'administration. La déconnexion ramène aussi à l'accueil.
- Après **5 essais ratés**, le compte est bloqué **10 minutes**.
- Mot de passe oublié : lien « Mot de passe oublié ? » sur la page de connexion, un mail de
  réinitialisation vous est envoyé.

## Les rôles

Chaque compte a un rôle : **Bureau**, **Passe-partout** ou **Invité**.

| Action                                     | Bureau | Passe-partout |
| ------------------------------------------ | :----: | :-----------: |
| Enregistrer, modifier, clôturer un emprunt |   ✅   |      ✅       |
| Consulter l'historique des emprunts        |   ✅   |      ✅       |
| Ajouter, modifier, supprimer des jeux      |   ✅   |      ❌       |
| Gérer les catégories                       |   ✅   |      ❌       |
| Créer et modifier les comptes, les rôles   |   ✅   |      ❌       |
| Supprimer une entrée de l'historique       |   ✅   |      ❌       |

En résumé : le **Bureau** gère le site, les **Passe-partout** gèrent les emprunts.

Un **Invité** n'a accès à rien de tout cela, ni à l'espace d'administration : il voit le site comme
un visiteur non connecté. C'est le rôle de toute personne qui se connecte avec CLA pour la première
fois, tant que le Bureau ne lui en donne pas un autre.

## Gérer les comptes

_Réservé au Bureau._ Menu **Utilisateurs**.

- **Créer un compte** : « Créer », puis l'adresse mail, un mot de passe et le rôle (par défaut
  Passe-partout). La personne reçoit un **mail de vérification** : elle doit cliquer sur le
  lien avant de pouvoir se connecter.
- **Donner un rôle à une personne de CLA** : elle se connecte une première fois avec CLA, ce qui
  crée son compte Invité. Ouvrez-le ensuite pour changer son rôle. Le champ « Identifiant CLA »
  (`prenom.nom`) indique de qui il s'agit.
- **Changer un rôle** : ouvrir le compte, changer le champ « Rôle », enregistrer. Le
  changement s'applique à sa prochaine connexion.
- **Supprimer un compte** : ouvrir le compte, menu « ⋯ » puis « Supprimer ». Ses emprunts sont
  conservés, sans auteur.

Un Passe-partout voit uniquement son propre compte et ne peut pas le modifier : pour changer
son mot de passe, il passe par « Mot de passe oublié ? ».

## Gérer le catalogue

_Réservé au Bureau._

### Catégories

Menu **Catégories de jeux** : un simple nom (Ambiance, Stratégie, Famille…). Créez les
catégories avant les jeux qui les utilisent.

### Ajouter ou modifier un jeu

Menu **Jeux**, puis « Créer » ou cliquer sur un jeu.

| Champ                         | À savoir                                                               |
| ----------------------------- | ---------------------------------------------------------------------- |
| Nom du jeu \*                 | Affiché tel quel sur le site.                                          |
| Catégorie \*                  | Une ou plusieurs.                                                      |
| URL des règles                | Lien affiché « Voir les règles » sur le site.                          |
| Caution (en euros)            | Laisser vide s'il n'y en a pas.                                        |
| Temps de jeu min. / max.      | En minutes. Le site affiche par exemple « 1h-2h ».                     |
| Nombre de joueurs min. / max. | Pour « sans limite », mettre **100** ou plus : le site affiche « 4+ ». |
| Nombre d'exemplaires \*       | Combien d'exemplaires l'association possède (1 par défaut).            |
| Jeux disponibles              | **Calculé automatiquement**, non modifiable (voir ci-dessous).         |
| Emplacement                   | Étagère ou armoire (ex. « A1 »). **Jamais affiché sur le site.**       |
| Remarques                     | État, pièces manquantes… **Jamais affichées sur le site.**             |

\* champ obligatoire

L'emplacement et les remarques sont visibles seulement par le Bureau et les Passe-partout, dans
l'espace d'administration.

**Disponibilité.** Un nouveau jeu a tous ses exemplaires disponibles. Ensuite, les emprunts et
les retours mettent le compteur à jour tout seuls. Si vous ajoutez ou retirez des exemplaires,
la disponibilité suit. Retirer un exemplaire qui est actuellement emprunté est refusé.

**Sur le site.** Toute modification (jeu, catégorie, emprunt, retour) est visible
**immédiatement** sur la page [Jeux](https://centrallgames.rezoleo.fr/games). Un visiteur qui
avait déjà la page ouverte voit la mise à jour en la rechargeant.

## Enregistrer un emprunt

_Bureau et Passe-partout._ Menu **Emprunts**, puis « Créer ».

1. **Jeu** : choisissez un ou plusieurs jeux. Seuls les jeux **disponibles** sont proposés.
2. **Nom de l'emprunteur** : obligatoire.
3. **Mail de l'emprunteur** : facultatif, mais sans mail, l'emprunteur ne reçoit pas de rappel.
4. **Date de retour** : obligatoire.
5. **Enregistrer.** Les jeux passent en « Emprunté » sur le site quand plus aucun exemplaire
   n'est libre. Le champ « Créé par » se remplit avec votre compte.

Si quelqu'un a emprunté le dernier exemplaire entre-temps, l'enregistrement est refusé avec le
message « Le jeu … est déjà emprunté. »

## Les mails de rappel

Deux rappels sont programmés à l'enregistrement d'un emprunt. Ils partent de
`cag@rezoleo.fr`, avec l'objet « Emprunt Jeux de Société - Rappel ».

| Qui le reçoit                        | Quand                                        | Contenu                                           |
| ------------------------------------ | -------------------------------------------- | ------------------------------------------------- |
| L'**emprunteur** (si mail renseigné) | La **veille** de la date de retour, à 9 h    | Il doit rendre les jeux dans moins de 24 h.       |
| Le **membre qui a créé l'emprunt**   | Le **lendemain** de la date de retour, à 9 h | L'emprunteur n'a pas rendu les jeux : à relancer. |

- Clôturer l'emprunt (voir ci-dessous) **annule** les rappels restants : un jeu rendu à temps
  ne déclenche aucune relance.
- Modifier un emprunt (date de retour, jeux, nom ou mail de l'emprunteur) **reprogramme** ses
  rappels. Pour prolonger un emprunt, changez simplement sa date de retour. La relance va
  toujours au membre qui a créé l'emprunt, même si quelqu'un d'autre l'a modifié.
- Un rappel dont l'heure est déjà passée n'est pas envoyé (par exemple un emprunt à rendre le
  lendemain matin : pas de rappel « la veille »).

## Rendre un jeu et historique

**Quand les jeux sont rendus, supprimez l'emprunt** : ouvrez-le, menu « ⋯ » puis
« Supprimer ». Rien n'est perdu :

- l'emprunt est archivé dans l'**Historique d'emprunts** ;
- les jeux redeviennent disponibles sur le site ;
- les rappels qui n'étaient pas encore partis sont annulés.

L'**Historique d'emprunts** se consulte mais ne se modifie pas. Seul le Bureau peut en
supprimer des entrées.

## En cas de problème

| Problème                                       | Que faire                                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| Un jeu n'apparaît pas dans la liste d'emprunt  | Tous ses exemplaires sont empruntés : vérifiez les emprunts en cours.            |
| Le site affiche une info qui n'est plus à jour | Rechargez la page. Si cela persiste, prévenez la personne qui maintient le site. |
| Un mail (vérification, rappel) n'arrive pas    | Vérifiez les spams, puis prévenez la personne qui maintient le site.             |
| Compte bloqué                                  | Attendez 10 minutes, ou utilisez « Mot de passe oublié ? ».                      |

Pour l'aspect technique (mise en production, base de données), voir le [README](../README.md)
et [docs/operations](operations/).
