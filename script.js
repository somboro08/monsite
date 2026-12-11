/* Portfolio — Georges Somboro Korogone
   Contenu piloté par Supabase (admin.html), avec contenu local de secours. */
(function () {
  "use strict";

  var supabase = null, supabaseReady = false;
  try {
    if (typeof window.supabase !== 'undefined' && typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL !== 'VOTRE_SUPABASE_URL') {
      supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      supabaseReady = true;
    }
  } catch (e) { console.warn('Supabase non initialisé', e); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var toast = document.getElementById('error-toast'), toastMsg = document.getElementById('error-toast-msg'), toastTimer;
  function showError(m) {
    if (!toast) return;
    toastMsg.textContent = m; toast.classList.add('is-visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 5000);
  }

  /* ---------- Projets : seuls ceux-ci sont affichés ---------- */
  var KEEP = [
    { match: /^fox\b/i, name: 'FOX', tag: 'EdTech', desc: "Plateforme d'apprentissage pour l'entrepreneuriat et les carrières tech : quiz, certificats et contenus par filière pour l'Afrique francophone." },
    { match: /^diasporaconnect/i, name: 'DiasporaConnect', tag: 'Blockchain', desc: 'Transfert de fonds pour la diaspora sur Stellar/Soroban, avec smart contracts Rust et portefeuille Freighter.' },
    { match: /^(casa)?flex\b/i, name: 'Flex', tag: 'Logement · En cours', desc: "Application mobile de logement pour les villes secondaires d'Afrique de l'Ouest (pilote à Parakou), avec trois rôles : voyageur, hôte et agent." },
    { match: /^yonwa/i, name: 'Yonwa', tag: 'Tourisme & culture', desc: 'Valorisation du patrimoine culturel et touristique béninois : destinations, artisans, guides et événements.' },
    { match: /^evalia/i, name: 'Evalia', tag: 'Évaluations', desc: "Évaluation numérique des étudiants, en versions mobile (Flutter) et desktop (Electron)." },
    { match: /^paybubble/i, name: 'PayBubble SDK', tag: 'Paiement', desc: "Paiement en bulle flottante intégré aux réseaux sociaux, pour supprimer l'abandon d'achat dû aux redirections." },
    { match: /^exalab/i, name: 'ExaLab', tag: 'Examens', desc: "Préparation aux examens avec l'IA (Gemini), éditeur LaTeX et chat en streaming, en Flutter." },
    { match: /^eventflow/i, name: 'EventFlow Pro', tag: 'Concept', desc: "SaaS de gestion d'événements en Next.js et TypeScript : agenda récursif et emails multi-tenant." }
  ];

  function renderProjects(projects) {
    var el = document.getElementById('projects-grid');
    if (!el) return;
    var html = '';
    KEEP.forEach(function (k) {
      var p = (projects || []).filter(function (x) { return k.match.test(x.name || ''); })[0];
      if (!p && projects && projects.length) { /* absent de la base : contenu local */ }
      html += '<div class="row"><h3>' + esc(k.name) + '</h3><p>' + esc(k.desc) + '</p><span class="tag">' + esc(k.tag) + '</span></div>';
    });
    el.innerHTML = html;
  }

  /* ---------- Parcours ---------- */
  var STATIC_EXPERIENCES = [
    { period: '2023 — 2026', role: 'Étudiant en Licence 3 MIA', description: 'Licence en Mathématiques, Informatique et Applications à FAST — Université d\'Abomey-Calavi. Travaux académiques et rapport de stage (Bithèque).', org: 'FAST-UAC' },
    { period: '2024 — présent', role: 'Co-fondateur, Mathematicians Research Lab (MRL)', description: 'Lab de recherche appliquée — projets en optimisation de modèles IA (Fast-Latent Basis) et plateformes d\'intelligence économique.', org: 'MRL' },
    { period: '2024 — présent', role: 'Co-fondateur, Club DevMa', description: 'Communauté étudiante pour la formation pratique en développement et l\'organisation d\'ateliers et hackathons.', org: 'Club DevMa' },
    { period: '2025', role: 'Finaliste, Falling Walls Lab', description: 'Finaliste de la compétition internationale présentant des travaux de recherche appliquée.', org: 'Falling Walls Lab' },
    { period: '2026', role: 'Participant — MIABE Hackathon / Yobu / DiasporaConnect', description: 'Participation à des candidatures et hackathons régionaux pour les projets DiasporaConnect et Yobu.', org: 'Hackathons & concours' },
  ];

  function renderExperiences(list) {
    var el = document.getElementById('experiences-list');
    if (!el) return;
    el.innerHTML = (list || []).map(function (e) {
      return '<div class="row exp"><span class="period">' + esc(e.period) + '</span>' +
        '<div><h3>' + esc(e.role) + '</h3><p>' + esc(e.description) + '</p></div>' +
        '<span class="tag">' + esc(e.org) + '</span></div>';
    }).join('');
  }

  function load(table, render, fallback) {
    if (!supabaseReady) { render(fallback); return; }
    supabase.from(table).select('*').order('sort_order', { ascending: true }).then(function (res) {
      if (res.error) { showError('Chargement impossible (' + table + '). Contenu local affiché.'); render(fallback); }
      else if (!res.data || !res.data.length) { render(fallback); }
      else { render(res.data); }
    }).catch(function () { showError('Connexion Supabase impossible.'); render(fallback); });
  }

  load('projects', renderProjects, []);
  load('experiences', renderExperiences, STATIC_EXPERIENCES);
})();
