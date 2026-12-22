# FPS 276 — V9.0.1 • Correctif de recette
## Périmètre
Une seule livraison additive, construite à partir du kit de publication V9.0.0. La V10 (gestion complète des DPS, eBrigade, victimes et transmissions médicales) n'est pas incluse.

### Nouveautés
- Interface sombre imposée, suppression des commandes de thème et des mentions génériques redondantes. Les messages qui expliquent un blocage réellement actif sont conservés.
- Barre basse : six icônes SVG cohérentes, libellés et navigation par rôle conservés (cinq entrées pour les rôles sans inventaire).
- Maintenance : onglet Dépenses par véhicule ; total des coûts connus des interventions terminées, filtre annuel, factures et dossiers. Les montants manquants ne sont pas assimilés à zéro. Les carburants ne sont pas intégrés (la V9 ne dispose pas d'un montant de carburant dans le parcours actuel).
- Fiche véhicule : contrôles conducteur avant/après DPS et inventaires secouristes séparés. Le conducteur conserve les contrôles obligatoires du véhicule et des équipements temporairement affectés ; la dotation VPSP et les sacs associés sont inventoriés à part. La vérification périodique reste réservée à la logistique. Le nom facultatif du DPS est enregistré dans les observations du conducteur et associé aux sessions d'inventaire des secouristes, sans modifier les règles de conformité.
- Sorties groupées : Armoire Kindarena (AR-KIND), Tour Container DPS (TR-CT-DPS), destination, motif, nom facultatif DPS, plusieurs références, bon PDF et archivage. Les débits réels utilisent exclusivement le moteur de réserve V9 et son contrôle de stock. Une erreur annule la sortie entière. Aucune quantité trouvée, péremption, pression ou conformité n'est préremplie. La nouvelle sortie groupée est destinée aux administrateurs/logisticiens ; les droits historiques des chefs sur l'armoire ne sont pas étendus ni supprimés. Un stock non compté doit être initialisé physiquement avant toute sortie.
- Mails : 5 modèles Supabase Auth en français ; habillage commun des PDF et Excel, nouvelle fonction d'envoi de rapports et des bons de sortie avec journal de transmission. L'envoi n'est pas automatique : après enregistrement, l'utilisateur habilité clique sur le bouton d'envoi.
- Le nom DPS est un simple libellé libre ; aucun événement/compte/matricule n'est créé automatiquement.

## 1. Sauvegarder et vérifier
1. Conserver le ZIP V9.0.0 et le dépôt actuel (commit/tag de retour arrière). Sauvegarder la base ainsi que les modèles Auth et les fonctions Edge actuellement utilisés. Vérifier la restauration selon la procédure habituelle.
2. S'assurer qu'aucune validation ou synchronisation n'est en cours ; conserver et synchroniser les brouillons légitimes avant mise à jour. Ne pas effacer les données du navigateur pour forcer le cache.
3. Dans Supabase SQL Editor : exécuter uniquement `sql/FPS276_V9.0.1_DIAGNOSTIC_LECTURE.sql`. Vérifier les deux réserves actives, les permissions et la signature du mouvement : attendu text, uuid, uuid, text, integer, jsonb, uuid, text, text. Si le contrat diffère ou si les stocks ne sont pas comptés, arrêter et examiner le résultat (ne pas initialiser artificiellement). Les anciennes migrations ne doivent pas être rejouées.

## 2. Migration
Dans un environnement de recette représentatif de la production, exécuter **uniquement** `sql/FPS276_V9.0.1_CORRECTIF.sql` intégralement. La transaction est additive et conserve les données. Elle crée les tables des bons et libellés DPS, les RPC protégées, et étend la liste des types de destinataires. Le résultat attendu est `correctif_v901_installe:true`, `stock_modifie:false`, `remise_en_service_automatique:false`, `comptes_modifies:false`. En cas d'erreur, ne pas exécuter de morceaux : la transaction est annulée. Envoyer le diagnostic et l'erreur complète.
Il ne s'agit pas d'une migration de remise en service et aucun contrôle terrain n'est remplacé.

## 3. Mails et fonctions Edge
- Suivre `mails/INSTALLATION.md` pour les templates Auth et URL de redirection. Copier le HTML dans Supabase, pas seulement sur GitHub.
- Depuis le projet local Supabase CLI déjà lié au bon projet (ou utiliser le déploiement multi-fichiers du tableau de bord), déployer les deux **nouveaux** services avec leur dossier `_shared` :
  ```bash
  supabase functions deploy envoyer-sortie-v901
  supabase functions deploy envoyer-rapport-v901
  ```
  Garder la vérification d'authentification active et conserver `envoyer-rapport-v823` pour le retour arrière.
- Configurer les secrets uniquement dans Supabase Edge Functions : `FPS276_APP_ORIGIN` = origine HTTPS exacte du site (sans chemin) ; `RESEND_API_KEY` et `FPS276_REPORTS_FROM` existants si disponibles ; pour le nouveau bon, `FPS276_SORTIE_EMAIL_TO` = adresse logistique validée. Les éventuels secrets distincts `FPS276_SORTIE_RESEND_KEY`, `FPS276_SORTIE_EMAIL_FROM` sont facultatifs si les secrets de rapports existent. L'adresse d'envoi doit être autorisée chez le fournisseur. Les clés Supabase sont les variables serveur de la plateforme. Ne jamais les mettre dans le ZIP, GitHub ou le navigateur.
- Rapports : créer explicitement (administrateur) les destinataires autorisés pour les exports stock et anomalies. Les destinataires « Tous les inventaires » ne sont jamais réutilisés pour des exports : cela évite un élargissement involontaire.
- Si l'envoi est incertain, contrôler le journal et le fournisseur avant toute intervention ; ne pas relancer avec un nouvel identifiant. Le PDF reste téléchargeable si le service d'envoi n'est pas configuré.

## 4. GitHub / PWA
Remplacer les fichiers de l'application par le contenu du dossier `fps276-gestion-main` (sans écraser la configuration du dépôt). Publier, puis ouvrir depuis une connexion réseau. Vérifier `V9.0.1` dans le pied de page et `fps276-version.json`. Le nouveau cache de secours ne met toujours en cache que les fichiers statiques ; les brouillons hors ligne sont conservés. Ne pas publier des clés, des documents de recette ou des données réelles dans le dépôt. Les répertoires SQL, tests et mails sont livrés pour l'installation/documentation ; leur présence sur le site n'est pas nécessaire au fonctionnement.

## 5. Recette ciblée
- [ ] Diagnostic de lecture validé ; migration exécutée en recette ; stock, inventaires, historique, profils, versions de dotation et statuts inchangés à l'installation.
- [ ] Android et iPhone : interface sombre, icônes et libellés visibles, scanner QR et mode hors ligne intacts. Connexion administrateur, logisticien, chef et bénévole sur comptes autorisés de recette.
- [ ] Maintenance : dépenses réelles par véhicule et par période ; coûts nuls et inconnus distincts, dossiers et factures accessibles ; aucune dépense ajoutée par la consultation.
- [ ] VPSP : conducteur avant DPS avec un nom, contrôles et matériels temporaires complets ; secouriste avant DPS avec même nom dans l'inventaire de dotation et du sac ; puis après DPS séparément. Vérifier auteur, phase, nom et historique. Vérifier O₂, blocages et règles normales de remise en service sans contourner les contrôles terrain.
- [ ] Armoire Kindarena : stock de recette compté, sortie de plusieurs références, bon PDF, quantités exactes dans historique et stock ; envoi à l'adresse autorisée.
- [ ] Tour Container DPS : même parcours, vérifier que les mouvements concernent uniquement cette réserve.
- [ ] Sur stock de recette, provoquer un refus (quantité supérieure au disponible, article non compté, deuxième ligne insuffisante) : aucune sortie partielle. Recharger une opération identique avec le même UUID : aucun double débit.
- [ ] Télécharger PDF + Excel de rapports existants, envoyer chacun aux destinataires configurés avec le bon format. Vérifier sujets, rendu mobile, pièces jointes, historique, refus de double envoi.
- [ ] Tester sur compte de recette la réinitialisation de mot de passe, changement d'adresse (confirmation de chaque adresse si configurée), notification de mot de passe et notification d'adresse. Aucun lien localhost.
- [ ] Vérifier absence de nouveaux comptes, stocks fictifs ou preuves de contrôle dans la production. Test d'authentification et contrôle des accès après migration.
- [ ] Publication seulement après validation des tests réels, par la personne habilitée.

## 6. Retour arrière
En cas d'anomalie frontend, republier le kit V9.0.0 et son fichier de version d'origine, garder les données ajoutées par la V9.0.1 (bons, mouvements réels et noms DPS). Le nouvel endpoint n'écrase pas l'ancien. Ne pas supprimer les tables, les bons de sortie, les mouvements ou les envois réels pour revenir en arrière. Restaurer les anciens modèles Auth depuis leur sauvegarde si nécessaire. Pour un retour arrière SQL, préparer une migration spécifique après diagnostic de l'usage des nouveaux objets ; ne pas restaurer une vieille base au prix de perdre des opérations réelles.

## Résultat des tests locaux
110 tests Node réussis au moment du dernier contrôle ; syntaxe JavaScript et des deux nouveaux services Edge vérifiée. Le PDF A4 de recette a été généré, ouvert par les outils PDF et son texte extrait. La recette réelle mobile n'a pas été exécutée : le navigateur local n'a pas de binaire Chromium utilisable. Aucune exécution sur PostgreSQL/Supabase réel ni envoi réel n'a été effectuée dans cette session. Les vérifications de contrat SQL et les contrôles de recette sont donc indispensables.
