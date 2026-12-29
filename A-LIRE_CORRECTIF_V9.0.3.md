# FPS 276 — V9.0.3 · Sorties consommables des chefs

## Nouveauté
Une tuile rouge « Sortie consommables » apparaît directement sur l'accueil et dans le menu, juste après le scanner QR. Elle ouvre les deux réserves :
- Armoire de réarmement · Kindarena (AR-KIND) ;
- Tour de réarmement · Container DPS (TR-CT-DPS).

Chefs de poste et chefs d'équipe : sélection des articles réellement disponibles, quantités, destination, nom facultatif du DPS et motif ; validation groupée ; génération/téléchargement du bon PDF ; historique personnel (« Mes bons PDF »). L'envoi à la logistique reste possible uniquement si la fonction d'envoi et son fournisseur sont déjà configurés. Le bouton ne modifie pas les droits de gestion des stocks. Les administrateurs et logisticiens gardent l'historique complet et les fonctions existantes. Les bénévoles et comptes inactifs ne disposent pas du module.

Le diagnostic a confirmé que le moteur existant contrôle la permission stock.sortie, l'activité du compte, les types de mouvement, les lots, la péremption, le stock et la transaction. La V9.0.3 ne change pas ce moteur. Elle ne modifie pas la matrice des permissions, droit_suivi_v826, les accès administratifs, les comptes, les stocks, les modèles de dotation, les contrôles d'O₂, les statuts opérationnels, les mails Auth ou la réinitialisation. La lecture réservée aux sorties expose seulement les références, noms, état du comptage initial et quantité utilisable des deux réserves. Les bons d'autres auteurs ne sont pas accessibles aux chefs, y compris via l'API d'envoi PDF.

## 1. Avant installation
- Télécharger une sauvegarde de la base et conserver le commit GitHub V9.0.2.
- Préférer un environnement de recette représentatif de la production. Ne pas effectuer de sorties fictives sur le stock réel.
- Conserver les brouillons locaux et les opérations en attente.
- La V9.0.1 doit déjà avoir été installée. Les permissions stock.sortie sont attendues pour les quatre rôles habilités conformément au diagnostic historique. La migration refuse une configuration différente et ne modifie pas les permissions en cas de blocage. Dans ce cas, envoyer l'erreur entière.

## 2. Supabase
Dans SQL Editor, exécuter **seulement** le fichier `sql/FPS276_V9.0.3_SORTIES_CHEFS.sql` intégralement.

Il est transactionnel, n'enregistre aucun mouvement et ne crée aucun compte. Le résultat attendu :
```json
{
  "correctif_v903_installe": true,
  "roles_sorties": ["administrateur","logisticien","chef_poste","chef_equipe"],
  "reserves": ["AR-KIND","TR-CT-DPS"],
  "historique_chefs": "personnel",
  "permissions_roles_modifiees": false,
  "moteur_stock_modifie": false,
  "stock_modifie": false,
  "comptes_modifies": false,
  "controle_o2_modifie": false,
  "mails_modifies": false
}
```

En cas d'erreur, arrêter et transmettre l'erreur dans son intégralité. Ne pas réexécuter la V9.0.1 ou les anciennes migrations ; ne pas exécuter le fichier de retour arrière par erreur. Une fois la transaction validée, passer au frontend.

## 3. GitHub Pages
Remplacer uniquement ces quatre fichiers dans le dépôt existant :
- `app.html`
- `navigation-v8241.mjs`
- `fps276-version.json`
- `fps276-sw.js`

Le ZIP contient le projet complet pour sauvegarde, mais ces quatre fichiers suffisent pour la mise à jour de la V9.0.2. Aucun déploiement supplémentaire de fonction Edge, aucune configuration mail, aucun secret, aucune modification du domaine FPS 276. Attendre la publication GitHub Pages, ouvrir l'application en ligne et vérifier le pied de page **V9.0.3**. Ne pas effacer le stockage local pour actualiser la PWA.

## 4. Recette ciblée
À effectuer avec des comptes habilités de recette et des stocks de recette comptés physiquement.

- [ ] Le chef de poste voit la tuile Sortie consommables sur son tableau de bord.
- [ ] Le chef d'équipe voit la même tuile.
- [ ] Les deux voient Kindarena et Container DPS, sans accès aux écrans de gestion du stock global.
- [ ] Le bénévole et le compte désactivé n'accèdent pas au module, y compris par appel RPC.
- [ ] Un chef effectue une sortie groupée sur chacune des deux réserves ; nom DPS, destination, quantités, auteur et motif sont exacts.
- [ ] Un article non compté, une quantité insuffisante ou un lot inutilisable entraîne un refus, avec zéro mouvement partiel.
- [ ] Le même identifiant de sortie ne débite pas une seconde fois.
- [ ] Le PDF est téléchargeable et cohérent avec le bon enregistré.
- [ ] Deux chefs distincts ne peuvent pas lire les bons de l'autre, même en fournissant un UUID connu ; la pagination ne montre que les bons de l'auteur.
- [ ] Administrateur et logisticien consultent l'historique complet et les fonctions stock habituelles.
- [ ] Si le fournisseur mail est configuré, le chef peut envoyer son bon à la logistique, à l'adresse serveur déjà définie, sans pouvoir envoyer un bon d'un autre chef. Sinon, le PDF reste téléchargeable.
- [ ] Tests de non-régression : QR, contrôles DPS, O₂, mot de passe par lien tel que configuré actuellement, inventaires hors ligne.
- [ ] Vérifier sur Android et iPhone.

## 5. Retour arrière
Si nécessaire, uniquement depuis V9.0.3 (pas depuis une version ultérieure) : restaurer les quatre fichiers GitHub de la V9.0.2 et exécuter séparément `sql/FPS276_V9.0.3_RETOUR_ARRIERE.sql` pour restaurer les restrictions des sorties groupées. Les bons et mouvements réels restent conservés ; ne pas restaurer une vieille base ni supprimer d'opération réelle. Le retour arrière ne touche pas aux fonctions d'authentification.

## 6. Vérifications locales
144 tests Node réussis : 134 historiques et 10 nouveaux tests (navigation, DOM simulé, scénarios de sortie pour les deux chefs, refus côté interface, contrôle structurel SQL et absence de modification du moteur). Les fonctions SQL n'ont pas été exécutées sur la base de production ni sur un vrai serveur PostgreSQL dans cette session. Les tests UI simulent les réponses RPC, ne valident pas les politiques de production. Aucun envoi mail ni débit réel n'a été exécuté. Recette réelle obligatoire avant publication générale.
