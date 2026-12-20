# FPS 276 — Gestion opérationnelle, PWA V8.22.0

## Déploiement GitHub Pages (sans installation sur le PC)

1. Sur GitHub, ouvrir le dépôt `gossetmorgane76-hub/fps276-gestion`.
2. **Sauvegarder le dépôt** si nécessaire. Décompresser ce ZIP sur son ordinateur (l'explorateur Windows suffit).
3. Dans GitHub, téléverser à la racine du dépôt les **fichiers du dossier `fps276-gestion-main`**, notamment `app.html`, `index.html`, `fps276-version.json` et `fps276-sw.js` (ne pas téléverser le dossier parent comme sous-dossier).
4. Commit des fichiers. Attendre la publication GitHub Pages, puis ouvrir `https://gossetmorgane76-hub.github.io/fps276-gestion/`.
5. Recharger la page si nécessaire (la PWA existante détecte les versions via `fps276-version.json`). Ne pas enregistrer un inventaire pendant un rechargement.

## Nouveautés de la V8.22.0

- Réutilisation des écrans métier existants de la V8.17.1 et de la connexion **matricule + mot de passe** via la fonction Edge `connexion-matricule` déjà existante.
- Tableau de pilotage V8.20 (administrateur/logisticien), stocks V8.18 et plans de maintenance V8.19, via les RPC Supabase existantes et leurs habilitations en base.
- Plans périodiques, compte-rendu des interventions, seuils de stock et consultation des lots / mouvements ; aucune donnée fictive.
- Accès à « Mon compte » et RPC `mon_compte_v821()` ; changement d'e-mail et mot de passe par **Supabase Auth**.
- « Mot de passe oublié ? » : demande de lien par e-mail, formulaire pour définir un nouveau mot de passe après retour du lien.
- Page d'accueil de GitHub Pages redirigée vers `app.html` ; ancien prototype index archivé dans `historique/index-v8-ancien.html`.
- Conservation de l'identifiant du manifeste et du mécanisme service worker réseau-first, qui **ne conserve pas les données métier hors connexion**.

## Configuration indispensable (Supabase Dashboard)

- Authentication > URL Configuration : URL du site `https://gossetmorgane76-hub.github.io/fps276-gestion/` ; ajouter `https://gossetmorgane76-hub.github.io/fps276-gestion/app.html` aux **Redirect URLs**.
- Authentication > SMTP : configurer un fournisseur d'e-mails opérationnel pour l'envoi aux bénévoles ; utiliser un e-mail personnel vérifié. Les adresses techniques de connexion ne reçoivent pas les liens.
- Vérifier le modèle de mail de réinitialisation Supabase et la politique de confirmation de changement d'adresse.
- Les RPC `mon_compte_v821`, `tableau_global_v820`, `tableau_stock_v818`, `lots_stock_v818`, `historique_stock_v818`, `rearmement_v818`, `configurer_seuil_stock_v818`, `tableau_maintenance_v819`, `creer_plan_maintenance_v819`, `historique_maintenance_v819`, `enregistrer_intervention_v819` doivent être présentes ; les droits en SQL font autorité.
- **Jamais de clé `sb_secret_` ou `service_role` dans les fichiers publics de GitHub Pages**. La PWA utilise uniquement la clé publique `sb_publishable_`.

## Limites importantes

- Les nouveaux écrans ont été **implémentés et testés statiquement** ; ils n'ont pas encore été testés avec un compte réel ou un envoi SMTP réel depuis cette livraison.
- Les immobilisations critiques sont déclenchables **manuellement, après confirmation**, uniquement par les rôles habilités. Aucun cron automatique n'est activé, et aucune remise en service automatique.
- L'envoi de notifications push/e-mail, le stockage des justificatifs, les exports PDF/XLSX et la synchronisation métier hors connexion ne sont **pas** ajoutés dans cette livraison. La référence du justificatif est enregistrée dans V8.19.
- L'inscription libre était déjà suspendue dans la PWA d'origine et le reste ; cette version ne modifie pas les règles d'inscription en base.
- La récupération par e-mail ne peut fonctionner que pour les comptes ayant associé une adresse **réelle** et **vérifiée**. La connexion par matricule ne change pas.

## Validation après publication

1. Ouvrir la racine GitHub Pages (elle doit rediriger vers `app.html`).
2. Se connecter avec un compte de recette actif via son matricule ; vérifier les modules et la déconnexion.
3. Vérifier « Mon compte » et ses informations réelles, puis le formulaire de changement d'e-mail (de préférence sur un compte dédié à la recette).
4. Tester « Mot de passe oublié ? » avec un compte de recette et une adresse personnelle vérifiée ; vérifier l'arrivée du mail et le retour vers `app.html`.
5. Avec l'administrateur puis le logisticien, consulter les trois nouveaux écrans V8.18 / V8.19 / V8.20 ; confirmer les habilitations d'un chef et d'un bénévole.
6. Ne créer des plans ni appliquer les blocages V8.20 qu'après vérification du matériel, des échéances et des conséquences opérationnelles.
