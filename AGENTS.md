# Portfolio Nuxt

## Publication en fin de tâche

Le propriétaire autorise Codex à committer et à pousser sur GitHub les modifications terminées qu’il demande sur ce dépôt. Utiliser le skill `$publish-github-work` lorsqu’il est installé. Une demande explicite de garder le travail local prévaut.

- Vérifier les changements demandés avant publication. Pour le code ou les ressources du site, exécuter `npm run build` et les vérifications ciblées pertinentes.
- Examiner le diff et l’index. Ajouter uniquement les fichiers ou parties qui appartiennent à la tâche. Choisir un message de commit précis et pousser sur la branche de suivi existante du dépôt `origin` (`FASQUELWILLARDNathan/portfolio` sur GitHub). Si la tâche ne produit aucun changement, éviter les commits vides.
- Pour un travail effectué sur `main`, la destination est `origin/main`. Un push sur cette branche déclenche automatiquement `Deploy Portfolio`. Suivre l’exécution correspondant au SHA poussé et vérifier sur `https://neyznn.fr/` le résultat concerné. Sur une autre branche, respecter sa destination de suivi.
- Si la branche distante a évolué, récupérer l’état distant et vérifier l’intégration avant de pousser. Conserver les changements et commits qui appartiennent à d’autres tâches. En cas de blocage réel, indiquer ce qui est validé, committé, poussé ou déployé.
