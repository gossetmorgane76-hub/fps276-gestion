# FPS 276 — V8.25.1 | Préparation graphique V9

**Candidat de recette, non publié.** Base : FPS276_PWA_V8.25.0_MISE_A_JOUR.zip.
L'archive fps276-main.zip reçue aujourd'hui contient la démonstration V0.1 et n'a pas été modifiée.

## Refonte
- Les boutons opérationnels existants accueillent les illustrations sélectionnées, converties en WebP locaux (416 px max).
- Trois colonnes en vue mobile, titres courts sous les images. Les intitulés existants restent lisibles par les technologies d'assistance.
- Les logos, écrans de connexion, couleurs Premium Gold, bordures, fonds, particules, transitions, thème clair/sombre et navigation basse sont ceux de V8.25.0.
- Les règles de filtrage des menus et routes V8.25.0 restent strictement identiques. Aucun élargissement de droit. Les actions existantes restent attachées aux mêmes boutons.
- Le cache de secours ne reçoit que des images et ressources graphiques statiques supplémentaires, jamais des réponses Supabase ni des données métier.
- Les visuels DPS (tente) et paramètres sont disponibles dans les assets ; aucune route DPS ou paramètres n'est ajoutée. L'engrenage représente la maintenance opérationnelle existante. La cloche est associée aux anomalies. Le même pictogramme PDF/Excel sert aux rapports personnels et globaux.
- Le symbole original des mouvements est conservé en attendant validation d'une illustration dédiée. L'image du VPSP présente un damier incrusté dans le fichier original (pas de canal alpha) : laissée telle quelle pour ne pas modifier le véhicule validé. Les douze autres images conservent leur transparence.

## Avant toute publication
- Ne pas remplacer le dépôt V9. La PWA ici est la version visuelle V8.25.1, pas la V9 métier.
- Reconnecter les menus et permissions réels du backend V9, les nouvelles réserves, les commandes, les droits chefs et les inscriptions réservées administrateur. Les 27 entrées de menu V9 ne sont pas ajoutées par ce changement graphique.
- Vérifier les profils réels, la désactivation, les permissions RPC, les accès directs, les inventaires, le fonctionnement offline et l'inscription administrateur uniquement.
- Valider les visuels manquants et le rendu sur Android/iPhone, puis publier tous les fichiers ensemble sur une recette séparée.
- Si l'on dispose d'un frontend plus récent, y porter uniquement graphisme-v8251.mjs, graphisme-v8251.css, assets/boutons et le raccord de rendu à son filtre existant. Ne pas remplacer sa logique métier par celle de cette archive.

## Recette locale
Contrôle statique Node : 7 profils comparés à V8.25.0, mêmes entrées et routes ; contrôle des tuiles, intitulés accessibles, présence des images et repli sur le symbole initial en cas d’erreur. Le navigateur local n’a pas pu démarrer : le rendu réel, la PWA installée, les animations sur téléphone et les appels Supabase restent à tester.
