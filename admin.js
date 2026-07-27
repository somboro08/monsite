/* ===========================================================
   Georges Somboro Korogone — Admin Console
   admin.js — Full CRUD + Supabase Storage uploads
   =========================================================== */

(function () {
  "use strict";

  // =========================================================
  // 1. SUPABASE INIT
  // =========================================================
  var sb = null;
  var ready = false;

  var dbDot = document.getElementById('db-dot');
  var dbLabel = document.getElementById('db-status-label');

  function setDbStatus(state) {
    if (!dbDot || !dbLabel) return;
    dbDot.className = 'admin-db-dot ' + state;
    dbLabel.textContent = state === 'connected' ? 'Connecté' : state === 'error' ? 'Hors-ligne' : 'Connexion…';
  }

  try {
    if (
      typeof window.supabase !== 'undefined' &&
      typeof SUPABASE_URL !== 'undefined' &&
      SUPABASE_URL !== 'VOTRE_SUPABASE_URL'
    ) {
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      ready = true;
      setDbStatus('connected');
    } else {
      setDbStatus('error');
      showToast('Supabase non configuré. Renseignez supabase-config.js', true);
    }
  } catch (e) {
    setDbStatus('error');
    showToast('Impossible d\'initialiser Supabase.', true);
  }

  // =========================================================
  // 2. TOAST
  // =========================================================
  var toast = document.getElementById('error-toast');
  var toastMsg = document.getElementById('error-toast-msg');
  var toastClose = document.getElementById('error-toast-close');
  var toastTimer = null;

  function showToast(msg, isError) {
    if (!toast) return;
    if (toastMsg) toastMsg.textContent = msg;
    toast.style.background = isError ? 'var(--pastel-red-bg)' : 'var(--pastel-green-bg)';
    toast.style.color = isError ? 'var(--pastel-red-fg)' : 'var(--pastel-green-fg)';
    toast.style.borderColor = isError ? 'var(--pastel-red-fg)' : 'var(--pastel-green-fg)';
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 5000);
  }

  if (toastClose) toastClose.addEventListener('click', function () { toast.classList.remove('is-visible'); });

  // =========================================================
  // 3. THEME TOGGLE
  // =========================================================
  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var themes = ['light', 'dark', 'solarized-light', 'solarized-dark'];

  try {
    var saved = localStorage.getItem('gsk-theme');
    if (saved) root.setAttribute('data-theme', saved);
  } catch (e) {}

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var cur = root.getAttribute('data-theme') || 'light';
      var next = themes[(themes.indexOf(cur) + 1) % themes.length];
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('gsk-theme', next); } catch (e) {}
    });
  }

  // =========================================================
  // 4. TAB NAVIGATION
  // =========================================================
  var tabs = document.querySelectorAll('.admin-tab');
  var panels = document.querySelectorAll('.admin-panel');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.classList.remove('is-active'); });
      panels.forEach(function (p) { p.classList.remove('is-active'); });
      tab.classList.add('is-active');
      var panel = document.getElementById('panel-' + tab.dataset.panel);
      if (panel) panel.classList.add('is-active');
    });
  });

  // =========================================================
  // 5. ESCAPE UTILITY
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

  // =========================================================
  // 6. MODAL
  // =========================================================
  var modal = document.getElementById('item-modal');
  var modalTitle = document.getElementById('modal-title');
  var modalBody = document.getElementById('modal-body');
  var modalSave = document.getElementById('modal-save');
  var modalSaveLabel = document.getElementById('modal-save-label');
  var modalCancel = document.getElementById('modal-cancel');
  var modalClose = document.getElementById('modal-close');

  var currentSaveHandler = null;

  function openModal(title, bodyHtml, saveHandler) {
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.innerHTML = bodyHtml;
    if (modalSaveLabel) modalSaveLabel.textContent = 'Enregistrer';
    currentSaveHandler = saveHandler;
    if (modal) modal.classList.add('is-open');
  }

  function closeModal() {
    if (modal) modal.classList.remove('is-open');
    currentSaveHandler = null;
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalCancel) modalCancel.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }

  if (modalSave) {
    modalSave.addEventListener('click', function () {
      if (currentSaveHandler) currentSaveHandler();
    });
  }

  // =========================================================
  // 7. CONFIRM DIALOG
  // =========================================================
  var confirmDialog = document.getElementById('confirm-dialog');
  var confirmOk = document.getElementById('confirm-ok');
  var confirmCancel = document.getElementById('confirm-cancel');
  var pendingDeleteFn = null;

  function openConfirm(deleteFn) {
    pendingDeleteFn = deleteFn;
    if (confirmDialog) confirmDialog.classList.add('is-open');
  }

  function closeConfirm() {
    pendingDeleteFn = null;
    if (confirmDialog) confirmDialog.classList.remove('is-open');
  }

  if (confirmCancel) confirmCancel.addEventListener('click', closeConfirm);
  if (confirmOk) {
    confirmOk.addEventListener('click', function () {
      if (pendingDeleteFn) pendingDeleteFn();
      closeConfirm();
    });
  }

  // =========================================================
  // 8. IMAGE UPLOAD TO SUPABASE STORAGE
  // =========================================================
  function buildUploadZone(inputId, previewId, urlId, bucket) {
    return (
      '<div class="a-field">' +
        '<label>Image de fond (optionnel)</label>' +
        '<div class="img-upload-zone">' +
          '<input type="file" id="' + inputId + '" accept="image/*">' +
          '<p class="img-upload-label">Cliquez ou glissez une image ici<br><span style="font-size:10px;opacity:.6">JPG, PNG, WebP — max 5 Mo</span></p>' +
        '</div>' +
        '<img class="img-preview" id="' + previewId + '" alt="Aperçu">' +
        '<p class="img-url-display" id="' + urlId + '"></p>' +
      '</div>'
    );
  }

  function setupImageUpload(inputId, previewId, urlId, bucket) {
    var input = document.getElementById(inputId);
    var preview = document.getElementById(previewId);
    var urlDisplay = document.getElementById(urlId);

    if (!input) return;

    input.addEventListener('change', function () {
      var file = input.files[0];
      if (!file) return;

      // Local preview
      var reader = new FileReader();
      reader.onload = function (e) {
        if (preview) {
          preview.src = e.target.result;
          preview.classList.add('is-visible');
        }
      };
      reader.readAsDataURL(file);

      // Upload to Supabase Storage
      if (!ready) {
        if (urlDisplay) {
          urlDisplay.textContent = '⚠ Supabase non configuré — image non uploadée';
          urlDisplay.classList.add('is-visible');
        }
        return;
      }

      var filename = Date.now() + '-' + file.name.replace(/\s+/g, '-');

      sb.storage
        .from(bucket)
        .upload(filename, file, { cacheControl: '3600', upsert: false })
        .then(function (res) {
          if (res.error) {
            showToast('Erreur upload : ' + res.error.message, true);
            return;
          }

          var publicUrlRes = sb.storage.from(bucket).getPublicUrl(filename);
          var publicUrl = publicUrlRes.data && publicUrlRes.data.publicUrl;

          if (urlDisplay) {
            urlDisplay.textContent = publicUrl;
            urlDisplay.classList.add('is-visible');
            urlDisplay.dataset.value = publicUrl;
          }
        })
        .catch(function (err) {
          showToast('Erreur réseau upload', true);
        });
    });
  }

  // =========================================================
  // 9. PROJECTS CRUD
  // =========================================================
  var projects = [];

  function loadProjects() {
    var list = document.getElementById('list-projects');
    var count = document.getElementById('count-projects');
    if (!list) return;

    if (!ready) {
      list.innerHTML = '<div style="padding:24px 20px;font-family:var(--font-mono);font-size:12px;color:var(--muted);">Supabase non configuré.</div>';
      return;
    }

    list.innerHTML = '<div style="padding:32px;text-align:center;"><span class="spinner"></span></div>';

    sb.from('projects').select('*').order('sort_order', { ascending: true })
      .then(function (res) {
        if (res.error) { showToast('Erreur chargement projets : ' + res.error.message, true); return; }
        projects = res.data || [];
        if (count) count.textContent = projects.length + ' projet' + (projects.length !== 1 ? 's' : '');
        renderProjectList();
      })
      .catch(function () { showToast('Erreur réseau (projets)', true); });
  }

  function renderProjectList() {
    var list = document.getElementById('list-projects');
    if (!list) return;

    if (!projects.length) {
      list.innerHTML = '<div style="padding:24px 20px;font-family:var(--font-mono);font-size:12px;color:var(--muted);">Aucun projet. Ajoutez-en un ci-dessous.</div>';
      return;
    }

    var html = '';
    projects.forEach(function (p) {
      var imgHtml = p.image_url
        ? '<img class="admin-item-img" src="' + esc(p.image_url) + '" alt="">'
        : '<div class="admin-item-img-placeholder">IMG</div>';

      html +=
        '<div class="admin-item" data-id="' + esc(p.id) + '">' +
          '<span class="admin-item-drag">⠿</span>' +
          imgHtml +
          '<div class="admin-item-info">' +
            '<p class="admin-item-name">' + esc(p.name) + '</p>' +
            '<p class="admin-item-meta">' + esc(p.status_label || p.status || '') + ' — ' + esc((p.stack || []).join(', ')) + '</p>' +
          '</div>' +
          '<div class="admin-item-actions">' +
            '<button class="ib" onclick="window._adminEditProject(\'' + esc(p.id) + '\')" title="Modifier">' +
              '<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
            '</button>' +
            '<button class="ib ib-delete" onclick="window._adminDeleteProject(\'' + esc(p.id) + '\')" title="Supprimer">' +
              '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>';
    });

    list.innerHTML = html;
  }

  function projectFormHtml(p) {
    p = p || {};
    return (
      '<div class="a-field"><label>Nom du projet *</label><input type="text" id="f-name" value="' + esc(p.name || '') + '" required></div>' +
      '<div class="a-field"><label>Description</label><textarea id="f-desc">' + esc(p.description || '') + '</textarea></div>' +
      '<div class="a-field"><label>Statut</label><select id="f-status">' +
        '<option value="progress"' + (p.status === 'progress' ? ' selected' : '') + '>En cours</option>' +
        '<option value="deployed"' + (p.status === 'deployed' ? ' selected' : '') + '>Livré / Production</option>' +
        '<option value="research"' + (p.status === 'research' ? ' selected' : '') + '>Recherche / Spécification</option>' +
      '</select></div>' +
      '<div class="a-field"><label>Libellé du statut</label><input type="text" id="f-status-label" value="' + esc(p.status_label || '') + '" placeholder="Ex: Livré, En cours…"></div>' +
      '<div class="a-field"><label>Stack (séparés par des virgules)</label><input type="text" id="f-stack" value="' + esc((p.stack || []).join(', ')) + '" placeholder="Flutter, Node.js, PostgreSQL"></div>' +
      buildUploadZone('f-img-input', 'f-img-preview', 'f-img-url', STORAGE_BUCKETS.projects) +
      (p.image_url ? '<p style="font-family:var(--font-mono);font-size:10px;color:var(--muted);margin-top:6px;">Image actuelle : <a href="' + esc(p.image_url) + '" target="_blank" style="color:var(--pastel-blue-fg)">' + esc(p.image_url) + '</a></p>' : '')
    );
  }

  function saveProject(existing) {
    var name = document.getElementById('f-name');
    if (!name || !name.value.trim()) { showToast('Le nom est requis.', true); return; }

    var urlDisplay = document.getElementById('f-img-url');
    var imageUrl = (urlDisplay && urlDisplay.dataset.value) ? urlDisplay.dataset.value : (existing ? existing.image_url : null);

    var stack = (document.getElementById('f-stack').value || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);

    var payload = {
      name: name.value.trim(),
      description: document.getElementById('f-desc').value.trim(),
      status: document.getElementById('f-status').value,
      status_label: document.getElementById('f-status-label').value.trim(),
      stack: stack,
      image_url: imageUrl,
    };

    if (modalSaveLabel) modalSaveLabel.innerHTML = '<span class="spinner" style="width:14px;height:14px;border-width:2px;vertical-align:middle"></span> Enregistrement…';

    var promise = existing
      ? sb.from('projects').update(payload).eq('id', existing.id)
      : sb.from('projects').insert(Object.assign({ sort_order: projects.length }, payload));

    promise.then(function (res) {
      if (res.error) { showToast('Erreur : ' + res.error.message, true); if (modalSaveLabel) modalSaveLabel.textContent = 'Enregistrer'; return; }
      showToast(existing ? 'Projet mis à jour !' : 'Projet ajouté !', false);
      closeModal();
      loadProjects();
    }).catch(function () { showToast('Erreur réseau.', true); if (modalSaveLabel) modalSaveLabel.textContent = 'Enregistrer'; });
  }

  window._adminEditProject = function (id) {
    var p = projects.find(function (x) { return x.id === id; });
    if (!p) return;
    openModal('Modifier le projet', projectFormHtml(p), function () { saveProject(p); });
    setupImageUpload('f-img-input', 'f-img-preview', 'f-img-url', STORAGE_BUCKETS.projects);
  };

  window._adminDeleteProject = function (id) {
    openConfirm(function () {
      sb.from('projects').delete().eq('id', id).then(function (res) {
        if (res.error) { showToast('Erreur suppression : ' + res.error.message, true); return; }
        showToast('Projet supprimé.', false);
        loadProjects();
      });
    });
  };

  var btnAddProject = document.getElementById('btn-add-project');
  if (btnAddProject) {
    btnAddProject.addEventListener('click', function () {
      openModal('Ajouter un projet', projectFormHtml(), function () { saveProject(null); });
      setupImageUpload('f-img-input', 'f-img-preview', 'f-img-url', STORAGE_BUCKETS.projects);
    });
  }

  // =========================================================
  // 10. EVENTS CRUD
  // =========================================================
  var events = [];

  function loadEvents() {
    var list = document.getElementById('list-events');
    var count = document.getElementById('count-events');
    if (!list || !ready) return;

    list.innerHTML = '<div style="padding:32px;text-align:center;"><span class="spinner"></span></div>';

    sb.from('events').select('*').order('sort_order', { ascending: true })
      .then(function (res) {
        if (res.error) { showToast('Erreur chargement événements', true); return; }
        events = res.data || [];
        if (count) count.textContent = events.length + ' événement' + (events.length !== 1 ? 's' : '');
        renderEventList();
      });
  }

  function renderEventList() {
    var list = document.getElementById('list-events');
    if (!list) return;
    if (!events.length) { list.innerHTML = '<div style="padding:24px 20px;font-family:var(--font-mono);font-size:12px;color:var(--muted);">Aucun événement.</div>'; return; }

    var html = '';
    events.forEach(function (e) {
      html +=
        '<div class="admin-item" data-id="' + esc(e.id) + '">' +
          '<span class="admin-item-drag">⠿</span>' +
          '<div class="admin-item-info">' +
            '<p class="admin-item-name">' + esc(e.title) + '</p>' +
            '<p class="admin-item-meta">' + esc(e.date || '') + ' — ' + esc(e.kind || '') + ' — ' + esc(e.place || '') + '</p>' +
          '</div>' +
          '<div class="admin-item-actions">' +
            '<button class="ib" onclick="window._adminEditEvent(\'' + esc(e.id) + '\')">' +
              '<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
            '</button>' +
            '<button class="ib ib-delete" onclick="window._adminDeleteEvent(\'' + esc(e.id) + '\')">' +
              '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>';
    });
    list.innerHTML = html;
  }

  function eventFormHtml(e) {
    e = e || {};
    return (
      '<div class="a-field"><label>Date *</label><input type="text" id="f-date" value="' + esc(e.date || '') + '" placeholder="Juin 2026"></div>' +
      '<div class="a-field"><label>Titre *</label><input type="text" id="f-title" value="' + esc(e.title || '') + '"></div>' +
      '<div class="a-field"><label>Description</label><textarea id="f-desc">' + esc(e.description || '') + '</textarea></div>' +
      '<div class="a-field"><label>Lieu</label><input type="text" id="f-place" value="' + esc(e.place || '') + '"></div>' +
      '<div class="a-field"><label>Type</label><select id="f-kind"><option value="competition"' + (e.kind === 'competition' ? ' selected' : '') + '>Compétition</option><option value="initiative"' + (e.kind === 'initiative' ? ' selected' : '') + '>Initiative</option></select></div>'
    );
  }

  function saveEvent(existing) {
    var title = document.getElementById('f-title');
    if (!title || !title.value.trim()) { showToast('Le titre est requis.', true); return; }

    var payload = {
      date: document.getElementById('f-date').value.trim(),
      title: title.value.trim(),
      description: document.getElementById('f-desc').value.trim(),
      place: document.getElementById('f-place').value.trim(),
      kind: document.getElementById('f-kind').value,
    };

    var promise = existing
      ? sb.from('events').update(payload).eq('id', existing.id)
      : sb.from('events').insert(Object.assign({ sort_order: events.length }, payload));

    promise.then(function (res) {
      if (res.error) { showToast('Erreur : ' + res.error.message, true); return; }
      showToast(existing ? 'Événement mis à jour !' : 'Événement ajouté !', false);
      closeModal();
      loadEvents();
    });
  }

  window._adminEditEvent = function (id) {
    var e = events.find(function (x) { return x.id === id; });
    if (!e) return;
    openModal('Modifier l\'événement', eventFormHtml(e), function () { saveEvent(e); });
  };

  window._adminDeleteEvent = function (id) {
    openConfirm(function () {
      sb.from('events').delete().eq('id', id).then(function (res) {
        if (res.error) { showToast('Erreur suppression', true); return; }
        showToast('Événement supprimé.', false);
        loadEvents();
      });
    });
  };

  var btnAddEvent = document.getElementById('btn-add-event');
  if (btnAddEvent) btnAddEvent.addEventListener('click', function () {
    openModal('Ajouter un événement', eventFormHtml(), function () { saveEvent(null); });
  });

  // =========================================================
  // 11. ARTICLES CRUD
  // =========================================================
  var articles = [];

  function loadArticles() {
    var list = document.getElementById('list-articles');
    var count = document.getElementById('count-articles');
    if (!list || !ready) return;

    list.innerHTML = '<div style="padding:32px;text-align:center;"><span class="spinner"></span></div>';

    sb.from('articles').select('*').order('sort_order', { ascending: true })
      .then(function (res) {
        if (res.error) { showToast('Erreur chargement articles', true); return; }
        articles = res.data || [];
        if (count) count.textContent = articles.length + ' article' + (articles.length !== 1 ? 's' : '');
        renderArticleList();
      });
  }

  function renderArticleList() {
    var list = document.getElementById('list-articles');
    if (!list) return;
    if (!articles.length) { list.innerHTML = '<div style="padding:24px 20px;font-family:var(--font-mono);font-size:12px;color:var(--muted);">Aucun article.</div>'; return; }

    var html = '';
    articles.forEach(function (a) {
      var imgHtml = a.image_url
        ? '<img class="admin-item-img" src="' + esc(a.image_url) + '" alt="">'
        : '<div class="admin-item-img-placeholder">IMG</div>';

      html +=
        '<div class="admin-item" data-id="' + esc(a.id) + '">' +
          '<span class="admin-item-drag">⠿</span>' +
          imgHtml +
          '<div class="admin-item-info">' +
            '<p class="admin-item-name">' + esc(a.title) + '</p>' +
            '<p class="admin-item-meta">' + esc(a.category || '') + ' — ' + esc(a.status || 'draft') + '</p>' +
          '</div>' +
          '<div class="admin-item-actions">' +
            '<button class="ib" onclick="window._adminEditArticle(\'' + esc(a.id) + '\')">' +
              '<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
            '</button>' +
            '<button class="ib ib-delete" onclick="window._adminDeleteArticle(\'' + esc(a.id) + '\')">' +
              '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>';
    });
    list.innerHTML = html;
  }

  function articleFormHtml(a) {
    a = a || {};
    return (
      '<div class="a-field"><label>Catégorie *</label><input type="text" id="f-category" value="' + esc(a.category || '') + '" placeholder="Recherche, Notes techniques…"></div>' +
      '<div class="a-field"><label>Titre *</label><input type="text" id="f-title" value="' + esc(a.title || '') + '"></div>' +
      '<div class="a-field"><label>Extrait</label><textarea id="f-excerpt">' + esc(a.excerpt || '') + '</textarea></div>' +
      '<div class="a-field"><label>Statut</label><select id="f-status"><option value="draft"' + (a.status !== 'published' ? ' selected' : '') + '>À paraître (draft)</option><option value="published"' + (a.status === 'published' ? ' selected' : '') + '>Publié</option></select></div>' +
      buildUploadZone('f-img-input', 'f-img-preview', 'f-img-url', STORAGE_BUCKETS.articles) +
      (a.image_url ? '<p style="font-family:var(--font-mono);font-size:10px;color:var(--muted);margin-top:6px;">Image actuelle : <a href="' + esc(a.image_url) + '" target="_blank" style="color:var(--pastel-blue-fg)">' + esc(a.image_url) + '</a></p>' : '')
    );
  }

  function saveArticle(existing) {
    var title = document.getElementById('f-title');
    if (!title || !title.value.trim()) { showToast('Le titre est requis.', true); return; }

    var urlDisplay = document.getElementById('f-img-url');
    var imageUrl = (urlDisplay && urlDisplay.dataset.value) ? urlDisplay.dataset.value : (existing ? existing.image_url : null);

    var payload = {
      category: document.getElementById('f-category').value.trim(),
      title: title.value.trim(),
      excerpt: document.getElementById('f-excerpt').value.trim(),
      status: document.getElementById('f-status').value,
      image_url: imageUrl,
    };

    var promise = existing
      ? sb.from('articles').update(payload).eq('id', existing.id)
      : sb.from('articles').insert(Object.assign({ sort_order: articles.length }, payload));

    promise.then(function (res) {
      if (res.error) { showToast('Erreur : ' + res.error.message, true); return; }
      showToast(existing ? 'Article mis à jour !' : 'Article ajouté !', false);
      closeModal();
      loadArticles();
    });
  }

  window._adminEditArticle = function (id) {
    var a = articles.find(function (x) { return x.id === id; });
    if (!a) return;
    openModal('Modifier l\'article', articleFormHtml(a), function () { saveArticle(a); });
    setupImageUpload('f-img-input', 'f-img-preview', 'f-img-url', STORAGE_BUCKETS.articles);
  };

  window._adminDeleteArticle = function (id) {
    openConfirm(function () {
      sb.from('articles').delete().eq('id', id).then(function (res) {
        if (res.error) { showToast('Erreur suppression', true); return; }
        showToast('Article supprimé.', false);
        loadArticles();
      });
    });
  };

  var btnAddArticle = document.getElementById('btn-add-article');
  if (btnAddArticle) btnAddArticle.addEventListener('click', function () {
    openModal('Ajouter un article', articleFormHtml(), function () { saveArticle(null); });
    setupImageUpload('f-img-input', 'f-img-preview', 'f-img-url', STORAGE_BUCKETS.articles);
  });

  // =========================================================
  // 12. EXPERIENCES CRUD
  // =========================================================
  var experiences = [];

  function loadExperiences() {
    var list = document.getElementById('list-experiences');
    var count = document.getElementById('count-experiences');
    if (!list || !ready) return;

    list.innerHTML = '<div style="padding:32px;text-align:center;"><span class="spinner"></span></div>';

    sb.from('experiences').select('*').order('sort_order', { ascending: true })
      .then(function (res) {
        if (res.error) { showToast('Erreur chargement expériences', true); return; }
        experiences = res.data || [];
        if (count) count.textContent = experiences.length + ' entrée' + (experiences.length !== 1 ? 's' : '');
        renderExperienceList();
      });
  }

  function renderExperienceList() {
    var list = document.getElementById('list-experiences');
    if (!list) return;
    if (!experiences.length) { list.innerHTML = '<div style="padding:24px 20px;font-family:var(--font-mono);font-size:12px;color:var(--muted);">Aucune expérience.</div>'; return; }

    var html = '';
    experiences.forEach(function (e) {
      html +=
        '<div class="admin-item" data-id="' + esc(e.id) + '">' +
          '<span class="admin-item-drag">⠿</span>' +
          '<div class="admin-item-info">' +
            '<p class="admin-item-name">' + esc(e.role) + '</p>' +
            '<p class="admin-item-meta">' + esc(e.period || '') + ' — ' + esc(e.org || '') + '</p>' +
          '</div>' +
          '<div class="admin-item-actions">' +
            '<button class="ib" onclick="window._adminEditExp(\'' + esc(e.id) + '\')">' +
              '<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
            '</button>' +
            '<button class="ib ib-delete" onclick="window._adminDeleteExp(\'' + esc(e.id) + '\')">' +
              '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>';
    });
    list.innerHTML = html;
  }

  function expFormHtml(e) {
    e = e || {};
    return (
      '<div class="a-field"><label>Période *</label><input type="text" id="f-period" value="' + esc(e.period || '') + '" placeholder="2022 — 2026"></div>' +
      '<div class="a-field"><label>Rôle / Titre *</label><input type="text" id="f-role" value="' + esc(e.role || '') + '"></div>' +
      '<div class="a-field"><label>Organisation</label><input type="text" id="f-org" value="' + esc(e.org || '') + '"></div>' +
      '<div class="a-field"><label>Description</label><textarea id="f-desc">' + esc(e.description || '') + '</textarea></div>'
    );
  }

  function saveExp(existing) {
    var role = document.getElementById('f-role');
    if (!role || !role.value.trim()) { showToast('Le rôle est requis.', true); return; }

    var payload = {
      period: document.getElementById('f-period').value.trim(),
      role: role.value.trim(),
      org: document.getElementById('f-org').value.trim(),
      description: document.getElementById('f-desc').value.trim(),
    };

    var promise = existing
      ? sb.from('experiences').update(payload).eq('id', existing.id)
      : sb.from('experiences').insert(Object.assign({ sort_order: experiences.length }, payload));

    promise.then(function (res) {
      if (res.error) { showToast('Erreur : ' + res.error.message, true); return; }
      showToast(existing ? 'Expérience mise à jour !' : 'Expérience ajoutée !', false);
      closeModal();
      loadExperiences();
    });
  }

  window._adminEditExp = function (id) {
    var e = experiences.find(function (x) { return x.id === id; });
    if (!e) return;
    openModal('Modifier l\'expérience', expFormHtml(e), function () { saveExp(e); });
  };

  window._adminDeleteExp = function (id) {
    openConfirm(function () {
      sb.from('experiences').delete().eq('id', id).then(function (res) {
        if (res.error) { showToast('Erreur suppression', true); return; }
        showToast('Expérience supprimée.', false);
        loadExperiences();
      });
    });
  };

  var btnAddExp = document.getElementById('btn-add-experience');
  if (btnAddExp) btnAddExp.addEventListener('click', function () {
    openModal('Ajouter une expérience', expFormHtml(), function () { saveExp(null); });
  });

  // =========================================================
  // 13. SETTINGS CRUD
  // =========================================================
  var settingsMap = {};

  function loadSettings() {
    if (!ready) return;
    sb.from('settings').select('key, value')
      .then(function (res) {
        if (res.error || !res.data) return;
        res.data.forEach(function (row) { settingsMap[row.key] = row.value; });
        fillSettingsForm();
      });
  }

  function fillSettingsForm() {
    var fields = {
      'hero_eyebrow': 's-eyebrow',
      'hero_name_html': 's-name',
      'hero_title': 's-title',
      'hero_location': 's-location',
      'hero_affiliation': 's-affiliation',
      'hero_role': 's-role',
      'stat_projects': 's-stat-projects',
      'stat_structures': 's-stat-structures',
      'stat_gain': 's-stat-gain',
    };

    Object.keys(fields).forEach(function (key) {
      var el = document.getElementById(fields[key]);
      if (el && settingsMap[key] !== undefined) el.value = settingsMap[key];
    });
  }

  function saveSettings() {
    if (!ready) { showToast('Supabase non configuré.', true); return; }

    var feedback = document.getElementById('settings-feedback');
    if (feedback) { feedback.textContent = 'Enregistrement…'; feedback.style.color = 'var(--muted)'; }

    var fields = {
      'hero_eyebrow': 's-eyebrow',
      'hero_name_html': 's-name',
      'hero_title': 's-title',
      'hero_location': 's-location',
      'hero_affiliation': 's-affiliation',
      'hero_role': 's-role',
      'stat_projects': 's-stat-projects',
      'stat_structures': 's-stat-structures',
      'stat_gain': 's-stat-gain',
    };

    var rows = [];
    Object.keys(fields).forEach(function (key) {
      var el = document.getElementById(fields[key]);
      if (el) rows.push({ key: key, value: el.value });
    });

    // Upsert all rows
    sb.from('settings').upsert(rows, { onConflict: 'key' })
      .then(function (res) {
        if (res.error) {
          showToast('Erreur enregistrement paramètres : ' + res.error.message, true);
          if (feedback) { feedback.textContent = 'Erreur.'; feedback.style.color = 'var(--pastel-red-fg)'; }
          return;
        }
        showToast('Paramètres enregistrés !', false);
        if (feedback) { feedback.textContent = 'Enregistré ✓'; feedback.style.color = 'var(--pastel-green-fg)'; }
      });
  }

  var btnSaveSettings = document.getElementById('btn-save-settings');
  if (btnSaveSettings) btnSaveSettings.addEventListener('click', saveSettings);

  var btnLoadSettings = document.getElementById('btn-load-settings');
  if (btnLoadSettings) btnLoadSettings.addEventListener('click', loadSettings);

  // =========================================================
  // 14. INIT — Load all data
  // =========================================================
  if (ready) {
    loadProjects();
    loadEvents();
    loadArticles();
    loadExperiences();
    loadSettings();
  } else {
    // Show "not configured" in all lists
    ['list-projects', 'list-events', 'list-articles', 'list-experiences'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = '<div style="padding:24px 20px;font-family:var(--font-mono);font-size:12px;color:var(--muted);">⚠ Supabase non configuré. Renseignez votre URL et Anon Key dans supabase-config.js</div>';
    });
  }

})();
