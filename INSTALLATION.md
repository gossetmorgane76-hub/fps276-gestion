# Mails FPS 276 – V9.0.1
Dans Supabase > Authentication > Email Templates, sauvegarde les modèles actuels, puis copie les corps HTML dans les rubriques correspondantes (les sujets sont à saisir séparément).
- Recovery : FPS 276 | Réinitialisation de ton mot de passe — 01.
- Change Email Address : FPS 276 | Confirmation du changement d’adresse e-mail — 02.
- Password Changed : FPS 276 | Mot de passe modifié — 03 ; activer la notification si nécessaire.
- Email Address Changed : FPS 276 | Adresse e-mail modifiée — 04 ; activer la notification si nécessaire.
- Invite User : FPS 276 | Activation de ton compte — 05 (facultatif).
- Conserver les liens ConfirmationURL, les confirmations sécurisées des deux adresses et la politique Auth. Ne jamais coller de jeton dans un modèle.
- Vérifier URL Configuration : Site URL = URL HTTPS publique réelle de la PWA ; Redirect URLs = app.html, reinitialisation.html, activation-v9.html de cette PWA. Aucun localhost en production. Conserver les autres URL approuvées nécessaires.
- Réaliser les tests sur un compte autorisé de recette et vérifier les notifications, avant d'inviter de vrais utilisateurs.

## Pièces jointes
Les exemples 06 sont des aperçus fictifs, sans documents joints. Le module partagé `supabase/functions/_shared/mail-fps276.mjs` produit le corps HTML PDF/Excel et échappe toutes les valeurs. Il est déjà intégré à `envoyer-sortie-v901`.
Le nouveau service `envoyer-rapport-v901` utilise le code archivé de V8.23, le journal et les contrôles d'accès existants. Il génère les pièces jointes PDF ou Excel à partir de l'archive Supabase. L'ancien endpoint est conservé. Ne jamais sélectionner `Tous les inventaires` pour autoriser les exports : créer des destinataires explicites `Export stock (Excel)` ou `Export anomalies (Excel)` dans Rapports > Destinataires. Déployer le service V901 et tester la réception réelle avant publication.
Documentation : https://supabase.com/docs/guides/auth/auth-email-templates et https://supabase.com/docs/guides/auth/redirect-urls
