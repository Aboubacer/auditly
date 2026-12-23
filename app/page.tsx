
"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { CalendarClock } from "lucide-react";
type Language = "fr" | "en";

const translations = {
  fr: {
    dashboard: "Tableau de bord",
    workspace: "Espace de travail",
    myDashboard: "Mon tableau de bord",
    welcome: "Bonjour et bienvenue !",
    runAudit: "Lancer un audit",
    auditReport: "Rapport de votre audit",
    diagnosis: "Diagnostic de votre site",
    strengths: "Points forts",
    improvements: "Points à améliorer",
    recommendations: "Recommandations prioritaires",
    recentAudits: "Audits récents",
    sites: "Mes sites",
    history: "Historique",
    scheduledAudits: "Audits programmés",
    preferences: "Préférences",
    settings: "Paramètres",
    profile: "Mon profil",
    developSite: "Développez votre site",
    improvePoints: "Identifiez les points à améliorer grâce à AUDITLY.",
    logout: "Déconnexion",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    mainMenu: "Menu principal",
    notifications: "Notifications",
    chooseLanguage: "Choisir la langue",
    introText: "Analysez et améliorez la qualité de vos sites web.",
    heroTitle: "Votre site web peut faire mieux.",
    heroDescription: "Identifiez les problèmes techniques et découvrez les opportunités pour améliorer votre présence en ligne.",
    auditInProgress: "Analyse en cours...",
    unreliable: "Non fiable",
    realResult: "Résultat réel · Lighthouse",
    waitingAudit: "En attente d'un audit",
    enteredUrl: "URL saisie :",
    detectedRedirect: "Redirection détectée",
    finalUrl: "URL finale :",
    device: "Appareil : Mobile",
    verificationDetected: "Page de vérification détectée",
    verificationDescription: "Le site a redirig\u00e9 l'analyse vers une page de v\u00e9rification ou de protection anti-robot. Les scores Lighthouse ne repr\u00e9sentent pas n\u00e9cessairement les performances du site demand\u00e9.",
    diagnosisDescription: "Analyse automatique basée sur les scores Lighthouse.",
    averageScore: "Score global moyen",
    notAvailable: "Non disponible",
    noHighScores: "Aucun score supérieur ou égal à 90 pour le moment.",
    noMajorWeaknesses: "Aucun point faible majeur détecté dans les scores disponibles.",
    priorityLabel: "Priorité",
    noPriorityRecommendations: "Excellent ! Aucune recommandation prioritaire pour les catégories analysées.",
    loadingHistory: "Chargement de votre historique...",
    noAuditsYet: "Aucun audit enregistré pour le moment.",
    latestReports: "Vos derniers rapports d'analyse.",
    websiteColumn: "Site web",
    dateColumn: "Date",
    scoreColumn: "Score",
    statusColumn: "Statut",
    completedStatus: "Termin\u00e9",
    viewAll: "Voir tout",
  },
  en: {
    dashboard: "Dashboard",
    workspace: "Workspace",
    myDashboard: "My dashboard",
    welcome: "Welcome!",
    runAudit: "Run an audit",
    auditReport: "Your audit report",
    diagnosis: "Website diagnosis",
    strengths: "Strengths",
    improvements: "Areas for improvement",
    recommendations: "Priority recommendations",
    recentAudits: "Recent audits",
    sites: "My websites",
    history: "History",
    scheduledAudits: "Scheduled audits",
    preferences: "Preferences",
    settings: "Settings",
    profile: "My profile",
    developSite: "Grow your website",
    improvePoints: "Identify areas for improvement with AUDITLY.",
    logout: "Log out",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mainMenu: "Main menu",
    notifications: "Notifications",
    chooseLanguage: "Choose language",
    introText: "Analyze and improve the quality of your websites.",
    heroTitle: "Your website can do better.",
    heroDescription: "Identify technical issues and discover opportunities to improve your online presence.",
    auditInProgress: "Analysis in progress...",
    unreliable: "Unreliable",
    realResult: "Real result · Lighthouse",
    waitingAudit: "Waiting for an audit",
    enteredUrl: "Entered URL:",
    detectedRedirect: "Redirect detected",
    finalUrl: "Final URL:",
    device: "Device: Mobile",
    verificationDetected: "Verification page detected",
    verificationDescription: "The site redirected the audit to a verification or anti-bot protection page. Lighthouse scores may not represent the requested website's performance.",
    diagnosisDescription: "Automatic analysis based on Lighthouse scores.",
    averageScore: "Average overall score",
    notAvailable: "Not available",
    noHighScores: "No scores of 90 or above yet.",
    noMajorWeaknesses: "No major weaknesses detected in the available scores.",
    priorityLabel: "Priority",
    noPriorityRecommendations: "Excellent! No priority recommendations for the analyzed categories.",
    loadingHistory: "Loading your history...",
    noAuditsYet: "No audits recorded yet.",
    latestReports: "Your latest analysis reports.",
    websiteColumn: "Website",
    dateColumn: "Date",
    scoreColumn: "Score",
    statusColumn: "Status",
    completedStatus: "Completed",
    viewAll: "View all",
  },
};
import {
  LayoutDashboard,
  Globe,
  History,
  Settings,
  Search,
  Bell,
  Plus,
  Gauge,
  Smartphone,
  ShieldCheck,
  TrendingUp,
  ArrowUpRight,
  Menu,
  X,
  UserRound,
} from "lucide-react";


const metrics = [
  {
    key: "performance",
    titleFr: "Performance", titleEn: "Performance",
    icon: Gauge,
    color: "#2563eb",
  },
  {
    key: "accessibility",
    titleFr: "Accessibilit\u00e9", titleEn: "Accessibility",
    icon: ShieldCheck,
    color: "#16a34a",
  },
  {
    key: "bestPractices",
    titleFr: "Bonnes pratiques", titleEn: "Best Practices",
    icon: Settings,
    color: "#7c3aed",
  },
  {
    key: "seo",
    titleFr: "SEO", titleEn: "SEO",
    icon: TrendingUp,
    color: "#d97706",
  },
];


const audits = [
  {
    domain: "example.com",
    date: "16 déc. 2026",
    score: 86,
    status: "Terminé",
  },
  {
    domain: "monsite.com",
    date: "15 déc. 2026",
    score: 74,
    status: "Terminé",
  },
  {
    domain: "business.com",
    date: "14 déc. 2026",
    score: 91,
    status: "Terminé",
  },
];



function buildDiagnosis(result: any, language: Language = "fr") {
  const isFr = language === "fr";

  const categories = [
    { key: "performance", label: "Performance" },
    { key: "accessibility", label: isFr ? "Accessibilité" : "Accessibility" },
    { key: "bestPractices", label: isFr ? "Bonnes pratiques" : "Best Practices" },
    { key: "seo", label: "SEO" },
  ];

  const available = categories
    .map((category) => ({
      ...category,
      score: result?.scores?.[category.key],
    }))
    .filter((item) => typeof item.score === "number");

  const overallScore = available.length
    ? Math.round(
        available.reduce((sum, item) => sum + item.score, 0) /
          available.length
      )
    : null;

  const strengths = available
    .filter((item) => item.score >= 90)
    .map((item) =>
      isFr
        ? `${item.label} : ${item.score}/100, excellent résultat.`
        : `${item.label}: ${item.score}/100, excellent result.`
    );

  const categoryIssues = available
    .filter((item) => item.score < 90)
    .sort((a, b) => a.score - b.score)
    .map((item) =>
      isFr
        ? `${item.label} : ${item.score}/100, amélioration recommandée.`
        : `${item.label}: ${item.score}/100, improvement recommended.`
    );

  const rules: Record<string, { title: string; detail: string; benefit?: string; steps?: string[]; effort?: "low" | "medium" | "high"; time?: "short" | "medium" | "long"; priority?: "high" | "medium" | "low" }> = {
    "render-blocking-resources": {
      title: isFr ? "Réduire les ressources bloquant l'affichage" : "Reduce render-blocking resources",
      detail: isFr
        ? "Certains fichiers CSS ou JavaScript retardent l'affichage de la page. Différez les scripts non essentiels, réduisez les CSS inutilisés et optimisez le chargement des feuilles de style."
        : "Some CSS or JavaScript files delay page rendering. Defer non-essential scripts, remove unused CSS and optimize stylesheet loading.",
      benefit: isFr
        ? "Afficher plus rapidement le contenu visible en réduisant les fichiers qui retardent le rendu de la page."
        : "Display visible content sooner by reducing files that delay page rendering.",
      effort: "medium",
      time: "medium",
      priority: "high",
    },
    "largest-contentful-paint": {
      title: isFr ? "Accélérer le chargement du contenu principal" : "Improve largest contentful paint",
      detail: isFr
        ? "L'élément principal de la page apparaît trop lentement. Optimisez son image, réduisez le temps de réponse du serveur et préchargez les ressources essentielles."
        : "The main page element appears too slowly. Optimize its image, reduce server response time and preload essential resources.",
      benefit: isFr
        ? "Rendre le contenu principal visible plus tôt afin que les visiteurs accèdent plus rapidement aux informations essentielles."
        : "Make the main content visible sooner so visitors can reach essential information faster.",
      effort: "high",
      time: "long",
      priority: "high",
    },
    
    "unused-javascript": {
      title: isFr ? "Supprimer le JavaScript inutilisé" : "Remove unused JavaScript",
      detail: isFr
        ? "Des scripts sont téléchargés sans être nécessaires immédiatement. Utilisez le découpage du code, le chargement différé et supprimez les dépendances inutilisées."
        : "Some scripts are downloaded before they are needed. Use code splitting, lazy loading and remove unused dependencies.",
      benefit: isFr
        ? "Réduire les scripts téléchargés et le travail du navigateur afin d'améliorer potentiellement la réactivité du site."
        : "Reduce downloaded scripts and browser workload to potentially improve website responsiveness.",
      steps: isFr
        ? [
            "Ouvrir Chrome DevTools, accéder à l'onglet Coverage et identifier les fichiers JavaScript contenant du code inutilisé.",
            "Analyser les dépendances du projet et supprimer les bibliothèques ou fonctionnalités qui ne sont plus utilisées.",
            "Mettre en place le code splitting pour séparer les fonctionnalités en modules plus petits.",
            "Charger les composants non essentiels à la demande avec import dynamique ou lazy loading lorsque cela est approprié.",
            "Vérifier les fonctionnalités après optimisation et relancer un audit Lighthouse pour mesurer les gains."
          ]
        : [
            "Open Chrome DevTools, select Coverage and identify JavaScript files containing unused code.",
            "Review project dependencies and remove libraries or features that are no longer used.",
            "Implement code splitting to separate features into smaller modules.",
            "Load non-essential components on demand using dynamic imports or lazy loading where appropriate.",
            "Verify functionality after optimization and run another Lighthouse audit to measure improvements."
          ],
      effort: "medium",
      time: "medium",
      priority: "medium",
    },

    
    "uses-optimized-images": {
      title: isFr ? "Optimiser les images" : "Optimize images",
      detail: isFr
        ? "Convertissez les images en WebP ou AVIF, adaptez leurs dimensions à leur affichage et activez le chargement différé pour les images hors écran."
        : "Convert images to WebP or AVIF, use appropriately sized images and enable lazy loading for offscreen images.",
      benefit: isFr
        ? "Réduire le poids des images pour accélérer leur chargement et limiter la consommation de données, notamment sur mobile."
        : "Reduce image file sizes to speed up loading and limit data usage, especially on mobile.",
      steps: isFr
        ? [
            "Identifier les images volumineuses signalées par Lighthouse dans le rapport de performance.",
            "Convertir les images JPEG et PNG en WebP ou AVIF lorsque le navigateur et le projet le permettent.",
            "Compresser les images en conservant une qualité visuelle satisfaisante.",
            "Redimensionner les images selon leurs dimensions réelles d'affichage pour éviter de télécharger des fichiers trop grands.",
            "Activer le chargement différé (loading='lazy') pour les images situées hors de l'écran et relancer un audit Lighthouse."
          ]
        : [
            "Identify large images flagged by Lighthouse in the performance report.",
            "Convert JPEG and PNG images to WebP or AVIF where browser and project support allow.",
            "Compress images while maintaining acceptable visual quality.",
            "Resize images to match their actual display dimensions and avoid downloading oversized files.",
            "Enable lazy loading (loading='lazy') for offscreen images and run another Lighthouse audit."
          ],
      effort: "medium",
      time: "medium",
      priority: "medium",
    },

    
    "uses-responsive-images": {
      title: isFr ? "Adapter les images aux écrans" : "Serve responsive images",
      detail: isFr
        ? "Proposez plusieurs tailles d'images avec srcset et sizes afin de télécharger une image adaptée à chaque appareil."
        : "Provide multiple image sizes with srcset and sizes so each device downloads an appropriately sized image.",
      benefit: isFr
        ? "Éviter le téléchargement d'images trop volumineuses et proposer une taille adaptée aux mobiles, tablettes et ordinateurs."
        : "Avoid oversized image downloads and serve appropriately sized images to phones, tablets and computers.",
      steps: isFr
        ? [
            "Identifier les images dont les dimensions dépassent largement leur taille réelle d'affichage.",
            "Générer plusieurs versions de chaque image pour les différentes résolutions d'écran.",
            "Utiliser l'attribut srcset pour proposer plusieurs fichiers image au navigateur.",
            "Configurer l'attribut sizes pour indiquer la largeur d'affichage prévue selon les points de rupture du design.",
            "Vérifier le rendu sur mobile, tablette et ordinateur, puis relancer un audit Lighthouse."
          ]
        : [
            "Identify images whose dimensions significantly exceed their actual display size.",
            "Generate multiple versions of each image for different screen resolutions.",
            "Use the srcset attribute to provide multiple image files to the browser.",
            "Configure the sizes attribute to describe the expected display width at different layout breakpoints.",
            "Check rendering on phones, tablets and desktops, then run another Lighthouse audit."
          ],
      effort: "medium",
      time: "medium",
      priority: "medium",
    },

    "color-contrast": {
      title: isFr ? "Améliorer le contraste des couleurs" : "Improve color contrast",
      detail: isFr
        ? "Certains textes sont difficiles à lire. Augmentez le contraste entre le texte et son arrière-plan afin de respecter les recommandations d'accessibilité."
        : "Some text is difficult to read. Increase the contrast between text and background to improve accessibility.",
      benefit: isFr
        ? "Faciliter la lecture des textes, améliorer le confort des visiteurs et renforcer l'accessibilité du site."
        : "Make text easier to read, improve visitor comfort and strengthen website accessibility.",
      effort: "low",
      time: "short",
      priority: "medium",
    },
    "meta-description": {
      title: isFr ? "Ajouter une méta-description SEO" : "Add an SEO meta description",
      detail: isFr
        ? "Ajoutez une description unique et pertinente à chaque page importante pour aider les moteurs de recherche à comprendre son contenu."
        : "Add a unique and relevant description to each important page to help search engines understand its content.",
      benefit: isFr
        ? "Présenter clairement le contenu de chaque page dans les résultats de recherche et aider les internautes à identifier les informations proposées."
        : "Clearly describe each page in search results and help users understand what information it offers.",
      effort: "low",
      time: "short",
      priority: "medium",
    },
    "document-title": {
      title: isFr ? "Corriger le titre de la page" : "Improve the page title",
      detail: isFr
        ? "Chaque page doit avoir un titre HTML unique, descriptif et pertinent contenant les principaux termes recherchés."
        : "Each page should have a unique, descriptive HTML title containing relevant search terms.",
      benefit: isFr
        ? "Aider les visiteurs et les moteurs de recherche à identifier rapidement le sujet de chaque page grâce à un titre clair et pertinent."
        : "Help visitors and search engines quickly identify each page topic through a clear and relevant title.",
      effort: "low",
      time: "short",
      priority: "medium",
    },
    "canonical": {
      title: isFr ? "Corriger les URL canoniques" : "Fix canonical URLs",
      detail: isFr
        ? "Une page doit indiquer son URL canonique afin d'aider les moteurs de recherche à identifier sa version principale et à éviter les problèmes de contenu dupliqué."
        : "A page should specify its canonical URL to help search engines identify its primary version and avoid duplicate content issues.",
      benefit: isFr
        ? "Consolider les signaux SEO sur la bonne URL et faciliter l'indexation de la version principale de chaque page."
        : "Consolidate SEO signals on the correct URL and help search engines index each page's primary version.",
      steps: isFr
        ? [
            "Lister les pages importantes et repérer leurs éventuelles variantes d'URL.",
            "Définir une URL canonique absolue et correcte pour chaque page concernée.",
            "Ajouter une balise link rel=\"canonical\" dans la section head du HTML.",
            "Vérifier que l'URL canonique renvoie une réponse valide et ne pointe pas vers une page redirigée ou non pertinente.",
            "Contrôler les URL canoniques avec Google Search Console, puis relancer l'audit SEO."
          ]
        : [
            "List important pages and identify their possible URL variants.",
            "Define a correct absolute canonical URL for each relevant page.",
            "Add a link rel=\"canonical\" tag inside the HTML head section.",
            "Check that the canonical URL returns a valid response and does not point to a redirected or irrelevant page.",
            "Review canonical URLs in Google Search Console, then rerun the SEO audit."
          ],
      effort: "medium",
      time: "medium",
      priority: "medium",
    },
    "robots-txt": {
      title: isFr ? "Vérifier le fichier robots.txt" : "Check the robots.txt file",
      detail: isFr
        ? "Un fichier robots.txt mal configuré peut empêcher les moteurs de recherche d'explorer certaines pages importantes. Vérifiez les règles d'autorisation et de blocage."
        : "A misconfigured robots.txt file can prevent search engines from crawling important pages. Review its allow and disallow rules.",
      benefit: isFr
        ? "Faciliter l'exploration des pages importantes par les moteurs de recherche sans bloquer involontairement les ressources nécessaires."
        : "Help search engines crawl important pages without accidentally blocking essential resources.",
      steps: isFr
        ? [
            "Ouvrir https://votredomaine.com/robots.txt et vérifier que le fichier est accessible.",
            "Examiner les règles User-agent, Allow et Disallow pour repérer les blocages involontaires.",
            "Vérifier que les pages importantes et les ressources nécessaires à leur affichage ne sont pas bloquées.",
            "Ajouter l'adresse du sitemap XML si cela est pertinent.",
            "Tester les modifications et contrôler l'exploration dans Google Search Console."
          ]
        : [
            "Open https://yourdomain.com/robots.txt and check that the file is accessible.",
            "Review User-agent, Allow and Disallow rules to identify unintended blocks.",
            "Check that important pages and resources required to render them are not blocked.",
            "Add the XML sitemap URL where appropriate.",
            "Test the changes and review crawling in Google Search Console."
          ],
      effort: "low",
      time: "short",
      priority: "medium",
    },
    "uses-https": {
      title: isFr ? "Sécuriser le site avec HTTPS" : "Secure the website with HTTPS",
      detail: isFr
        ? "Configurez un certificat SSL valide et redirigez les connexions HTTP vers HTTPS."
        : "Configure a valid SSL certificate and redirect HTTP traffic to HTTPS.",
      benefit: isFr
        ? "Protéger les données échangées, renforcer la confiance des visiteurs et éviter les avertissements de sécurité des navigateurs."
        : "Protect exchanged data, strengthen visitor trust and avoid browser security warnings.",
      effort: "high",
      time: "long",
      priority: "high",
    },
    "server-response-time": {
      title: isFr ? "Réduire le temps de réponse du serveur" : "Reduce server response time",
      detail: isFr
        ? "Optimisez les requêtes serveur, le cache, la base de données et l'hébergement pour accélérer la réponse initiale."
        : "Optimize server requests, caching, database operations and hosting to improve the initial response.",
      benefit: isFr
        ? "Réduire le temps d'attente initial pour permettre aux visiteurs d'accéder plus rapidement au contenu du site."
        : "Reduce the initial waiting time so visitors can access website content sooner.",
      effort: "high",
      time: "long",
      priority: "high",
    },
    
    "unused-css-rules": {
      title: isFr ? "Supprimer les règles CSS inutilisées" : "Remove unused CSS",
      detail: isFr
        ? "Supprimez les styles inutilisés et chargez uniquement les feuilles de style nécessaires à chaque page."
        : "Remove unused styles and load only the stylesheets needed for each page.",
      benefit: isFr
        ? "Réduire le poids des fichiers CSS et éviter de télécharger des styles inutiles afin d'alléger le chargement des pages."
        : "Reduce CSS file sizes and avoid loading unused styles to make pages lighter.",
      steps: isFr
        ? [
            "Ouvrir Chrome DevTools, accéder à l'onglet Coverage et identifier les fichiers CSS contenant des règles inutilisées.",
            "Examiner les feuilles de style pour repérer les sélecteurs et les déclarations qui ne sont plus nécessaires.",
            "Supprimer les styles obsolètes après avoir vérifié qu'ils ne sont utilisés sur aucune page ou aucun composant.",
            "Configurer le processus de build pour supprimer automatiquement les CSS inutilisés lorsque le projet le permet.",
            "Vérifier l'affichage sur les différentes pages et tailles d'écran, puis relancer un audit Lighthouse."
          ]
        : [
            "Open Chrome DevTools, select Coverage and identify CSS files containing unused rules.",
            "Review stylesheets to find selectors and declarations that are no longer needed.",
            "Remove obsolete styles after confirming they are not used on any page or component.",
            "Configure the build process to remove unused CSS automatically where the project allows it.",
            "Check rendering across different pages and screen sizes, then run another Lighthouse audit."
          ],
      effort: "medium",
      time: "medium",
      priority: "high",
    },

    
    "font-display": {
      title: isFr ? "Optimiser le chargement des polices" : "Optimize font loading",
      detail: isFr
        ? "Ajoutez font-display: swap et optimisez le format et le poids des polices utilisées."
        : "Use font-display: swap and optimize the format and weight of your fonts.",
      benefit: isFr
        ? "Afficher le texte plus rapidement pendant le chargement des polices et limiter les périodes où le texte reste invisible."
        : "Display text sooner while fonts load and reduce periods when text remains invisible.",
      steps: isFr
        ? [
            "Identifier les polices utilisées sur le site et repérer celles qui sont chargées mais rarement nécessaires.",
            "Privilégier le format WOFF2 pour réduire le poids des fichiers de polices.",
            "Ajouter font-display: swap dans les déclarations @font-face pour afficher immédiatement une police de remplacement.",
            "Limiter les variantes, graisses et styles de polices aux besoins réels du site.",
            "Précharger uniquement les polices essentielles utilisées au-dessus de la ligne de flottaison, puis relancer un audit Lighthouse."
          ]
        : [
            "Identify the fonts used on the website and find those that are loaded but rarely needed.",
            "Prefer the WOFF2 format to reduce font file sizes.",
            "Add font-display: swap to @font-face declarations to display fallback text immediately.",
            "Limit font variants, weights and styles to what the website actually needs.",
            "Preload only essential fonts used above the fold, then run another Lighthouse audit."
          ],
      effort: "low",
      time: "short",
      priority: "low",
    },

   
    "network-dependency-tree-insight": {
      title: isFr ? "Réduire les dépendances entre les ressources" : "Reduce network dependency chains",
      detail: isFr
        ? "Certaines ressources doivent attendre le chargement d'autres fichiers avant de pouvoir être chargées. Réduisez les fichiers et scripts indispensables au démarrage, différez les ressources non essentielles et préchargez les éléments critiques."
        : "Some resources must wait for other files to load. Reduce critical startup dependencies, defer non-essential resources and preload critical assets.",
      benefit: isFr
        ? "Réduire les attentes entre les fichiers essentiels pour accélérer le chargement initial et afficher le contenu plus rapidement."
        : "Reduce waiting between critical resources to speed up initial loading and display content sooner.",
      steps: isFr
        ? [
            "Ouvrir Chrome DevTools et analyser l'onglet Network pour identifier les ressources chargées en cascade.",
            "Repérer les fichiers CSS, JavaScript, polices et autres ressources qui bloquent le rendu initial.",
            "Différer les scripts non essentiels avec defer ou les charger à la demande lorsque cela est approprié.",
            "Précharger uniquement les ressources réellement critiques, comme la police principale ou l'image LCP.",
            "Réduire les dépendances inutiles, puis vérifier le parcours réseau et relancer un audit Lighthouse."
          ]
        : [
            "Open Chrome DevTools and inspect the Network tab to identify resources loaded in chains.",
            "Find CSS files, JavaScript, fonts and other resources that block initial rendering.",
            "Defer non-essential scripts using defer or load them on demand where appropriate.",
            "Preload only genuinely critical resources, such as the primary font or LCP image.",
            "Reduce unnecessary dependencies, then inspect the network waterfall and run another Lighthouse audit."
          ],
      effort: "high",
      time: "long",
      priority: "high",
    },

    "speed-index": {
      title: isFr ? "Am\u00e9liorer la vitesse d'affichage de la page" : "Improve Speed Index",
      detail: isFr
        ? "Le contenu visible met trop de temps \u00e0 s'afficher enti\u00e8rement. Optimisez les images, r\u00e9duisez les fichiers CSS et JavaScript bloquants et am\u00e9liorez le chargement des ressources prioritaires."
        : "Visible page content takes too long to display fully. Optimize images, reduce render-blocking CSS and JavaScript, and improve loading of priority resources.",
      benefit: isFr
        ? "Afficher progressivement les éléments visibles plus rapidement afin d'offrir une meilleure expérience dès l'arrivée sur la page."
        : "Display visible elements progressively sooner to provide a better experience from the moment visitors arrive.",
      steps: isFr
        ? [
            "Analyser le chargement visuel de la page avec Lighthouse et identifier les éléments qui apparaissent le plus tard.",
            "Compresser les images principales et utiliser des formats modernes comme WebP ou AVIF.",
            "Charger en priorité les images et ressources visibles dès l'arrivée sur la page.",
            "Réduire les CSS et JavaScript bloquants et différer les scripts non essentiels.",
            "Éviter les animations et éléments lourds inutiles au-dessus de la ligne de flottaison, puis relancer un audit Lighthouse."
          ]
        : [
            "Analyze the page's visual loading with Lighthouse and identify elements that appear last.",
            "Compress main images and use modern formats such as WebP or AVIF.",
            "Prioritize images and resources visible immediately when the page loads.",
            "Reduce render-blocking CSS and JavaScript and defer non-essential scripts.",
            "Avoid unnecessary animations and heavy elements above the fold, then run another Lighthouse audit."
          ],
      effort: "medium",
      time: "medium",
      priority: "medium",
    },
    "first-contentful-paint": {

      title: isFr ? "Acc\u00e9l\u00e9rer le premier affichage du contenu" : "Improve First Contentful Paint",
      detail: isFr
        ? "Le premier \u00e9l\u00e9ment visible appara\u00eet trop tard. Am\u00e9liorez le temps de r\u00e9ponse du serveur, diff\u00e9rez les scripts non essentiels et optimisez les ressources n\u00e9cessaires au premier affichage."
        : "The first visible element appears too late. Improve server response time, defer non-essential scripts and optimize resources needed for the initial rendering.",
      benefit: isFr
        ? "Afficher plus rapidement le premier texte ou la première image afin de donner aux visiteurs un retour visuel dès le début du chargement."
        : "Display the first text or image sooner so visitors receive visual feedback earlier during page loading.",
            steps: isFr
        ? [
            "Analyser le rapport Lighthouse pour identifier les ressources qui retardent le premier affichage du contenu.",
            "Améliorer le temps de réponse du serveur et réduire le temps de traitement des requêtes initiales.",
            "Supprimer ou différer les scripts JavaScript non essentiels au premier affichage.",
            "Réduire les CSS bloquants et intégrer les styles critiques nécessaires au contenu visible.",
            "Optimiser les polices et les ressources principales, puis relancer un audit Lighthouse pour mesurer le FCP."
          ]
        : [
            "Analyze the Lighthouse report to identify resources delaying the first contentful paint.",
            "Improve server response time and reduce initial request processing time.",
            "Remove or defer JavaScript that is not essential for the first render.",
            "Reduce render-blocking CSS and inline critical styles needed for visible content.",
            "Optimize fonts and primary resources, then run another Lighthouse audit to measure FCP."
          ],
      effort: "medium",
      time: "medium",
      priority: "low",
    },
    "cls-culprits-insight": {
      title: isFr ? "Corriger les causes des décalages de mise en page" : "Fix layout shift culprits",
      detail: isFr
        ? "Certains éléments se déplacent pendant le chargement de la page. Identifiez les images sans dimensions réservées, les polices, les publicités et les contenus intégrés ou ajoutés dynamiquement qui provoquent ces décalages."
        : "Some elements move while the page loads. Identify images without reserved dimensions, fonts, ads, and embedded or dynamically inserted content that cause these shifts.",
      benefit: isFr
        ? "Stabiliser l'affichage, éviter les déplacements inattendus et améliorer le confort de lecture et d'utilisation."
        : "Stabilize the layout, prevent unexpected movement, and improve reading and interaction comfort.",
      steps: isFr
        ? [
            "Ouvrez le rapport Lighthouse et identifiez les éléments signalés comme responsables des décalages.",
            "Utilisez les outils de développement du navigateur pour repérer l'élément et la ressource à l'origine du déplacement.",
            "Définissez des dimensions width et height ou un aspect-ratio pour les images et les vidéos.",
            "Réservez l'espace nécessaire aux publicités, contenus intégrés et éléments chargés dynamiquement.",
            "Optimisez le chargement des polices puis relancez les tests sur mobile et ordinateur."
          ]
        : [
            "Open the Lighthouse report and identify the elements flagged as layout shift culprits.",
            "Use browser developer tools to locate the element and resource causing the shift.",
            "Set width and height dimensions or an aspect-ratio for images and videos.",
            "Reserve space for ads, embedded content, and dynamically loaded elements.",
            "Optimize font loading and rerun tests on mobile and desktop."
          ],
      effort: "medium",
      time: "medium",
      priority: "high",
    },
    "interactive": {
      title: isFr ? "Améliorer le délai avant interactivité (TTI)" : "Improve Time to Interactive (TTI)",
      detail: isFr
        ? "Le délai avant interactivité mesure le temps nécessaire pour que la page devienne pleinement utilisable. Un JavaScript trop lourd ou des tâches longues sur le fil principal peuvent retarder les interactions."
        : "Time to Interactive estimates how long it takes for a page to become fully usable. Heavy JavaScript or long main-thread tasks can delay interactions.",
      benefit: isFr
        ? "Réduire le temps d'attente avant que les visiteurs puissent utiliser les fonctionnalités de la page."
        : "Reduce the waiting time before visitors can use the page's features.",
      steps: isFr
        ? [
            "Consultez la mesure TTI dans le rapport Lighthouse.",
            "Utilisez l'onglet Performance des outils de développement pour repérer les longues tâches du fil principal.",
            "Identifiez les scripts JavaScript volumineux et les scripts tiers non essentiels.",
            "Découpez le code, différez les scripts non prioritaires et chargez les fonctionnalités à la demande.",
            "Relancez les tests et surveillez également le TBT et l'INP, qui apportent des indications complémentaires sur la réactivité."
          ]
        : [
            "Review the TTI measurement in the Lighthouse report.",
            "Use the Performance panel in browser developer tools to identify long main-thread tasks.",
            "Identify large JavaScript files and non-essential third-party scripts.",
            "Split code, defer non-critical scripts, and load features on demand.",
            "Rerun tests and also monitor TBT and INP for additional responsiveness insights."
          ],
      effort: "high",
      time: "long",
      priority: "high",
    },
    "max-potential-fid": {
      title: isFr ? "Réduire le délai maximal potentiel avant la première interaction" : "Reduce Max Potential First Input Delay",
      detail: isFr
        ? "Cette mesure estime le délai potentiel avant qu'une page puisse répondre à une première interaction, en tenant compte notamment des longues tâches JavaScript. Elle ne représente pas directement le délai réellement vécu par chaque visiteur."
        : "This metric estimates the potential delay before a page can respond to a first interaction, taking long JavaScript tasks into account. It does not directly represent the delay experienced by every visitor.",
      benefit: isFr
        ? "Réduire les tâches qui bloquent le navigateur et rendre les interactions plus fluides."
        : "Reduce tasks that block the browser and make interactions more responsive.",
      steps: isFr
        ? [
            "Consultez la valeur Max Potential FID dans le rapport Lighthouse.",
            "Repérez les longues tâches JavaScript dans l'onglet Performance du navigateur.",
            "Identifiez les scripts responsables et vérifiez si certaines opérations peuvent être reportées.",
            "Découpez les tâches longues, réduisez le JavaScript inutile et différez les scripts non essentiels.",
            "Relancez Lighthouse et vérifiez aussi le TBT et l'INP pour évaluer la réactivité."
          ]
        : [
            "Review the Max Potential FID value in the Lighthouse report.",
            "Find long JavaScript tasks in the browser Performance panel.",
            "Identify the responsible scripts and check whether some operations can be deferred.",
            "Break up long tasks, reduce unnecessary JavaScript, and defer non-essential scripts.",
            "Rerun Lighthouse and also check TBT and INP to evaluate responsiveness."
          ],
      effort: "medium",
      time: "medium",
      priority: "medium",
    },
    "cumulative-layout-shift": {
      title: isFr ? "Réduire les déplacements inattendus de la page (CLS)" : "Reduce unexpected page layout shifts (CLS)",
      detail: isFr
        ? "Des éléments de la page changent de position pendant le chargement. Cela peut perturber la lecture et les interactions. Réservez l'espace nécessaire aux images, vidéos, publicités et contenus intégrés."
        : "Page elements change position while loading. This can disrupt reading and interactions. Reserve space for images, videos, ads and embedded content.",
      benefit: isFr
        ? "Stabiliser l'affichage de la page et éviter les déplacements inattendus qui nuisent à l'expérience utilisateur."
        : "Keep the page visually stable and prevent unexpected shifts that harm the user experience.",
      steps: isFr
        ? [
            "Ouvrir Chrome DevTools et lancer un audit Lighthouse pour repérer les problèmes de stabilité visuelle.",
            "Identifier les éléments qui changent de position pendant le chargement.",
            "Définir les attributs width et height ou un aspect-ratio pour les images et les vidéos.",
            "Réserver une hauteur ou un espace fixe pour les publicités, intégrations et contenus chargés dynamiquement.",
            "Éviter d'insérer du nouveau contenu au-dessus d'éléments déjà affichés, puis relancer Lighthouse."
          ]
        : [
            "Open Chrome DevTools and run a Lighthouse audit to identify visual stability issues.",
            "Identify elements that change position while the page loads.",
            "Set width and height attributes or an aspect-ratio for images and videos.",
            "Reserve space for ads, embeds and dynamically loaded content.",
            "Avoid inserting new content above elements already displayed, then rerun Lighthouse."
          ],
      effort: "medium",
      time: "medium",
      priority: "high",
    },
    "total-blocking-time": {
      title: isFr ? "Réduire le temps de blocage JavaScript (TBT)" : "Reduce JavaScript blocking time (TBT)",
      detail: isFr
        ? "Des tâches JavaScript longues occupent le thread principal du navigateur et retardent les interactions. Identifiez les scripts responsables, réduisez leur durée d'exécution et différez les traitements non essentiels."
        : "Long JavaScript tasks occupy the browser's main thread and delay interactions. Identify the responsible scripts, reduce execution time and defer non-essential work.",
      benefit: isFr
        ? "Rendre les pages plus réactives et permettre aux visiteurs d'interagir plus rapidement avec le site."
        : "Make pages more responsive and allow visitors to interact with the website sooner.",
      steps: isFr
        ? [
            "Ouvrir Chrome DevTools, puis l'onglet Performance et enregistrer le chargement de la page.",
            "Repérer les longues tâches JavaScript qui occupent le thread principal.",
            "Identifier les scripts tiers et les dépendances qui ne sont pas indispensables.",
            "Différer les scripts non essentiels et charger certaines fonctionnalités uniquement lorsqu'elles sont nécessaires.",
            "Diviser les longues tâches en traitements plus courts, puis relancer Lighthouse pour vérifier le TBT."
          ]
        : [
            "Open Chrome DevTools, select Performance and record a page load.",
            "Identify long JavaScript tasks occupying the main thread.",
            "Find third-party scripts and dependencies that are not essential.",
            "Defer non-essential scripts and load some features only when needed.",
            "Split long tasks into shorter pieces, then rerun Lighthouse to check TBT."
          ],
      effort: "medium",
      time: "medium",
      priority: "high",
    },
    "interaction-to-next-paint": {
      title: isFr ? "Améliorer la réactivité aux interactions (INP)" : "Improve interaction responsiveness (INP)",
      detail: isFr
        ? "Certaines interactions prennent trop de temps avant que le navigateur affiche leur résultat. Analysez les événements JavaScript, réduisez les traitements bloquants et optimisez les mises à jour de l'interface."
        : "Some interactions take too long before the browser displays their result. Analyze JavaScript events, reduce blocking tasks and optimize interface updates.",
      benefit: isFr
        ? "Permettre aux visiteurs de voir une réponse visuelle plus rapidement après un clic, une saisie ou une autre interaction."
        : "Allow visitors to see visual feedback sooner after a click, keystroke or other interaction.",
      steps: isFr
        ? [
            "Ouvrir Chrome DevTools, puis l'onglet Performance et enregistrer plusieurs interactions sur la page.",
            "Identifier les interactions qui présentent le délai le plus important.",
            "Examiner les gestionnaires d'événements JavaScript et les longues tâches exécutées après chaque interaction.",
            "Réduire le travail effectué dans les gestionnaires et différer les traitements secondaires.",
            "Optimiser les mises à jour du DOM, puis mesurer à nouveau l'INP avec les outils de performance."
          ]
        : [
            "Open Chrome DevTools, select Performance and record several interactions on the page.",
            "Identify the interactions with the longest delays.",
            "Inspect JavaScript event handlers and long tasks triggered by each interaction.",
            "Reduce work inside event handlers and defer secondary processing.",
            "Optimize DOM updates, then measure INP again with performance tools."
          ],
      effort: "medium",
      time: "medium",
      priority: "high",
    },
    "forced-reflow-insight": {
      title: isFr ? "Réduire les ajustements forcés de mise en page" : "Reduce forced reflows",
      detail: isFr
        ? "Des scripts JavaScript recalculent les dimensions ou positions des éléments après des modifications du DOM ou des styles. Ces recalculs forcés peuvent ralentir l'affichage de la page."
        : "JavaScript code reads element dimensions or positions after DOM or style changes. These forced recalculations can slow down page rendering.",
      benefit: isFr
        ? "Limiter les recalculs inutiles du navigateur pour rendre les interactions et l'affichage plus fluides."
        : "Limit unnecessary browser recalculations to make rendering and interactions smoother.",
      steps: isFr
        ? [
            "Ouvrir Chrome DevTools, puis l'onglet Performance et enregistrer une session de navigation.",
            "Repérer les événements Recalculate Style et Layout dans les longues tâches JavaScript.",
            "Éviter de mélanger les lectures de dimensions (offsetWidth, getBoundingClientRect) et les modifications du DOM ou des styles.",
            "Regrouper les lectures de dimensions, puis appliquer les modifications dans une phase séparée.",
            "Utiliser requestAnimationFrame pour planifier les mises à jour visuelles lorsque cela est approprié, puis refaire un test de performance."
          ]
        : [
            "Open Chrome DevTools, select Performance and record a browsing session.",
            "Identify Recalculate Style and Layout events inside long JavaScript tasks.",
            "Avoid mixing dimension reads (offsetWidth, getBoundingClientRect) with DOM or style changes.",
            "Batch dimension reads, then apply changes in a separate phase.",
            "Use requestAnimationFrame to schedule visual updates where appropriate, then run another performance test."
          ],
            effort: "medium",
      time: "medium",
      priority: "high",
    },

    "redirects": {

      title: isFr ? "Réduire les redirections multiples" : "Avoid multiple page redirects",
      detail: isFr
        ? "La chaîne de redirections ajoute du temps avant le chargement de la page. Réduisez les redirections intermédiaires et dirigez les visiteurs directement vers l'URL finale lorsque cela est possible."
        : "Redirect chains add time before the page loads. Remove intermediate redirects and send visitors directly to the final URL where possible.",
      benefit: isFr
        ? "Réduire le délai avant l'affichage de la page et permettre aux visiteurs d'accéder plus rapidement au contenu."
        : "Reduce the delay before the page appears and help visitors reach the content sooner.",
      steps: isFr
        ? [
            "Identifier les URL concernées par les redirections à l'aide de Chrome DevTools ou d'un outil de vérification HTTP.",
            "Repérer les chaînes de redirections (par exemple HTTP vers HTTPS, puis vers une autre URL).",
            "Modifier les liens internes pour qu'ils pointent directement vers l'URL finale.",
            "Mettre à jour les règles de redirection dans le serveur, le CMS ou le fichier de configuration du site.",
            "Vérifier que chaque ancienne URL redirige directement vers la bonne destination, puis relancer un audit Lighthouse."
          ]
        : [
            "Identify URLs affected by redirects using Chrome DevTools or an HTTP checking tool.",
            "Find redirect chains (for example, HTTP to HTTPS followed by another URL).",
            "Update internal links so they point directly to the final URL.",
            "Update redirect rules in the server, CMS or website configuration file.",
            "Verify that each old URL redirects directly to the correct destination, then run another Lighthouse audit."
          ],
      effort: "low",
      time: "short",
      priority: "high",
    },

  };

  const detailedRecommendations = (
    Array.isArray(result?.detailedAudits) ? result.detailedAudits : []
  )
    .filter(
  (audit: any, _index: number, audits: any[]) =>
    typeof audit.score === "number" &&
    audit.score < 0.9 &&
    audit.title &&
    !(
      audit.id === "cumulative-layout-shift" &&
      audits.some((item: any) => item.id === "cls-culprits-insight")
    )
)
    .map((audit: any) => {
      const rule = rules[audit.id];
      const priority = rule?.priority ?? (
      audit.score < 0.5
    ? "high"
    : audit.score < 0.8
      ? "medium"
      : "low"
);

      return {
        priority: isFr
          ? priority === "high" ? "Haute" : priority === "medium" ? "Moyenne" : "Basse"
          : priority === "high" ? "High" : priority === "medium" ? "Medium" : "Low",
        title: rule?.title ?? audit.title,
        detail: [
          rule?.detail ?? audit.description,
          audit.displayValue
            ? isFr
              ? `Résultat mesuré : ${audit.displayValue}.`
              : `Measured result: ${audit.displayValue}.`
            : null,
        ]
          .filter(Boolean)
          .join(" "),
        benefit: rule?.benefit ?? (
          isFr
            ? "Objectif : corriger le problème détecté et améliorer la qualité globale du site."
            : "Goal: fix the detected issue and improve the website's overall quality."
        ),
        steps: rule?.steps,
                effort: rule?.effort ?? (
          audit.score < 0.5
            ? "high"
            : audit.score < 0.8
              ? "medium"
              : "low"
        ),
               time: rule?.time ?? (
          audit.score < 0.5
            ? "long"
            : audit.score < 0.8
              ? "medium"
              : "short"
        ),
        score: audit.score,
        overallSavingsMs: audit.overallSavingsMs ?? null,
        overallSavingsBytes: audit.overallSavingsBytes ?? null,
      };
    })
        .sort((a: any, b: any) => {
      const scoreDifference = a.score - b.score;

      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      const timeA = a.overallSavingsMs ?? -1;
      const timeB = b.overallSavingsMs ?? -1;

      if (timeA !== timeB) {
        return timeB - timeA;
      }

      const bytesA = a.overallSavingsBytes ?? -1;
      const bytesB = b.overallSavingsBytes ?? -1;

      return bytesB - bytesA;
    });

  const categoryRecommendations = available
    .filter((item) => item.score < 90)
    .sort((a, b) => a.score - b.score)
    .map((item) => ({
      priority:
        item.score < 50
          ? (isFr ? "Haute" : "High")
          : item.score < 80
            ? (isFr ? "Moyenne" : "Medium")
            : (isFr ? "Basse" : "Low"),
      title: isFr
        ? `Améliorer ${item.label.toLowerCase()}`
        : `Improve ${item.label.toLowerCase()}`,
      detail: isFr
        ? `Le score mesuré est de ${item.score}/100. Consultez les audits Lighthouse de cette catégorie et corrigez les problèmes identifiés.`
        : `The measured score is ${item.score}/100. Review the Lighthouse audits in this category and fix the identified issues.`,
      benefit: isFr
        ? `Améliorer ${item.label.toLowerCase()} afin de renforcer la qualité globale du site.`
        : `Improve ${item.label.toLowerCase()} to strengthen the overall website quality.`,
        effort: item.score < 50 ? "high" : item.score < 80 ? "medium" : "low",
        time: item.score < 50 ? "long" : item.score < 80 ? "medium" : "short",
    }));

  const recommendations =
    detailedRecommendations.length > 0
      ? detailedRecommendations
      : categoryRecommendations;

  const issues = [
    ...categoryIssues,
    ...detailedRecommendations.map((item: any) =>
      isFr
        ? `${item.title} — priorité ${item.priority}.`
        : `${item.title} â€” priority ${item.priority}.`
    ),
  ];

  let summary = isFr ? "Aucun résultat disponible." : "No results available.";

  if (overallScore !== null) {
    if (overallScore >= 90) {
      summary = isFr ? "Excellent résultat global." : "Excellent overall result.";
    } else if (overallScore >= 80) {
      summary = isFr
        ? "Bon résultat global, quelques améliorations sont possibles."
        : "Good overall result, with some room for improvement.";
    } else if (overallScore >= 50) {
      summary = isFr
        ? "Votre site présente plusieurs points à améliorer."
        : "Your website has several areas for improvement.";
    } else {
      summary = isFr
        ? "Votre site nécessite des améliorations prioritaires."
        : "Your website needs priority improvements.";
    }
  }

  return {
    overallScore,
    summary,
    strengths,
    issues,
    recommendations,
  };
}
export default function Home() {
  const [language, setLanguage] = useState<Language>("fr");
  const t = translations[language];
  async function changeLanguage(newLanguage: Language) {
  setLanguage(newLanguage);

  const { error } = await supabase.auth.updateUser({
    data: {
      preferred_language: newLanguage,
    },
  });

  if (error) {
    console.error("Erreur de sauvegarde de la langue :", error);
  }
}
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const reportRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
   // AUDITLY - Analyse concurrentielle
  const [competitorUrls, setCompetitorUrls] = useState([""]);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareMessage, setCompareMessage] = useState("");
  const [compareResults, setCompareResults] = useState<any[]>([]);
  const [auditHistory, setAuditHistory] = useState<any[]>([]);
  const [sevenDaysAgo, setSevenDaysAgo] = useState<Date | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [pdfLoadingId, setPdfLoadingId] = useState<string | null>(null);
  const [historySearch, setHistorySearch] = useState("");
  const [historyPeriod, setHistoryPeriod] = useState("all");
  const [userEmail, setUserEmail] = useState("");
  const [userFullName, setUserFullName] = useState("");
  const [scheduledAudits, setScheduledAudits] = useState<any[]>([]);
  const [scheduledAuditsLoading, setScheduledAuditsLoading] = useState(true);
  const [scheduledAuditUrl, setScheduledAuditUrl] = useState("");
  const [scheduledAuditFrequency, setScheduledAuditFrequency] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [scheduledAuditMessage, setScheduledAuditMessage] = useState("");
  const [scheduledAuditSaving, setScheduledAuditSaving] = useState(false);
  async function createScheduledAudit() {
  setScheduledAuditMessage("");

  const normalizedUrl = scheduledAuditUrl.trim();

  if (!normalizedUrl) {
    setScheduledAuditMessage(
      language === "fr"
        ? "Veuillez saisir une URL."
        : "Please enter a URL."
    );
    return;
  }

  let validUrl: URL;

  try {
    validUrl = new URL(
      normalizedUrl.startsWith("http")
        ? normalizedUrl
        : `https://${normalizedUrl}`
    );

    if (!["http:", "https:"].includes(validUrl.protocol)) {
      throw new Error("Invalid protocol");
    }
  } catch {
    setScheduledAuditMessage(
      language === "fr" ? "URL invalide." : "Invalid URL."
    );
    return;
  }

  setScheduledAuditSaving(true);

  try {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      throw new Error(
        language === "fr"
          ? "Session expirée. Veuillez vous reconnecter."
          : "Session expired. Please sign in again."
      );
    }

    const nextRun = new Date();

    if (scheduledAuditFrequency === "daily") {
      nextRun.setDate(nextRun.getDate() + 1);
    } else if (scheduledAuditFrequency === "weekly") {
      nextRun.setDate(nextRun.getDate() + 7);
    } else {
      nextRun.setMonth(nextRun.getMonth() + 1);
    }

    const { data, error } = await supabase
      .from("scheduled_audits")
      .insert({
        user_id: authData.user.id,
        url: validUrl.toString(),
        frequency: scheduledAuditFrequency,
        is_active: true,
        next_run_at: nextRun.toISOString(),
      })
      .select(
        "id, url, frequency, is_active, next_run_at, last_run_at, created_at"
      )
      .single();

    if (error) throw error;

    setScheduledAudits((current) => [data, ...current]);
    setScheduledAuditUrl("");
    setScheduledAuditMessage(
      language === "fr"
        ? "Programmation créée avec succès."
        : "Schedule created successfully."
    );
  } catch (error) {
    console.error("Erreur de création :", error);

    setScheduledAuditMessage(
      error instanceof Error
        ? error.message
        : language === "fr"
          ? "Impossible de créer la programmation."
          : "Could not create the schedule."
    );
  } finally {
    setScheduledAuditSaving(false);
  }
}
async function toggleScheduledAudit(auditId: string, isActive: boolean) {
  const { error } = await supabase
    .from("scheduled_audits")
    .update({ is_active: !isActive })
    .eq("id", auditId);

  if (error) {
    console.error("Erreur de modification :", error);
    setScheduledAuditMessage(
      language === "fr"
        ? "Impossible de modifier cette programmation."
        : "Could not update this schedule."
    );
    return;
  }

  setScheduledAudits((current) =>
    current.map((audit) =>
      audit.id === auditId
        ? { ...audit, is_active: !isActive }
        : audit
    )
  );
}

async function deleteScheduledAudit(auditId: string) {
  const confirmed = window.confirm(
    language === "fr"
      ? "Voulez-vous vraiment supprimer cette programmation ?"
      : "Are you sure you want to delete this schedule?"
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("scheduled_audits")
    .delete()
    .eq("id", auditId);

  if (error) {
    console.error("Erreur de suppression :", error);
    setScheduledAuditMessage(
      language === "fr"
        ? "Impossible de supprimer cette programmation."
        : "Could not delete this schedule."
    );
    return;
  }

  setScheduledAudits((current) =>
    current.filter((audit) => audit.id !== auditId)
  );

  setScheduledAuditMessage(
    language === "fr"
      ? "Programmation supprimée."
      : "Schedule deleted."
  );
}

async function handleSignOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Erreur de déconnexion :", error);
    return;
  }

  window.location.href = "/login";
}

useEffect(() => {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  setSevenDaysAgo(date);
}, []);

useEffect(() => {
  let active = true;

async function loadUserEmail() {
  const { data, error } = await supabase.auth.getUser();

  if (!error && data.user) {
    setUserEmail(data.user.email ?? "");
    setUserFullName(data.user.user_metadata?.full_name ?? "");

    const savedLanguage =
      data.user.user_metadata?.preferred_language === "en"
        ? "en"
        : "fr";

    setLanguage(savedLanguage);
  }
}
  async function loadAuditHistory() {

    try {
      const { data, error } = await supabase
        .from("audits")
        .select("id, url, overall_score, created_at, audit_result")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;

      if (active) {
        setAuditHistory(data ?? []);
      }
    } catch (error) {
      console.error("Erreur de chargement de l'historique :", error);
    } finally {
      if (active) {
        setHistoryLoading(false);
      }
    }
  }
  loadUserEmail();

   async function loadScheduledAudits() {
    try {
      const { data, error } = await supabase
        .from("scheduled_audits")
        .select("id, url, frequency, is_active, next_run_at, last_run_at, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (active) {
        setScheduledAudits(data ?? []);
      }
    } catch (error) {
      console.error("Erreur de chargement des audits programmés :", error);
    } finally {
      if (active) {
        setScheduledAuditsLoading(false);
      }
    }
  } 
  loadAuditHistory();
  loadScheduledAudits();
  return () => {
    active = false;
  };
}, []);

  const [result, setResult] = useState<any>(null);
const [aiAnalysis, setAiAnalysis] = useState("");
const [aiLoading, setAiLoading] = useState(false);
const [aiError, setAiError] = useState("");
  const diagnosis = result ? buildDiagnosis(result, language) : null;
  const filteredAuditHistory = auditHistory.filter((audit) => {
  const matchesSearch = audit.url
    .toLowerCase()
    .includes(historySearch.trim().toLowerCase());

  const auditDate = new Date(audit.created_at);
  const now = new Date();

  let matchesPeriod = true;

  if (historyPeriod === "today") {
    matchesPeriod =
      auditDate.toDateString() === now.toDateString();
  } else if (historyPeriod === "7days") {
    const limit = new Date();
    limit.setDate(now.getDate() - 7);
    matchesPeriod = auditDate >= limit;
  } else if (historyPeriod === "30days") {
    const limit = new Date();
    limit.setDate(now.getDate() - 30);
    matchesPeriod = auditDate >= limit;
  }

  return matchesSearch && matchesPeriod;
});
  const [historyPage, setHistoryPage] = useState(1);

  useEffect(() => {
    setHistoryPage(1);
  }, [historySearch, historyPeriod]);
  const historyPerPage = 10;
  const totalHistoryPages = Math.max(
    1,
    Math.ceil(filteredAuditHistory.length / historyPerPage)
  );
  const paginatedAuditHistory = filteredAuditHistory.slice(
    (historyPage - 1) * historyPerPage,
    historyPage * historyPerPage
  );

  const normalizeAuditUrl = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
     const siteProgress = Object.values(
    auditHistory.reduce((groups: Record<string, any>, audit: any) => {
      const key = normalizeAuditUrl(audit.url);

      if (!groups[key]) {
        groups[key] = [];
      }

      if (
        audit.overall_score !== null &&
        audit.overall_score !== undefined &&
        audit.audit_result?.scores
      ) {
        groups[key].push(audit);
      }

      return groups;
    }, {})
  )
    .map((audits: any) => {
      const sorted = audits.sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

      if (sorted.length < 2) return null;

      const latest = sorted[0];
      const previous = sorted[1];

      const categories = [
        { key: "performance", label: "Performance" },
        { key: "accessibility", label: "Accessibilité" },
        { key: "bestPractices", label: "Bonnes pratiques" },
        { key: "seo", label: "SEO" },
      ];

            return {
        url: latest.url,

        history: sorted.slice(0, 5).reverse().map((audit: any) => ({
          date: new Date(audit.created_at).toLocaleDateString(
            language === "fr" ? "fr-FR" : "en-US"
          ),
          score: Number(audit.overall_score),
          performance: audit.audit_result.scores?.performance ?? null,
          accessibility: audit.audit_result.scores?.accessibility ?? null,
          bestPractices: audit.audit_result.scores?.bestPractices ?? null,
          seo: audit.audit_result.scores?.seo ?? null,
        })),

        previousScore: Number(previous.overall_score),
        latestScore: Number(latest.overall_score),
        difference:
          Number(latest.overall_score) -
          Number(previous.overall_score),
        categories: categories.map((category) => ({
          ...category,
          previous:
            previous.audit_result.scores?.[category.key] ?? null,
          latest:
            latest.audit_result.scores?.[category.key] ?? null,
        })),
      };
    })
    .filter(Boolean);
    
  const validAuditScores = auditHistory
    .filter((audit) =>
      audit.overall_score !== null &&
      audit.overall_score !== undefined &&
      Number.isFinite(Number(audit.overall_score))
    )
    .map((audit) => Number(audit.overall_score));

  const averageAuditScore = validAuditScores.length
    ? Math.round(validAuditScores.reduce((sum, score) => sum + score, 0) / validAuditScores.length)
    : null;

  const excellentAuditCount = validAuditScores.filter((score) => score >= 90).length;

  const auditsLast7Days = sevenDaysAgo
  ? auditHistory.filter(
      (audit) => new Date(audit.created_at) >= sevenDaysAgo
    ).length
  : 0;

  async function openAuditReport(auditId: string) {
  const { data, error } = await supabase
    .from("audits")
    .select("audit_result")
    .eq("id", auditId)
    .single();

  if (error || !data?.audit_result) {
    console.error("Erreur de récupération du rapport :", error);
    setMessage(
      language === "fr"
        ? "Impossible de récupérer ce rapport."
        : "Unable to retrieve this report."
    );
    return;
  }

  setResult(data.audit_result);
setMessage("");

setTimeout(() => {
  reportRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}, 100);
}

  
async function rerunAudit(auditUrl: string) {
  setUrl(auditUrl);
  setMessage("");

  setTimeout(() => {
    handleAudit();
  }, 100);
}
async function downloadAuditPdf(auditId: string) {
  if (pdfLoadingId) return;

  setPdfLoadingId(auditId);

  try {
    const { data, error } = await supabase
      .from("audits")
      .select("audit_result")
      .eq("id", auditId)
      .single();

    if (error || !data?.audit_result) {
      setMessage(
        language === "fr"
          ? "Impossible de récupérer ce rapport."
          : "Unable to retrieve this report."
      );
      return;
    }

    setResult(data.audit_result);
    setMessage("");

    setTimeout(() => {
      reportRef.current?.scrollIntoView({
        behavior: "auto",
        block: "start",
      });

      setTimeout(() => {
        window.print();
        setPdfLoadingId(null);
      }, 500);
    }, 100);
  } catch (error) {
    console.error("Erreur export PDF :", error);
    setMessage(
      language === "fr"
        ? "Une erreur est survenue lors de la préparation du PDF."
        : "An error occurred while preparing the PDF."
    );
    setPdfLoadingId(null);
  }
}

async function deleteAudit(auditId: string) {
  const confirmed = window.confirm(
    language === "fr"
      ? "Voulez-vous vraiment supprimer ce rapport ? Cette action est irréversible."
      : "Are you sure you want to delete this report? This action cannot be undone."
  );

  if (!confirmed) return;

  let { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    const { data: refreshData, error: refreshError } =
      await supabase.auth.refreshSession();

    if (refreshError || !refreshData.user) {
      setMessage(
        language === "fr"
          ? "Votre session a expiré. Veuillez vous reconnecter."
          : "Your session has expired. Please sign in again."
      );
      return;
    }

    user = refreshData.user;
  }

  const { error } = await supabase
    .from("audits")
    .delete()
    .eq("id", auditId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Erreur de suppression du rapport :", error);
    setMessage(
      language === "fr"
        ? "Impossible de supprimer ce rapport. Veuillez réessayer."
        : "Unable to delete this report. Please try again."
    );
    return;
  }

  setAuditHistory((previous) =>
    previous.filter((audit) => audit.id !== auditId)
  );

  setMessage(
    language === "fr"
      ? "Rapport supprimé avec succès."
      : "Report deleted successfully."
  );
}

  async function handleAudit() {
    if (!url.trim()) {
      setMessage("Veuillez saisir une adresse de site web.");
      return;
    }

    setLoading(true);
    setMessage("");
    setResult(null);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  url: /^https?:\/\//i.test(url.trim())
    ? url.trim()
    : `https://${url.trim()}`,
  language,
}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Impossible d'effectuer l'audit.");
      }

    setResult(data);
setAiLoading(false);
setAiAnalysis("");
setAiError("");

const {
  data: { user },
  error: userError,
} = await supabase.auth.getUser();

if (userError || !user) {
  throw new Error("Session expirée. Veuillez vous reconnecter.");
}

const auditDiagnosis = buildDiagnosis(data, language);

const { error: saveError } = await supabase
  .from("audits")
  .insert({
    user_id: user.id,
    url: data.url || url,
    final_url: data.finalUrl ?? null,
    performance: data.scores?.performance ?? null,
    accessibility: data.scores?.accessibility ?? null,
    best_practices: data.scores?.bestPractices ?? null,
    seo: data.scores?.seo ?? null,
    overall_score: data.blockedPage
      ? null
      : auditDiagnosis.overallScore,
    audit_result: data,
  });

if (saveError) {
  console.error("Erreur d'enregistrement :", saveError);
  setMessage("Audit réalisé, mais impossible d'enregistrer l'historique.");

} else {
  const { data: history, error: historyError } = await supabase
    .from("audits")
    .select("id, url, overall_score, created_at, audit_result")
    .order("created_at", { ascending: false })
    .limit(50);

  if (historyError) {
    console.error("Erreur de rechargement de l'historique :", historyError);
    setMessage(
      "Audit enregistré, mais impossible d'actualiser l'historique."
    );
  } else {
    setAuditHistory(history ?? []);
setHistoryPage(1);
setMessage("Audit terminé et enregistré avec succès !");
  }
}
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "â€”"
      );
    } finally {
      setLoading(false);
    }
  }
  // AUDITLY - Lancer l'analyse concurrentielle
  async function handleCompare() {
    const validCompetitors = competitorUrls
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (!url.trim()) {
      setCompareMessage(
        language === "fr"
          ? "Veuillez saisir l'adresse de votre site."
          : "Please enter your website URL."
      );
      return;
    }

    if (validCompetitors.length < 1 || validCompetitors.length > 3) {
      setCompareMessage(
        language === "fr"
          ? "Ajoutez entre 1 et 3 concurrents."
          : "Add between 1 and 3 competitors."
      );
      return;
    }

    setCompareLoading(true);
    setCompareMessage("");
    setCompareResults([]);

    try {
      const response = await fetch("/api/compare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url,
          competitors: validCompetitors,
          language,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            (language === "fr"
              ? "Impossible de comparer les sites."
              : "Unable to compare websites.")
        );
      }

      setCompareResults(data.results ?? []);

      setCompareMessage(
        language === "fr"
          ? "Analyse concurrentielle terminée."
          : "Competitive analysis completed."
      );
    } catch (error) {
      setCompareMessage(
        error instanceof Error
          ? error.message
          : language === "fr"
            ? "Une erreur est survenue."
            : "An error occurred."
      );
    } finally {
      setCompareLoading(false);
    }
  }
  return (

    <div className="min-h-screen bg-[#f6f8fc] text-slate-900">
      <div className="flex min-h-screen">
  {menuOpen && (
    <button
      type="button"
      aria-label={t.closeMenu}
      onClick={() => setMenuOpen(false)}
      className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
    />
  )}

  <aside
          className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-200 bg-white p-6 transition-transform lg:static lg:translate-x-0 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-12 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-blue-600">
                AUDITLY
              </h1>
              <p className="text-xs text-slate-400">
                Website Audit Platform
              </p>
            </div>
            <button
              className="lg:hidden"
              onClick={() => setMenuOpen(false)}
              aria-label={t.closeMenu}
            >
              <X size={22} />
            </button>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t.mainMenu}
          </p>

          <nav className="space-y-2">
  <a
    href="#dashboard"
    onClick={() => setMenuOpen(false)}
    className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 font-semibold text-blue-600"
  >
    <LayoutDashboard size={19} />
    {t.dashboard}
  </a>

  <a
    href="#audits"
    onClick={() => setMenuOpen(false)}
    className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
  >
    <Globe size={19} />
    {t.sites}
  </a>

  <a
    href="#audits"
    onClick={() => setMenuOpen(false)}
    className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
  >
    <History size={19} />
    {t.history}
  </a>

  <a
    href="#scheduled-audits"
    onClick={() => setMenuOpen(false)}
    className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
  >
    <CalendarClock size={19} />
    {t.scheduledAudits}
  </a>

</nav>

<p className="mb-4 mt-10 text-xs font-semibold uppercase tracking-wider text-slate-400">
  {t.preferences}
</p>

<a
  href="/settings"
  onClick={() => setMenuOpen(false)}
  className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
>
  <Settings size={19} />
  {t.settings}
</a>

<a
  href="/profile"
  onClick={() => setMenuOpen(false)}
  className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
>
  <UserRound size={19} />
  {t.profile}
</a>
          

          <div className="mt-16 rounded-2xl bg-blue-50 p-4">
            <p className="font-semibold text-blue-900">
              {t.developSite}
            </p>
            <p className="mt-2 text-sm text-blue-700">
              {t.improvePoints}
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-10">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden"
                onClick={() => setMenuOpen(true)}
                aria-label={t.openMenu}
              >
                <Menu size={23} />
              </button>
              <div>
                <p className="text-sm text-slate-400">{t.workspace}</p>
                <p className="font-semibold">{t.myDashboard}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value as Language)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none"
                aria-label={t.chooseLanguage}
    >
      <option value="fr">FR</option>
    <option value="en">EN</option>
  </select>
              <button
                aria-label={t.notifications}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <Bell size={20} />
              </button>
              <button
                onClick={() => window.location.href = "/profile"}
                className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition"
              >
                {t.profile}
              </button>
              <button
                onClick={handleSignOut}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                {t.logout}
              </button>

<div className="flex items-center gap-3">
  <span className="hidden text-sm font-medium text-slate-600 md:block">
    {userFullName || userEmail}
  </span>

  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
    {(userFullName || userEmail).charAt(0).toUpperCase() || "A"}
  </div>
</div>
            </div>
          </header>

          <div id="dashboard" className="mx-auto max-w-7xl p-5 md:p-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold md:text-3xl">
                {t.welcome}
                </h2>
                <p className="mt-2 text-slate-500">
                  {t.introText}
                </p>
              </div>
            </div>

            <section className="mb-8 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white md:p-8">
              <div className="max-w-2xl">
                <p className="mb-2 text-sm font-medium text-blue-100">
                  WEBSITE AUDIT & GROWTH PLATFORM
                </p>
                <h3 className="text-2xl font-bold md:text-3xl">
                  {t.heroTitle}
                </h3>
                <p className="mt-3 text-sm leading-6 text-blue-100">
                  {t.heroDescription}</p>

                <div className="mt-6 flex flex-col gap-3 rounded-xl bg-white p-2 sm:flex-row">
                  <div className="flex flex-1 items-center gap-2 px-3">
                    <Search size={19} className="text-slate-400" />
                    <input
                      type="text"
                      value={url}
                      onChange={(event) => setUrl(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") handleAudit();
                      }}
                      placeholder={language === "fr" ? "https://www.votresite.com" : "https://www.yourwebsite.com"}
                      className="w-full min-w-0 py-2 text-sm text-slate-800 outline-none"
                    />
                  </div>
                  <button
                    onClick={handleAudit}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
>
                    <Plus size={18} />
                    {loading ? (t.auditInProgress)
                    : t.runAudit}
                  </button>
                </div>

                {message && (
                  <p className="mt-3 rounded-lg bg-white/15 p-3 text-sm">
                    {message}
                  </p>
                )}
              </div>
            </section>

            <div className="auditly-print" ref={reportRef}>
{result && (
  <section className="auditly-cover mb-8 flex min-h-[700px] flex-col justify-between overflow-hidden rounded-2xl bg-slate-950 p-10 text-white shadow-xl">
    <div>
      <p className="text-3xl font-extrabold tracking-widest">
        AUDITLY<span className="text-blue-400">.</span>
      </p>
      <div className="mt-3 h-1 w-20 rounded-full bg-blue-500"></div>
    </div>

    <div className="py-16">
      <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-blue-400">
        {language === "fr" ? "Rapport d'audit de site web" : "Website audit report"}
      </p>

      <h1 className="max-w-2xl text-5xl font-extrabold leading-tight">
        {language === "fr" ? "Analyse complète de votre site web" : "Complete website analysis"}
      </h1>

      <p className="mt-6 break-all text-lg text-slate-300">
        {result.url}
      </p>

      <div className="mt-12 rounded-2xl border border-white/15 bg-white/5 p-6">
        <p className="text-sm text-slate-400">
          {language === "fr" ? "Score global" : "Overall score"}
        </p>

        <p className="mt-2 text-6xl font-bold text-blue-400">
          {result.blockedPage || diagnosis?.overallScore === null
            ? "N/D"
            : `${diagnosis?.overallScore ?? "N/D"}/100`}
        </p>
      </div>
    </div>

    <div className="flex flex-wrap justify-between gap-4 border-t border-white/15 pt-6 text-sm text-slate-400">
      <p>
        {language === "fr" ? "Date du rapport : " : "Report date: "}
        {new Date().toLocaleDateString(language === "fr" ? "fr-FR" : "en-US")}
      </p>
      <p>AUDITLY — Digital Website Analysis</p>
    </div>
  </section>
)}
{result && diagnosis && !result.blockedPage && (
  <section className="hidden print:block mb-8 rounded-2xl border border-slate-200 bg-white p-8">
    <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
      AUDITLY — EXECUTIVE SUMMARY
    </p>

    <h2 className="mt-3 text-2xl font-bold text-slate-900">
      {language === "fr" ? "Synthèse exécutive" : "Executive Summary"}
    </h2>

    <div className="mt-6 rounded-xl bg-slate-50 p-5">
      <p className="text-sm font-medium text-slate-500">
        {language === "fr" ? "Score global du site" : "Overall website score"}
      </p>
      <p className="mt-2 text-5xl font-bold text-slate-900">
        {diagnosis.overallScore ?? "N/D"}
        <span className="text-xl text-slate-400">/100</span>
      </p>
      <p className="mt-3 text-sm text-slate-700">
        {diagnosis.summary}
      </p>
    </div>

    <div className="mt-6 grid grid-cols-2 gap-5">
      <div className="rounded-xl border border-green-200 p-4">
        <h3 className="mb-3 font-bold text-green-700">
          {language === "fr" ? "Points forts" : "Strengths"}
        </h3>
        {diagnosis.strengths.length > 0 ? (
          diagnosis.strengths.slice(0, 3).map((item, index) => (
            <p key={index} className="mb-2 text-sm text-slate-700">
              ✓ {item}
            </p>
          ))
        ) : (
          <p className="text-sm text-slate-500">
  {language === "fr" ? "Aucun point fort identifié." : "No strengths identified."}
</p>
        )}
      </div>

      <div className="rounded-xl border border-orange-200 p-4">
        <h3 className="mb-3 font-bold text-orange-700">
          {language === "fr" ? "Points à améliorer" : "Areas to improve"}
        </h3>
        {diagnosis.issues.length > 0 ? (
          diagnosis.issues.slice(0, 3).map((item, index) => (
            <p key={index} className="mb-2 text-sm text-slate-700">
              • {item}
            </p>
          ))
        ) : (
        <p className="text-sm text-slate-500">
  {language === "fr" ? "Aucun problème détecté." : "No issues detected."}
</p>
        )}
      </div>
    </div>

    <div className="mt-6 border-t border-slate-200 pt-5">
      <h3 className="font-bold text-slate-900">
        {language === "fr" ? "Conclusion" : "Conclusion"}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        {diagnosis.overallScore === null
          ? (language === "fr" ? "Le score global n'est pas disponible." : "The overall score is unavailable.")
          : diagnosis.overallScore >= 90
            ? (language === "fr" ? "Le site présente un excellent niveau global. Il convient de maintenir ses performances et de poursuivre les optimisations." : "The website demonstrates excellent overall quality. Maintain its performance and continue optimizing.")
            : diagnosis.overallScore >= 80
              ? (language === "fr" ? "Le site présente une bonne base. Quelques optimisations ciblées permettront d'améliorer davantage son efficacité." : "The website has a good foundation. Targeted improvements can further increase its effectiveness.")
              : diagnosis.overallScore >= 50
                ? (language === "fr" ? "Plusieurs améliorations sont nécessaires. Il est recommandé de traiter les problèmes prioritaires avant les optimisations secondaires." : "Several improvements are needed. Address priority issues before secondary optimizations.")
                : (language === "fr" ? "Le site nécessite des améliorations importantes. Un plan d'action structuré est recommandé." : "The website requires significant improvements. A structured action plan is recommended.")}
      </p>
    </div>
  </section>
)}

              {result && (
                <div className="no-print mb-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    {language === "fr" ? "Télécharger en PDF" : "Download PDF"}
                  </button>
                </div>
              )}

            <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <div
                    key={metric.key}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-500">
                        {language === "fr" ? metric.titleFr : metric.titleEn}
                      </span>

                      <div
                        className="rounded-xl p-2"
                        style={{ backgroundColor: `${metric.color}15` }}
                      >
                        <Icon size={21} color={metric.color} />
                      </div>
                    </div>

                    <div className="flex items-end justify-between">
                      <p className="text-3xl font-bold">
                        {result
                        ? (result.blockedPage ? t.unreliable : result.scores[metric.key] ?? "N/D")
                         : "-"}
                      </p>
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      {result ? t.realResult : t.waitingAudit}
                    </p>
                  </div>
                );
              })}
            </section>

            <section className="no-print mb-8">
              <h3 className="mb-4 text-lg font-bold text-slate-800">
                {language === "fr" ? "Statistiques de vos audits récents" : "Recent audit statistics"}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">{language === "fr" ? "Total des audits" : "Total audits"}</p>
                  <p className="mt-3 text-3xl font-bold text-slate-800">{historyLoading ? "..." : auditHistory.length}</p>
                  <p className="mt-2 text-xs text-slate-500">{language === "fr" ? "Rapports chargés" : "Reports loaded"}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">{language === "fr" ? "Score moyen" : "Average score"}</p>
                  <p className="mt-3 text-3xl font-bold text-slate-800">{historyLoading ? "..." : averageAuditScore === null ? "—" : `${averageAuditScore}/100`}</p>
                  <p className="mt-2 text-xs text-slate-500">{language === "fr" ? "Sur les scores disponibles" : "Across available scores"}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">{language === "fr" ? "Excellents scores" : "Excellent scores"}</p>
                  <p className="mt-3 text-3xl font-bold text-slate-800">{historyLoading ? "..." : excellentAuditCount}</p>
                  <p className="mt-2 text-xs text-slate-500">{language === "fr" ? "Rapports à 90/100 ou plus" : "Reports scoring 90/100 or higher"}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">{language === "fr" ? "Activité récente" : "Recent activity"}</p>
                  <p className="mt-3 text-3xl font-bold text-slate-800">{historyLoading ? "..." : auditsLast7Days}</p>
                  <p className="mt-2 text-xs text-slate-500">{language === "fr" ? "Audits des 7 derniers jours" : "Audits in the last 7 days"}</p>
                </div>
              </div>
            </section>

                          <section className="no-print mb-8">
              <h3 className="mb-4 text-lg font-bold text-slate-800">
                {language === "fr"
                  ? "Progression de vos sites web"
                  : "Website progress tracking"}
              </h3>

              {siteProgress.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                  {language === "fr"
                    ? "Aucune comparaison disponible. Effectuez au moins deux audits du même site pour suivre sa progression."
                    : "No comparison available. Run at least two audits of the same website to track its progress."}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {siteProgress.map((site: any) => (
                    <div
                      key={normalizeAuditUrl(site.url)}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <p className="break-all font-semibold text-slate-800">
                        {site.url}
                      </p>
                    


                      <div className="mt-5 rounded-xl bg-slate-50 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-700">
                          {language === "fr"
                            ? "Évolution du score global"
                            : "Overall score evolution"}
                        </h4>

                        <svg
                          viewBox="0 0 600 220"
                          className="h-auto w-full"
                          role="img"
                          aria-label={
                            language === "fr"
                              ? "Graphique de progression du score"
                              : "Score progress chart"
                          }
                        >
                          {[0, 50, 100].map((value) => {
                            const y = 150 - value * 1.2;

                            return (
                              <g key={value}>
                                <line
                                  x1="35"
                                  y1={y}
                                  x2="570"
                                  y2={y}
                                  stroke="#cbd5e1"
                                  strokeDasharray="4 4"
                                />
                                <text
                                  x="25"
                                  y={y + 4}
                                  textAnchor="end"
                                  fontSize="11"
                                  fill="#64748b"
                                >
                                  {value}
                                </text>
                              </g>
                            );
                          })}

                         <path
  d={site.history
    .map((item: any, index: number) => {
      const x =
        35 +
        (index * 535) /
          Math.max(site.history.length - 1, 1);
      const y = 150 - item.score * 1.2;

      if (index === 0) {
        return `M ${x} ${y}`;
      }

      const previous = site.history[index - 1];
      const previousX =
        35 +
        ((index - 1) * 535) /
          Math.max(site.history.length - 1, 1);
      const previousY = 150 - previous.score * 1.2;

      const middleX = (previousX + x) / 2;

      return `Q ${middleX} ${previousY} ${x} ${y}`;
    })
    .join(" ")}
  fill="none"
  stroke="#2563eb"
  strokeWidth="3"
  strokeLinecap="round"
  strokeLinejoin="round"
/>

                          {site.history.map((item: any, index: number) => {
                            const x =
                              35 +
                              (index * 535) /
                                Math.max(site.history.length - 1, 1);
                            const y = 150 - item.score * 1.2;

                            return (
                              <g key={`${item.date}-${index}`}>
                                <circle
                                  cx={x}
                                  cy={y}
                                  r="5"
                                  fill="#2563eb"
                                />
                                <text
                                  x={x}
                                  y={y - 12}
                                  textAnchor="middle"
                                  fontSize="12"
                                  fontWeight="bold"
                                  fill="#1e293b"
                                >
                                  {item.score}
                                </text>
                                <text
                                  x={x}
                                  y="178"
                                  textAnchor="middle"
                                  fontSize="10"
                                  fill="#64748b"
                                >
                                  {item.date}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <div>
                          <p className="text-xs text-slate-500">
                            {language === "fr" ? "Ancien score" : "Previous score"}
                          </p>
                          <p className="text-2xl font-bold text-slate-500">
                            {site.previousScore}/100
                          </p>
                        </div>

                        <span className="text-xl text-slate-400">→</span>

                        <div>
                          <p className="text-xs text-slate-500">
                            {language === "fr" ? "Nouveau score" : "Latest score"}
                          </p>
                          <p className="text-2xl font-bold text-slate-800">
                            {site.latestScore}/100
                          </p>
                        </div>

                        <div className={`rounded-lg px-3 py-2 text-sm font-bold ${
                          site.difference > 0
                            ? "bg-green-50 text-green-700"
                            : site.difference < 0
                              ? "bg-red-50 text-red-700"
                              : "bg-slate-100 text-slate-600"
                        }`}>
                          {site.difference > 0 ? "+" : ""}
                          {site.difference} {language === "fr" ? "points" : "points"}
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {site.categories.map((category: any) => {
                          const available =
                            category.previous !== null &&
                            category.previous !== undefined &&
                            category.latest !== null &&
                            category.latest !== undefined;

                          const difference = available
                          ? Number(category.latest) - Number(category.previous)
                         : 0;
                          return (
                            <div
                              key={category.key}
                              className="rounded-xl bg-slate-50 p-4"
                            >
                              <p className="text-sm font-medium text-slate-500">
                                {language === "fr"
                                  ? category.label
                                  : category.key === "bestPractices"
                                    ? "Best Practices"
                                    : category.key === "accessibility"
                                      ? "Accessibility"
                                      : category.label}
                              </p>

                              {available ? (
                                <>
                                  <p className="mt-2 text-lg font-bold text-slate-800">
                                    {category.previous} → {category.latest}
                                  </p>
                                  <p className={`mt-1 text-sm font-semibold ${
                                    difference > 0
                                      ? "text-green-600"
                                      : difference < 0
                                        ? "text-red-600"
                                        : "text-slate-500"
                                  }`}>
                                    {difference > 0 ? "+" : ""}
                                    {difference} {language === "fr" ? "points" : "points"}
                                  </p>
                                </>
                              ) : (
                                <p className="mt-2 text-sm text-slate-500">
                                  {language === "fr" ? "Données indisponibles" : "Data unavailable"}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
                       {result && (
              <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">
                   {t.auditReport}
                </h3>

                                <p className="mt-2 text-sm text-slate-500 break-all">
                  URL saisie : {result.url}
                </p>

                {result.redirected && (
                  <div className="mt-2 rounded-lg bg-blue-50 p-3">
                    <p className="text-sm font-semibold text-blue-800">
                      {t.detectedRedirect}
                    </p>
                    <p className="mt-1 text-sm text-blue-700 break-all">
                      {t.finalUrl} {result.finalUrl}
                    </p>
                  </div>
                )}

                {result?.blockedPage && (
                  <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-800">
                      {t.verificationDetected}
                    </p>
                    <p className="mt-1 text-sm text-amber-700">
                      {t.verificationDescription}</p>
                  </div>
                )}
                <p className="mt-1 text-sm text-slate-500">
                  {t.device}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {Object.entries(result.metrics).map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-xl bg-slate-50 p-4"
                    >
                    <p className="text-sm text-slate-500">
  {key === "firstContentfulPaint"
    ? language === "fr" ? "Premier affichage du contenu (FCP)" : "First Contentful Paint (FCP)"
    : key === "largestContentfulPaint"
      ? language === "fr" ? "Affichage du plus grand élément (LCP)" : "Largest Contentful Paint (LCP)"
      : key === "cumulativeLayoutShift"
        ? language === "fr" ? "Décalage cumulatif de mise en page (CLS)" : "Cumulative Layout Shift (CLS)"
        : key === "speedIndex"
          ? language === "fr" ? "Indice de vitesse d'affichage" : "Speed Index"
          : key === "interactive"
            ? language === "fr" ? "Délai avant interactivité (TTI)" : "Time to Interactive (TTI)"
            : key === "totalBlockingTime"
              ? language === "fr" ? "Temps total de blocage (TBT)" : "Total Blocking Time (TBT)"
              : key === "maxPotentialFid"
                ? language === "fr" ? "Délai maximal potentiel avant la première interaction (Max Potential FID)" : "Max Potential First Input Delay (Max Potential FID)"
                : key}
</p>
                      <p className="mt-2 font-bold">
                        {String(value ?? t.notAvailable)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

                      {diagnosis && !result?.blockedPage && (
              <section className="mb-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                    AUDITLY SMART DIAGNOSIS
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                      {t.diagnosis}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {t.diagnosisDescription}</p>
                </div>

                <div className="mb-6 rounded-xl bg-slate-50 p-5">
                 <p className="text-sm text-slate-500">
  {language === "fr" ? "Score global" : "Overall score"}
</p>
                  <p className="mt-2 text-sm text-slate-600">
                    {diagnosis.summary}
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-xl border border-green-100 p-4">
                    <h4 className="mb-3 font-bold text-green-700">
                      {t.strengths}
                    </h4>

                    {diagnosis.strengths.length > 0 ? (
                      diagnosis.strengths.map((item, index) => (
                        <p key={index} className="mb-2 text-sm text-slate-600">
                          &#10003; {item}
                        </p>
                      ))
                    ) : (
                <p className="text-sm text-slate-500">
  {language === "fr" ? "Aucun point fort identifié." : "No strengths identified."}
</p>
                    )}
                  </div>

                  <div className="rounded-xl border border-orange-100 p-4">
                    <h4 className="mb-3 font-bold text-orange-700">
                      {t.improvements}
                    </h4>

                    {diagnosis.issues.length > 0 ? (
                      diagnosis.issues.map((item, index) => (
                        <p key={index} className="mb-2 text-sm text-slate-600">
                          &#8226; {item}
                        </p>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
  {language === "fr" ? "Aucun axe d'amélioration détecté." : "No improvement areas detected."}
</p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="mb-4 font-bold text-slate-900">
                    {t.recommendations}
                  </h4>

                  {diagnosis.recommendations.length > 0 ? (
                    <div className="space-y-3">
                      {diagnosis.recommendations.map((item: any, index: number) => (
                        <div
                          key={index}
                          className="rounded-xl border border-slate-100 p-4"
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-slate-800">
                              {item.title}
                            </p>
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                              {t.priorityLabel} {item.priority}
                            </span>
                          </div>
                          <p className="text-sm leading-6 text-slate-500">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-green-700">
                      {t.noPriorityRecommendations}
                    </p>
                  )}
                </div>
              </section>
            )}

            {diagnosis && !result?.blockedPage && (
              <section className="mt-8 rounded-2xl border border-blue-200 bg-blue-50/40 p-5 md:p-7">
                <div className="mb-6">
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {language === "fr" ? "Plan d'action prioritaire" : "Priority action plan"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {language === "fr"
                      ? "Les actions ci-dessous sont classées selon les priorités détectées pendant l'audit."
                      : "The actions below are classified according to the priorities detected during the audit."}
                  </p>
                </div>

                {diagnosis.recommendations.length > 0 ? (
                  <div className="space-y-5">
                    {[
                      {
                        priority: language === "fr" ? "Haute" : "High",
                        label: language === "fr" ? "Priorité haute" : "High priority",
                        color: "border-red-200 bg-red-50 text-red-800",
                      },
                      {
                        priority: language === "fr" ? "Moyenne" : "Medium",
                        label: language === "fr" ? "Priorité moyenne" : "Medium priority",
                        color: "border-orange-200 bg-orange-50 text-orange-800",
                      },
                      {
                        priority: language === "fr" ? "Basse" : "Low",
                        label: language === "fr" ? "Priorité basse" : "Low priority",
                        color: "border-green-200 bg-green-50 text-green-800",
                      },
                    ].map((group) => {
                      const items = diagnosis.recommendations.filter(
                        (item: any) => item.priority === group.priority
                      );

                      if (items.length === 0) return null;

                      return (
                        <div
                          key={group.priority}
                          className="rounded-xl border border-slate-200 bg-white p-4"
                        >
                          <div className="auditly-priority-header mb-3 flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-bold text-slate-800">
                              {group.label}
                            </h4>
                            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${group.color}`}>
                              {items.length} {language === "fr"
                              ? items.length === 1 ? "recommandation" : "recommandations"
                               : items.length === 1 ? "recommendation" : "recommendations"}
                            </span>
                          </div>

                          <div className="space-y-3">
                            {items.map((item: any, index: number) => (
                              <div
                                key={index}
                                className="auditly-recommendation border-l-2 border-blue-300 pl-4"
                              >
                                                                <p className="font-semibold text-slate-800">
                                  {item.title}
                                </p>
                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                  {item.detail}
                                </p>
                                <div className="mt-3 rounded-lg bg-blue-50 p-3">
                                  <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
                                    {language === "fr" ? "Bénéfice attendu" : "Expected benefit"}
                                  </p>
                                  <p className="mt-1 text-sm leading-6 text-blue-900">
                                    {item.benefit}
                                  </p>
                                </div>

                                                                {(item.overallSavingsMs > 0 || item.overallSavingsBytes > 0) && (
                                  <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                                      {language === "fr" ? "Gain potentiel estimé par Lighthouse" : "Estimated potential savings by Lighthouse"}
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-3 text-sm font-semibold text-emerald-900">
                                      {item.overallSavingsMs > 0 && (
                                        <span>
                                          {language === "fr" ? "Temps :" : "Time:"}{" "}
                                          {item.overallSavingsMs >= 1000
                                            ? `${(item.overallSavingsMs / 1000).toFixed(1)} s`
                                            : `${Math.round(item.overallSavingsMs)} ms`}
                                        </span>
                                      )}
                                      {item.overallSavingsBytes > 0 && (
                                        <span>
                                          {language === "fr" ? "Poids :" : "Size:"}{" "}
                                          {item.overallSavingsBytes >= 1048576
                                            ? `${(item.overallSavingsBytes / 1048576).toFixed(2)} MB`
                                            : `${(item.overallSavingsBytes / 1024).toFixed(0)} KB`}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                <div className="mt-2 flex items-center gap-2 text-sm">
                                  <span className="font-semibold text-slate-700">
                                    {language === "fr" ? "Effort estimé :" : "Estimated effort:"}
                                  </span>
                                  <span className="ml-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                                    {language === "fr"
                                      ? item.effort === "high" ? "Élevé" : item.effort === "medium" ? "Moyen" : "Faible"
                                      : item.effort === "high" ? "High" : item.effort === "medium" ? "Medium" : "Low"}
                                  </span>
                                </div>
                                <div className="mt-2 flex items-center gap-2 text-sm">
                                  <span className="font-semibold text-slate-700">
                                    {language === "fr" ? "Temps estimé :" : "Estimated time:"}
                                  </span>
                                  <span className="ml-1 rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                                    {language === "fr"
                                      ? item.time === "short" ? "Moins de 2 heures" : item.time === "medium" ? "2 à 8 heures" : "1 à plusieurs jours"
                                      : item.time === "short" ? "Under 2 hours" : item.time === "medium" ? "2 to 8 hours" : "1 to several days"}
                                  </span>
                                </div>
                                {item.steps && item.steps.length > 0 && (
                                  <div className="mt-3 rounded-lg bg-slate-50 p-3">
                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
                                      {language === "fr" ? "Étapes de correction" : "Correction steps"}
                                    </p>
                                    <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
                                      {item.steps.map((step: string, stepIndex: number) => (
                                        <li key={stepIndex}>{step}</li>
                                      ))}
                                    </ol>
                                  </div>
                                )}

                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-green-700">
                    {language === "fr"
                      ? "Aucune action prioritaire détectée. Votre site ne présente pas de recommandation urgente."
                      : "No priority actions detected. Your website has no urgent recommendations."}
                  </p>
                )}
              </section>
            )}
            {/* AUDITLY AI - Diagnostic intelligent */}
            <section className={`mt-8 rounded-2xl border border-violet-200 bg-violet-50/40 p-5 shadow-sm md:p-7 ${aiError || !aiAnalysis ? "no-print" : ""}`}>
              <div className="mb-5">
                <h3 className="text-xl font-extrabold text-slate-900">
                  AUDITLY AI — Diagnostic intelligent
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {language === "fr"
                    ? "Une analyse intelligente de votre site basée sur les résultats de l'audit."
                    : "An intelligent analysis of your website based on the audit results."}
                </p>
              </div>

              {aiLoading ? (
                <div className="rounded-xl border border-violet-100 bg-white p-5">
                  <p className="text-sm font-medium text-violet-700">
                    {language === "fr"
                      ? "AUDITLY AI analyse votre site..."
                      : "AUDITLY AI is analyzing your website..."}
                  </p>
                </div>
              ) : aiError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-semibold text-red-700">
                    {language === "fr"
                      ? "Le diagnostic IA n'a pas pu être généré."
                      : "The AI diagnosis could not be generated."}
                  </p>
                  <p className="mt-1 text-sm text-red-600">{aiError}</p>
                </div>
              ) : aiAnalysis ? (
                <div className="rounded-xl border border-violet-100 bg-white p-5">
                  <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {aiAnalysis}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
  {language === "fr" ? "Le diagnostic IA est temporairement désactivé." : "AI diagnosis is temporarily disabled."}
</p>
              )}
            </section>
            </div>
            
            {/* AUDITLY - Analyse concurrentielle */}
            <section
              id="competitor-analysis"
              className="mb-8 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm md:p-7"
            >
              <div className="mb-6">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {language === "fr"
                    ? "Analyse concurrentielle"
                    : "Competitive Analysis"}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {language === "fr"
                    ? "Comparez les performances de votre site avec celles de vos concurrents."
                    : "Compare your website performance with your competitors."}
                </p>
              </div>

              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {language === "fr" ? "Votre site web" : "Your website"}
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://votresite.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="mb-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label className="text-sm font-semibold text-slate-700">
                    {language === "fr"
                      ? "Sites concurrents (1 à 3)"
                      : "Competitor websites (1 to 3)"}
                  </label>
                  <span className="text-xs text-slate-400">
                    {competitorUrls.length}/3
                  </span>
                </div>

                <div className="space-y-3">
                  {competitorUrls.map((competitor, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="url"
                        value={competitor}
                        onChange={(e) =>
                          setCompetitorUrls((previous) =>
                            previous.map((item, i) =>
                              i === index ? e.target.value : item
                            )
                          )
                        }
                        placeholder={
                          language === "fr"
                            ? `Adresse du concurrent ${index + 1}`
                            : `Competitor ${index + 1} URL`
                        }
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                      {competitorUrls.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCompetitorUrls((previous) =>
                              previous.filter((_, i) => i !== index)
                            )
                          }
                          className="rounded-xl border border-red-200 px-4 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {competitorUrls.length < 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      setCompetitorUrls((previous) => [...previous, ""])
                    }
                    className="mt-3 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    + {language === "fr"
                      ? "Ajouter un concurrent"
                      : "Add a competitor"}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleCompare}
                disabled={compareLoading}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
              >
                {compareLoading
                  ? language === "fr"
                    ? "Comparaison en cours..."
                    : "Comparing..."
                  : language === "fr"
                    ? "Comparer les sites"
                    : "Compare websites"}
              </button>

              {compareMessage && (
                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  {compareMessage}
                </p>
              )}

              {compareResults.length > 0 && (
                <div className="mt-8">
                  <h3 className="mb-4 text-lg font-bold text-slate-900">
                    {language === "fr"
                      ? "Résultats de la comparaison"
                      : "Comparison results"}
                  </h3>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="p-4">Site web</th>
                          <th className="p-4">Performance</th>
                          <th className="p-4">Accessibilité</th>
                          <th className="p-4">Bonnes pratiques</th>
                          <th className="p-4">SEO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {compareResults.map((item, index) => (
                          <tr
                            key={item.url || index}
                            className="border-t border-slate-100"
                          >
                            <td className="max-w-[220px] break-all p-4">
                              <p className="font-semibold text-slate-800">
                                {item.role === "main"
                                  ? language === "fr"
                                    ? "Votre site"
                                    : "Your website"
                                  : language === "fr"
                                    ? `Concurrent ${index}`
                                    : `Competitor ${index}`}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {item.url}
                              </p>
                              {!item.success && (
                                <p className="mt-2 text-xs font-medium text-red-600">
                                  {item.error}
                                </p>
                              )}
                            </td>

                            {[
                              "performance",
                              "accessibility",
                              "bestPractices",
                              "seo",
                            ].map((key) => (
                              <td key={key} className="p-4">
                                {item.scores?.[key] != null
                                  ? `${item.scores[key]}/100`
                                  : "—"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    {language === "fr"
                      ? "Scores Lighthouse mesurés sur mobile. Les tirets indiquent une analyse indisponible."
                      : "Lighthouse scores measured on mobile. Dashes indicate unavailable analysis."}
                  </p>
                </div>
              )}
            </section>

            <section
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"
              id="audits"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  {t.recentAudits}
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                      {language === "fr" ? `Total : ${auditHistory.length} rapports` : `Total: ${auditHistory.length} reports`}
                    </span>
                    <span className="ml-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                      {language === "fr" ? `${filteredAuditHistory.length} résultat(s)` : `${filteredAuditHistory.length} result(s)`}
                    </span>
                  </div>
                  {result?.blockedPage && (
                  <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-800">
                      {t.verificationDetected}
                    </p>
                    <p className="mt-1 text-sm text-amber-700">
                      {t.verificationDescription}</p>
                  </div>
                )}
                <p className="mt-1 text-sm text-slate-500">
                    {historyLoading ? t.loadingHistory : auditHistory.length === 0 ? t.noAuditsYet : t.latestReports}
                  </p>
                </div>

                <button className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                  {t.viewAll} <ArrowUpRight size={16} />
                </button>
              </div>

             <div className="mb-5 flex flex-wrap gap-3">
  <input
    type="text"
    value={historySearch}
    onChange={(e) => setHistorySearch(e.target.value)}
    placeholder={
      language === "fr"
        ? "Rechercher un site web..."
        : "Search a website..."
    }
    className="w-full max-w-md rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
  />

  <select
    value={historyPeriod}
    onChange={(e) => setHistoryPeriod(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
  >
    <option value="all">
      {language === "fr" ? "Toutes les dates" : "All dates"}
    </option>
    <option value="today">
      {language === "fr" ? "Aujourd'hui" : "Today"}
    </option>
    <option value="7days">
      {language === "fr" ? "7 derniers jours" : "Last 7 days"}
    </option>
    <option value="30days">
      {language === "fr" ? "30 derniers jours" : "Last 30 days"}
    </option>
  </select>
</div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400">
                      <th className="pb-4 font-medium">{t.websiteColumn}</th>
                      <th className="pb-4 font-medium">{t.dateColumn}</th>
                      <th className="pb-4 font-medium">{t.scoreColumn}</th>
                      <th className="pb-4 font-medium">{t.statusColumn}</th>
                      <th className="pb-4 font-medium">
                        {language === "fr" ? "Action" : "Action"}
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {!historyLoading && filteredAuditHistory.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                          {language === "fr"
                            ? "Aucun rapport ne correspond à votre recherche."
                            : "No reports match your search."}
                        </td>
                      </tr>
                    )}
                    {paginatedAuditHistory.map((audit) => (
                      <tr
                        key={audit.id}
                        className="border-b border-slate-50 last:border-0"
                      >
                        <td className="py-5 font-semibold">
  {audit.url}
</td>
<td className="py-5 text-slate-500">
  {new Date(audit.created_at).toLocaleDateString(language === "fr" ? "fr-FR" : "en-US")}
</td>
<td className="py-5 font-bold">
  {audit.overall_score ?? "-"}/100
</td>
<td className="py-5">
  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
    {t.completedStatus}
  </span>
</td>

<td className="py-5">
  <button
    type="button"
    onClick={() => rerunAudit(audit.url)}
    className="ml-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
  >
    {language === "fr" ? "Relancer" : "Rerun"}
  </button>

  <button
    type="button"
    onClick={() => openAuditReport(audit.id)}
    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
  >
    {language === "fr" ? "Voir le rapport" : "View report"}
  </button>

  <button
  type="button"
  onClick={() => downloadAuditPdf(audit.id)}
  disabled={pdfLoadingId !== null}
  className="ml-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
>
  {pdfLoadingId === audit.id
    ? language === "fr" ? "Préparation..." : "Preparing..."
    : language === "fr" ? "Télécharger PDF" : "Download PDF"}
</button>

  <button
    type="button"
    onClick={() => deleteAudit(audit.id)}
    className="ml-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
  >
    {language === "fr" ? "Supprimer" : "Delete"}
  </button>
</td>

</tr>
                    ))}
                  </tbody>
                </table>

              </div>
              {filteredAuditHistory.length > historyPerPage && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-500">
  {language === "fr" ? "Page " + historyPage + " sur " + totalHistoryPages : "Page " + historyPage + " of " + totalHistoryPages}
</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setHistoryPage((page) => Math.max(1, page - 1))}
                      disabled={historyPage === 1}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {language === "fr" ? "Précédent" : "Previous"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHistoryPage((page) => Math.min(totalHistoryPages, page + 1))}
                      disabled={historyPage === totalHistoryPages}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {language === "fr" ? "Suivant" : "Next"}
                    </button>
                  </div>
                </div>
              )}

            </section>
                          <section
              id="scheduled-audits"
              className="mt-8 scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"
            >
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800">
                  {t.scheduledAudits}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {language === "fr"
                    ? "Automatisez l'analyse de vos sites web à intervalles réguliers."
                    : "Automatically analyze your websites at regular intervals."}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createScheduledAudit();
                }}
                className="grid gap-4 md:grid-cols-3"
              >
                <input
                  type="text"
                  value={scheduledAuditUrl}
                  onChange={(e) => setScheduledAuditUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 md:col-span-1"
                  required
                />

                <select
                  value={scheduledAuditFrequency}
                  onChange={(e) =>
                    setScheduledAuditFrequency(
                      e.target.value as "daily" | "weekly" | "monthly"
                    )
                  }
                  className="rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="daily">
                    {language === "fr" ? "Chaque jour" : "Daily"}
                  </option>
                  <option value="weekly">
                    {language === "fr" ? "Chaque semaine" : "Weekly"}
                  </option>
                  <option value="monthly">
                    {language === "fr" ? "Chaque mois" : "Monthly"}
                  </option>
                </select>

                <button
                  type="submit"
                  disabled={scheduledAuditSaving}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {scheduledAuditSaving
                    ? language === "fr"
                      ? "Programmation..."
                      : "Scheduling..."
                    : language === "fr"
                      ? "Programmer un audit"
                      : "Schedule an audit"}
                </button>
              </form>

              {scheduledAuditMessage && (
                <p className="mt-4 text-sm text-slate-600">
                  {scheduledAuditMessage}
                </p>
              )}
                            <div className="mt-8 border-t border-slate-100 pt-6">
                <h3 className="mb-4 text-sm font-semibold text-slate-800">
                  {language === "fr"
                    ? "Vos audits programmés"
                    : "Your scheduled audits"}
                </h3>

                {scheduledAuditsLoading ? (
                  <p className="text-sm text-slate-500">
                    {language === "fr" ? "Chargement..." : "Loading..."}
                  </p>
                ) : scheduledAudits.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    {language === "fr"
                      ? "Aucun audit programmé pour le moment."
                      : "No scheduled audits yet."}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {scheduledAudits.map((audit) => (
                      <div
                        key={audit.id}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="min-w-0">
                            <p className="break-all text-sm font-semibold text-slate-800">
                              {audit.url}
                            </p>

                            <p className="mt-2 text-xs text-slate-500">
                              {language === "fr" ? "Fréquence : " : "Frequency: "}
                              {audit.frequency === "daily"
                                ? language === "fr" ? "Chaque jour" : "Daily"
                                : audit.frequency === "weekly"
                                  ? language === "fr" ? "Chaque semaine" : "Weekly"
                                  : language === "fr" ? "Chaque mois" : "Monthly"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {language === "fr" ? "Prochaine exécution : " : "Next run: "}
                              {new Date(audit.next_run_at).toLocaleString(
                                language === "fr" ? "fr-FR" : "en-US"
                              )}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {language === "fr" ? "Dernière exécution : " : "Last run: "}
                              {audit.last_run_at
                                ? new Date(audit.last_run_at).toLocaleString(
                                    language === "fr" ? "fr-FR" : "en-US"
                                  )
                                : language === "fr" ? "Jamais" : "Never"}
                            </p>
                          </div>

                                                    <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${
                                audit.is_active
                                  ? "bg-green-50 text-green-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {audit.is_active
                                ? language === "fr" ? "Actif" : "Active"
                                : language === "fr" ? "Inactif" : "Inactive"}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                toggleScheduledAudit(audit.id, audit.is_active)
                              }
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                            >
                              {audit.is_active
                                ? language === "fr" ? "Désactiver" : "Pause"
                                : language === "fr" ? "Activer" : "Activate"}
                                                       </button>

                            <button
                              type="button"
                              onClick={() => deleteScheduledAudit(audit.id)}
                              className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              {language === "fr" ? "Supprimer" : "Delete"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
            <p className="mt-8 text-center text-xs text-slate-400">
              {language === "fr" ? "AUDITLY · Plateforme d'audit et de croissance web" : "AUDITLY · Website Audit & Growth Platform"}
            </p>
          </div>
        </main>
      </div>
    </div>
  );

}






















































