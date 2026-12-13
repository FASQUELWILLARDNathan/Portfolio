export const github = 'https://github.com/FASQUELWILLARDNathan'

export const projectSections = [
  { id: 'problematique', label: 'Problématique' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'realisation', label: 'Réalisation' },
  { id: 'technologies', label: 'Technologies' },
  { id: 'bilan', label: 'Bilan' },
] as const

export type ProjectSection = typeof projectSections[number]['id']

type Explanation = { title: string, detail: string }

export type Project = {
  id: 'spot' | 'riftdata' | 'rankpulse' | 'stage'
  name: string
  category: string
  role: string
  summary: string
  detail: string
  problem: string
  motivation: string
  architecture: Explanation[]
  implementation: Explanation[]
  technologies: { area: string, items: string[], detail: string }[]
  outcome: string
  tradeoff: string
  image: string | null
  preview?: { file: string, caption: string, alt: string }
  url: string
  link: string
  links: { label: string, href: string }[]
}

export const projects: Project[] = [
  {
    id: 'spot',
    name: 'SPOT',
    category: 'Sport · Application web installable',
    role: 'Conception, développement full-stack et déploiement',
    summary: 'Suivi d’entraînements, de records et de progression en musculation.',
    detail: 'SPOT est un carnet de musculation installable sur téléphone. Il relie la saisie des séries pendant une séance à l’historique, aux records et aux graphiques que l’on consulte ensuite pour préparer la suivante.',
    problem: 'Pendant un entraînement, saisir un poids ou un nombre de répétitions doit prendre quelques secondes. Après plusieurs semaines, des notes isolées rendent difficile la comparaison de deux séances, la recherche d’un ancien record ou la lecture d’une tendance sur le poids de corps.',
    motivation: 'J’ai fait SPOT pour réunir ces deux usages dans une même application. Je voulais saisir une séance directement sur mobile et retrouver tout de suite la dernière performance d’un exercice. J’ai ajouté les pesées, les amis et les groupes pour permettre un suivi individuel ou partagé selon les réglages du compte.',
    architecture: [
      { title: 'PWA Nuxt', detail: 'Saisie des séances, historique, profils, records et graphiques.' },
      { title: 'API Express', detail: 'Validation des entrées, accès au compte et calcul des performances.' },
      { title: 'PostgreSQL', detail: 'Séances, séries, pesées et relations sociales modélisées avec Prisma.' },
    ],
    implementation: [
      { title: 'Modéliser une séance à partir des séries', detail: 'Une séance contient des exercices, eux-mêmes associés à des séries. Le catalogue d’exercices porte les informations de référence, tandis que chaque série enregistre les données réellement saisies. Cette structure permet de retrouver la dernière performance d’un mouvement à travers plusieurs séances.' },
      { title: 'Recalculer les records à la sauvegarde', detail: 'Le serveur enregistre la séance et ses séries dans une transaction. Il calcule ensuite les records avant et après l’écriture pour repérer les nouveaux meilleurs résultats. L’application distingue notamment charge maximale, volume et maximum estimé sur une répétition, calculé à partir de la charge et du nombre de répétitions.' },
      { title: 'Rendre la progression consultable', detail: 'Les modules d’historique et de statistiques relisent les séries et les pesées sur des périodes choisies. Chart.js affiche les évolutions dans Nuxt. L’utilisateur peut ainsi relier une courbe à ce qu’il a réellement enregistré, puis s’aider de sa séance précédente au prochain entraînement.' },
      { title: 'Ajouter les comptes et les usages collectifs', detail: 'Les profils, demandes d’amis, invitations et plans de groupe ont chacun leurs règles d’accès dans l’API. L’authentification associe un jeton de session opaque à un enregistrement en base. Les routes valident les entrées et prévoient des limites de requêtes pour les actions sensibles.' },
    ],
    technologies: [
      { area: 'Interface et PWA', items: ['Nuxt 4', 'Vue 3', 'TypeScript', 'HTML / CSS', 'Vue Router', 'Tailwind CSS', 'Vite', '@vite-pwa/nuxt', 'Lucide Vue'], detail: 'Navigation et interface mobile, styles, manifeste et installation comme application web.' },
      { area: 'Visualisation', items: ['Chart.js', 'vue-chartjs'], detail: 'Graphiques de performance, de progression et de pesée dans l’interface Vue.' },
      { area: 'API et validation', items: ['Node.js', 'Express', 'Zod', 'Helmet', 'cors', 'express-rate-limit', 'dotenv'], detail: 'Routes REST, validation des données, configuration et protections HTTP.' },
      { area: 'Données et sessions', items: ['PostgreSQL', 'Prisma', 'Argon2id', 'Cookies HTTP', 'cookie-parser', 'SHA-256'], detail: 'Persistance des séances et des comptes, hash des mots de passe et des jetons de session.' },
      { area: 'Construction et déploiement', items: ['npm', 'tsx', 'tsc', 'vue-tsc', 'Docker', 'Docker Compose', 'Linux', 'Nginx'], detail: 'Développement TypeScript, builds des deux applications et hébergement sur VPS.' },
    ],
    outcome: 'L’application en ligne couvre le parcours de la première séance au suivi de progression. Le même historique alimente la consultation, les records et les graphiques, ce qui évite de tenir plusieurs carnets.',
    tradeoff: 'La qualité des graphiques dépend de la régularité des saisies. Un maximum sur une répétition calculé à partir de séries reste une estimation. Le modèle garde donc les séries de départ comme référence consultable.',
    image: 'spot.webp',
    url: 'https://spot.neyznn.fr/',
    link: 'Ouvrir SPOT',
    links: [{ label: 'Code source', href: `${github}/Spot` }],
  },
  {
    id: 'riftdata',
    name: 'RiftData',
    category: 'Esport · League of Legends',
    role: 'Conception produit, données, API et interface',
    summary: 'Calendrier des matchs, statistiques compétitives et prédictions.',
    detail: 'RiftData centralise le calendrier et les résultats de League of Legends esport. On peut passer d’un match à sa ligue, explorer les équipes et joueurs, comparer leurs performances et consulter une prédiction expliquée.',
    problem: 'Suivre plusieurs ligues implique de jongler entre les calendriers, les pages d’équipes et les sources de statistiques. Les données n’ont pas toutes la même granularité. Un résultat de série est parfois disponible alors que la composition, le patch ou les statistiques par partie manquent. Un seul score ou pourcentage ne suffit donc pas pour situer un match.',
    motivation: 'J’ai construit RiftData pour réunir la découverte des matchs et leur analyse dans un parcours continu. L’idée est de partir d’une question de fan, comme « quand joue cette équipe ? », puis de pouvoir remonter jusqu’à la compétition et comprendre les éléments qui pèsent dans la prédiction.',
    architecture: [
      { title: 'Exports Liquipedia', detail: 'Résultats de séries, identifiants, compositions et données de parties lorsque disponibles.' },
      { title: 'PostgreSQL', detail: 'Référentiel des compétitions, équipes, joueurs et matchs importés.' },
      { title: 'API Express et WebSockets', detail: 'Calendrier, annuaires, statistiques et calculs côté serveur.' },
      { title: 'Nuxt et Pinia', detail: 'Navigation entre les fiches et filtres partageables dans l’URL.' },
    ],
    implementation: [
      { title: 'Réconcilier les données à l’import', detail: 'J’ai séparé les résultats de séries des données enregistrées partie par partie. Les identifiants de pages Liquipedia et les clés de séries servent de références pour rattacher une équipe, un joueur ou un score. Une composition observée est liée à sa date. Les statistiques individuelles gardent le rôle et l’équipe de la partie, même si le joueur change ensuite de roster.' },
      { title: 'Construire le catalogue et les parcours', detail: 'L’API prépare le catalogue et les identités associées, puis sert des listes paginées. Elle charge par lots les données nécessaires aux fiches et comparatifs. Dans Nuxt, les matchs, ligues, équipes, joueurs et statistiques ont leurs propres vues. Un calendrier filtré ou un comparatif peut être partagé en conservant ses paramètres dans l’URL.' },
      { title: 'Calculer une probabilité à partir des résultats passés', detail: 'Le modèle combine un classement Elo calculé sur les séries et un signal de forme récente. Le calcul se place avant l’heure du match pour exclure les résultats futurs. La prédiction affiche les facteurs disponibles et la couverture de l’historique. Quand les deux équipes n’ont pas assez de matchs exploitables, le site indique que la probabilité est indisponible.' },
      { title: 'Évaluer le modèle et publier le site', detail: 'Le dépôt contient des outils pour comparer les variantes du modèle sur des périodes distinctes avec le score de Brier, la log loss et la calibration. Les mises à jour de matchs passent par WebSockets. Pour la mise en ligne, le projet prévoit des builds automatisés. Les pages publiques ont des métadonnées et un sitemap généré, tandis que les espaces de connexion et de profil sont exclus de l’indexation.' },
    ],
    technologies: [
      { area: 'Frontend et navigation', items: ['Nuxt 4', 'Vue 3', 'TypeScript', 'Pinia', 'CSS', 'Vite', 'Nuxt Sitemap'], detail: 'Rendu web, état de navigation, thèmes, filtres dans l’URL et référencement des pages publiques.' },
      { area: 'API et temps réel', items: ['Node.js', 'Express', 'Zod', 'WebSockets', 'ws', 'cors', 'express-rate-limit', 'dotenv'], detail: 'API REST pour les pages esport, validation des paramètres et diffusion des mises à jour.' },
      { area: 'Données et calculs', items: ['PostgreSQL', 'Prisma', 'node-postgres (pg)', 'Exports Liquipedia', 'Elo'], detail: 'Import et audit des données, lecture SQL, migrations et calcul de probabilités côté serveur.' },
      { area: 'Comptes', items: ['JWT', 'jsonwebtoken', 'bcryptjs', 'Sessions en base'], detail: 'Gestion des comptes, des favoris et des prédictions personnelles.' },
      { area: 'Tests et déploiement', items: ['Node.js Test Runner', 'tsx', 'tsc', 'jiti', 'npm', 'Docker', 'Docker Compose', 'GitHub Actions', 'Debian', 'VPS'], detail: 'Tests des statistiques et de l’interface, environnement local et builds automatisés avant déploiement.' },
    ],
    outcome: 'Le site public donne accès à l’agenda, aux hubs de ligues et aux comparatifs. L’audit du 6 décembre 2026 comptait 19 188 séries de League of Legends dans la base de développement. Les résultats disponibles alimentent le calendrier, les fiches, les statistiques et les prédictions.',
    tradeoff: 'La couverture varie selon les ligues et les saisons. Une statistique absente est affichée comme indisponible. Le modèle utilise les résultats connus avant le match, et sa fiabilité dépend de la profondeur de cet historique.',
    image: 'riftdata.webp',
    preview: {
      file: 'riftdata-site.webp',
      alt: 'Accueil de RiftData avec le prochain match de LEC, l’agenda et les ligues',
      caption: 'RiftData en ligne · prochain match, agenda et accès aux ligues',
    },
    url: 'https://riftdata.eu/',
    link: 'Ouvrir RiftData',
    links: [{ label: 'Dépôt Riftly', href: `${github}/Riftly` }],
  },
  {
    id: 'rankpulse',
    name: 'RankPulse',
    category: 'Discord · VALORANT',
    role: 'Conception du parcours, du bot et de la démonstration',
    summary: 'Un bot Discord qui résume les parties VALORANT après chaque match.',
    detail: 'RankPulse partage un résumé des parties VALORANT terminées dans un salon Discord choisi. Le joueur peut lier son compte, décider où publier les résumés et retirer son accord depuis Discord ou le tableau de bord.',
    problem: 'Les statistiques d’un match restent souvent sur un écran de fin de partie ou dans une capture. Les partager dans un groupe demande une manipulation après chaque match. Automatiser ce partage pose une autre question. Qui a autorisé le bot à publier quelles données, et dans quel salon ?',
    motivation: 'J’ai créé RankPulse pour rendre ce partage plus simple pour une communauté Discord, tout en laissant au joueur le contrôle de ses résumés. La configuration du serveur et l’accord du joueur ont des rôles différents dans ce parcours. J’ai aussi construit une démo pour le faire découvrir à partir de comptes et de matchs fictifs.',
    architecture: [
      { title: 'Discord', detail: 'Commandes du bot, configuration initiale et salon de publication autorisé.' },
      { title: 'Riot Sign On', detail: 'Vérification que le joueur peut lier le compte qu’il souhaite suivre.' },
      { title: 'PostgreSQL et API Riot', detail: 'Réglages et consentements enregistrés, données de parties officielles.' },
      { title: 'Résumé Discord', detail: 'Statistiques de la partie, suivi de la publication et retrait.' },
    ],
    implementation: [
      { title: 'Séparer la configuration du serveur et l’accord du joueur', detail: 'L’administrateur choisit le salon. Avec /track, le joueur renseigne son compte, sa région et sa plateforme. Riot Sign On permet de vérifier son identité. Une étape distincte lui présente le salon et lui demande s’il accepte que ses statistiques y soient publiées.' },
      { title: 'Transformer une partie en message lisible', detail: 'Le bot récupère les renseignements disponibles sur une partie terminée via les API officielles. Il sélectionne les données utiles au résumé, par exemple le résultat, l’agent et les performances individuelles. Le service mémorise l’état de publication et la référence du message Discord pour permettre son suivi et son retrait.' },
      { title: 'Donner un point d’accès au joueur et au serveur', detail: 'La connexion Discord au tableau de bord sert à afficher les serveurs et à vérifier les permissions. PostgreSQL conserve les réglages et états nécessaires au fonctionnement. Le retrait d’un accord est accessible depuis le tableau de bord ou par /untrack. La commande /myaccounts permet de gérer les liaisons au niveau du compte.' },
      { title: 'Construire un parcours de démonstration', detail: 'Le site public rejoue la configuration, la vérification, le choix du salon, un exemple de publication et le retrait. Le parcours JavaScript utilise des données fictives. Il donne à voir le fonctionnement sans installation sur un serveur ni authentification de jeu.' },
    ],
    technologies: [
      { area: 'Bot et intégrations', items: ['Discord API', 'Commandes slash', 'Connexion Discord', 'Riot Sign On', 'API officielles Riot Games'], detail: 'Paramétrage serveur, vérification des comptes et publication des résumés.' },
      { area: 'Persistance et sessions', items: ['PostgreSQL', 'Cookies de session', 'Sessions côté serveur'], detail: 'Réglages, consentement et état des envois. Le tableau de bord utilise une session dédiée.' },
      { area: 'Site et démonstration', items: ['HTML', 'CSS', 'JavaScript', 'Interface FR / EN'], detail: 'Site public et étapes interactives du scénario simulé dans le navigateur.' },
    ],
    outcome: 'La démo publique permet d’essayer le parcours complet, jusqu’au premier résumé et à la gestion des autorisations. Elle montre aussi ce qui change côté joueur et côté serveur lorsqu’un accord est retiré.',
    tradeoff: 'Les API officielles disponibles ne donnent pas les RR exacts gagnés ou perdus par match ni le rang courant. La démo distingue les situations simulées des données que l’instance peut réellement récupérer.',
    image: 'rankpulse.webp',
    preview: {
      file: 'rankpulse.webp',
      alt: 'Étape de configuration dans la démonstration RankPulse',
      caption: 'Démo RankPulse · configuration d’un serveur fictif',
    },
    url: 'https://rankpulse.neyznn.fr/',
    link: 'Ouvrir RankPulse',
    links: [
      { label: 'Essayer la démo', href: 'https://rankpulse.neyznn.fr/demo?lang=fr' },
      { label: 'Parcours de vérification', href: 'https://rankpulse.neyznn.fr/review?lang=fr' },
    ],
  },
  {
    id: 'stage',
    name: 'Saint-Pierre',
    category: 'Stage · Avril – juin 2026',
    role: 'Développement full-stack au Centre Scolaire Saint-Pierre',
    summary: 'Plateforme de gestion des devoirs et rendus pour un établissement scolaire.',
    detail: 'Une plateforme scolaire pour gérer la chaîne complète d’un devoir, de sa mise en ligne par un professeur à la remise d’un fichier, sa correction et la consultation du résultat par l’élève.',
    problem: 'Les professeurs, élèves et administrateurs doivent intervenir sur les mêmes devoirs et rendus avec des droits différents. Il faut relier les devoirs aux bonnes classes, faciliter le dépôt de pièces jointes et permettre aux enseignants de retrouver les rendus à corriger. Une simple liste de fichiers ne conserve pas ces relations.',
    motivation: 'Pendant ce stage, j’ai travaillé sur un parcours adapté au fonctionnement de l’établissement. L’objectif était de simplifier la mise en ligne des devoirs et de rendre le suivi plus clair pour les élèves, tout en donnant à l’équipe pédagogique des outils de correction et d’administration.',
    architecture: [
      { title: 'Espace professeur', detail: 'Créer les devoirs, joindre des ressources et suivre les rendus.' },
      { title: 'Espace élève', detail: 'Consulter les travaux assignés et déposer les fichiers attendus.' },
      { title: 'API Express et PostgreSQL', detail: 'Appliquer les droits, relier les dossiers et enregistrer les résultats.' },
    ],
    implementation: [
      { title: 'Adapter le modèle de données au contexte scolaire', detail: 'Les classes, matières, options et spécialités sont reliées aux élèves et aux enseignants. Des entités séparées représentent les cours, les devoirs, les rendus et leurs fichiers. Les migrations Prisma permettent de faire évoluer ce modèle au fur et à mesure de l’ajout des parcours.' },
      { title: 'Créer les parcours par rôle', detail: 'Les écrans Vue 3 s’appuient sur les règles de l’API. Un professeur publie ses consignes et récupère les rendus à corriger. L’élève retrouve les travaux qui le concernent et dépose sa réponse. L’administration dispose de vues de gestion et d’un import Excel pour alimenter les listes de comptes.' },
      { title: 'Relier fichiers, communication et correction', detail: 'Les dépôts sont traités côté serveur avec Multer. Les pièces jointes restent rattachées à leur devoir, cours ou rendu. Les enseignants peuvent télécharger un lot sous forme d’archive ZIP. Le projet comprend aussi une messagerie, un calendrier et les courriels nécessaires à certains parcours de compte.' },
      { title: 'Préparer le déploiement et la maintenance', detail: 'J’ai travaillé avec une séparation interface, API et base PostgreSQL, déployée avec Docker Compose sur Linux. Le dépôt fournit des tests des règles d’accès, une documentation Swagger et des guides techniques et de maintenance pour la reprise du projet.' },
    ],
    technologies: [
      { area: 'Interface', items: ['Vue 3', 'TypeScript', 'HTML / CSS', 'Vite', 'Vue Router', 'Pinia', 'Naive UI', 'V-Calendar'], detail: 'Écrans par rôle, navigation, composants de gestion, état de session et calendrier.' },
      { area: 'API et authentification', items: ['Node.js', 'Express', 'JWT', 'jsonwebtoken', 'bcrypt', 'Helmet', 'cookie-parser', 'express-rate-limit', 'dotenv'], detail: 'API REST, authentification, autorisation et protections HTTP.' },
      { area: 'Données, fichiers et services', items: ['PostgreSQL', 'Prisma', 'Adapter PostgreSQL de Prisma', 'Multer', 'SheetJS (xlsx)', 'Archiver', 'Mailjet', 'node-cron'], detail: 'Relations scolaires, migrations, imports Excel, dépôts, archives ZIP, emails et tâches de nettoyage.' },
      { area: 'Documentation et qualité', items: ['Swagger UI', 'YAML', 'Bruno', 'Vitest', 'Supertest', 'Testing Library', 'Playwright', 'ESLint', 'Prettier', 'vue-tsc'], detail: 'Documentation et essais de l’API, vérification des rôles, tests d’interface et contrôle du code.' },
      { area: 'Exécution et déploiement', items: ['Linux', 'Docker', 'Docker Compose', 'Apache', 'GitHub Actions', 'npm', 'tsx', 'ts-node', 'Nodemon'], detail: 'Environnements locaux et de production, compilation, exécution de l’API et intégration continue.' },
    ],
    outcome: 'Le dépôt réunit les interfaces des trois rôles et les outils nécessaires pour suivre un devoir de la création à l’évaluation. Il inclut la documentation d’exploitation qui permet à une autre personne de poursuivre la maintenance.',
    tradeoff: 'La principale difficulté se situe dans les relations entre classes, groupes, enseignants et élèves. Les vérifications côté serveur restent déterminantes, car changer une affectation peut modifier les devoirs et rendus auxquels un compte doit accéder.',
    image: null,
    url: `${github}/saint-pierre-rendu-travail`,
    link: 'Voir le dépôt du stage',
    links: [{ label: 'Guide technique', href: `${github}/saint-pierre-rendu-travail/blob/main/GUIDE_TECHNIQUE.md` }],
  },
]

export const profile = {
  name: 'Nathan Fasquel Willard',
  role: 'Développeur full-stack junior',
  summary: 'Étudiant en troisième année de BUT Informatique à l’IUT du Littoral Côte d’Opale, à Calais. Je développe des applications web de l’interface au déploiement, avec des projets dans le sport, l’esport et l’éducation.',
  location: 'Calais, Hauts-de-France',
  objective: 'Objectif professionnel · CDI après le BUT en 2027',
  experience: {
    title: 'Stage développeur full-stack',
    organization: 'Centre Scolaire Saint-Pierre',
    period: 'Avril – juin 2026',
    detail: 'Plateforme de gestion des devoirs et rendus. Interfaces Vue 3, API Express en TypeScript, PostgreSQL et Prisma, authentification JWT et déploiement Docker sur Linux.',
  },
  education: [
    { period: '2024 – 2027', title: 'BUT Informatique', detail: 'IUT du Littoral Côte d’Opale, Calais · Parcours réalisation d’applications' },
    { period: '2021 – 2024', title: 'Baccalauréat général', detail: 'Lycée Saint-Pierre, Calais · Mathématiques et NSI' },
  ],
  skills: [
    { area: 'Développement web', tools: 'TypeScript, JavaScript, Vue 3, Nuxt, Node.js, Express' },
    { area: 'Bases de données', tools: 'SQL, PostgreSQL, Prisma, MongoDB' },
    { area: 'Systèmes et déploiement', tools: 'Linux, Debian, Docker Compose, Nginx, PM2, Git' },
    { area: 'Autres langages', tools: 'Java, Python, C' },
  ],
  languages: 'Français natif · Anglais B2',
  otherWork: [
    { title: 'Accessicode', detail: 'Projet de BUT3 autour de l’audit d’accessibilité RGAA et WCAG assisté par IA, avec Nuxt et Express.' },
    { title: 'Hébergement et maintenance', detail: 'Administration d’un VPS Debian pour plusieurs applications web, avec Nginx, Docker Compose et PostgreSQL.' },
  ],
}
