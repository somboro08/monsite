/* ===========================================================
   Georges Somboro Korogone — Portfolio
   script.js — Supabase-driven dynamic portfolio
   =========================================================== */

(function () {
  "use strict";

  // =========================================================
  // 1. SUPABASE SETUP
  // =========================================================
  var supabase = null;
  var supabaseReady = false;

  try {
    if (
      typeof window.supabase !== 'undefined' &&
      typeof SUPABASE_URL !== 'undefined' &&
      SUPABASE_URL !== 'VOTRE_SUPABASE_URL'
    ) {
      supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      supabaseReady = true;
    }
  } catch (e) {
    console.warn('[GSK] Supabase non initialisé :', e);
  }

  // =========================================================
  // 2. ERROR TOAST
  // =========================================================
  var errorToast = document.getElementById('error-toast');
  var errorToastMsg = document.getElementById('error-toast-msg');
  var errorToastClose = document.getElementById('error-toast-close');
  var toastTimer = null;

  function showError(msg) {
    if (!errorToast) return;
    if (errorToastMsg) errorToastMsg.textContent = msg || 'Impossible de charger les données.';
    errorToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideError, 6000);
  }

  function hideError() {
    if (errorToast) errorToast.classList.remove('is-visible');
  }

  if (errorToastClose) {
    errorToastClose.addEventListener('click', hideError);
  }

  // =========================================================
  // 3. STATUS BADGE HELPERS
  // =========================================================
  var STATUS_CLASSES = {
    deployed: 'status-deployed',
    production: 'status-deployed',
    livré: 'status-deployed',
    progress: 'status-progress',
    'en cours': 'status-progress',
    research: 'status-research',
    recherche: 'status-research',
    spécification: 'status-research',
    draft: 'status-research',
  };

  function statusClass(status) {
    if (!status) return 'status-research';
    return STATUS_CLASSES[status.toLowerCase()] || 'status-research';
  }

  function zeroPad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  // =========================================================
  // 4. CARD IMAGE BACKGROUND HTML BUILDER
  // =========================================================
  function buildCardImageBg(imageUrl) {
    if (!imageUrl) return '';
    return (
      '<div class="card-image-bg">' +
        '<img src="' + imageUrl + '" alt="" loading="lazy" onerror="this.parentNode.remove()">' +
        '<div class="card-image-overlay"></div>' +
      '</div>'
    );
  }

  // =========================================================
  // 5. RENDER FUNCTIONS
  // =========================================================

  // Projets affichés (les autres sont masqués)
  var KEEP_RE = [/^fox\b/i, /^diasporaconnect/i, /^(casa)?flex\b/i, /^yonwa/i, /^evalia/i, /^paybubble/i, /^exalab/i, /^eventflow/i];
  function keepProjects(list) {
    return (list || []).filter(function (p) {
      return KEEP_RE.some(function (re) { return re.test(p.name || ''); });
    });
  }

  /* ---------- Projects ---------- */
  function renderProjects(projects) {
    var grid = document.getElementById('projects-grid');
    if (!grid) return;

    if (!projects || !projects.length) {
      grid.innerHTML = '<p style="color:var(--muted);font-family:var(--font-mono);font-size:13px;">Aucun projet trouvé.</p>';
      return;
    }

    var html = '';
    projects.forEach(function (p, i) {
      var isSpan2 = i === 0;
      var stackTags = '';
      if (p.stack && p.stack.length) {
        p.stack.forEach(function (tag) {
          stackTags += '<span class="stack-tag">' + esc(tag) + '</span>';
        });
      }

      var hasImg = !!p.image_url;
      html +=
        '<article class="project-card' + (isSpan2 ? ' span-2' : '') + (hasImg ? '' : ' no-image') + ' reveal">' +
          (hasImg ? buildCardImageBg(p.image_url) : '') +
          '<div class="card-body">' +
            '<div class="project-top">' +
                            '<span class="status-badge ' + statusClass(p.status) + '">' + esc(p.status_label || p.status || 'En cours') + '</span>' +
            '</div>' +
            '<h3 class="project-name">' + esc(p.name) + '</h3>' +
            '<p class="project-desc">' + esc(p.description || '') + '</p>' +
            (stackTags ? '<div class="project-stack">' + stackTags + '</div>' : '') +
          '</div>' +
        '</article>';
    });

    grid.innerHTML = html;
    // Trigger reveal observer on newly injected elements
    grid.querySelectorAll('.reveal').forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Project filter ---------- */
  var currentFilter = 'all';

  function renderProjectFilters(projects) {
    var container = document.getElementById('project-filters');
    if (!container) return;
    var categories = {};
    projects.forEach(function (p) {
      if (p.category) categories[p.category] = true;
    });
    var allCategories = Object.keys(categories).sort();
    var html = '<button class="filter-btn is-active" data-filter="all">Tous</button>';
    allCategories.forEach(function (cat) {
      html += '<button class="filter-btn" data-filter="' + cat + '">' + cat + '</button>';
    });
    container.innerHTML = html;
    container.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        container.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        currentFilter = btn.getAttribute('data-filter');
        var filtered = currentFilter === 'all' ? projects : projects.filter(function (p) { return p.category === currentFilter; });
        renderProjects(filtered);
      });
    });
  }

  /* ---------- Fallback static projects ---------- */
  var STATIC_PROJECTS = [
    { slug: 'bitheque-saas', name: 'Bithèque — Plateforme SaaS', description: 'Plateforme SaaS de lecture et de gestion de livres numériques, avec sidebar collapsible, recherche full-text et fiche livre riche.', status: 'deployed', status_label: 'Livré', stack: ['Flutter', 'Web', 'Design system'], image_url: 'assets/projects/bitheque-saas/', github_url: '#', category: 'Web' },
    { slug: 'bitheque-academique', name: 'Bithèque — Système de gestion (académique)', description: 'Système de gestion de bibliothèque en C avec MySQL et API REST en PHP — rapport de stage LaTeX complet (TikZ, tcolorbox).', status: 'deployed', status_label: 'Rapport', stack: ['C', 'MySQL', 'PHP', 'LaTeX'], image_url: 'assets/projects/bitheque-academique/', github_url: '#', category: 'Académique' },
    { slug: 'fox', name: 'FOX — Plateforme EdTech', description: 'Apprentissage de l\'entrepreneuriat et des métiers tech pour l\'Afrique francophone : contenus par filière, quiz et certificats.', status: 'progress', status_label: 'En cours', stack: ['Supabase', 'EdTech', 'Design system'], image_url: 'assets/projects/fox/', github_url: '#', category: 'EdTech' },
    { slug: 'flowchat', name: 'FlowChat — Communication vocale', description: 'Prototype Flutter pour communication vocale-texte en temps réel, transcription IA, correction et modes de ton adaptatifs.', status: 'deployed', status_label: 'Prototype', stack: ['Flutter', 'IA', 'Temps réel'], image_url: 'assets/projects/flowchat/', github_url: '#', category: 'Mobile' },
    { slug: 'prinfi', name: 'Prinfi — Impression & livraison', description: 'Plateforme Next.js intégrant paiements FedaPay, notifications WhatsApp (Twilio), suivi de commande et cache LRU.', status: 'deployed', status_label: 'Livré', stack: ['Next.js', 'Supabase', 'Twilio', 'FedaPay'], image_url: 'assets/projects/prinfi/', github_url: '#', category: 'Web' },
    { slug: 'mikwabo-trips', name: 'MI KWABO Trips — Tourisme', description: 'Plateforme multi-pages pour la promotion du tourisme béninois : marketplace, tunnel de paiement et dashboards voyageurs/prestataires.', status: 'deployed', status_label: 'Production', stack: ['HTML', 'CSS', 'JavaScript'], image_url: 'assets/projects/mikwabo-trips/', github_url: '#', category: 'Web' },
    { slug: 'diasporaconnect', name: 'DiasporaConnect — Blockchain', description: 'Transfert de fonds pour la diaspora sur Stellar, avec smart contracts Soroban en Rust et portefeuille Freighter.', status: 'progress', status_label: 'Hackathon', stack: ['Stellar', 'Soroban', 'Rust', 'Blockchain'], image_url: 'assets/projects/diasporaconnect/', github_url: '#', category: 'Blockchain' },
    { slug: 'ai-teaching-engine', name: 'AI Dynamic Teaching Engine', description: 'Canvas pédagogique piloté par LLMs (DSL JSON) avec rendu WebGL/WebGPU via PixiJS, Konva.js et Fabric.js.', status: 'research', status_label: 'Recherche', stack: ['PixiJS', 'Konva', 'LLM', 'WebGL'], image_url: 'assets/projects/ai-teaching-engine/', github_url: '#', category: 'IA' },
    { slug: 'ideahub', name: 'IdeaHub — Marketplace d\'idées', description: 'Marketplace mondiale d\'idées B2C/B2B. Analyse des risques et priorisation du module B2B pour le MVP.', status: 'research', status_label: 'Concept', stack: ['Stratégie produit'], image_url: 'assets/projects/ideahub/', github_url: '#', category: 'Web' },
    { slug: 'automatisation-saas', name: 'Plateforme d\'automatisation SaaS', description: 'Documentation technique et diagrammes UML pour plateforme d\'automatisation avec connecteurs Make, WhatsApp, CRM et ERP.', status: 'deployed', status_label: 'Docs', stack: ['FastAPI', 'PostgreSQL', 'UML'], image_url: 'assets/projects/automatisation-saas/', github_url: '#', category: 'Web' },
    { slug: 'dmu-medilink', name: 'DMU / Medilink Bénin', description: 'Dossier Médical Universel — plateforme de centralisation des données patients pour les établissements de santé béninois.', status: 'research', status_label: 'Concept', stack: ['Flutter', 'Supabase', 'HealthTech'], image_url: 'assets/projects/dmu-medilink/', github_url: '#', category: 'HealthTech' },
    { slug: 'yobu', name: 'Yobu — AgriTech', description: 'Plateforme connectant producteurs agricoles aux acheteurs, améliorant la logistique et réduisant les pertes post-récolte.', status: 'progress', status_label: 'En cours', stack: ['Flutter', 'Supabase', 'AgriTech'], image_url: 'assets/projects/yobu/', github_url: '#', category: 'AgriTech' },
    { slug: 'shardoc', name: 'Shardoc — Partage de documents', description: 'Plateforme collaborative de partage de documents pour étudiants et enseignants, avec recherche intelligente et classement par catégories.', status: 'research', status_label: 'Concept', stack: ['Next.js', 'Supabase'], image_url: 'assets/projects/shardoc/', github_url: '#', category: 'EdTech' },
    { slug: 'stages-platform', name: 'Plateforme de gestion des stages', description: 'Plateforme de dépôt de candidatures, téléversement de documents et suivi des dossiers de stage.', status: 'research', status_label: 'Concept', stack: ['Web', 'Base de données'], image_url: 'assets/projects/stages-platform/', github_url: '#', category: 'Web' },
    { slug: 'yonwa', name: 'Yonwa — Tourisme & culture', description: 'Valorisation du patrimoine culturel et touristique béninois : destinations, artisans, guides et événements.', status: 'progress', status_label: 'En cours', stack: ['Flutter', 'Web', 'Tourisme'], image_url: 'assets/projects/yonwa/', github_url: '#', category: 'Web' },
    { slug: 'yorm', name: 'Yorm — Réseau social vocal', description: 'Réseau social de publication vocale pour professionnels ouest-africains, fil vertical TikTok-like, synthèse vocale OpenAI TTS.', status: 'progress', status_label: 'Prototype', stack: ['Flutter', 'Node.js', 'OpenAI', 'TypeScript'], image_url: 'assets/projects/yorm/', github_url: '#', category: 'Mobile' },
    { slug: 'casaflex', name: 'CasaFlex — Logement', description: 'Logement dans les villes secondaires d\'Afrique de l\'Ouest, avec un pilote à Parakou et trois profils : voyageur, hôte et agent.', status: 'progress', status_label: 'Prototype', stack: ['Flutter', 'Paiement mobile'], image_url: 'assets/projects/casaflex/', github_url: '#', category: 'Mobile' },
    { slug: 'suena', name: 'SUEN / SUENA — Examens', description: 'Plateforme de gestion d\'examens multi-tenant offline-first avec chiffrement AES-256-GCM, SQLCipher et signatures HMAC.', status: 'progress', status_label: 'En cours', stack: ['Flutter', 'Electron', 'PostgreSQL', 'Cryptographie'], image_url: 'assets/projects/suena/', github_url: '#', category: 'EdTech' },
    { slug: 'paybubble-sdk', name: 'PayBubble SDK — Paiement', description: 'SDK de paiement en bulle flottante : l\'achat se conclut dans le réseau social, sans redirection.', status: 'research', status_label: 'Prototype', stack: ['Flutter', 'Node.js', 'MTN MoMo', 'React'], image_url: 'assets/projects/paybubble-sdk/', github_url: '#', category: 'FinTech' },
    { slug: 'evalia', name: 'Evalia — Évaluations', description: 'Évaluation numérique des étudiants, sur mobile (Flutter) et sur desktop (Electron).', status: 'research', status_label: 'Concept', stack: ['Flutter', 'Electron', 'Supabase'], image_url: 'assets/projects/evalia/', github_url: '#', category: 'EdTech' },
    { slug: 'exalab', name: 'ExaLab — Préparation examens', description: 'Préparation aux examens assistée par l\'IA (Gemini), avec éditeur LaTeX et chat en streaming.', status: 'progress', status_label: 'En cours', stack: ['Flutter', 'Gemini', 'Supabase', 'IA'], image_url: 'assets/projects/exalab/', github_url: '#', category: 'EdTech' },
    { slug: 'fasthub', name: 'Fasthub — Éditeur LaTeX', description: 'Éditeur LaTeX moderne avec génération PDF, sauvegarde cloud, synchronisation et collaboration.', status: 'research', status_label: 'Concept', stack: ['Web', 'LaTeX', 'Cloud'], image_url: 'assets/projects/fasthub/', github_url: '#', category: 'Web' },
    { slug: 'corsia', name: 'Corsia — Paiement numérique', description: 'Solution de paiement QR Code et mobile money pour résoudre le problème de manque de monnaie dans les commerces.', status: 'research', status_label: 'Concept', stack: ['Flutter', 'Paiement mobile', 'QR'], image_url: 'assets/projects/corsia/', github_url: '#', category: 'FinTech' },
    { slug: 'ai-canvas', name: 'AI Canvas — Structuration d\'idées', description: 'Plateforme intelligente de brainstorming et structuration d\'idées avec assistance IA (Five Whys, mind mapping).', status: 'research', status_label: 'Concept', stack: ['IA', 'Web'], image_url: 'assets/projects/ai-canvas/', github_url: '#', category: 'IA' },
    { slug: 'healthy-voice', name: 'Healthy Voice Solution', description: 'Solution de transmission de remarques patients via QR Codes et WhatsApp avec tableaux de bord pour établissements de santé.', status: 'research', status_label: 'Concept', stack: ['Web', 'WhatsApp', 'HealthTech'], image_url: 'assets/projects/healthy-voice/', github_url: '#', category: 'HealthTech' },
    { slug: 'jachete', name: 'Marketplace "J\'achète"', description: 'Marketplace de valorisation des produits locaux avec vendeurs, catégories, recherche et paiement intégré.', status: 'research', status_label: 'Concept', stack: ['Web', 'E-commerce'], image_url: 'assets/projects/jachete/', github_url: '#', category: 'Web' },
    { slug: 'azaka-du-code', name: 'Azaka du Code — Communauté', description: 'Plateforme communautaire orientée développement logiciel avec quiz, défis, progression et tableaux de bord.', status: 'research', status_label: 'Concept', stack: ['Web', 'Communauté', 'Gamification'], image_url: 'assets/projects/azaka-du-code/', github_url: '#', category: 'Web' },
    { slug: 'ecoben', name: 'ECOBEN — Gestion des déchets', description: 'Projet de gestion intelligente des déchets : collecte, suivi, sensibilisation et optimisation des filières de compostage.', status: 'research', status_label: 'Concept', stack: ['Web', 'Environnement'], image_url: 'assets/projects/ecoben/', github_url: '#', category: 'Web' },
    { slug: 'alibaba-facilitator', name: 'Alibaba Import Facilitator', description: 'Plateforme permettant aux populations d\'Afrique de l\'Ouest de commander sur Alibaba et payer par Mobile Money.', status: 'research', status_label: 'Concept', stack: ['Web', 'E-commerce', 'Paiement mobile'], image_url: 'assets/projects/alibaba-facilitator/', github_url: '#', category: 'Web' },
    { slug: 'creator-portability', name: 'Creator Audience Portability', description: 'Plateforme de portabilité d\'audience pour créateurs francophones WhatsApp-first, intégrant mobile money.', status: 'research', status_label: 'Réflexion', stack: ['Web', 'Paiement mobile'], image_url: 'assets/projects/creator-portability/', github_url: '#', category: 'Web' },
    { slug: 'benin-startup-tracker', name: 'Bénin Startup Tracker', description: 'Base de données JSON de 70+ startups béninoises avec cartographie d\'intégration à l\'écosystème et notations.', status: 'deployed', status_label: 'Livré', stack: ['JSON', 'Data'], image_url: 'assets/projects/benin-startup-tracker/', github_url: '#', category: 'Web' },
    { slug: 'nai-agent', name: 'N-AI — Agent Android', description: 'Agent Python basé sur ADB automatisant les interactions Android (défilement Facebook Lite, traitement Gemini Vision).', status: 'research', status_label: 'Prototype', stack: ['Python', 'ADB', 'Gemini Vision', 'FastAPI'], image_url: 'assets/projects/nai-agent/', github_url: '#', category: 'IA' },
    { slug: 'eventflow-pro', name: 'EventFlow Pro', description: 'Plateforme SaaS de gestion d\'événements en Next.js/TypeScript, timeline d\'agenda récursive et multi-tenant email.', status: 'research', status_label: 'Concept', stack: ['Next.js', 'TypeScript', 'PostgreSQL'], image_url: 'assets/projects/eventflow-pro/', github_url: '#', category: 'Web' },
    { slug: 'identitepro', name: 'IdentitéPro — Vérification', description: 'Application de vérification d\'identité numérique en Flutter/FastAPI avec synchronisation hors-ligne.', status: 'research', status_label: 'Concept', stack: ['Flutter', 'FastAPI', 'Offline-first'], image_url: 'assets/projects/identitepro/', github_url: '#', category: 'Mobile' },
    { slug: 'ceg-atabenou', name: 'CEG Atabenou — Dossier institutionnel', description: 'Dossier complet de création d\'un Collège d\'Enseignement Général à Atabenou, commune de Banikoara.', status: 'deployed', status_label: 'Livré', stack: ['Word', 'Institutionnel'], image_url: 'assets/projects/ceg-atabenou/', github_url: '#', category: 'Institutionnel' },
    { slug: 'ia-risques', name: 'IA pour la gestion des risques', description: 'Recherche sur l\'utilisation de l\'IA pour la détection des inondations, la qualité de l\'eau et l\'analyse des risques environnementaux.', status: 'research', status_label: 'Recherche', stack: ['Python', 'IA', 'Recherche'], image_url: 'assets/projects/ia-risques/', github_url: '#', category: 'Recherche' },
  ];

  /* ---------- Events ---------- */
  function renderEvents(events) {
    var list = document.getElementById('events-list');
    if (!list) return;

    if (!events || !events.length) {
      list.innerHTML = '<p style="color:var(--muted);font-family:var(--font-mono);font-size:13px;">Aucun événement trouvé.</p>';
      return;
    }

    var html = '';
    events.forEach(function (e) {
      html +=
        '<div class="event-row reveal" data-kind="' + esc(e.kind || 'competition') + '">' +
          '<span class="event-marker"></span>' +
          '<div class="event-card">' +
            '<div class="event-main">' +
              '<span class="event-date">' + esc(e.date || '') + '</span>' +
              '<h3 class="event-title">' + esc(e.title) + '</h3>' +
              '<p class="event-desc">' + esc(e.description || '') + '</p>' +
            '</div>' +
            '<span class="event-place">' + esc(e.place || '') + '</span>' +
          '</div>' +
        '</div>';
    });

    list.innerHTML = html;
    list.querySelectorAll('.reveal').forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  var STATIC_EVENTS = [
    { date: 'Juin 2026', title: 'TV5MONDE — Les Nouveaux Boss', description: 'Candidature avec DiasporaConnect, retenu après une analyse comparative de huit projets.', place: 'Compétition internationale', kind: 'competition' },
    { date: '2026', title: 'FCI4Africa — Open Call 1', description: 'Candidature pour une subvention de 50 000 € destinée à Yobu, plateforme agritech.', place: 'Bénin / Europe', kind: 'competition' },
    { date: '2026', title: 'MIABE Hackathon — Groupe 17', description: 'Documentation blockchain et UX de DiasporaConnect pour la phase de sélection.', place: 'Hackathon régional', kind: 'competition' },
    { date: '2025', title: 'Falling Walls Lab — Finaliste', description: 'Finaliste avec les travaux de recherche appliquée du Mathematicians Research Lab.', place: 'Compétition internationale', kind: 'competition' },
    { date: '2024 — présent', title: 'Mathematicians Research Lab', description: 'Co-fondation d\'une structure de recherche appliquée en mathématiques.', place: 'Initiative propre', kind: 'initiative' },
    { date: '2024 — présent', title: 'Club DevMa', description: 'Co-fondation d\'une communauté de développeurs étudiants à la FAST-UAC.', place: 'Initiative propre', kind: 'initiative' },
  ];

  /* ---------- Articles ---------- */
  function renderArticles(articles) {
    var grid = document.getElementById('articles-grid');
    if (!grid) return;

    if (!articles || !articles.length) {
      grid.innerHTML = '<p style="color:var(--muted);font-family:var(--font-mono);font-size:13px;">Aucun article trouvé.</p>';
      return;
    }

    var html = '';
    articles.forEach(function (a) {
      var hasImg = !!a.image_url;
      html +=
        '<article class="article-card reveal' + (hasImg ? '' : ' no-image') + '">' +
          (hasImg ? buildCardImageBg(a.image_url) : '') +
          '<div class="card-body">' +
            '<span class="article-category">' + esc(a.category || '') + '</span>' +
            '<h3 class="article-title">' + esc(a.title) + '</h3>' +
            '<p class="article-excerpt">' + esc(a.excerpt || '') + '</p>' +
            '<div class="article-meta">' +
              '<span class="article-status"><span class="dot"></span>' + esc(a.status === 'published' ? 'Publié' : 'À paraître') + '</span>' +
            '</div>' +
          '</div>' +
        '</article>';
    });

    grid.innerHTML = html;
    grid.querySelectorAll('.reveal').forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  var STATIC_ARTICLES = [
    { category: 'Recherche', title: 'Compresser la trajectoire de diffusion sans perdre la qualité d\'image', excerpt: 'Travail sur Fast-Latent Basis : compression de trajectoire par SVD pour accélérer la génération par diffusion sur matériel limité.', status: 'draft', image_url: null },
    { category: 'Notes techniques', title: 'Transcription vocale temps réel & UX mobile', excerpt: 'Le prototype FlowChat : défis UX et techniques de la transcription temps réel assistée par IA sur mobile.', status: 'draft', image_url: null },
    { category: 'Écosystème', title: 'Offline-first : cahier des charges pour l\'Afrique', excerpt: 'Principes tirés du développement de SUENA et des plateformes santé pour concevoir des systèmes robustes en contexte à faible connectivité.', status: 'draft', image_url: null },
    { category: 'Paiement', title: 'Mobile Money & intégrations locales', excerpt: 'Retour sur les intégrations MTN MoMo / FedaPay et les implications pour le e-commerce en Afrique francophone.', status: 'draft', image_url: null },
    { category: 'Produit', title: 'Construire un MVP pour une marketplace d\'idées', excerpt: 'Stratégie produit pour IdeaHub : prioriser le B2B et limiter le périmètre pour éviter le problème œuf/poule.', status: 'draft', image_url: null },
  ];

  /* ---------- Experiences ---------- */
  function renderExperiences(experiences) {
    var list = document.getElementById('experiences-list');
    if (!list) return;

    if (!experiences || !experiences.length) {
      list.innerHTML = '<p style="color:var(--muted);font-family:var(--font-mono);font-size:13px;">Aucune expérience trouvée.</p>';
      return;
    }

    var html = '';
    experiences.forEach(function (e) {
      html +=
        '<div class="ledger-row reveal">' +
          '<span class="ledger-period">' + esc(e.period || '') + '</span>' +
          '<div>' +
            '<h3 class="ledger-role">' + esc(e.role) + '</h3>' +
            '<p class="ledger-desc">' + esc(e.description || '') + '</p>' +
          '</div>' +
          '<span class="ledger-org">' + esc(e.org || '') + '</span>' +
        '</div>';
    });

    list.innerHTML = html;
    list.querySelectorAll('.reveal').forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  var STATIC_EXPERIENCES = [
    { period: '2023 — 2026', role: 'Licence MIA — diplômé', description: 'Licence en Mathématiques, Informatique et Applications à la FAST, Université d\'Abomey-Calavi. Rapport de stage sur Bithèque.', org: 'FAST-UAC' },
    { period: '2024 — présent', role: 'Co-fondateur, Mathematicians Research Lab (MRL)', description: 'Laboratoire de recherche appliquée : optimisation de modèles d\'IA (Fast-Latent Basis) et plateformes d\'intelligence économique.', org: 'MRL' },
    { period: '2024 — présent', role: 'Co-fondateur, Club DevMa', description: 'Communauté étudiante pour la formation pratique en développement et l\'organisation d\'ateliers et hackathons.', org: 'Club DevMa' },
    { period: '2025', role: 'Finaliste, Falling Walls Lab', description: 'Finaliste de la compétition internationale présentant des travaux de recherche appliquée.', org: 'Falling Walls Lab' },
    { period: '2026', role: 'Participant — MIABE Hackathon / Yobu / DiasporaConnect', description: 'Participation à des candidatures et hackathons régionaux pour les projets DiasporaConnect et Yobu.', org: 'Hackathons & concours' },
  ];

  // =========================================================
  // 6. SUPABASE DATA LOADERS
  // =========================================================
  function loadSection(tableName, orderCol, renderFn, staticFallback) {
    if (!supabaseReady) {
      renderFn(staticFallback);
      return;
    }

    supabase
      .from(tableName)
      .select('*')
      .order(orderCol, { ascending: true })
      .then(function (res) {
        if (res.error) {
          console.error('[GSK] Erreur ' + tableName + ':', res.error);
          showError('Erreur de chargement (' + tableName + '). Affichage du contenu local.');
          renderFn(staticFallback);
        } else if (!res.data || !res.data.length) {
          // No data yet in DB → fall back to static content
          renderFn(staticFallback);
        } else {
          renderFn(res.data);
        }
      })
      .catch(function (err) {
        console.error('[GSK] Réseau ' + tableName + ':', err);
        showError('Connexion Supabase impossible. Affichage du contenu local.');
        renderFn(staticFallback);
      });
  }

  function loadSettings() {
    if (!supabaseReady) return;

    supabase
      .from('settings')
      .select('key, value')
      .then(function (res) {
        if (res.error || !res.data) return;
        var map = {};
        res.data.forEach(function (row) { map[row.key] = row.value; });

        var fields = {
          'hero_eyebrow': 'hero-eyebrow-text',
          'hero_name_html': 'hero-name',
        };

        Object.keys(fields).forEach(function (key) {
          var el = document.getElementById(fields[key]);
          if (el && map[key]) {
            if (key === 'hero_name_html') {
              el.innerHTML = splitName(map[key]);
            } else {
              el.textContent = map[key];
              if (key === 'stat_projects') el.setAttribute('data-count-to', map[key]);
              if (key === 'stat_structures') el.setAttribute('data-count-to', map[key]);
              if (key === 'stat_gain') el.setAttribute('data-count-to', map[key]);
            }
          }
        });
      })
      .catch(function () { /* silent — non-critical */ });
  }

  // =========================================================
  // 7. SCROLL-REVEAL (IntersectionObserver)
  // =========================================================
  var revealObserver;

  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var delay = Math.min(order++, 5) * 70;
          el.style.transitionDelay = delay + 'ms';
          setTimeout(function () { el.style.transitionDelay = ''; }, delay + 750);
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.07 });

    document.querySelectorAll('.reveal').forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show everything immediately
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // =========================================================
  // 8. HERO COUNTER ANIMATIONS
  // =========================================================
  var counters = document.querySelectorAll('.hero-stat-num');

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count-to'), 10) || 0;
    var duration = 1100;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    requestAnimationFrame(step);
  }

  if (counters.length && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(function (c) { counterObserver.observe(c); });
  }

  // =========================================================
  // 9. THEME TOGGLE (4-theme cycle)
  // =========================================================
  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var STORAGE_KEY = 'gsk-theme';
  var themes = ['light', 'dark', 'solarized-light', 'solarized-dark'];

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* ignore */ }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') || 'light';
      var idx = themes.indexOf(current);
      if (idx === -1) idx = 0;
      setTheme(themes[(idx + 1) % themes.length]);
    });
  }

  try {
    if (!localStorage.getItem(STORAGE_KEY)) {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) setTheme('dark');
    }
  } catch (e) { /* ignore */ }

  // =========================================================
  // 10. SCROLL PROGRESS RAIL
  // =========================================================
  var railFill = document.getElementById('scroll-rail-fill');

  function updateScrollRail() {
    var doc = document.documentElement;
    var scrollTop = doc.scrollTop || document.body.scrollTop;
    var scrollHeight = doc.scrollHeight - doc.clientHeight;
    var pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if (railFill) railFill.style.width = pct + '%';
  }

  if (railFill) {
    window.addEventListener('scroll', updateScrollRail, { passive: true });
    updateScrollRail();
  }

  // =========================================================
  // 11. MOBILE NAV TOGGLE
  // =========================================================
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // =========================================================
  // 12. BOTTOM NAV ACTIVE STATE
  // =========================================================
  var bottomNavItems = document.querySelectorAll('.bottom-nav-item');

  if (bottomNavItems.length) {
    var sectionIds = ['top', 'about', 'competences', 'services', 'projets', 'experience', 'evenements', 'articles', 'contact'];
    var sectionEls = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);

    window.addEventListener('scroll', function () {
      var scrollY = window.scrollY || document.documentElement.scrollTop;
      var current = 'top';

      sectionEls.forEach(function (el) {
        if (scrollY >= el.offsetTop - 100) {
          current = el.id;
        }
      });

      bottomNavItems.forEach(function (item) {
        item.classList.toggle('is-active', item.dataset.section === current);
      });
      document.querySelectorAll('.main-nav a').forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
      });
    }, { passive: true });
  }

  // =========================================================
  // 13. CONTACT FORM (envoi via la fonction Netlify /api/contact)
  // =========================================================
  var contactForm = document.getElementById('contact-form');

  if (contactForm) {
    var formFields = document.getElementById('form-fields');
    var formNote = document.getElementById('form-note');
    var formSuccess = document.getElementById('form-success');
    var submitLabel = document.getElementById('form-submit-label');

    var setSending = function (sending) {
      contactForm.classList.toggle('is-sending', sending);
      contactForm.setAttribute('aria-busy', sending ? 'true' : 'false');
      formFields.disabled = sending;
      submitLabel.textContent = sending ? 'Envoi en cours…' : 'Envoyer le message';
    };

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      // à lire avant de désactiver les champs, sinon FormData est vide
      var payload = Object.fromEntries(new FormData(contactForm));
      formNote.textContent = '';
      setSending(true);

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined,
      })
        .then(function (res) {
          if (!res.ok) throw new Error(res.status);
          return res.json();
        })
        .then(function (result) {
          if (!result.ok) throw new Error('send_failed');
          setSending(false);
          contactForm.reset();
          document.getElementById('form-success-mail').textContent = result.confirmed
            ? 'Une confirmation vient d\'être envoyée à ' + payload.email + '.'
            : '';
          formFields.hidden = true;
          formSuccess.hidden = false;
          formSuccess.focus({ preventScroll: true });
          formSuccess.scrollIntoView({ block: 'center' });
        })
        .catch(function (err) {
          setSending(false);
          var reason = err.message === '429'
            ? 'Trop de tentatives, réessayez dans une minute.'
            : err.message === '400'
              ? 'Vérifiez votre nom, votre adresse e-mail et votre message.'
              : 'L\'envoi a échoué. Réessayez dans un instant.';
          formNote.textContent = reason + ' Vous pouvez aussi ';
          var link = document.createElement('a');
          link.href = 'mailto:georgeskorogone1@gmail.com?subject=' +
            encodeURIComponent('Contact portfolio : ' + payload.name) +
            '&body=' + encodeURIComponent(payload.message);
          link.textContent = 'm\'écrire directement';
          formNote.append(link, '.');
          formNote.scrollIntoView({ block: 'nearest' });
        });
    });

    document.getElementById('form-again').addEventListener('click', function () {
      formSuccess.hidden = true;
      formFields.hidden = false;
      document.getElementById('name').focus();
    });
  }

  // =========================================================
  // 14. UTILITY: HTML ESCAPE
  // =========================================================
  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Nom du hero sur deux lignes : prénoms en haut, nom de famille en bas.
  // Si Supabase renvoie déjà un <br>, on garde tel quel (HTML préservé).
  function splitName(html) {
    var raw = html == null ? '' : String(html);
    if (!raw || /<br\s*\/?>/i.test(raw)) return raw;
    var probe = document.createElement('div');
    probe.innerHTML = raw;
    var words = (probe.textContent || '').trim().split(/\s+/);
    if (words.length < 2) return raw;
    var last = words.pop();
    return '<span class="hn-line">' + esc(words.join(' ')) + '</span>' +
           '<span class="hn-line">' + esc(last) + '</span>';
  }

  // =========================================================
  // 15. HERO BACKGROUND — rectangles & symboles mathématiques
  // =========================================================
  // Décor qui se dessine puis s'efface en boucle, derrière le hero.
  //
  // Pour ne pas perturber le chargement :
  //   - aucun fichier externe, tout est dans script.js (déjà chargé en fin
  //     de page, donc non bloquant) ;
  //   - la boucle requestAnimationFrame s'arrête quand le hero est hors
  //     écran, quand l'onglet est masqué et si l'utilisateur demande
  //     moins d'animations (prefers-reduced-motion) ;
  //   - cadence limitée à ~45 im/s, résolution bornée à 2x (devicePixelRatio) ;
  //   - aucune lecture de mise en page dans la boucle (rectangles mesurés
  //     uniquement au chargement, au redimensionnement et au thème).
  //
  // Pour ne pas passer sur le texte et le portrait :
  //   - z-index:-1 + pointer-events:none (le contenu reste au-dessus) ;
  //   - chaque forme est refusée si elle recouvre la boîte mesurée de
  //     .hero-copy ou .portrait-frame (marge de 28px) ;
  //   - opacité volontairement faible.
  //
  // Le curseur efface les formes proches : elles repartent ailleurs.
  var heroBg = document.getElementById('hero-bg');

  if (heroBg && heroBg.getContext && heroBg.parentElement) {
    var hbCtx = heroBg.getContext('2d');
    var hbSection = heroBg.parentElement;
    var hbGlyphs = ['∫', '∑', '√', 'π', '∞', 'Δ', '∂', '±', '×', '≈', 'θ', 'λ', '∈', '∀', '∴', '≡', '∏', '∇', '⊕', '⊂'];
    var hbCode = ['{ }', '[ ]', '( )', '</>', '=>', '->', 'const', 'fn()', '&&', '||', '===', '!==', '::', '/* */', '++', '--', '();', '#!', 'let', '=> {}', 'try', '&&=', '?:', '...'];
    var hbShapes = [];
    var hbKeep = [];
    var hbW = 0, hbH = 0;
    var hbAccentCss = 'rgb(15,107,79)', hbMutedCss = 'rgb(107,107,102)';
    var hbPointer = { x: -9999, y: -9999, on: false };
    var hbRunning = false, hbRaf = 0, hbLast = 0;
    var hbVisible = true, hbPageVisible = !document.hidden;
    var hbReduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var hbHover = !window.matchMedia || window.matchMedia('(hover: hover)').matches;
    var hbFrameGap = 1000 / 45; // ~45 im/s : fluidité suffisante, coût divisé

    function hbToRgb(value) {
      var v = String(value || '').trim();
      var m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (m) {
        var h = m[1];
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        return 'rgb(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ')';
      }
      if (/^rgb\(/.test(v)) return v;
      return null;
    }

    function hbColors() {
      var cs = getComputedStyle(document.documentElement);
      hbAccentCss = hbToRgb(cs.getPropertyValue('--accent')) || 'rgb(15,107,79)';
      hbMutedCss = hbToRgb(cs.getPropertyValue('--muted')) || 'rgb(107,107,102)';
      for (var i = 0; i < hbShapes.length; i++) {
        hbShapes[i].color = hbShapes[i].accent ? hbAccentCss : hbMutedCss;
      }
    }

    function hbHitsKeep(x, y, w, h) {
      for (var i = 0; i < hbKeep.length; i++) {
        var k = hbKeep[i];
        if (x < k.x + k.w && x + w > k.x && y < k.y + k.h && y + h > k.y) return true;
      }
      return false;
    }

    function hbNearPointer(x, y, r) {
      var dx = x - hbPointer.x, dy = y - hbPointer.y;
      return dx * dx + dy * dy < r * r;
    }

    // Cherche une position hors des zones de contenu, hors du curseur,
    // et sans se superposer à une autre forme.
    function hbPlace(s) {
      for (var i = 0; i < 40; i++) {
        var x = Math.random() * Math.max(1, hbW - s.w);
        var y = Math.random() * Math.max(1, hbH - s.h);
        if (hbHitsKeep(x, y, s.w, s.h)) continue;
        if (hbPointer.on && hbNearPointer(x + s.w / 2, y + s.h / 2, 170)) continue;
        var ok = true;
        for (var j = 0; j < hbShapes.length; j++) {
          var o = hbShapes[j];
          var ddx = (x + s.w / 2) - (o.x + o.w / 2);
          var ddy = (y + s.h / 2) - (o.y + o.h / 2);
          if (ddx * ddx + ddy * ddy < 3600) { ok = false; break; } // centres à 60px mini
        }
        if (ok) { s.x = x; s.y = y; return true; }
      }
      return false;
    }

    function hbSeed() {
      hbShapes = [];
      // ~1 objet tous les 34 000 px², borné à 7..30 selon la taille du hero
      var count = Math.round(Math.min(30, Math.max(7, (hbW * hbH) / 34000)));
      for (var i = 0; i < count; i++) {
        var s;
        var roll = Math.random();
        if (roll < 0.40) {
          // symbole mathématique
          var size = Math.round(22 + Math.random() * 34);
          s = { kind: 1, glyph: hbGlyphs[(Math.random() * hbGlyphs.length) | 0], font: size, w: size, h: size };
        } else if (roll < 0.70) {
          // rectangle / cadre
          s = { kind: 0, w: 46 + Math.random() * 120, h: 30 + Math.random() * 84, rad: Math.random() < 0.5 ? 0 : 7 };
        } else {
          // jeton de programme (monospace), largeur calculée sur le texte
          var f = Math.round(13 + Math.random() * 7);
          var tok = hbCode[(Math.random() * hbCode.length) | 0];
          s = { kind: 2, code: tok, font: f, w: tok.length * f * 0.62 + 12, h: f * 1.7 };
        }
        s.rot = (Math.random() - 0.5) * 0.22;
        s.alpha = 0.13 + Math.random() * 0.16;
        s.accent = Math.random() < 0.55;
        s.color = s.accent ? hbAccentCss : hbMutedCss;
        s.phase = 'wait';
        s.t = 0;
        s.wait = Math.random() * 2600; // décalage : pas toutes en même temps
        s.dur = 1;
        s.hold = 1;
        s.x = 0;
        s.y = 0;
        if (!hbPlace(s)) continue; // zone trop encombrée : on saute
        hbShapes.push(s);
      }
    }

    function hbMeasure() {
      var rect = hbSection.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2); // borne la charge GPU
      hbW = Math.max(1, Math.round(rect.width));
      hbH = Math.max(1, Math.round(rect.height));
      heroBg.width = Math.round(hbW * dpr);
      heroBg.height = Math.round(hbH * dpr);
      hbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hbColors();

      // zones à ne jamais toucher : texte et portrait (marge de 28px)
      hbKeep = [];
      var zones = ['.hero-copy', '.portrait-frame', '.hero-below'];
      for (var i = 0; i < zones.length; i++) {
        var el = hbSection.querySelector(zones[i]);
        if (!el) continue;
        var r = el.getBoundingClientRect();
        hbKeep.push({ x: r.left - rect.left - 28, y: r.top - rect.top - 28, w: r.width + 56, h: r.height + 56 });
      }
      hbSeed();
    }

    function hbCursorFactor(s) {
      if (!hbPointer.on) return 1;
      var dx = (s.x + s.w / 2) - hbPointer.x;
      var dy = (s.y + s.h / 2) - hbPointer.y;
      var d2 = dx * dx + dy * dy;
      var outer = 150, inner = 60;
      if (d2 >= outer * outer) return 1;
      var d = Math.sqrt(d2);
      if (d <= inner) return 0;
      return (d - inner) / (outer - inner);
    }

    function hbUpdate(dt) {
      for (var i = 0; i < hbShapes.length; i++) {
        var s = hbShapes[i];
        s.t += dt;
        if (s.phase === 'wait') {
          if (s.t >= s.wait) { s.phase = 'draw'; s.t = 0; s.dur = 800 + Math.random() * 900; }
        } else if (s.phase === 'draw') {
          if (s.t >= s.dur) { s.phase = 'hold'; s.t = 0; s.hold = 2200 + Math.random() * 4200; }
        } else if (s.phase === 'hold') {
          if (s.t >= s.hold) { s.phase = 'fade'; s.t = 0; s.dur = 600 + Math.random() * 700; }
        } else {
          if (s.t >= s.dur) {
            s.phase = 'wait'; s.t = 0; s.wait = 300 + Math.random() * 2200;
            hbPlace(s); // se redessine ailleurs
          }
        }
      }
    }

    function hbRender() {
      hbCtx.clearRect(0, 0, hbW, hbH);
      for (var i = 0; i < hbShapes.length; i++) {
        var s = hbShapes[i];
        if (s.phase === 'wait') continue;

        var p = 1; // avancement du tracé
        if (s.phase === 'draw') p = Math.min(1, s.t / s.dur);

        var fade = 1; // opacité de la phase de sortie
        if (s.phase === 'fade') fade = 1 - Math.min(1, s.t / s.dur);

        var factor = hbCursorFactor(s); // effacement près du curseur
        var alpha = s.alpha * fade * factor;
        if (p <= 0 || alpha <= 0.004) continue;

        hbCtx.save();
        hbCtx.translate(s.x + s.w / 2, s.y + s.h / 2);
        hbCtx.rotate(s.rot);
        hbCtx.globalAlpha = alpha;
        hbCtx.strokeStyle = s.color;
        hbCtx.fillStyle = s.color;
        hbCtx.lineWidth = 1.25;

        if (s.kind === 0) {
          // rectangle : tracé progressif (dash) — « se dessine »
          var per = 2 * (s.w + s.h);
          hbCtx.setLineDash([per * p, per]);
          hbCtx.beginPath();
          if (typeof hbCtx.roundRect === 'function') hbCtx.roundRect(-s.w / 2, -s.h / 2, s.w, s.h, s.rad);
          else hbCtx.rect(-s.w / 2, -s.h / 2, s.w, s.h);
          hbCtx.stroke();
          hbCtx.setLineDash([]);
        } else {
          // symbole mathématique ou jeton de code : révélation de gauche à
          // droite, effet « qui s'écrit »
          hbCtx.font = s.kind === 2
            ? '400 ' + s.font + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace'
            : '500 ' + s.font + 'px "Schibsted Grotesk", system-ui, sans-serif';
          hbCtx.textAlign = 'center';
          hbCtx.textBaseline = 'middle';
          hbCtx.beginPath();
          hbCtx.rect(-s.w / 2, -s.h / 2, s.w * p, s.h);
          hbCtx.clip();
          hbCtx.fillText(s.kind === 2 ? s.code : s.glyph, 0, 1);
        }
        hbCtx.restore();
      }
    }

    function hbLoop(ts) {
      hbRaf = 0;
      if (!hbRunning) return;
      hbRaf = requestAnimationFrame(hbLoop);
      if (!hbLast) { hbLast = ts; return; }
      var dt = ts - hbLast;
      if (dt < hbFrameGap) return; // cadence bornée
      hbLast = ts;
      if (dt > 120) dt = 120; // onglet revenu : pas de saut géant
      hbUpdate(dt);
      hbRender();
    }

    function hbStart() {
      if (hbRunning || hbReduce || !hbVisible || !hbPageVisible) return;
      hbRunning = true;
      hbLast = 0;
      hbRaf = requestAnimationFrame(hbLoop);
    }

    function hbStop() {
      hbRunning = false;
      if (hbRaf) { cancelAnimationFrame(hbRaf); hbRaf = 0; }
    }

    // --- mesures : uniquement au chargement / resize / thème (jamais dans la boucle)
    var hbResizePending = false;
    function hbOnResize() {
      if (hbResizePending) return;
      hbResizePending = true;
      requestAnimationFrame(function () {
        hbResizePending = false;
        hbMeasure();
        if (hbReduce) hbRender();
      });
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(hbOnResize).observe(hbSection);
    } else {
      window.addEventListener('resize', hbOnResize, { passive: true });
    }

    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        hbColors();
        if (hbReduce) hbRender();
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // --- pause hors écran / onglet masqué
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        hbVisible = entries[0].isIntersecting;
        if (hbVisible) hbStart(); else hbStop();
      }, { rootMargin: '150px' }).observe(hbSection);
    }

    document.addEventListener('visibilitychange', function () {
      hbPageVisible = !document.hidden;
      if (hbPageVisible) hbStart(); else hbStop();
    });

    // --- curseur (passif, et seulement s'il y a un vrai pointeur)
    if (hbHover) {
      hbSection.addEventListener('pointermove', function (e) {
        var r = hbSection.getBoundingClientRect();
        hbPointer.x = e.clientX - r.left;
        hbPointer.y = e.clientY - r.top;
        hbPointer.on = true;
      }, { passive: true });

      hbSection.addEventListener('pointerleave', function () {
        hbPointer.on = false;
        hbPointer.x = -9999;
        hbPointer.y = -9999;
      }, { passive: true });
    }

    // La police du titre change la taille du texte : on remesure une fois
    // les polices chargées pour que les zones de contenu soient exactes.
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () {
        hbMeasure();
        if (hbReduce) hbRender();
      });
    }

    hbMeasure();
    if (hbReduce) hbRender(); // image fixe, sans animation
    else hbStart();
  }

  // =========================================================
  // 16. BOOTSTRAP — Load all sections
  // =========================================================
  // Load settings (hero texts from DB)
  loadSettings();

  // Load dynamic sections (with static fallback)
  loadSection('projects',    'sort_order', function (data) { var d = keepProjects(data); renderProjectFilters(d); renderProjects(d); }, STATIC_PROJECTS);
  loadSection('events',      'sort_order', renderEvents,      STATIC_EVENTS);
  loadSection('articles',    'sort_order', renderArticles,    STATIC_ARTICLES);
  loadSection('experiences', 'sort_order', renderExperiences, STATIC_EXPERIENCES);

})();
