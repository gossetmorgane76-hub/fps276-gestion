# FPS 276 – V9.0.0-RC50 XXL
**Candidat de recette, non destiné à la production avant validation de la base réelle.**
Base : V9.0.0-RC46_RECETTE. Contrat SQL RC42 (21/12/2026, 17:41) et diagnostic des comptes (21/12/2026, 13:43). Le ZIP contient l'application complète et une seule migration additionnelle.

## Installation (sur une copie de recette)
1. Sauvegarder la branche, le déploiement, la base et les éventuels brouillons locaux. Ne pas supprimer le stockage du navigateur.
2. Sur **la base Supabase de recette uniquement**, ouvrir SQL Editor et exécuter entièrement sql/FPS276_RC50_INSTALLATION_RECETTE.sql. Le script est transactionnel, vérifie les principales dépendances RC42 et s'arrête si une colonne/fonction manque. Il crée des fonctions dédiées et un journal de configuration non accessible directement aux comptes ; il n'ouvre aucun droit d'écriture sur les tables métier, ne modifie aucun stock, aucun compte, ni statut opérationnel. Il ne rend pas les RPC existantes publiques.
3. Vérifier la réussite de la transaction. En cas d'erreur, ne pas déployer le frontend ; conserver le message intégral. Ne pas retirer les contrôles du script.
4. Décompresser le ZIP, copier **le contenu** de fps276-gestion-main/ à la racine du dépôt de recette. Ne pas imbriquer un second dossier. Garder tous les fichiers, y compris les modules JS, le service worker et les illustrations. Le fichier fps276-version.json annonce 9.0.50.
5. Déployer la branche de recette sur HTTPS. Recharger l'application en ligne ; le service worker renouvelle uniquement le cache statique hors connexion. La base IndexedDB chiffrée des brouillons n'est pas réinitialisée. Ne pas publier sur le site principal sans validation.

## Administration
- Comptes : lister via lister_comptes_v9, filtre par rôle/identité, changement de rôle et activation/désactivation via modifier_compte_v9. Motif obligatoire. Pas de modification de son propre compte. Le moteur serveur protège le dernier administrateur et trace les changements/retraits d'habilitations.
- Matricules : autoriser_matricule_v9 permet d'autoriser l'inscription d'un bénévole ; activation/désactivation des matricules non inscrits via modifier_matricule_v9. **Autoriser un matricule n'est pas créer un compte Auth.** L'inscription publique demeure suspendue dans cette PWA, comme sur RC46 ; son parcours Edge Function reste à valider avant réactivation.
- Habilitations : catalogue des codes réellement délégables via catalogue_habilitations_rc50, attribution/retrait/motif/expiration via modifier_habilitation_v9, liste des habilitations effectives. Le backend reste juge des droits ; les menus historiques par rôle sont conservés (les habilitations déléguées ne sont pas encore toutes reflétées par les menus frontend).
- Configuration : modification descriptive limitée aux marque, modèle, immatriculation des véhicules et nom des sacs/unités. Références, types, statut, compteurs, dotations et stocks ne sont pas modifiés par ces formulaires. Comparaison des valeurs précédentes sous verrou SQL ; journal avec auteur, valeurs et motif. Accès rapide aux modules existants.
- Journal des comptes et des modifications descriptives. Les opérations utilisent les permissions existantes ; les rôles non administrateurs n'ont pas accès aux nouveaux écrans.
- Création/archivage des véhicules, sacs, unités, édition des modèles de dotation et création directe d'utilisateurs Auth : non ajoutés sans contrat métier spécifique. Aucun contournement par UPDATE/INSERT direct.

## Inventaires et fonctionnement hors ligne
- Sacs : formulaires atomiques preparer_ligne_sac_v9 / saisir_ligne_sac_v9 pour quantité, état, lots, équipements et O₂. L'intégralité de la ligne est soumise avec une révision du relevé. La conformité n'est pas présumée côté client.
- Véhicules : deux nouvelles RPC de préparation/saisie RC50 adaptées du moteur sacs RC42 avec contrôle d'autorisation, verrou session/ligne, comparaison de révision portant sur ligne et détails, correction tracée par le moteur historique. Les suivis spécifiques non documentés (notamment O₂ véhicule) sont bloqués, pas convertis en contrôle simple.
- Unités logistiques : moteur V8.9.2 préexistant conservé, création/finalisation par wrappers V9.
- Nouveaux brouillons : preparer_brouillon_rc50 enrichit les snapshots des lignes sacs/véhicules compatibles ; synchroniser_ligne_rc50 appelle le moteur atomique sous contrôle de l'auteur, session, permissions et révision. Lots, équipement et O₂ des sacs pris en charge selon drapeaux. Aucune valeur de contrôle présélectionnée.
- Brouillons historiques : format chiffré existant conservé, pas de migration forcée ; les anciennes lignes détaillées signalées manuelles restent manuelles. Les suivis logistiques atypiques ou non documentés restent également manuels.
- Une synchronisation est une action explicite après reconnecter le compte auteur. Le réseau détecté n'est pas une confirmation de session. Conflit et réponse incertaine bloquent le renvoi automatique ; le brouillon reste local. Pas de clôture automatique, ni de remise en service automatique ajoutée. Pas de validation sur serveur réel effectuée dans cette livraison.

## Pilotage / approvisionnements / UI
- Indicateurs par réserve AR-KIND et TR-CT-DPS : ruptures, suggestions, commandes ouvertes, retards (mention minimum si l'API atteint sa limite).
- Approvisionnements accessibles depuis Stock et Pilotage, filtre de statut et pagination. Contrat de détail confirmé (commande à la racine, lignes et réceptions imbriquées). Historique via RPC additionnelle, détails des réceptions/lots et quarantaine. Protection UUID de création et de réception, verrou UI durant requête.
- Les modules PDF/Excel, rapports, maintenances, QR et illustrations existants sont conservés. Les exports n'ont pas été refondus.
- Le bouton QR vectoriel RC43 et le registre d'étiquettes sont conservés. Onglets administration et formulaires adaptés aux petites largeurs. Pas de contrôle du rendu sur navigateur réel disponible dans cet environnement (Chromium local non exécutable).
- Les règles de remise en service, anomalies, FEFO et gestion O₂ existantes ne sont pas remplacées. Aucun appel à Supabase réel ni déploiement effectué.

## Recette à exécuter (données de test uniquement)
- [ ] Administrateur : changement de rôle/désactivation/réactivation d'un autre compte ; propre compte et dernier admin protégés ; motif enregistré ; retrait des habilitations lors du changement de rôle.
- [ ] Matricule : autorisation nouvelle, doublon refusé ; désactivation d'un matricule non inscrit.
- [ ] Habilitation : attribution délégable, expiration, retrait, tentative non délégable refusée ; vérifier l'effet réel côté API.
- [ ] Configuration : modifier un nom ou un modèle/immatriculation ; modification concurrente rejetée ; journal conforme ; aucune référence ni statut changés.
- [ ] Autres profils (logisticien, chef de poste, chef d'équipe, bénévole, compte désactivé) : refus des mutations réservées, visibilité menu adéquate.
- [ ] Véhicule et sac : création, relevé simple, lot multiple, péremption, équipement, correction du détail avec motif, quantité nulle, conflit de révision, inventaire clôturé refusé ; O₂ du sac (pression, date, étanchéité, manodétendeur), NON et anomalie ; aucune remise en service non autorisée.
- [ ] Unité logistique : inventaire normal et périodique, contrôle détaillé, finalisation/annulation, protections stock.
- [ ] Hors ligne : préparer un nouveau brouillon chiffré sur HTTPS, fermer/réouvrir hors réseau, saisir lots/équipement/O₂, reconnecter le compte auteur, comparer et transmettre, tester refus d'un autre compte, perte réseau pendant envoi et conflit ; vérifier un ancien brouillon.
- [ ] Commande : créer brouillon et le réviser, confirmer, réception partielle, lot en quarantaine, réception finale, historiques ; répéter le même UUID et vérifier qu'aucune double entrée n'est créée.
- [ ] Contrôle des stocks de chaque réserve : seuils, péremptions, réarmement ; rapprochement avec mouvements réels de recette.
- [ ] Rapport PDF et Excel depuis un inventaire de recette, accès et contenu corrects ; simulation sans envoi externe réel.
- [ ] QR sur Android/iPhone, saisie manuelle, registre, impression, révocation, accès selon rôle ; vérifier la compatibilité caméra.
- [ ] Vérifier toutes les pages en thème clair et sombre, 360 px, tablette et ordinateur.
- [ ] Réexécuter le protocole de sécurité RC51 avant mise en production.

## Tests locaux
Commande : node --test tests/*.mjs. Inclut les tests historiques RC41, les nouvelles validations d'administration, données détaillées et chiffrement, ainsi que les parcours d'interface en DOM simulé. Le résultat est dans TESTS-RC50.txt. Ce ne sont ni des tests PostgreSQL ni des tests sur la base de production ; ils ne constituent pas une certification opérationnelle.
