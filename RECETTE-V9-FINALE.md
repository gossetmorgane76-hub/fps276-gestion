> **Important : pour la base FPS 276 déjà migrée, utiliser GUIDE_PUBLICATION_V9.md. Ne pas rejouer la migration ou les scripts de recette.**

# FPS 276 — V9.0.0, livraison de recette finale
21 décembre 2026 — après RC55

Ce dossier est la livraison complète du frontend PWA et de la migration additionnelle
RC55 → V9. Il n'est pas encore une autorisation de mise en service opérationnelle.
La migration n'est pas exécutée par le simple déploiement des fichiers.

## 1. Installation en recette
1. Sauvegarder la base Supabase et le dépôt, ainsi que les brouillons locaux en cours.
   Ne pas interrompre un inventaire en cours.
2. Sur la base ayant déjà reçu RC50 et RC55, ouvrir **SQL Editor**, créer une nouvelle
   requête et copier intégralement `sql/FPS276_V9_INSTALLATION_FINALE.sql`.
   Exécuter. Ne pas rejouer toutes les migrations historiques. L'installation
   vérifie les deux déclencheurs O₂ et le contrat des fonctions du diagnostic RC55.
   En cas d'erreur, arrêter et transmettre le message intégral. Ne retirer aucun
   contrôle ni contrainte pour passer outre.
3. Vérifier le résultat `installation_v9`: migration_installee=true,
   sacs_o2_actifs=8, dotation_appliquee=false sur première installation,
   remise_en_service_automatique=false. Il est normal que les VPSP restent indisponibles.
4. Mettre à jour le dépôt `gossetmorgane76-hub/fps276-gestion` avec le contenu du
   dossier `fps276-gestion-main` (pas le dossier parent). Mettre en ligne tous les
   fichiers statiques, y compris activation-v9.html, app.html, index.html,
   fps276-version.json, fps276-sw.js et les modules JS/CSS. Garder les migrations et
   les sources Edge pour l'administration, sans publier de clé privée, données réelles
   exportées, secrets ou fichiers de configuration locaux.
5. Contrôler https://gossetmorgane76-hub.github.io/fps276-gestion/ ; attendre la
   publication Pages puis actualiser. La version affichée est « V9.0.0 — recette finale ».
   Vérifier préalablement qu'aucune synchronisation ni aucun brouillon ne sera perdu.

## 2. Invitations sécurisées (étape supplémentaire indispensable)
Dans Supabase, Edge Functions, déployer `inviter-utilisateur-v9` à partir de
`supabase/functions/inviter-utilisateur-v9/index.ts`. Cette fonction est nouvelle.
Ne modifier ni supprimer les fonctions de connexion existantes.
Dans les secrets Edge du projet :
- FPS276_APP_ORIGIN = https://gossetmorgane76-hub.github.io
- FPS276_INVITE_REDIRECT = https://gossetmorgane76-hub.github.io/fps276-gestion/activation-v9.html

Le projet fournit SUPABASE_URL, SUPABASE_ANON_KEY et SUPABASE_SERVICE_ROLE_KEY
côté serveur. Ne jamais mettre la clé service dans un HTML, GitHub ou le navigateur.
Le contrôle d'identité du JWT est également effectué dans la fonction. Il reste
nécessaire de tester les réglages JWT de la fonction sur le projet réel.
Dans Authentication > URL Configuration, autoriser exactement la seconde URL comme
Redirect URL. Garder le lien d'invitation Auth standard (ConfirmationURL), vérifier
le modèle de mail Invite user et l'envoi SMTP/quotas. L'activation supporte
le retour invite avec token_hash ou access/refresh tokens, pas un callback PKCE code.
Tester avec une adresse de test que tu contrôles avant d'inviter un bénévole réel.

Administration > Matricules : autoriser le matricule, puis « Envoyer ou suivre une
invitation ». Le bénévole confirme l'adresse et choisit son mot de passe, 12 caractères
minimum. Le profil créé est Bénévole ; les autres rôles restent attribués par
l'administrateur depuis l'écran des comptes. Délai de réservation : 24 heures.
Une invitation incertaine/expirée doit être inspectée puis annulée ; ne pas relancer
automatiquement. Un éventuel compte Auth orphelin doit être contrôlé séparément
dans Auth par l'administrateur, sans supprimer un compte lié à un profil existant.
Aucune activation ne donne un rôle à partir des métadonnées fournies par le client.

## 3. Dotation commune des huit sacs O₂
Source : inventaire vierge du VPSP 020 et confirmations de Morgane :
4 paires par taille S/M/L/XL, filtre et protections déjà présents conservés,
même dotation sur les 8 sacs. La fiche décrit des attentes, pas des relevés.

| Compartiment | Matériel | Quantité par sac |
|---|---|---:|
| Poche latérale droite | BAVU adulte | 1 |
| Poche latérale droite | Lunettes O₂ adulte | 1 |
| Poche latérale droite | Masque haute concentration adulte | 2 |
| Poche latérale gauche | BAVU enfant | 1 |
| Poche latérale gauche | Masque haute concentration enfant | 2 |
| Poche latérale gauche | Filtre existant | 1 |
| Pochettes frontales | Lunettes O₂ adulte | 2 |
| Pochettes frontales | Masques chirurgicaux | 2 |
| Pochettes frontales | Masques FFP2 | 2 |
| Pochettes frontales | Couvertures de survie | 2 |
| Pochettes frontales | Gants S | 4 paires |
| Pochettes frontales | Gants M | 4 paires |
| Pochettes frontales | Gants L | 4 paires |
| Pochettes frontales | Gants XL | 4 paires |
| Compartiment central | Bouteille O₂ 5 L | 1 |
| Compartiment central | Boîte de 8 canules oropharyngées | 1 |
| Compartiment central | Aspirateur à mucosités | 1 |
| Compartiment central | Sonde aspiration | 1 |

Toutes les autres lignes existantes actives (dont les protections) et leurs
paramètres de contrôle sont conservés sans changement. Si les couvertures ne sont
pas dans l'ancien modèle, l'app demande de confirmer physiquement si leurs
emballages portent une péremption, avant d'ajouter la ligne de référence.
Choix conservateur : la nouvelle ligne requiert 2 couvertures. Aucun lot, date,
pression ou quantité réelle n'est prérempli. Le suivi existant de l'O₂ est conservé.

Sacs à demeure : SO-018-212 (VPSP 018), SO-020-214 (VPSP 020),
SO-021-118 (VPSP 021). Autres sacs : SO-B4-105, SO-B8-213, SO-E03,
SO-CAI01, SO-CAI02. Les références et affectations ne sont pas modifiées.

1. Administration > Configuration > Dotation commune O₂ (8 sacs).
2. Comparer les lignes de référence ; vérifier les 8 sacs, tous non opérationnels,
   sans inventaire ouvert, et les trois affectations permanentes.
3. Une fois la dotation approuvée par la personne habilitée, saisir le motif,
   confirmer et cliquer « Valider la dotation des huit sacs ». La transaction
   clone les articles et conserve les UUID historiques ; l'ancien code du modèle
   est archivé et le nouveau reprend SAC-OXYGENE-276 pour le moteur existant.
   Aucun stock ou statut n'est modifié. Si ligne, nombre d'objets, paramètres ou
   affectation ne correspondent pas : arrêt sans application.
4. Faire les **vrais contrôles physiques** sur chaque sac (inventaire complet),
   avec les lots, péremptions, numéros, pression, contrôles et accessoires requis.
   Respecter les décisions du responsable opérationnel et la politique de l'association.
5. Administration > Configuration > Diagnostic et validation O₂. Pour chaque
   VPSP, la preuve doit être éligible : nouvel inventaire terminé sur le modèle
   V9, sac opérationnel, contrôle O₂ permanent sans motif bloquant. Confirmer
   individuellement la validation administrative. Ce geste ne change pas le
   statut du véhicule.
6. Sur la fiche du VPSP, appliquer le circuit normal de remise en service :
   vérification du véhicule, conformité et absence de blocage. Les contrôles
   permanents restent actifs. Ne jamais forcer un statut directement en SQL.

## 4. Administration et limites restantes
- Héritage RC55 : modification des comptes, rôles, habilitations, matricules ;
  création des fiches de parc, modification des informations, première attribution
  de dotation et augmentations éligibles ; QR optimisé.
- Catalogue : lire les autres modèles et préparer des propositions de nouvelles
  quantités/minima (brouillons versionnés distincts). Les propositions ne sont PAS
  publiables à ce stade. Pas de modification en place d'un modèle en utilisation.
- Archivage : seulement fiches neuves de sacs/unités sans relations ni historique
  selon les conditions RC55 ; archivage général de véhicules historiques non livré.
- QR, hors ligne et modules métier : reprise du socle RC55 sans altération des
  règles de saisie et de synchronisation.
- Tests locaux : 97 tests Node réussis sur le code et les contrats statiques,
  dont 90 tests antérieurs. Syntaxe de la nouvelle fonction Edge et de la page
  d'activation analysée. Pas d'exécution de la nouvelle migration sur PostgreSQL
  ni de test Supabase Auth réel. Le nouveau parcours Chromium n'a pas pu démarrer
  dans cet environnement (binaire navigateur manquant). Tests téléphone réels à faire.

## 5. Recette de sortie
- [ ] Migration installée sur base de recette, résultat contrôlé, sauvegarde vérifiée
- [ ] PWA, QR et mode sombre Android/iPhone, reconnexion et brouillons hors ligne
- [ ] Invitations : succès sur adresse test, rôle Bénévole, refus non-admin,
      doublon, annulation et expiration ; pas de mot de passe ni clé privée exposés
- [ ] Vérifier le modèle O₂ et les huit affectations ; valider sur accord du responsable
- [ ] 8 inventaires physiques complets ; tester absence de lot, pression invalide,
      anomalie bloquante et refus de remise en service
- [ ] 3 validations administratives O₂ distinctes et remises en service normales
      uniquement si toutes les conditions sont réunies
- [ ] Vérifier historiques, stocks inchangés par migration, droits des cinq rôles
- [ ] Vérifier les limitations administratives ci-dessus avec le responsable
- [ ] Autorisation de publication officielle seulement après recette réelle concluante
