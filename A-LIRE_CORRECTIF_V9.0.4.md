# FPS 276 — V9.0.4 • Finition de l'interface et inventaires

## Ce qui change
- Suppression du bandeau décoratif « Premium Gold », des textes de développement et des explications redondantes.
- Messages courants raccourcis ; les avertissements concernant un blocage actif, la sécurité, les stocks, les brouillons, les permissions et la confirmation définitive restent présents.
- Sur les inventaires véhicules et sacs : le compte de contrôle correspond aux véritables lignes saisies, pas au nombre de résultats éventuellement dupliqués. Un inventaire incomplet ne peut pas être validé depuis son bouton. La finalisation utilise toujours la fonction protégée existante et le contrôle des brouillons hors ligne.
- L'interface ne présume pas qu'un relevé est conforme. Le résultat réel est calculé par Supabase.
- Les accès aux sorties consommables V9.0.3 restent en place.

## Installation
1. Conserver une sauvegarde et le commit GitHub de la V9.0.3.
2. Exécuter uniquement, si souhaité, le diagnostic `sql/FPS276_V9.0.4_DIAGNOSTIC_INVENTAIRES_LECTURE.sql` dans SQL Editor. Il ne finalise rien ; il liste les sessions ouvertes et les lignes saisies.
3. Ne pas réexécuter les migrations historiques ou le correctif V9.0.3 déjà installé.
4. Mettre à jour uniquement `app.html`, `fps276-version.json` et `fps276-sw.js` dans GitHub.
5. Ouvrir la PWA avec le réseau actif ; vérifier V9.0.4. Ne pas supprimer les données locales ou les brouillons.

## Finalisation des inventaires
Le diagnostic identifie les **candidats** dont les lignes semblent renseignées. Il ne garantit pas la conformité ni l'acceptation de la validation. Le contrôle final appartient aux fonctions existantes, appelées depuis l'application avec le compte réellement habilité.

Clôturer seulement les sessions dont les contrôles physiques et relevés sont terminés ; contrôler les éventuels écarts, les lots, péremptions, numéros de série et critères O₂. Aucun remplissage fictif ni validation d'un inventaire absent, annulé ou incomplet. Les brouillons locaux doivent être synchronisés et contrôlés. Les sessions déjà terminées ne sont pas modifiées.

Le kilométrage, le niveau de carburant, les dates de contrôle technique et l'assurance restent à renseigner manuellement à partir des informations réelles. Clôturer un inventaire ne revient pas à remettre un véhicule en service : les conditions et verrouillages opérationnels restent applicables.

## Recette
152 tests Node réussis sur le code local, dont 8 nouveaux tests de finition et de garde de finalisation. Les parcours simulés utilisent des données fictives en mémoire uniquement ; aucune opération sur le stock réel, sur des comptes ou sur la base de production. Le SQL de diagnostic a été contrôlé structurellement mais n'a pas encore été exécuté sur Supabase. Vérifier visuellement le rendu mobile et réaliser les contrôles de recette réels avant publication générale.

Retour arrière : restaurer les trois fichiers frontend de la V9.0.3. Aucune migration SQL d'écriture n'est nécessaire dans cette livraison.
