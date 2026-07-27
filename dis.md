oki maintenant je veux vraimen rendre mon cv plus pro et  bien structurer  des le chargement les visiteur doive savoire qui je suis et ce je fait en suite mes competence ensuie mes services  et esuite les reste j'ai reunir tous mes discussion avec mes agent et j'en est fait des document avec tous mes projet tu pourrai faiure l'intersection des info et les rendre les chose bien logique que en pense tu ? oubient tu a des amelioration a me faire ssur comment struturer tous ca et me creer une bonne images , un bon port folio . il ya tous le code actuelle dans le projet et aussi voila le lien du rendu du portfolio actuel korogone.site  et tous discutuon sont reunir dans le projet


Diagnosed inconsistencies, mapped restructured site architecture, proposed unified identity
Diagnosed inconsistencies, mapped restructured site architecture, proposed unified identity
Voilà, j'ai regardé les 5 documents + le code + le rendu en ligne. Bonne nouvelle : il y a largement de quoi faire un portfolio solide. Mauvaise nouvelle : là, tu as plusieurs versions de "qui tu es" qui se contredisent, et le site actuel a des bugs structurels visibles. Je te donne mon diagnostic complet, puis une proposition de structure.

Ce que je constate
1. Cinq identités différentes, pas une

Portfolio_KOROGONE.docx / info.md : "KOROGONE", étudiant L3 MIA, positionné pur dev full-stack + dossiers institutionnels
infoConfi1.txt : "Georges Korogoné Somboro", generaliste (santé, agri, éducation)
infoConfi2.txt : "KOROGONE Somboro Georges", vision IA/mathématicien/entrepreneur africain
Portfolio-Georges-Somboro-Korogone.md : "Georges Somboro Korogone", positionnement mathématicien-chercheur + startups (Yorm, CasaFlex, SUEN, etc.)
Le site en ligne reprend cette 4e version
Les projets ne se recoupent presque pas d'un doc à l'autre (DMU vs Medilink Benin vs SUEN semblent être le même projet sous 3 noms ; DiasporaConnect apparaît dans 3 versions différentes avec des détails différents). Un recruteur ou un partenaire qui croise ces docs va être perdu.

2. Le site en ligne a des bugs réels

Les compteurs du hero affichent "0 Projets actifs" / structures / gain — le HTML montre que le id="stat-projects" a carrément disparu du markup (regardé dans index.html : le premier .hero-stat contient par erreur les boutons CTA au lieu du chiffre)
La section "À propos" est injectée en plein milieu du bloc hero dans le HTML — structurellement cassée, elle ne s'affiche probablement pas où prévu
Toast d'erreur "Impossible de charger les données" visible au chargement → les tables Supabase (projects, events, etc.) sont vides ou l'appel échoue, donc ça retombe sur le contenu statique mais avec une erreur visible en façade, pas terrible pour une première impression
Il n'y a aucune section "Services" clairement délimitée sur le site actuel — juste une liste de compétences techniques
3. L'ordre actuel ne correspond pas à ce que tu veux
Aujourd'hui : Hero → Projets → Événements → Articles → Expérience → Compétences → Contact
Tu veux : Identité → Ce que je fais → Compétences → Services → le reste

Ce que je te propose
A. Une seule identité canonique, construite par intersection des 4 documents (je peux la rédiger) :

Nom unique : Georges Somboro Korogone
Une accroche qui tient debout : mathématicien-développeur qui construit des produits numériques ancrés dans les réalités ouest-africaines (paiement mobile, offline-first, FCFA)
Une liste de projets dédupliquée avec un seul nom par projet et le meilleur niveau de détail disponible entre les 4 sources
B. Nouvelle structure de page :

Hero — qui tu es, en une phrase forte + CTA
À propos / Ce que je fais — le pitch narratif (actuellement caché/cassé)
Compétences — stack technique groupée par domaine (mobile, web, backend, IA, blockchain)
Services — section à créer, formulée comme des offres concrètes ("Je développe votre app mobile de A à Z", "J'intègre le paiement mobile dans votre plateforme", etc.) plutôt que la liste actuelle de phrases "je fais X"
Projets phares — 6 à 8 projets max, pas 15+ ; on ne montre que les plus impressionnants/aboutis
Expérience & reconnaissances
Articles/Recherche (si tu veux le garder)
Contact
Comment veux-tu procéder ?
Vu l'ampleur (unifier le contenu + corriger les bugs + réorganiser le HTML/CSS), je préfère avancer par étapes plutôt que tout faire d'un coup sans validation. Deux options :

Q : Par quoi veux-tu que je commence ?
R : les deux en meme temp et je veux que tu mette tous les projet , apres je vais voir ceux que je vais retirer et aussi il faut ajouter des images dans chaque projet quelque captuure d'ecrant je vais les ajouter les fichier en creen des dossier pour les immages de chaque projet meme chose au videux des recherches histoire de pouroir illustrer et aussi les lien depot git  je bais les remplacer apres


Orchestrated comprehensive project database restructuring avec filtrage et placeholders images
Orchestrated comprehensive project database restructuring avec filtrage et placeholders images
Let's plan the work. The user wants:

Both content unification AND code restructuring simultaneously
Include ALL projects (from all 4 documents, deduplicated but comprehensive) - they'll trim later
Add image folders for each project (screenshots) - they'll add images themselves later, so I need to create folder structure and placeholder image slots
Same for videos of research (illustration)
GitHub repo links - placeholder, they'll replace later
This is a big task. Let me plan:

Consolidate all projects from the 5 documents into one master list, deduplicated (e.g., DMU/Medilink Benin/SUEN might be same or different - need care), with best details from each source
Restructure the site: Hero → About/Ce que je fais → Compétences → Services → Projets → Expérience → Articles → Contact
Fix the broken HTML (about section misplaced, hero stats broken)
Create image folder structure for projects (e.g., /assets/projects/{project-slug}/screenshot1.png placeholders) and for research videos
Update script.js STATIC_PROJECTS array to include all projects with placeholder image_url paths and placeholder github links
Update admin.js if needed (probably not urgent)
Update CSS for new "Services" section and reordered sections
Given the scope, let's do this as actual code work using the computer. First check skills - this is HTML/CSS/JS, frontend-design skill relevant. Let's view it.

Actually this is a big project. Given effort level constraints, let's be pragmatic but thorough since user explicitly asked for full work. Let me start.

Plan of action:

Read frontend-design skill guidance (quick).
Build master project list combining all docs - dedupe.
Rewrite index.html structure per new order, fix bugs, add Services section, add project cards with image placeholders and github link placeholders.
…
Afficher moins

Copier les fichiers du projet dans un dossier de travail
Let's check frontend-design skill quickly since we're editing frontend code substantially.


Compétence frontend-design chargée
Good, existing design already has a defined visual identity (editorial minimalism with serif+mono). I'll keep that identity since it's already distinctive and established, just reorganize/fix bugs and add content. Not a from-scratch redesign.

Now let's build the master project data. I'll write it directly into script.js as a JS array with rich fields: id/slug, name, category (array of tags used for filter), description, status, status_label, stack, image_url (folder placeholder), github_url (placeholder "#").

Given scope, let's write this out now. I'll organize categories: Mobile, Web, IA, Blockchain, FinTech, EdTech, AgriTech, HealthTech, Recherche, Institutionnel, Communauté.

Let me draft the full project list with slugs:

bitheque-saas — Bithèque — Plateforme SaaS
bitheque-academique — Bithèque — Système de gestion (mémoire)
fox — FOX
flowchat — FlowChat
yorm — Yorm
prinfi — Prinfi
mikwabo-trips — MI KWABO Trips
yonwa — Yonwa
diasporaconnect — DiasporaConnect
ai-teaching-engine — AI Dynamic Teaching Engine
ai-canvas — AI Canvas (idea structuring)
ideahub — IdeaHub
automatisation-saas — Plateforme d'automatisation SaaS
dmu-medilink — DMU / Medilink Bénin
yobu — Yobu (agritech, merges AgriLink)
shardoc — Shardoc
stages-platform — Plateforme de gestion des stages
evalia — Evalia
exalab — ExaLab
fasthub — Fasthub
corsia — Corsia
paybubble — PayBubble SDK
casaflex — CasaFlex
suena — SUEN / SUENA
healthy-voice — Healthy Voice Solution
jachete — Marketplace "J'achète"
azaka-du-code — Azaka du Code
ecoben — ECOBEN
alibaba-facilitator — Alibaba Import Facilitator
creator-portability — Creator Audience Portability
benin-startup-tracker — Bénin Startup Tracker
n-ai — N-AI
eventflow-pro — EventFlow Pro
identitepro — IdentitéPro
ia-risques — IA pour la gestion des risques (recherche)
ceg-atabenou — Dossier CEG Atabenou (institutionnel)
…

Afficher plus
Terminé
Compris — j'avance sur les deux fronts en parallèle. Vu le volume (36 projets recensés dans tes 4 documents), je vais tout inclure avec un système de filtre par catégorie pour que ce soit navigable, plus des dossiers d'images prêts à recevoir tes captures.


Localiser les blocs cassés dans index.html
Localiser les blocs cassés dans index.html
Confirmé : la section "about" est injectée en plein milieu du bloc hero-stats, ce qui casse tout le hero. Je reconstruis le fichier proprement.


Restructured portfolio layout et conçu nouvelles sections dynamiques
Restructured portfolio layout et conçu nouvelles sections dynamiques

Voir la section hero complète et la section about mal placée
Confirmed the bug exactly as I thought. Now let's fix this block: rebuild hero-stats properly (3 stats, first with real number+label), remove the misplaced about section from here (move it to a proper location later, right after hero, before compétences), keep hero-ctas as is once.

Let's do the str_replace on this broken block.


Réparer le bloc hero-stats cassé (section about mal imbriquée) et le remettre en un seul bloc propre
index.html
+14
-53
Now let's also add the CTAs before hero-portrait remain as is (unchanged, already had "Voir les projets" and "Discuter d'un projet"). Good, that section remains intact.

Now let's view the nav to add "Services" link, and also see where main-nav and bottom-nav is defined, to add Services and About links.

Let's view full file to plan section reorder: Hero -> About -> Compétences -> Services -> Projets -> Événements -> Expérience -> Articles -> Contact per user's requested order (identité, ce que je fais, compétences, services, le reste).

Now let's view current order of sections.


Lister l'ordre actuel des sections
Now let's plan the new order:
top(hero) -> about -> competences -> services -> projets -> experience -> evenements -> articles -> contact

I'll insert "about" section right after hero (before projets), then move competences+add services before projets, then move projets, then experience, evenements, articles stay, then contact.

Let's view full file to do surgical edits rather than total rewrite, given size (520 lines). I'll extract each section block via view, then reconstruct in new order using str_replace / manual reassembly. Given complexity, easier to just rewrite entire index.html from scratch based on existing content + fixes. Let's view entire file first.


Voir le fichier index.html complet pour planifier la réorganisation
Let's view truncated lines 178-304 to get events/articles/experience sections fully.


Voir les sections tronquées (evenements, articles, experience)
Now I have the full picture. I'll rewrite the whole <main> block from scratch, in the new order:

Hero (fixed)
About (Qui je suis / Ce que je fais) — proper standalone section
Compétences (skills-strip) — moved up
Services — NEW section
Projets — with filter bar
Expérience
Événements
Articles
Contact
Also update nav links order in header + bottom-nav, add "Services" and "À propos" nav links.

Let's write out the full new index.html content. I'll build it using create_file after removing old one, or use str_replace with big chunk replacement. Given scope, easier to just create the whole file fresh.

Let me compose full content now.

For Services section, I'll create 8 cards in a grid (reuse skill-block style or create new "service-card" style). I'll design new CSS classes: .services-grid, .service-card, .service-icon (simple), .service-title, .service-desc.

For Projets filter bar: add .project-filters div with buttons data-filter="all|mobile|web|ia|blockchain|fintech|edtech|agritech|healthtech|tourisme|marketplace|recherche|institutionnel|automatisation". JS will generate buttons dynamically based on categories present in the data set (to stay flexible), but for the initial static skeleton in HTML, I'll just add a container <div class="project-filters" id="project-filters"></div> populated by JS.

Now let's write the full file.

Afficher moins

Nouvelle version de index.html : structure réordonnée (Hero → À propos → Compétences → Services → Projets → Expérience → Événements → Articles → Contact), bugs corrigés, filtre projets ajouté
html

<!DOCTYPE html>
<html lang="fr" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" href="/icon.png" />
<title>Georges Somboro Korogone — Mathématicien & Architecte logiciel</title>

<meta name="description" content="Portfolio de Georges Somboro Korogone, mathématicien-informaticien et entrepreneur basé à Cotonou, Bénin. Recherche appliquée, plateformes pour l'Afrique de l'Ouest.">
<link rel="stylesheet" href="styles.css">
</head>
<body>

<!-- inline theme bootstrap to avoid flash -->
<script>
  (function(){
    var saved = localStorage.getItem('gsk-theme');
    var theme = saved || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>

<div class="scroll-rail" aria-hidden="true"><div class="scroll-rail-fill" id="scroll-rail-fill"></div></div>

<header class="site-header">
  <div class="wrap">
    <a href="#top" class="brand">
      <span class="brand-mark">G. Somboro Korogone</span>
      <span class="brand-coords">— 06.36°N, 2.42°E</span>
    </a>

    <nav class="main-nav" id="main-nav">
      <a href="#about">À propos</a>
      <a href="#competences">Compétences</a>
      <a href="#services">Services</a>
      <a href="#projets">Projets</a>
      <a href="#experience">Expérience</a>
      <a href="#evenements">Événements</a>
      <a href="#articles">Articles</a>
      <a href="#contact">Contact</a>
    </nav>

    <div class="header-actions">
      <button class="theme-toggle" id="theme-toggle" aria-label="Changer de thème">
        <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2.5 12h2.6M18.9 12h2.6M4.2 19.8l1.8-1.8M18 6l1.8-1.8"/></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>
        <svg class="icon-solar-light" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/></svg>
        <svg class="icon-solar-dark" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>
      </button>
      <a href="ressource/Portfolio_KOROGONE.docx" class="nav-cta" target="_blank" rel="noopener">Télécharger le CV</a>
      <a href="#contact" class="nav-cta">Me contacter</a>
      <button class="nav-toggle" id="nav-toggle" aria-label="Ouvrir le menu" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
</header>

<main id="top">

  <!-- ============ HERO — QUI JE SUIS ============ -->
  <section class="hero">
    <svg class="hero-grid-bg" width="100%" height="100%" aria-hidden="true">
      <defs>
        <pattern id="gridPattern" width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M 56 0 L 0 0 0 56" fill="none" stroke="var(--border)" stroke-width="1"/>
        </pattern>
        <radialGradient id="heroFade" cx="20%" cy="30%" r="65%">
          <stop offset="0%" stop-color="var(--bone)" stop-opacity="0"/>
          <stop offset="100%" stop-color="var(--bone)" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#gridPattern)"/>
      <rect width="100%" height="100%" fill="url(#heroFade)"/>
    </svg>

    <div class="wrap">
      <div class="hero-copy">
        <span class="hero-eyebrow"><span class="dot"></span><span id="hero-eyebrow-text">Disponible pour collaborations &amp; recherche</span></span>

        <h1 class="hero-name" id="hero-name">Georges Somboro<br>Korogone</h1>

        <p class="hero-title" id="hero-title">
          <strong>Entrepreneur tech &amp; mathématicien appliqué.</strong>
          Je conçois des infrastructures logicielles — mobile, web, IA, paiement — pour les contextes où elles n'existent pas encore, depuis Cotonou.
        </p>

        <div class="hero-coords">
          <span id="hero-location">Cotonou, Bénin</span>
          <span class="sep">/</span>
          <span id="hero-affiliation">FAST-UAC — MIA, Promotion 2026</span>
          <span class="sep">/</span>
          <span id="hero-role">Co-fondateur, MRL</span>
        </div>

        <div class="hero-stats">
          <div class="hero-stat">
            <span class="hero-stat-num" id="stat-projects" data-count-to="30">0</span>
            <span class="hero-stat-label">Projets &amp; concepts</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat-num" id="stat-structures" data-count-to="3">0</span>
            <span class="hero-stat-label">Structures co-fondées</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat-num" id="stat-gain" data-count-to="50" data-suffix="×">0</span>
            <span class="hero-stat-label">Gain visé — FLB</span>
          </div>
        </div>

        <div class="hero-ctas">
          <a href="#projets" class="btn btn-primary">Voir les projets</a>
          <a href="#contact" class="btn btn-ghost">Discuter d'un projet</a>
        </div>
      </div>

      <div class="hero-portrait">
        <div class="portrait-glow"></div>
        <div class="portrait-frame">
          <img src="assets/georges.png" alt="Portrait de Georges Somboro Korogone">
        </div>
        <div class="portrait-tag">
          <b>Recherche en cours</b>
          Fast-Latent Basis — compression SVD pour modèles de diffusion
        </div>
      </div>
    </div>
  </section>

  <!-- ============ À PROPOS — CE QUE JE FAIS ============ -->
  <section class="section" id="about">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <p class="section-eyebrow">À propos</p>
          <h2 class="section-title">Qui je suis &amp; ce que je construis</h2>
        </div>
        <p class="section-intro">Étudiant en Mathématiques et Informatique (FAST-UAC), développeur full-stack et entrepreneur technologique, orienté vers des solutions à impact pour l'Afrique de l'Ouest.</p>
      </div>

      <div class="about-grid">
        <div class="about-copy reveal">
          <p>Je conçois et développe des applications mobiles, web et desktop complètes — du prototype à la mise en production — en intégrant l'intelligence artificielle, les paiements mobiles locaux (MTN MoMo, Moov Money, FedaPay, Wave) et des architectures offline-first pensées pour des contextes de connectivité limitée.</p>
          <p>En parallèle, je mène une recherche appliquée en mathématiques autour de la compression et de l'accélération de modèles de diffusion (Fast-Latent Basis), avec pour fil conducteur l'idée que la vraie valeur d'une technologie se mesure à son utilité concrète, pas à sa sophistication.</p>

          <h4>Domaines d'intervention</h4>
          <ul class="domains-list">
            <li>Développement Mobile, Web &amp; Desktop</li>
            <li>Intelligence Artificielle &amp; automatisation (LLM, RAG, agents)</li>
            <li>Paiement mobile &amp; intégrations locales</li>
            <li>Architecture logicielle &amp; systèmes offline-first</li>
            <li>Recherche appliquée en mathématiques</li>
          </ul>
        </div>

        <aside class="about-side reveal">
          <h4>Technologies</h4>
          <ul class="tech-list">
            <li>Flutter · React · React Native</li>
            <li>Node.js · TypeScript · Next.js</li>
            <li>Supabase · PostgreSQL · Firebase</li>
            <li>Python · TensorFlow · OpenAI / Gemini</li>
          </ul>
          <p style="margin-top:14px"><a href="ressource/Portfolio_KOROGONE.docx" target="_blank" rel="noopener" class="btn btn-ghost">Télécharger le CV complet</a></p>
        </aside>
      </div>
    </div>
  </section>

  <!-- ============ COMPETENCES ============ -->
  <section class="section" id="competences">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <p class="section-eyebrow">Outils &amp; terrain</p>
          <h2 class="section-title">Une pile technique pensée pour le contexte ouest-africain</h2>
        </div>
        <p class="section-intro">Le offline-first et le bas-débit ne sont pas des contraintes à contourner, mais un principe de conception.</p>
      </div>

      <div class="skills-strip">
        <div class="skill-block reveal">
          <h4>Mobile &amp; Desktop</h4>
          <ul>
            <li>Flutter / Dart · Riverpod · GoRouter</li>
            <li>React Native · Expo</li>
            <li>Electron</li>
            <li>SQLite / SQLCipher</li>
          </ul>
        </div>
        <div class="skill-block reveal">
          <h4>Web</h4>
          <ul>
            <li>Next.js / TypeScript</li>
            <li>React · Tailwind CSS</li>
            <li>HTML / CSS / JavaScript</li>
          </ul>
        </div>
        <div class="skill-block reveal">
          <h4>Backend &amp; données</h4>
          <ul>
            <li>Node.js / Express · NestJS · FastAPI</li>
            <li>PostgreSQL · MySQL · Supabase</li>
            <li>PHP (API REST) · C</li>
          </ul>
        </div>
        <div class="skill-block reveal">
          <h4>IA &amp; automatisation</h4>
          <ul>
            <li>LLMs (OpenAI, Gemini) · RAG · Agents</li>
            <li>Prompt Engineering</li>
            <li>Vision par ordinateur (DeepFace, OpenCV)</li>
          </ul>
        </div>
        <div class="skill-block reveal">
          <h4>Paiement &amp; intégrations</h4>
          <ul>
            <li>MTN MoMo · Moov Money · Orange Money · Wave</li>
            <li>FedaPay · Twilio (WhatsApp)</li>
          </ul>
        </div>
        <div class="skill-block reveal">
          <h4>Blockchain &amp; Web3</h4>
          <ul>
            <li>Stellar (Horizon) · Soroban / Rust</li>
            <li>Freighter · Stablecoins (USDC)</li>
          </ul>
        </div>
        <div class="skill-block reveal">
          <h4>Recherche &amp; mathématiques</h4>
          <ul>
            <li>Algèbre linéaire appliquée</li>
            <li>Théorie des graphes</li>
            <li>Python (data / ML) · TensorFlow</li>
          </ul>
        </div>
        <div class="skill-block reveal">
          <h4>Documentation &amp; design produit</h4>
          <ul>
            <li>LaTeX (TikZ, tcolorbox) · Word · PowerPoint</li>
            <li>Systèmes de design (palettes, typographie)</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ SERVICES ============ -->
  <section class="section" id="services">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <p class="section-eyebrow">Collaboration</p>
          <h2 class="section-title">Ce que je peux construire pour vous</h2>
        </div>
        <p class="section-intro">Des services concrets, du prototype à la mise en production, adaptés aux réalités du marché ouest-africain.</p>
      </div>

      <div class="services-grid">
        <div class="service-card reveal">
          <span class="service-index">01</span>
          <h3 class="service-title">Applications mobiles</h3>
          <p class="service-desc">Conception et développement d'applications Flutter / React Native complètes, du prototype à la publication sur les stores.</p>
        </div>
        <div class="service-card reveal">
          <span class="service-index">02</span>
          <h3 class="service-title">Plateformes web &amp; SaaS</h3>
          <p class="service-desc">Sites et applications web full-stack (Next.js, React, Node.js) connectés à des bases de données modernes (Supabase, PostgreSQL).</p>
        </div>
        <div class="service-card reveal">
          <span class="service-index">03</span>
          <h3 class="service-title">Applications desktop</h3>
          <p class="service-desc">Outils de gestion et de synchronisation hors-ligne avec Electron, pour les contextes de connectivité limitée.</p>
        </div>
        <div class="service-card reveal">
          <span class="service-index">04</span>
          <h3 class="service-title">Intégration de l'IA</h3>
          <p class="service-desc">Agents intelligents, automatisation par LLM, moteurs de recommandation et pipelines RAG intégrés à vos produits existants.</p>
        </div>
        <div class="service-card reveal">
          <span class="service-index">05</span>
          <h3 class="service-title">Paiement &amp; intégrations locales</h3>
          <p class="service-desc">Mobile money (MTN MoMo, Moov, Orange, Wave), FedaPay, notifications WhatsApp — pour coller aux usages réels du marché.</p>
        </div>
        <div class="service-card reveal">
          <span class="service-index">06</span>
          <h3 class="service-title">Architecture &amp; blockchain</h3>
          <p class="service-desc">Architectures logicielles évolutives, et solutions blockchain / Web3 appliquées (Stellar, Soroban) pour des cas d'usage concrets.</p>
        </div>
        <div class="service-card reveal">
          <span class="service-index">07</span>
          <h3 class="service-title">Design produit</h3>
          <p class="service-desc">Systèmes de design complets : palettes, typographies, composants réutilisables, pour une identité visuelle propre à chaque projet.</p>
        </div>
        <div class="service-card reveal">
          <span class="service-index">08</span>
          <h3 class="service-title">Documents &amp; dossiers</h3>
          <p class="service-desc">Rapports de stage, mémoires, dossiers institutionnels, pitchs et présentations — en LaTeX, Word ou PowerPoint.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ PROJETS ============ -->
  <section class="section" id="projets">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <p class="section-eyebrow">Travaux sélectionnés</p>
          <h2 class="section-title">Construire ce qui manque, une plateforme à la fois</h2>
        </div>
        <p class="section-intro">Du prototype au backend en production — l'ensemble des projets et concepts menés en parallèle de mon parcours académique.</p>
      </div>

      <!-- Filtres par catégorie, générés par script.js -->
      <div class="project-filters" id="project-filters"></div>

      <!-- Dynamic content injected by script.js -->
      <div class="bento" id="projects-grid">
        <!-- Skeleton placeholders shown while loading -->
        <div class="skeleton-card span-2 project-card">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-badge"></div>
            <div class="skeleton sk-title"></div>
            <div class="skeleton sk-line" style="width:90%"></div>
            <div class="skeleton sk-line" style="width:75%"></div>
            <div class="skeleton sk-line" style="width:55%"></div>
          </div>
        </div>
        <div class="skeleton-card project-card">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-badge"></div>
            <div class="skeleton sk-title"></div>
            <div class="skeleton sk-line" style="width:88%"></div>
            <div class="skeleton sk-line" style="width:70%"></div>
          </div>
        </div>
        <div class="skeleton-card project-card">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-badge"></div>
            <div class="skeleton sk-title"></div>
            <div class="skeleton sk-line" style="width:80%"></div>
            <div class="skeleton sk-line" style="width:65%"></div>
          </div>
        </div>
        <div class="skeleton-card project-card">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-badge"></div>
            <div class="skeleton sk-title"></div>
            <div class="skeleton sk-line" style="width:90%"></div>
          </div>
        </div>
        <div class="skeleton-card project-card">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-badge"></div>
            <div class="skeleton sk-title"></div>
            <div class="skeleton sk-line" style="width:82%"></div>
          </div>
        </div>
        <div class="skeleton-card project-card">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-badge"></div>
            <div class="skeleton sk-title"></div>
            <div class="skeleton sk-line" style="width:78%"></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ EXPERIENCE ============ -->
  <section class="section" id="experience">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <p class="section-eyebrow">Parcours</p>
          <h2 class="section-title">Expérience &amp; engagements</h2>
        </div>
        <p class="section-intro">Formation académique, structures co-fondées et reconnaissances obtenues en parallèle des projets menés.</p>
      </div>

      <div class="ledger" id="experiences-list">
        <!-- Skeleton ledger rows -->
        <div class="skeleton-ledger">
          <div class="skeleton sk-line" style="width:80%"></div>
          <div>
            <div class="skeleton sk-title" style="margin-bottom:10px"></div>
            <div class="skeleton sk-line" style="width:100%"></div>
            <div class="skeleton sk-line" style="width:88%;margin-top:8px"></div>
          </div>
          <div class="skeleton sk-line" style="width:60%;margin-left:auto"></div>
        </div>
        <div class="skeleton-ledger">
          <div class="skeleton sk-line" style="width:70%"></div>
          <div>
            <div class="skeleton sk-title" style="margin-bottom:10px"></div>
            <div class="skeleton sk-line" style="width:95%"></div>
            <div class="skeleton sk-line" style="width:80%;margin-top:8px"></div>
          </div>
          <div class="skeleton sk-line" style="width:50%;margin-left:auto"></div>
        </div>
        <div class="skeleton-ledger">
          <div class="skeleton sk-line" style="width:75%"></div>
          <div>
            <div class="skeleton sk-title" style="margin-bottom:10px"></div>
            <div class="skeleton sk-line" style="width:90%"></div>
          </div>
          <div class="skeleton sk-line" style="width:55%;margin-left:auto"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ EVENEMENTS ============ -->
  <section class="section" id="evenements">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <p class="section-eyebrow">Compétitions &amp; initiatives</p>
          <h2 class="section-title">Là où les projets prennent un visage public</h2>
        </div>
        <p class="section-intro">Compétitions auxquelles je participe et initiatives que je porte ou co-fonde.</p>
      </div>

      <div class="timeline" id="events-list">
        <!-- Skeleton rows -->
        <div class="skeleton-event">
          <div class="skeleton sk-marker"></div>
          <div class="sk-content">
            <div class="skeleton sk-line" style="width:100px;height:11px"></div>
            <div class="skeleton sk-title" style="width:55%"></div>
            <div class="skeleton sk-line" style="width:90%"></div>
            <div class="skeleton sk-line" style="width:75%"></div>
          </div>
        </div>
        <div class="skeleton-event">
          <div class="skeleton sk-marker"></div>
          <div class="sk-content">
            <div class="skeleton sk-line" style="width:80px;height:11px"></div>
            <div class="skeleton sk-title" style="width:48%"></div>
            <div class="skeleton sk-line" style="width:85%"></div>
            <div class="skeleton sk-line" style="width:70%"></div>
          </div>
        </div>
        <div class="skeleton-event">
          <div class="skeleton sk-marker"></div>
          <div class="sk-content">
            <div class="skeleton sk-line" style="width:90px;height:11px"></div>
            <div class="skeleton sk-title" style="width:60%"></div>
            <div class="skeleton sk-line" style="width:80%"></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ ARTICLES ============ -->
  <section class="section" id="articles">
    <div class="wrap">
      <div class="section-head reveal">
        <div>
          <p class="section-eyebrow">Notes &amp; analyses</p>
          <h2 class="section-title">Ce que les projets m'apprennent en chemin</h2>
        </div>
        <p class="section-intro">Réflexions techniques et de recherche, publiées au fil des projets en cours.</p>
      </div>

      <div class="articles-grid" id="articles-grid">
        <!-- Skeleton article cards -->
        <div class="skeleton-article">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-line" style="width:80px;height:10px"></div>
            <div class="skeleton sk-title" style="width:85%"></div>
            <div class="skeleton sk-line" style="width:90%"></div>
            <div class="skeleton sk-line" style="width:75%"></div>
          </div>
        </div>
        <div class="skeleton-article">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-line" style="width:95px;height:10px"></div>
            <div class="skeleton sk-title" style="width:78%"></div>
            <div class="skeleton sk-line" style="width:88%"></div>
            <div class="skeleton sk-line" style="width:68%"></div>
          </div>
        </div>
        <div class="skeleton-article">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton sk-line" style="width:70px;height:10px"></div>
            <div class="skeleton sk-title" style="width:80%"></div>
            <div class="skeleton sk-line" style="width:92%"></div>
            <div class="skeleton sk-line" style="width:72%"></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ CONTACT ============ -->
  <section class="contact-section" id="contact">
    <div class="wrap">
      <div class="contact-grid">
        <div class="reveal">
          <h2 class="contact-lead">Une idée de plateforme à construire ? Parlons-en.</h2>
          <p class="contact-sub">Ouvert aux collaborations de recherche, aux projets de plateformes pour l'Afrique de l'Ouest, et aux échanges techniques.</p>

          <div class="contact-links">
            <a class="contact-link" href="mailto:contact@georgessomboro.com">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
              contact@georgessomboro.com
            </a>
            <a class="contact-link" href="https://linkedin.com" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7M7 7v.01M12 17v-4.5a2 2 0 0 1 4 0V17M12 12.5V17"/></svg>
              LinkedIn — annonces MRL &amp; ambitions
            </a>
            <a class="contact-link" href="https://github.com" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6"><path d="M12 2a10 10 0 0 0-3.16 19.5c.5.1.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.69 0 3.85-2.35 4.7-4.58 4.94.36.31.68.92.68 1.85v2.75c0 .26.18.57.69.48A10 10 0 0 0 12 2Z"/></svg>
              GitHub — code &amp; expérimentations
            </a>
            <a class="contact-link" href="#top">
              <svg viewBox="0 0 24 24" fill="none" stroke-width="1.6"><path d="M12 21V3M5 10l7-7 7 7"/></svg>
              Cotonou, Bénin — disponible à distance
            </a>
          </div>
        </div>

        <form class="reveal" id="contact-form">
          <div class="field">
            <label for="name">Nom</label>
            <input type="text" id="name" name="name" placeholder="Votre nom" required>
          </div>
          <div class="field">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" placeholder="vous@exemple.com" required>
          </div>
          <div class="field">
            <label for="message">Message</label>
            <textarea id="message" name="message" placeholder="Décrivez votre projet ou votre question..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center;">Envoyer le message</button>
          <p class="form-note" id="form-note">Réponse habituelle en 48h.</p>
        </form>
      </div>
    </div>
  </section>

</main>

<footer class="site-footer">
  <div class="wrap">
    <span>© 2026 Georges Somboro Korogone</span>
    <div style="display: flex; gap: 16px; align-items: center;">
      <a href="admin.html" class="admin-trigger-footer">Console Admin</a>
      <a href="#top" class="footer-back-top">Haut de page ↑</a>
    </div>
  </div>
</footer>

<nav class="bottom-nav" id="bottom-nav" aria-label="Navigation principale">
  <a href="#top" class="bottom-nav-item is-active" data-section="top">
    <svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9.5a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10"/></svg>
    Accueil
  </a>
  <a href="#services" class="bottom-nav-item" data-section="services">
    <svg viewBox="0 0 24 24"><path d="M4 4h16v4H4zM4 12h16v8H4z"/></svg>
    Services
  </a>
  <a href="#projets" class="bottom-nav-item" data-section="projets">
    <svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.2"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.2"/></svg>
    Projets
  </a>
  <a href="#articles" class="bottom-nav-item" data-section="articles">
    <svg viewBox="0 0 24 24"><path d="M5 4h11l3 3v13H5z"/><path d="M9 10h6M9 14h6M9 18h3"/></svg>
    Articles
  </a>
  <a href="#contact" class="bottom-nav-item" data-section="contact">
    <svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>
    Contact
  </a>
</nav>

<!-- Error toast -->
<div class="error-toast" id="error-toast" role="alert">
  <svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 8v4M12 16h.01"/>
  </svg>
  <span id="error-toast-msg">Impossible de charger les données.</span>
  <button class="error-toast-close" id="error-toast-close" aria-label="Fermer">×</button>
</div>

<!-- Supabase SDK -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
<!-- Config -->
<script src="supabase-config.js"></script>
<!-- Main script -->
<script src="script.js"></script>
</body>
</html>
Terminé
