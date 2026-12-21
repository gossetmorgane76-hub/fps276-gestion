# FPS 276 — V9.0.0
Kit de publication consolidé — 21 décembre 2026

## État de la base FPS 276 (diagnostic transmis)
- Migration V9 installée et dotation O₂ V2 appliquée aux huit sacs.
- Correctif de conflit des variables SQL installé.
- Nettoyage de la recette réussi : cinq comptes DEMO, deux inventaires annulés,
  deux personnalisations de test et leurs historiques supprimés.
- Un administrateur actif ; sept véhicules, dix-neuf sacs et douze unités logistiques.
- Stocks préservés et trois VPSP toujours indisponibles, faute d'inventaire O₂ conforme.
- Les URL, clés publiables, règles de droits, identifiant PWA et parcours existants sont conservés.

## Mise à jour du dépôt de production existant
1. Faire une sauvegarde de la base, du dépôt et des brouillons locaux.
2. Décompresser le ZIP. Mettre à jour à la racine du dépôt les fichiers publics
   du dossier fps276-gestion-main (ne pas imbriquer ce dossier).
   Le fichier app.html intègre le dernier affichage O₂ et le libellé V9.0.0.
   La version reste 9.0.0 : après publication GitHub Pages, actualiser la PWA manuellement,
   sans inventaire ni synchronisation en cours.
3. **Ne pas rejouer les fichiers SQL** : la base FPS 276 a déjà été migrée et nettoyée.
   Les SQL inclus sont des sources de référence. La migration additionnelle
   RC55 → V9 intègre désormais le correctif de conflit de variables O₂.
   Les scripts de suppression contenant des identifiants réels sont volontairement
   exclus de cette archive ; le nettoyage est déjà terminé.
4. Si les invitations n'ont pas encore été déployées, suivre la section 2 de
   RECETTE-V9-FINALE.md : fonction Edge inviter-utilisateur-v9, secrets serveur
   FPS276_APP_ORIGIN et FPS276_INVITE_REDIRECT, URL de redirection et configuration
   e-mail. Tester sur une adresse contrôlée avant les véritables invitations.
   Ne jamais mettre une clé service ou des fichiers de données dans GitHub.
5. Contrôler l'affichage sur Android, iPhone et ordinateur. Vérifier la connexion,
   les codes QR, les droits et la reprise des brouillons. Ne pas supprimer le
   dernier administrateur.

## Mise en activité réelle (distincte de la publication du logiciel)
- Contrôler physiquement les 19 sacs, dont les 8 sacs O₂.
- Réaliser les vérifications des 7 véhicules et les contrôles des unités utiles.
- Pour chaque VPSP : nouveau contrôle O₂ conforme du sac permanent, validation
  administrative O₂, contrôle véhicule et procédure normale de remise en service.
  Le moteur de disponibilité et les verrous restent actifs. Ne forcer aucun statut.
- Saisir les quantités réelles de stock, lots et échéances après relevé physique.
- Configurer les utilisateurs réels et leurs rôles avec le responsable habilité.
- Vérifier les limites restantes : propositions de dotations générales non
  publiables à ce stade ; archivage général de véhicules historiques non livré.
- Faire valider la recette réelle et la mise en exploitation par le responsable.

## Tests
Les tests locaux Node comprennent les tests de régression antérieurs et la
vérification de l'affichage du référentiel avant/après application. Le fichier
TESTS-V9-PUBLICATION.txt contient les résultats de cette livraison.
Le test d'invitation sur le vrai service mail et le rendu du dernier ajustement
sur les appareils réels restent à confirmer. Ce kit ne certifie pas la conformité
terrain ni la disponibilité d'un véhicule.
