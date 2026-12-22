# FPS 276 — V9.0.2 • Réinitialisation par code de sécurité

## Ce qui change
Depuis « Mot de passe oublié » dans l'application :
1. Saisir l'adresse e-mail confirmée de son compte.
2. Recevoir un code de six chiffres dans un mail FPS 276 en français.
3. Revenir sur l'écran de saisie du code, sans ouvrir de lien de confirmation.
4. Saisir et confirmer un nouveau mot de passe de 12 à 128 caractères.
5. Se reconnecter avec son matricule.

La récupération utilise les services Auth de Supabase : resetPasswordForEmail, verifyOtp avec type recovery, puis updateUser. La session créée est isolée de la session ordinaire et conservée uniquement en mémoire. Le code est vérifié côté serveur, jamais dans l'application. Ni code ni mot de passe ne sont conservés dans le cache ou le stockage local. Les comptes actifs et confirmés sont recontrôlés avant la modification, via la RPC existante mon_compte_v821. L'interface impose un délai de renvoi de 60 secondes et une pause après des erreurs répétées ; les limites et expirations Auth du serveur restent indispensables. Après succès, une révocation globale des sessions est demandée ; si celle-ci n'est pas confirmée, le message le précise. Les anciens liens de récupération encore valides restent traités, pour ne pas bloquer les demandes déjà envoyées.

## 1. Sauvegarder
Conserve une copie de la version actuelle et du corps/sujet des modèles de mails Supabase, surtout Recovery. N'efface pas les brouillons locaux ni les sessions d'inventaire.

**Ce correctif ne nécessite aucune migration SQL, aucune modification des comptes ou du stock à l'installation, ni nouvelle fonction Edge si la V9.0.1 est déjà installée.**

Ce ZIP est cumulatif : si la V9.0.1 n'est pas déjà installée, suivre son guide A-LIRE_CORRECTIF_V9.0.1.md pour les fonctionnalités antérieures, notamment les sorties de consommables et les rapports Excel. Ne pas rejouer les anciennes migrations déjà exécutées. Le parcours de récupération utilise uniquement l'API Auth et la RPC mon_compte_v821 préexistantes.

## 2. Publier d'abord le frontend
Dans le dépôt GitHub actuel, remplacer les fichiers du site concernés par la V9.0.2 :
- app.html
- reinitialisation.html
- recuperation-v902.mjs (nouveau)
- fps276-version.json
- fps276-sw.js

Les autres fichiers de la V9.0.1 sont inclus et inchangés. Pour une installation complète, conserver les fichiers/configurations spécifiques du dépôt et suivre son guide. Ne pas publier des secrets ni de vraies données dans GitHub.
Attendre la publication GitHub Pages et ouvrir l'app en ligne. Vérifier V9.0.2 dans le pied de page. Depuis Mot de passe oublié, vérifier l'apparition de l'écran étape 1 sur 3.

**Important : publier la page avant de remplacer le modèle Recovery.** Sinon, les utilisateurs de l'ancienne version pourraient recevoir un code sans écran de saisie.

## 3. Installer le nouveau visuel dans Supabase
Ouvre le projet Supabase existant > Authentication > Email Templates > Reset password (Recovery).
- Sujet : FPS 276 | Ton code de réinitialisation
- Corps : copier intégralement le code HTML de mails/01-reinitialisation-mot-de-passe.html.
- Enregistrer. S'assurer que le modèle contient exactement la variable Supabase {{ .Token }} et non un lien {{ .ConfirmationURL }}.
- Dans les réglages de l'authentification Email, vérifier que les codes OTP contiennent six chiffres. Vérifier la durée d'expiration et les limites anti-abus côté serveur ; ne pas les affaiblir. Le délai d'expiration peut également affecter invitations et confirmations : ne pas le modifier sans recette de ces parcours.

Vérifier Authentication > URL Configuration. S'agissant de l'adresse publique utilisée dans les liens précédents :
- Site URL : https://gossetmorgane76-hub.github.io/fps276-gestion/
- Redirect URL : https://gossetmorgane76-hub.github.io/fps276-gestion/reinitialisation.html
- Redirect URL : https://gossetmorgane76-hub.github.io/fps276-gestion/app.html
- Redirect URL : https://gossetmorgane76-hub.github.io/fps276-gestion/activation-v9.html
Conserver les autres URL approuvées nécessaires, sans localhost en production.

Les autres modèles graphiques français, changement d'e-mail, notification mot de passe/adresse modifiés, invitation, sont inclus dans le dossier mails. Voir mails/INSTALLATION.md. Les liens de confirmation des changements d'adresse et invitations restent inchangés ; leur procédure de sécurité ne doit pas être désactivée. Les rapports PDF/Excel de la V9.0.1 conservent leurs services et destinataires.

Documentation officielle :
- https://supabase.com/docs/guides/auth/auth-email-templates
- https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail
- https://supabase.com/docs/reference/javascript/auth-verifyotp
- https://supabase.com/kb/troubleshooting/otp-verification-failures-token-has-expired-or-otp_expired-errors-5ee4d0
- https://supabase.com/docs/guides/auth/rate-limits
NB : si le fournisseur mail limite les demandes, vérifier ses quotas. Ne pas automatiser de multiples renvois pour contourner ces limites.

## 4. Recette ciblée (en environnement de recette ou avec un compte habilité dédié)
- [ ] Mot de passe oublié ouvre l'écran de récupération dans la PWA.
- [ ] Un seul mail reçoit un code à six chiffres, sans lien de réinitialisation, avec le nouvel habillage FPS 276.
- [ ] Saisie sur Android et iPhone, clavier numérique, collage du code. Un éventuel zéro initial doit être conservé.
- [ ] Code incorrect, incomplet, expiré ou déjà utilisé : aucune modification.
- [ ] Renvoi du code après le délai ; vérification que l'ancien code n'est plus utilisable selon la politique Auth.
- [ ] Code valide : seulement alors le formulaire du nouveau mot de passe s'affiche.
- [ ] Mot de passe trop court, confirmation différente ou rejet Auth : aucun succès annoncé.
- [ ] Compte désactivé : accès au nouveau mot de passe refusé par l'application.
- [ ] Modification valide : ancien mot de passe refusé à la connexion, nouveau mot de passe accepté avec le matricule.
- [ ] Vérifier la fermeture des sessions et, si activée, la réception du mail de notification de changement de mot de passe.
- [ ] Ancien lien encore valide reçu avant le changement de modèle : parcours historique fonctionnel (ne pas réutiliser un lien déjà consommé ou partagé).
- [ ] Pas de code ni de mot de passe enregistré dans le stockage local, l'URL, les brouillons ou les caches.
- [ ] Changement d'e-mail et invitation non régressifs.
- [ ] Aucun changement des contrôles terrain, statuts opérationnels, données logistiques ou droits existants.

## 5. Retour arrière
Si la V9.0.2 doit être retirée, **restaurer d'abord le modèle Recovery précédent**, puis republier les fichiers frontend V9.0.1. La V9.0.2 comprend le parcours par lien historique pendant ce basculement. Aucun rollback SQL n'est nécessaire pour cette version.

## Contrôles effectués
- 134 tests Node réussis (110 historiques et 24 supplémentaires, dont tests de DOM simulé).
- Syntaxe des scripts frontend vérifiée.
- Vérification structurelle du template : variable Token, aucun lien de récupération.
- Aucun test n'a été exécuté contre les comptes Auth réels ; aucun OTP réel n'a été envoyé.
- Le navigateur local ne fournit pas de binaire Chromium utilisable ; l'apparence finale et l'usage mobile restent à vérifier réellement.
