# FPS 276 – Gestion opérationnelle
## V9.0.0-RC41 – Premier raccordement frontend

**Candidat de recette, pas de mise en production.** Base : archive utilisateur
`fps276-gestion-main (1).zip`, frontend V8.25.3, commit d'origine
e4a9e8a85e1e624a8b928f90c786d19b63fc3468.

### Ce qui change

- Graphisme, images, navigation PWA, connexion matricule, profils et modules existants conservés.
- Contrôle avant/après DPS : préparation classique du véhicule, plus
  `preparer_verification_complementaire_v9(p_vehicule_id)` ; les équipements
  temporairement affectés apparaissent avec les points exacts reçus de Supabase.
  Aucune réponse n'est présélectionnée.
- Le formulaire envoie une seule demande
  `enregistrer_verification_vehicule_complete_v9(p_vehicule_id,p_type_verification,p_controles,p_revision,p_materiels)`,
  même en l'absence de matériel affecté. Un NON impose une observation.
  Le serveur est seul responsable du calcul du résultat, de l'anomalie et de
  l'immobilisation individuelle. Aucune remise en service automatique.
- En cas de conflit 55P03 ou de checklist obsolète, la validation est désactivée
  jusqu'au rechargement explicite. Les réponses non enregistrées sont effacées
  après confirmation. Si la réponse serveur est incertaine, consulter
  l'historique avant de recommencer.
- Le contrôle périodique officiel des véhicules reste sur
  `enregistrer_verification_vehicule_v812`, avec les protections existantes.
  Les inventaires de dotation permanente sont toujours distincts.
- Nouveau menu **Scanner QR Code** pour les cinq rôles actifs.
  Le contenu exact `FPS276:1:<uuid>` est résolu via
  `scanner_qr_v9(p_code)`. Aucun accès supplémentaire n'est conféré par le QR.
  La fiche est consultée uniquement après une action de l'utilisateur.
- Le registre QR et l'impression sont réservés aux administrateurs et logisticiens
  après vérification du profil et appel `lister_qr_v9()`. Les étiquettes sont
  générées à partir de `contenu_qr` (pas l'UUID métier ni l'ancien lien).
  Le registre est relu avant l'impression ; une étiquette renouvelée ou révoquée
  depuis la sélection impose un rechargement.
- Sélection par famille ou référence ; possibilité d'afficher et de copier le
  contenu officiel d'un seul QR, pour essais avec le scanner manuel.
- La caméra utilise l'API native BarcodeDetector sous HTTPS lorsque le navigateur
  la prend en charge. Sinon, le collage du texte reste possible. L'accès caméra
  est libéré à l'arrêt, au changement de page ou lorsque l'application est masquée.
  **La compatibilité de la caméra sur iPhone n'est pas encore confirmée.**
- Les anciennes étiquettes V8 avec `?equipement=type.uuid` ne sont pas reconnues
  comme QR officiels par ce frontend. Ne pas réutiliser ces étiquettes pour V9.

Aucune modification de Supabase, des politiques de permission, du stock, des
moteurs FEFO ou oxygène, du cron d'alertes, des données réelles ou des services
d'e-mail. Les parcours existants hors de ce périmètre restent inchangés.

Le numéro affiché est V9.0.0-RC41. Le fichier `fps276-version.json` contient
`9.0.41` : format numérique compatible avec le détecteur de mise à jour V8.
Il ne s'agit pas d'une déclaration de mise en production.

### Installation sur une copie de recette

1. Sauvegarder la version actuelle. Décompresser l'archive.
2. Utiliser une copie de travail / une branche de recette isolée du déploiement
   public principal. Copier **le contenu** du dossier `fps276-gestion-main`
   à la racine du dossier servi (ne pas imbriquer un dossier supplémentaire).
3. Conserver tous les fichiers, notamment `operationnel-v9.mjs`,
   `navigation-v8241.mjs`, `qr-engine-v824.js`, `qr-v824.mjs`,
   `app.html` et `fps276-version.json`. Les fichiers dans `tests/` servent
   aux tests locaux et ne sont pas nécessaires sur l'hébergement.
4. Si Python est installé, une première vérification visuelle peut se faire avec
   `python -m http.server 8000` dans le dossier, puis ouvrir
   `http://localhost:8000/app.html`. La connexion Supabase peut dépendre de la
   configuration CORS / des URL autorisées. La caméra requiert un contexte
   sécurisé et un navigateur compatible.
5. Les migrations RC37.9.5, RC38–RC39 et RC39.1–RC40 existantes sont les prérequis.
   **Aucun nouveau SQL à exécuter pour cette archive ; ne pas relancer les
   anciennes migrations du README historique.**
6. Ne pas remplacer le déploiement utilisé en opération ni imprimer un lot
   définitif avant la recette réelle.

### Recette manuelle recommandée

Utiliser des comptes actifs de recette et des données fictives ou un environnement
de test isolé ; ne pas provoquer de NON fictif sur du matériel réel opérationnel.

| Parcours | Résultat attendu |
|---|---|
| Connexion et accueil | Graphisme conservé, menu QR visible selon profil actif |
| Admin / logisticien → Scanner QR → registre | Catalogue actif chargé ; attendu actuel : 72 QR (19 sacs, 34 matériels, 7 véhicules, 12 unités), sous réserve de changements depuis l'audit |
| Sélection unique → Afficher le contenu | Contenu FPS276:1:… ; collage dans le scanner |
| Scan véhicule autorisé | Fiche en lecture seule ; aucune validation automatique |
| Bénévole | Scan sac/véhicule selon SQL ; refus matériel/unité ; pas d'export |
| Chef | Accès au matériel autorisé ; pas de contrôle officiel ni d'export |
| Avant/Après DPS, véhicule avec radio/Schiller affectés | Tous les points proposés, aucune réponse présélectionnée |
| Réponse NON sans observation | Validation bloquée |
| Réponse NON avec observation sur fixture | Anomalie et immobilisation indiquées par retour serveur |
| Réponse OUI ultérieure | Aucune remise en service automatique |
| Checklist modifiée / verrou | Rechargement explicite demandé ; pas de succès fictif |
| Contrôle périodique | Parcours historique, réservé à la logistique/admin |
| Référence QR révoquée / antérieure V8 | Refus du scanner officiel |
| Aperçu impression A4 / PDF | Étiquettes lisibles et correspondant au registre ; test physique sur téléphone avant impression définitive |
| Android/iPhone | Caméra et permissions, rotation portrait, fermeture de caméra ; fallback par collage |

### Tests exécutés lors de la préparation de l'archive

- Vérification syntaxique Node.js du module principal et des modules modifiés.
- 38/38 tests locaux : 26 contrats purs + 12 parcours de fonctions d'interface
  exécutées dans un DOM simulé. Exécuter `node --test tests/*.test.mjs` depuis
  le dossier du projet (Node.js récent).
- 12/12 images QR issues du moteur existant, générées avec des identifiants
  fictifs, décodées par une bibliothèque indépendante ; contenu identique.
- Le navigateur local n'a pas démarré car son exécutable était absent.
  **Aucun test visuel réel, aucune connexion à la base réelle, aucun scan
  caméra réel, aucune impression physique et aucun test de production n'ont
  été effectués.** Les tests locaux ne remplacent pas la recette de bout
  en bout.

### Suites restant à valider

Raccordement complet des inventaires et approvisionnements V9, matrice des
fonctions frontend, contrôles et renouvellement individuel des QR, scanner
universel Android/iPhone si l'API native est indisponible, synchronisation V9
hors ligne, rapports et audit de bout en bout. L'ancien système de brouillons
hors connexion reste inchangé à cette étape ; ne pas le considérer comme ayant
passé la recette V9.
