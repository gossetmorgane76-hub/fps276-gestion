# FPS 276 – V9.0.0-RC55 XXL
**Candidat à la version finale — PAS une autorisation de mise en production.**
Base RC50, dont 60 contrôles fonctionnels ont été rapportés comme réussis par Morgane (le contrôle de remise en service VPSP reste suspendu). Cette livraison ne remplace ni les règles O₂ ni les contrôles historiques.

## Installation 
1. Conserver le ZIP RC50, la sauvegarde Supabase et la branche actuels. Utiliser une base de recette isolée et des données fictives.
2. Exécuter uniquement `sql/FPS276_RC55_INSTALLATION_RECETTE.sql` dans Supabase SQL Editor (RC50 doit déjà être installé). Ne pas réexécuter la migration RC50. Précontrôles du contrat actuel, transaction, contrôle des droits RPC en fin de transaction. Aucun changement de données métier exécuté par l'installation elle-même. En cas d'erreur, stopper et renvoyer le message exact ; ne jamais retirer les protections.
3. Déployer à la racine du dépôt les **contenus** du dossier fps276-gestion-main, en conservant tous les modules JS, illustrations et service worker. Rafraîchir en ligne. Version déclarée 9.0.55. Ne pas supprimer IndexedDB ni vider manuellement les brouillons.
4. Via Administration > Configuration, tester en priorité les nouvelles fiches, la dotation et le diagnostic O₂. L'administration doit être connectée avec un vrai profil actif ; les appels vérifient les permissions existantes côté serveur.
5. Pour clôturer le dossier O₂ et comptes, exécuter `sql/FPS276_RC55_DIAGNOSTIC_FINAL_LECTURE.sql` et transmettre son JSON. C'est uniquement une lecture de la structure, des règles et des statuts VPSP, sans données personnelles des comptes, sans modification ni levée du verrou. Si l'éditeur n'affiche pas la sortie SELECT à cause du COMMIT, exécuter le SELECT du fichier seul. Ne jamais coller de clé API de service ni de mot de passe.

## Périmètre effectivement réalisé
- Création réelle véhicules, sacs et unités logistiques, à partir de types présents en base ; emplacement actif obligatoire pour une unité. Référence unique, identifiant de demande rejouable, journal RC50. Les champs initiaux sont imposés par le serveur : à confirmer, aucune vérification ni remise en service. Les sacs sont non affectés. Aucun stock initial créé par ces nouvelles RPC.
- Modification descriptive RC50 conservée. Administration > Configuration > liste du parc : lien Nouvelle fiche, gestion de la dotation, archivage si éligible.
- Première attribution d'une dotation existante à une nouvelle fiche RC55, si un modèle actif est déjà utilisé par un objet du même type et que le serveur confirme l'éligibilité. Les VPSP ne peuvent recevoir que les modèles déjà utilisés sur un VPSP de même type. Aucune réattribution, aucune modification globale d'un modèle.
- Personnalisations des quantités et minimums des articles applicables des véhicules avant tout inventaire, uniquement à la hausse. Les paramètres O₂, variantes et réductions ne sont pas modifiables. Pour un article indispensable, minimum = quantité. Écriture sur le mécanisme historique de personnalisation avec ses déclencheurs, motif et comparaison des valeurs antérieures.
- Archivage prudent et sans suppression des sacs et unités **créés par RC55 et jamais utilisés**, encore à confirmer : pas de QR même révoqué, aucune relation FK, pas d'affectation de sac. L'activation passe à false. Les anciennes fiches et les véhicules ne sont pas concernés : la table vehicules historique ne dispose pas d'un état d'archivage dédié et un archivage complet doit être raccordé à toutes les vues, QR et fonctions opérationnelles. L'immobilisation métier existante est conservée.
- Diagnostic O₂ accessible dans Administration > Configuration : état des deux déclencheurs et motif retourné par le moteur historique pour chaque VPSP. Aucun blocage O₂ signalé **n'est pas** une autorisation de remise en service. Le verrou client et le verrou serveur restent inchangés.
- QR : tuile bleu nuit, iconographie agrandie sans fond carré, focus accessible, action caméra mise en valeur. L'encodage, les RPC et la validation des codes ne changent pas.
- Comptes et habilitations RC50 conservés. Le parcours de création Auth n'est pas activé dans cette livraison. Le contrat historique d'inscription est service_role et a précédemment imposé un rôle chef_equipe ; il doit être revérifié et le parcours de provisioning doit être validé avant toute création directe de compte. Ne jamais exposer service_role au navigateur.
- Service worker : changement du nom du cache statique seulement. Brouillons et données serveur non touchés.

## Recette différentielle obligatoire (données de test)
- [ ] Migration SQL entièrement acceptée ; vérifier que les nouveaux RPC ne sont pas accessibles à anon.
- [ ] Admin : créer un véhicule neuf, un sac non affecté et une unité en emplacement de test ; vérifier état à confirmer et absence d'effet sur le stock ou la disponibilité des objets historiques.
- [ ] Référence en double, immatriculation en double, mauvais type, emplacement inactif, motif absent, refus non-admin ; rejouer une même demande après interruption réseau, un seul objet créé.
- [ ] Première attribution pour chaque type sur une fiche RC55 neuve ; refus d'un modèle non compatible, d'une deuxième attribution, d'une fiche déjà utilisée.
- [ ] Sur véhicule neuf, augmentation d'un article simple et d'un indispensable (minimum = quantité) ; refus des réductions, O₂ et variante, modification concurrente et toute personnalisation après création d'un inventaire.
- [ ] Archivage d'un sac RC55 neuf et d'une unité RC55 neuve sans dotation/QR : vérifier retrait des listes, historique administratif, aucune suppression ; refus pour objet avec dotation, QR, affectation, historique ou fiche RC50. Vérifier scanner et API opérationnelles sur fiches archivées.
- [ ] Vérifier que les nouveaux écrans sont absents pour Logisticien, Chef de Poste, Chef d'Équipe, Bénévole et compte désactivé ; appels directs RPC refusés.
- [ ] QR : tuile claire/sombre, Android, iPhone, ordinateur ; scan et recherche manuelle. Contrôler absence de recouvrement et focus clavier.
- [ ] Diagnostic VPSP : verrou de migration et contrôle O₂ permanents actifs ; examiner les motifs exacts, aucune bascule de statut.
- [ ] Rejouer les 60 contrôles précédemment validés sur RC50 et les scénarios hors ligne.
- [ ] Rapports, stocks, alertes et historique : vérifier absence de régression.
- [ ] Diagnostic de lecture finale transmis ; analyse et validation de la migration O₂ sur la base de recette, puis test de remise en service avec toutes les conditions existantes. Ne retirer le verrou provisoire qu'avec une migration spécifique validée et après contrôles fonctionnels complets. 
- [ ] Validation du parcours de création de compte Auth (nouvelle fonction serveur et règles de droits), archivage complet du parc et révision versionnée des modèles existants avant de considérer ces fonctionnalités comme terminées.
- [ ] Décision de mise en production explicite après réussite de la recette, sauvegarde et plan de retour arrière.

## Tests réalisés ici
`node --test tests/*.mjs` : 90 tests automatisés réussis (72 historiques dont un contrôle de numéro de cache actualisé, 18 nouveaux). Tests des validations, parcours DOM simulés et vérifications statiques SQL. La syntaxe des modules et scripts HTML a été contrôlée avec Node. Le ZIP a été vérifié.
Aucun serveur PostgreSQL ni véritable navigateur graphique exécutable dans cet environnement ; pas d'exécution de la migration sur Supabase, pas de contrôle visuel réel, ni déploiement. Ces tests ne certifient pas les opérations réelles. Toute erreur SQL doit être examinée avant le déploiement.
