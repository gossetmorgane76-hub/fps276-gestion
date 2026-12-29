# V9.0.4 — finition de l’interface et inventaires

Voir **A-LIRE_CORRECTIF_V9.0.4.md**. Le nouveau SQL est strictement en lecture ; aucune finalisation automatique ni modification de données. Mettre à jour app.html, fps276-version.json et fps276-sw.js seulement.

# V9.0.3 — accès terrain aux sorties de consommables

Voir **A-LIRE_CORRECTIF_V9.0.3.md** pour la migration et les quatre fichiers à publier. Aucun changement de mail ou de moteur de stock.

# FPS 276 — V9.0.2 (correctif récupération)

**Installation : lire A-LIRE_CORRECTIF_V9.0.2.md.** Publier le frontend avant de modifier le modèle Recovery dans Supabase. Aucune nouvelle migration SQL pour la V9.0.2.

---

# FPS 276 — V9.0.1 (correctif de recette)

**Installation : lire A-LIRE_CORRECTIF_V9.0.1.md.** Ne pas rejouer les anciennes migrations.

---

# FPS 276 – Gestion opérationnelle – V9.0.0 (kit de publication)

**Commencer par [GUIDE_PUBLICATION_V9.md](GUIDE_PUBLICATION_V9.md)**. La base FPS 276 existante a déjà reçu la migration et le correctif ; ne pas relancer les SQL. La publication logicielle ne vaut pas autorisation de mise en service des véhicules. Les instructions et historiques ci-dessous concernent des versions antérieures.

---

# FPS 276 — V9.0.0-RC41 (candidat frontend)

**Commencer par [RECETTE-V9-RC41.md](RECETTE-V9-RC41.md).** Les instructions V8 ci-dessous sont laissées pour historique. Ne pas relancer les anciens SQL ni publier en production avant la recette V9.

---

# FPS 276 — Gestion opérationnelle, PWA V8.25.1 (candidat graphique — base V8.25.0)
Voir GRAPHISME-V8.25.1.md pour le périmètre et les limites de cette recette visuelle. Ne pas publier avant raccordement V9.

## Déploiement GitHub Pages (sans installation sur le PC)

**V8.25 : exécuter le SQL d’installation V8.25 dans Supabase avant de publier cette mise à jour.** Inclure impérativement les modules existants et les trois fichiers hors connexion : hors-ligne.html, hors-ligne-v825.mjs, brouillons-v825.mjs dans les fichiers publics. La messagerie reste facultative.

1. Sur GitHub, ouvrir le dépôt `gossetmorgane76-hub/fps276-gestion`.
2. **Sauvegarder le dépôt** si nécessaire. Décompresser ce ZIP sur son ordinateur (l'explorateur Windows suffit).
3. Dans GitHub, téléverser à la racine du dépôt les **fichiers du dossier `fps276-gestion-main`**, notamment `app.html`, `index.html`, `fps276-version.json` `fps276-sw.js` et `reinitialisation.html` (ne pas téléverser le dossier parent comme sous-dossier).
4. Commit des fichiers. Attendre la publication GitHub Pages, puis ouvrir `https://gossetmorgane76-hub.github.io/fps276-gestion/`.
5. Recharger la page si nécessaire (la PWA existante détecte les versions via `fps276-version.json`). Ne pas enregistrer un inventaire pendant un rechargement.

## Nouveautés de la V8.22.1

- Réutilisation des écrans métier existants de la V8.17.1 et de la connexion **matricule + mot de passe** via la fonction Edge `connexion-matricule` déjà existante.
- Tableau de pilotage V8.20 (administrateur/logisticien), stocks V8.18 et plans de maintenance V8.19, via les RPC Supabase existantes et leurs habilitations en base.
- Plans périodiques, compte-rendu des interventions, seuils de stock et consultation des lots / mouvements ; aucune donnée fictive.
- Accès à « Mon compte » et RPC `mon_compte_v821()` ; changement d'e-mail et mot de passe par **Supabase Auth**.
- « Mot de passe oublié ? » : demande de lien par e-mail, formulaire pour définir un nouveau mot de passe après retour du lien.
- Page d'accueil de GitHub Pages redirigée vers `app.html` ; ancien prototype index archivé dans `historique/index-v8-ancien.html`.
- Conservation de l'identifiant du manifeste et du mécanisme service worker réseau-first, qui **ne conserve pas les données métier hors connexion**.

## Configuration indispensable (Supabase Dashboard)

- Authentication > URL Configuration : URL du site `https://gossetmorgane76-hub.github.io/fps276-gestion/` ; ajouter `https://gossetmorgane76-hub.github.io/fps276-gestion/app.html` et `https://gossetmorgane76-hub.github.io/fps276-gestion/reinitialisation.html` aux **Redirect URLs**.
- Authentication > SMTP : configurer un fournisseur d'e-mails opérationnel pour l'envoi aux bénévoles ; utiliser un e-mail personnel vérifié. Les adresses techniques de connexion ne reçoivent pas les liens.
- Vérifier le modèle de mail de réinitialisation Supabase et la politique de confirmation de changement d'adresse.
- Les RPC `mon_compte_v821`, `tableau_global_v820`, `tableau_stock_v818`, `lots_stock_v818`, `historique_stock_v818`, `rearmement_v818`, `configurer_seuil_stock_v818`, `tableau_maintenance_v819`, `creer_plan_maintenance_v819`, `historique_maintenance_v819`, `enregistrer_intervention_v819` doivent être présentes ; les droits en SQL font autorité.
- **Jamais de clé `sb_secret_` ou `service_role` dans les fichiers publics de GitHub Pages**. La PWA utilise uniquement la clé publique `sb_publishable_`.

## Limites de la livraison V8.22.1 (historique)

- Les nouveaux écrans ont été **implémentés et contrôlés sur contrats SQL et données simulées** ; ils n'ont pas encore été testés avec un compte réel ou un envoi SMTP réel depuis cette livraison.
- Les immobilisations critiques sont déclenchables **manuellement, après confirmation**, uniquement par les rôles habilités. Aucun cron automatique n'est activé, et aucune remise en service automatique.
- L'envoi de notifications push/e-mail, le stockage des justificatifs, les exports PDF/XLSX et la synchronisation métier hors connexion ne sont **pas** ajoutés dans cette livraison. La référence du justificatif est enregistrée dans V8.19.
- L'inscription libre était déjà suspendue dans la PWA d'origine et le reste ; cette version ne modifie pas les règles d'inscription en base.
- La récupération par e-mail ne peut fonctionner que pour les comptes ayant associé une adresse **réelle** et **vérifiée**. La connexion par matricule ne change pas.

## Validation après publication

1. Ouvrir la racine GitHub Pages (elle doit rediriger vers `app.html`).
2. Se connecter avec un compte de recette actif via son matricule ; vérifier les modules et la déconnexion.
3. Vérifier « Mon compte » et ses informations réelles, puis le formulaire de changement d'e-mail (de préférence sur un compte dédié à la recette).
4. Tester « Mot de passe oublié ? » avec un compte de recette et une adresse personnelle vérifiée ; vérifier l'arrivée du mail et le retour vers `reinitialisation.html`.
5. Avec l'administrateur puis le logisticien, consulter les trois nouveaux écrans V8.18 / V8.19 / V8.20 ; confirmer les habilitations d'un chef et d'un bénévole.
6. Ne créer des plans ni appliquer les blocages V8.20 qu'après vérification du matériel, des échéances et des conséquences opérationnelles.

## Correctif V8.22.1

- Lecture du véritable contrat JSON de V8.18 (articles_initialises) dans les stocks et dans V8.20 ; correction du type de mouvement dans l'historique.
- Page de récupération dédiée avec session isolée, vérification du compte actif et de l'adresse confirmée, refus des liens sans jeton ; aucune session préexistante utilisée.
- Seuils non renseignés laissés vides ; prévention des doubles soumissions et des réponses tardives lors du choix d'un équipement.
- Aucune migration SQL nécessaire. Les règles et les données de Supabase sont inchangées.
- Le modèle Supabase de réinitialisation standard doit utiliser le lien de confirmation ; la page accepte également un token_hash de récupération vérifié par Supabase. L'ajout d'une adresse réelle à un compte utilisant une adresse technique nécessite de vérifier le processus de confirmation d'adresse : une adresse technique inaccessible peut nécessiter une intervention admin unique lors de l'association initiale.

- Intitulés simplifiés dans le menu et les écrans : Pilotage opérationnel, Stocks et réarmement, Plans de maintenance ; retrait des références techniques et de la mention Supabase du pied de page.

## V8.22.2 — navigation et habilitations

- Un seul module **Pilotage opérationnel** : vue d'ensemble + parc et contrôles.
- Un seul module **Maintenance et contrôles périodiques** : plans périodiques, interventions véhicules, échéances du parc ; lien vers les échéances connues de tous les équipements.
- **Stocks et réarmement** conservé. Les trois modules et leurs écrans de gestion sont réservés aux administrateurs et logisticiens actifs.
- Suppression des anciennes tuiles Synthèse, Maintenances et Plans de maintenance. Les chefs conservent leurs inventaires, contrôles, mouvements et les opérations logistiques déjà autorisées par les règles métier ; les bénévoles conservent leur consultation habituelle.
- Les menus utilisent le rôle du profil connecté, jamais le sélecteur de démonstration ; les routes et les enregistrements vérifient également le rôle. Les restrictions SQL existantes demeurent l'autorité.
- Aucune migration SQL et aucune donnée opérationnelle modifiée. Si un rôle change en cours de session, se déconnecter et se reconnecter pour actualiser le menu ; les RPC vérifient les droits en base à chaque appel.
- Le fichier SQL de vérification fourni séparément est un audit de lecture des RPC, pas une migration ni une configuration.

### Recette locale V8.22.2

31 tests automatisés avec réponses simulées réussis : navigation, fusion, cinq rôles actifs, compte désactivé, anonyme, refus accès direct et soumission non habilitée, non-régression stock et récupération. Aucun test de connexion réelle après déploiement.

## V8.23 — Rapports d'inventaire, exports et transmission

### Déploiement (ordre)
1. Supabase > SQL Editor : exécuter le fichier séparé FPS276_V8.23_INSTALLATION.sql. La transaction crée uniquement trois tables privées et les RPC du module. Elle ne modifie aucun inventaire, stock, compte, ni statut opérationnel. L'installation vérifie les privilèges et teste les lectures sur les profils existants (14 résultats OK si tous les profils sont disponibles). Si erreur, ne pas déployer ; transmettre le message SQL.
2. GitHub : publier intégralement les fichiers de ce ZIP, notamment **rapport-v823.mjs**. Ne pas téléverser le SQL ni le fichier Edge dans le dépôt public. L'application existante reste connectée via la clé publique.
3. Déconnecter/reconnecter l'application après mise à jour. Aucun logiciel à installer sur le PC.

### Rapports et exports
- Véhicule, sac ou unité : ouvrir un inventaire **terminé**, utiliser « Rapport PDF de l'inventaire ». Le serveur fige les lignes validées, lots, équipements et les détails connus au moment de génération ; un rapport par inventaire, réouvert ensuite depuis l'historique.
- Administrateur/logisticien : « Rapports et exports », historique de tous les rapports, export Excel des stocks (5 feuilles) ou des anomalies (2 feuilles), transmission PDF sur demande.
- Chef de poste/équipe : « Mes rapports », uniquement ses propres inventaires avant/après mission terminés. Pas d'export global, pas d'accès à la configuration ni à l'envoi serveur. Bénévole et compte désactivé : pas de module.
- Les PDF incluent les résultats persistés, les quantités finales lorsqu'elles existent et les informations de contrôle (dont l'O2 quand renseigné). Les champs finaux manquants sont affichés « Non renseigné » ; aucun résultat n'est recalculé. Un ancien inventaire sans lignes finalisées n'est pas archivé. Le document n'est pas une signature électronique.
- Le PDF utilise les polices standard WinAnsi (les accents français et caractères typographiques usuels sont préservés ; certains caractères hors de cet alphabet sont translittérés ou remplacés par « ? »). Les fichiers XLSX conservent le texte Unicode ; les chaînes sont des cellules de texte, jamais des formules.
- Un export est un instantané à la date de création, conservé dans Supabase. Aucun fichier PDF ou Excel n'est rendu public. Les octets sont générés à la demande à partir de l'instantané figé ; l'historique ne constitue pas un stockage binaire certifié.

### Envoi des PDF (option à configurer, aucun mail envoyé à l'installation)
La PWA et l'archivage fonctionnent sans cette étape. L'envoi utilise une fonction Edge dans Supabase et le fournisseur de messagerie Resend ; Supabase Auth/son SMTP de réinitialisation de mot de passe n'est pas un service d'envoi de pièces jointes pour l'application.
1. Dans Supabase Dashboard > Edge Functions, créer une fonction nommée exactement **envoyer-rapport-v823** dans l'éditeur web. Coller intégralement le fichier séparé FPS276_V8.23_EDGE_ENVOYER_RAPPORT.ts dans index.ts et déployer. Si le contrôle gateway JWT legacy est incompatible avec les clés de signature du projet, la fonction peut être déployée sans ce contrôle legacy : elle exige elle-même le JWT et vérifie l'utilisateur auprès de Supabase Auth, puis les droits métier dans la base. Ne jamais retirer ces contrôles internes.
2. Dans Edge Functions > Secrets, définir **RESEND_API_KEY** (clé du fournisseur) et **FPS276_REPORTS_FROM** (expéditeur vérifié, par exemple le nom de l'association suivi d'une adresse sur un domaine qu'elle est autorisée à utiliser). Les variables Supabase URL, ANON KEY et SERVICE ROLE KEY sont les secrets d'environnement Supabase existants ; ne jamais les mettre dans les fichiers GitHub ni les transmettre dans le chat. Les adresses de destination ne sont pas fournies par le client librement.
3. Le domaine expéditeur doit être vérifié chez le fournisseur. Les restrictions/quota du fournisseur s'appliquent. Ne configurer que les destinataires autorisés à recevoir les rapports opérationnels.
4. Dans la PWA, en tant qu'administrateur : Rapports et exports > Destinataires des rapports. Ajouter les adresses, sélectionner le type d'inventaire, activer.
5. Ouvrir un rapport PDF archivé avec un compte habilité, sélectionner les destinataires, cliquer Envoyer le PDF par e-mail et confirmer. Un message séparé par adresse ; pas de diffusion automatique à la validation.
6. L'état « Accepté par le fournisseur » signifie que le fournisseur a accepté la demande, pas une preuve de réception. Un échec certain est retentable ; un résultat incertain ou une demande en cours ne sera pas renvoyé automatiquement. En cas d'interruption vérifier les journaux du fournisseur et de la fonction ; la V8.23 ne comprend pas de réconciliation manuelle des états incertains.

### Recette avant ouverture
- SQL : vérifier installation_v823, validation_roles (14 tests attendus si tous les profils existent), 0 rapports/envois créés. 
- Connecter un administrateur puis un chef ; créer le rapport d'un inventaire réel déjà validé, ouvrir le PDF et vérifier ses quantités/lots. Réouvrir le même inventaire pour vérifier l'identifiant d'archive inchangé.
- Tester les deux classeurs Excel et vérifier qu'ils utilisent les données réellement présentes. Vérifier qu'un chef n'a pas accès à l'export ni aux adresses et qu'un bénévole ne voit aucun module de rapports.
- Tester l'envoi sur une adresse de recette autorisée uniquement après configuration de l'Edge Function et du fournisseur. Vérifier la réception, l'identifiant de réponse du fournisseur puis le refus du doublon.
- Contrôles effectués hors production : 43 tests UI simulés (dont 31 de non-régression), 7 tests de génération JS, 13 tests Edge simulés. PDF de 111 références ouvert et vérifié sur 12 pages par MuPDF, XLSX ouverts par openpyxl. Le SQL n'a pas été exécuté dans un vrai PostgreSQL par le développeur et l'envoi réel n'a pas été effectué. La validation SQL et le test réel des PDF/Excel sont à faire sur le projet.

## V8.24 — accès rapide au matériel et étiquettes QR

**Aucune migration SQL.** La V8.24 réutilise le catalogue et les écrans métier
de la V8.23. La messagerie Outlook est laissée de côté ; aucune nouvelle
fonction Edge ni configuration de messagerie n'est requise pour le QR.

- Dans **Inventaires**, choisir **Ouvrir avec un QR ou une référence** pour
  coller un lien d'étiquette ou retrouver le matériel par son nom, sa
  référence ou son emplacement. Administrateurs, logisticiens, chefs de
  poste et chefs d'équipe actifs uniquement.
- Dans **Inventaires > Imprimer les étiquettes QR**, choisir une ou plusieurs
  références réelles ; la fonction ouvre le dialogue d'impression du
  navigateur (imprimante ou « Enregistrer en PDF »). Réservé administrateurs
  et logisticiens actifs. L'état du compte est relu avant l'impression.
- Le QR contient uniquement un lien HTTPS stable vers l'identifiant et le
  type de la fiche existante : aucun mot de passe, jeton, quantité ou statut.
  Aucun service externe de création de QR. La bibliothèque QRCode (MIT)
  est embarquée dans qr-engine-v824.js.
- Utiliser l'appareil photo natif d'un iPhone ou Android pour lire le QR.
  Après ouverture du lien et connexion par matricule si nécessaire,
  le catalogue Supabase est consulté avant d'accéder à la fiche. Une
  référence retirée du catalogue ou inaccessible est refusée.
- Posséder une étiquette ne confère aucun droit ; aucune opération (inventaire,
  remise en service, stock) n'est exécutée par le simple scan.
- Internet requis comme pour le reste de la PWA. La lecture peut ouvrir
  le navigateur du téléphone (le système ne garantit pas l'ouverture
  dans l'instance PWA installée). Les étiquettes sont à imprimer et poser
  physiquement ; vérifier la lisibilité et scanner une étiquette d'essai.
- GitHub Pages : publier les fichiers de la V8.24 à la racine, en particulier
  app.html, fps276-version.json, qr-engine-v824.js, qr-v824.mjs, et conserver
  rapport-v823.mjs. Le ZIP est une livraison complète de la PWA existante ;
  ne pas téléverser de secret ni de SQL.

### Recette V8.24
18 groupes de tests JavaScript simulés réussis : QR et URL valides, rejets des
liens malformés, recherche, rôles, connexion différée, référence indisponible,
contrôle frais des droits d'impression et préparation de deux étiquettes.
Le navigateur Chromium local n'a pas démarré ; la mise en page papier et le
scan par l'appareil photo d'un téléphone réel restent à valider après publication.
Aucune opération, connexion Supabase réelle ou transmission n'a été exécutée.

## V8.24.1 — menus filtrés selon les habilitations

- Liste centrale d'affichage : seuls les modules réellement accessibles sont
  créés dans le menu et la barre inférieure. Aucun onglet non habilité grisé.
- Administrateur et logisticien : pilotage, stocks et réarmement, maintenance
  et contrôles périodiques, rapports et exports. Administration des comptes :
  administrateur uniquement.
- Chefs de poste et d'équipe : inventaires, unités logistiques, anomalies,
  mouvements, équipements et leurs rapports personnels, véhicules, sacs et
  compte. Le module partagé Logistique est renommé Unités logistiques pour
  distinguer l'accès opérationnel de la gestion globale du stock.
- Bénévoles : véhicules, sacs et compte. Le bouton Inventaires de la barre
  inférieure et le compteur des inventaires ouverts sont masqués.
- Profil désactivé, inconnu ou sans session : aucun menu authentifié.
- Au retour à l'accueil/au menu et au clic sur un module, le profil authentifié
  est relu. Si une permission a été retirée, la route est refusée ; si la
  vérification réseau échoue, les menus ne sont pas affichés. Un écran métier
  déjà ouvert n'est pas automatiquement interrompu ; les contrôles SQL
  existants restent l'autorité des droits côté serveur.
- Les droits métier, RLS et RPC installés ne sont ni élargis ni modifiés.
  Pas de migration, pas de configuration de messagerie.
- 23 groupes de tests JavaScript des menus et habilitations (dont changements
  de rôle et compte désactivé), ainsi que 18 groupes de non-régression QR,
  ont réussi avec réponses et DOM simulés. Le test après déploiement avec les
  comptes de recette Supabase reste nécessaire ; aucune connexion réelle ou
  modification opérationnelle n'a été effectuée.

## V8.25 — inventaires avec brouillons hors connexion

### Déploiement
1. Dans le SQL Editor Supabase, exécuter le fichier FPS276_V8.25_INSTALLATION.sql.
   Deux RPC SECURITY INVOKER sont ajoutées, sans modifier les données ni élargir
   les politiques RLS. Le résultat attendu est installation_v825.
2. Exécuter le fichier FPS276_V8.25_TESTS.sql. Les tests utilisent des révisions
   volontairement différentes, ne créent aucun inventaire, et finissent par
   ROLLBACK. En l'absence de session ouverte ou de ligne simple, certains tests
   sont NON_TESTE. Un échec de droits ou de verrouillage doit être examiné
   avant de synchroniser les comptes concernés.
3. Publier tout le dossier de la PWA sur GitHub Pages et recharger en ligne.
   Vérifier le numéro 8.25.0. Si la préparation indique que le cache de secours
   n'est pas prêt, fermer/rouvrir la PWA en ligne pour laisser le service worker
   terminer l'installation. Aucun logiciel à installer sur le PC.

### Utilisation
- Connecté, créer **ou ouvrir son propre inventaire en cours** puis choisir
  « Préparer cet inventaire hors connexion ». Les types avant/après mission
  sont disponibles selon le rôle, et périodique pour gestionnaire.
  Remise en service et création de session exclusivement en ligne.
- Une phrase secrète de 10 caractères minimum, différente du mot de passe
  Supabase, protège le brouillon. Ne pas utiliser un appareil partagé.
  Le brouillon contient les références et les relevés, pas de jeton ou de clé.
  Il est chiffré AES-GCM (clé dérivée PBKDF2-SHA256, sel et IV aléatoires),
  dans IndexedDB sur cet appareil. La phrase secrète n'est pas enregistrée.
- Ouvrir les relevés locaux, choisir le brouillon et le déverrouiller.
  En mode avion, y compris après fermeture de la PWA, la coque statique
  préparée s'ouvre. Chaque article est enregistré explicitement sur l'appareil.
- En ligne, se reconnecter au **même compte auteur**, ouvrir **Inventaires >
  Brouillons hors connexion**, déverrouiller, puis confirmer **Synchroniser les
  lignes prêtes**. Le serveur compare une empreinte de révision calculée à
  la préparation et vérifie les droits et la session ouverte avant chaque saisie.
- Saisies simples des trois types d'inventaires : synchronisation prévue.
  Suivi détaillé des lots et contrôles d'équipements des unités logistiques :
  réutilise le moteur V8.9.2, qui calcule et vérifie les quantités utilisables.
  Les détails suivis des véhicules/sacs (lots, série, O2) et suivis combinés
  restent à reprendre manuellement dans l'écran connecté ; le relevé des
  quantités et notes est conservé dans le brouillon, aucun ancien détail
  sensible ne peut être considéré comme contrôlé automatiquement.
- En cas de conflit ou réponse non confirmée, le relevé reste lisible mais
  n'est pas renvoyé automatiquement. Vérifier la fiche en ligne, reprendre
  manuellement les lignes en cause, puis supprimer explicitement le brouillon.
  Sur cet appareil, un brouillon restant pour la session empêche sa validation
  finale tant qu'il n'a pas été repris/supprimé. Cette protection locale ne
  peut pas détecter les brouillons présents sur un autre appareil.
- Le serveur reste l'autorité : aucune validation, immobilisation/remise en
  service ou mise à jour du stock n'est déclenchée simplement en mode hors
  connexion ou par la synchronisation d'une ligne. Les déclencheurs métier
  existants restent applicables aux véritables saisies synchronisées.
- Un brouillon de plus de 72 h reste lisible mais n'est plus synchronisable dans
  l'interface : reprendre les contrôles physiquement. La durée repose sur
  l'horloge de l'appareil ; les droits et révisions sont contrôlés côté serveur
  indépendamment de ce délai.
- Pas de synchronisation en arrière-plan, pas de compte fictif, pas de cache
  des réponses Supabase, pas de stockage de session supplémentaire. Maximum
  8 brouillons de 1 à 500 lignes par appareil. Pas de sauvegarde distante
  des brouillons : perte de phrase secrète, nettoyage du navigateur ou
  perte de l'appareil entraînent leur perte. Une copie de secours papier
  reste possible selon les procédures de l'association.
- Ne pas utiliser opérationnellement avant recette réelle sur Android et
  iPhone ; le déploiement ne constitue pas un contrôle d'inventaire réel.

### Contrôles effectués
19 groupes de tests JavaScript (chiffrement réel WebCrypto, IndexedDB et
service worker simulés, validation des relevés, protection des révisions
locales), 23 tests de menus et 18 tests QR réussis. Vérification syntaxique JS
et intégrité du ZIP. Aucun PostgreSQL ni navigateur fonctionnel disponible
pour exécuter le SQL et le scénario mode avion réel dans cet environnement.
Les RPC SECURITY INVOKER ne contournent pas les permissions existantes :
si les droits de verrouillage de session des anciennes tables sont trop
restrictifs, la synchronisation échoue sans écriture ; traiter alors la
recette SQL avant utilisation. Le module Outlook n'est pas modifié.

## RC50 XXL — 21/12/2026
Voir RECETTE-V9-RC50.md et la seule migration additionnelle dans sql/. Ne pas mettre en production avant recette complète.

## V9.0.0-RC55 XXL
Consulter [RECETTE-V9-RC55.md](RECETTE-V9-RC55.md) avant déploiement. RC55 nécessite RC50. Le verrou VPSP/O₂ et les protections existantes sont conservés.
