/* ==========================================================================
   Ansor.studio — Interactive UI Controller
   Handles theme toggle, showcase carousel, filter/search, accessible modals,
   screenshot lightbox, and consultation brief builder.
   ========================================================================== */

(function () {
  'use strict';

  const PROJECTS = window.ANSOR_PROJECTS || [];
  const ICONS = window.ANSOR_ICONS || {};

  const state = {
    filter: 'all',
    query: '',
    showcaseIndex: 0,
    lightboxShots: [],
    lightboxIndex: 0
  };

  const SHOWCASE_IDS = ['smart-hpp', 'markaz', 'desa'];

  // DOM References
  const siteHeader = document.getElementById('siteHeader');
  const themeToggle = document.getElementById('themeToggle');
  const themeIconSun = document.getElementById('themeIconSun');
  const themeIconMoon = document.getElementById('themeIconMoon');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  const projectsGrid = document.getElementById('projectsGrid');
  const resultsStatus = document.getElementById('resultsStatus');
  const filterChips = document.querySelectorAll('.filter-chip');
  const searchInput = document.getElementById('projectSearch');
  const searchClear = document.getElementById('searchClear');

  const showcaseDots = document.querySelectorAll('.showcase-dot');
  const showcaseImage = document.getElementById('showcaseImage');
  const showcaseIcon = document.getElementById('showcaseIcon');
  const showcaseTitle = document.getElementById('showcaseTitle');
  const showcaseTagline = document.getElementById('showcaseTagline');
  const showcaseCategory = document.getElementById('showcaseCategory');
  const showcaseOpenBtn = document.getElementById('showcaseOpenBtn');

  const modal = document.getElementById('projectModal');
  const modalDialog = document.getElementById('modalDialog');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  const lightbox = document.getElementById('lightboxOverlay');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxClose = document.getElementById('lightboxClose');

  const briefForm = document.getElementById('briefForm');
  const copyBriefBtn = document.getElementById('copyBriefBtn');
  const toastEl = document.getElementById('toast');

  function safeUrl(path) {
    if (!path) return '#';
    if (/^https?:\/\//i.test(path) || path.startsWith('mailto:')) return path;
    return encodeURI(path);
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      toastEl.classList.remove('visible');
    }, 3000);
  }

  /* ---------- Theme Toggle ---------- */
  function syncThemeUI(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    if (themeIconSun && themeIconMoon) {
      themeIconSun.style.display = isDark ? 'inline-block' : 'none';
      themeIconMoon.style.display = isDark ? 'none' : 'inline-block';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', 'Mode gelap');
      themeToggle.setAttribute('title', isDark ? 'Ganti ke mode krim hangat' : 'Ganti ke mode gelap');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0d1814' : '#f5efe3');
  }

  syncThemeUI(document.documentElement.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      syncThemeUI(next);
      try {
        localStorage.setItem('ansor-theme', next);
      } catch (e) {
        // Ignore storage restrictions
      }
    });
  }

  /* ---------- Header Scroll & Mobile Menu ---------- */
  window.addEventListener(
    'scroll',
    function () {
      if (!siteHeader) return;
      siteHeader.classList.toggle('scrolled', window.scrollY > 24);
    },
    { passive: true }
  );

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Hero Showcase ---------- */
  function renderShowcase(index) {
    const projectId = SHOWCASE_IDS[index] || SHOWCASE_IDS[0];
    const project = PROJECTS.find(function (p) {
      return p.id === projectId;
    });
    if (!project) return;

    state.showcaseIndex = index;
    if (showcaseImage && project.screenshots && project.screenshots.length) {
      const nextSrc = safeUrl(project.screenshots[0]);
      if (showcaseImage.getAttribute('src') !== nextSrc) {
        showcaseImage.src = nextSrc;
      }
      showcaseImage.alt = 'Tampilan aplikasi ' + project.title;
    }
    if (showcaseIcon && project.iconImage) {
      showcaseIcon.src = safeUrl(project.iconImage);
      showcaseIcon.alt = 'Ikon ' + project.title;
    }
    if (showcaseTitle) showcaseTitle.textContent = project.title;
    if (showcaseTagline) showcaseTagline.textContent = project.badges.join(' • ');
    if (showcaseCategory) showcaseCategory.textContent = project.version + ' • ' + project.category.toUpperCase();
    if (showcaseOpenBtn) {
      showcaseOpenBtn.onclick = function () {
        openProjectModal(project.id);
      };
    }

    showcaseDots.forEach(function (dot, i) {
      dot.setAttribute('aria-pressed', String(i === index));
    });
  }

  showcaseDots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      const idx = Number(dot.getAttribute('data-showcase') || 0);
      renderShowcase(idx);
    });
  });

  renderShowcase(0);

  /* ---------- Portfolio Filtering & Rendering ---------- */
  function matchesFilter(project) {
    if (state.filter === 'all') return true;
    if (state.filter === 'recent') return Boolean(project.recent);
    return project.category === state.filter;
  }

  function matchesQuery(project) {
    if (!state.query) return true;
    const q = state.query.toLowerCase();
    const haystack = [project.title, project.summary, project.category]
      .concat(project.techs || [], project.badges || [])
      .join(' ')
      .toLowerCase();
    return haystack.indexOf(q) !== -1;
  }

  function renderProjectMedia(project) {
    const badgesHtml = project.badges
      .map(function (b, idx) {
        const cls = b === 'COMING SOON' ? 'badge badge-warn' : idx === 0 ? 'badge badge-accent' : 'badge';
        return '<span class="' + cls + '">' + b + '</span>';
      })
      .join('');

    const thumbSrc = project.coverImage || (project.screenshots && project.screenshots[0]);
    if (thumbSrc) {
      return (
        '<button type="button" class="card-media-trigger" data-open-modal="' +
        project.id +
        '" aria-label="Buka detail ' +
        project.title +
        '">' +
        '<img class="card-thumb" src="' +
        safeUrl(thumbSrc) +
        '" alt="Cuplikan antarmuka ' +
        project.title +
        '" width="640" height="360" loading="lazy" decoding="async">' +
        '<div class="card-badges">' +
        badgesHtml +
        '</div>' +
        '</button>'
      );
    }

    const iconSvg = ICONS[project.iconKey] || ICONS.creditCard || '';
    return (
      '<button type="button" class="card-media-trigger" data-open-modal="' +
      project.id +
      '" aria-label="Buka detail ' +
      project.title +
      '">' +
      '<div class="card-visual-placeholder">' +
      '<span class="placeholder-code">' +
      project.category.toUpperCase() +
      ' // ' +
      project.version +
      '</span>' +
      '<span class="placeholder-icon">' +
      iconSvg +
      '</span>' +
      '</div>' +
      '<div class="card-badges">' +
      badgesHtml +
      '</div>' +
      '</button>'
    );
  }

  function renderProjectIcon(project) {
    if (project.iconImage) {
      return (
        '<img src="' +
        safeUrl(project.iconImage) +
        '" alt="Ikon ' +
        project.title +
        '" width="44" height="44" loading="lazy" decoding="async">'
      );
    }
    return ICONS[project.iconKey] || '';
  }

  function renderPrimaryAction(project) {
    const act = project.primaryAction;
    if (!act) return '';
    const iconSvg = ICONS[act.iconKey] || '';
    const attrs = act.download
      ? 'download'
      : act.external
      ? 'target="_blank" rel="noopener noreferrer"'
      : '';
    return (
      '<a href="' +
      safeUrl(act.href) +
      '" class="btn btn-secondary btn-sm" ' +
      attrs +
      '>' +
      iconSvg +
      '<span>' +
      act.label +
      '</span></a>'
    );
  }

  function renderProjects() {
    if (!projectsGrid) return;

    const filtered = PROJECTS.filter(function (p) {
      return matchesFilter(p) && matchesQuery(p);
    });

    if (resultsStatus) {
      resultsStatus.textContent = 'Menampilkan ' + filtered.length + ' dari ' + PROJECTS.length + ' karya';
    }

    if (!filtered.length) {
      projectsGrid.innerHTML =
        '<div class="empty-state">' +
        '<h3>Tidak ada proyek yang cocok</h3>' +
        '<p style="margin:8px 0 16px; color:var(--text-muted);">Coba kata kunci lain atau kembalikan filter ke Semua.</p>' +
        '<button type="button" class="btn btn-forest btn-sm" id="resetFilterBtn">Tampilkan Semua</button>' +
        '</div>';
      const resetBtn = document.getElementById('resetFilterBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.filter = 'all';
          state.query = '';
          if (searchInput) searchInput.value = '';
          if (searchClear) searchClear.classList.remove('visible');
          filterChips.forEach(function (c) {
            c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === 'all'));
          });
          renderProjects();
        });
      }
      return;
    }

    projectsGrid.innerHTML = filtered
      .map(function (project) {
        const techsHtml = (project.techs || [])
          .slice(0, 4)
          .map(function (t) {
            return '<span class="tech-tag">' + t + '</span>';
          })
          .join('');

        return (
          '<article class="project-card' +
          (project.comingSoon ? ' is-coming-soon' : '') +
          '">' +
          '<div class="card-media">' +
          renderProjectMedia(project) +
          '</div>' +
          '<div class="card-body">' +
          '<div class="card-head-row">' +
          '<div class="app-icon-box">' +
          renderProjectIcon(project) +
          '</div>' +
          '<div style="min-width:0;">' +
          '<h3 style="font-size:1.12rem;"><button type="button" class="card-title-btn" data-open-modal="' +
          project.id +
          '">' +
          project.title +
          '</button></h3>' +
          '<div class="card-version">' +
          project.version +
          ' &bull; ' +
          project.size +
          '</div>' +
          '</div>' +
          '</div>' +
          '<p class="card-desc">' +
          project.summary +
          '</p>' +
          '<div class="tech-stack">' +
          techsHtml +
          '</div>' +
          '<div class="card-footer">' +
          renderPrimaryAction(project) +
          '<button type="button" class="btn btn-forest btn-sm" data-open-modal="' +
          project.id +
          '">Detail ' +
          (ICONS.arrowRight || '') +
          '</button>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  // Event delegation for project modal triggers
  if (projectsGrid) {
    projectsGrid.addEventListener('click', function (e) {
      const trigger = e.target.closest('[data-open-modal]');
      if (!trigger) return;
      const id = trigger.getAttribute('data-open-modal');
      openProjectModal(id);
    });
  }

  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.filter = chip.getAttribute('data-filter') || 'all';
      filterChips.forEach(function (c) {
        c.setAttribute('aria-pressed', String(c === chip));
      });
      renderProjects();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.query = searchInput.value.trim();
      if (searchClear) searchClear.classList.toggle('visible', state.query.length > 0);
      renderProjects();
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      state.query = '';
      searchClear.classList.remove('visible');
      renderProjects();
      searchInput.focus();
    });
  }

  renderProjects();

  /* ---------- Native <dialog> Modal & Lightbox (Modern Web Guidance) ---------- */
  function installClosedByFallback(dialogEl) {
    if (!dialogEl || 'closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = function (e) {
      const r = dialogEl.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialogEl.addEventListener('pointerdown', function (e) {
      pressedOutside = isOutside(e);
    });
    dialogEl.addEventListener('pointerup', function (e) {
      if (pressedOutside && isOutside(e)) dialogEl.close();
      pressedOutside = false;
    });
  }

  installClosedByFallback(modal);
  installClosedByFallback(lightbox);

  function openProjectModal(projectId) {
    const project = PROJECTS.find(function (p) {
      return p.id === projectId;
    });
    if (!project || !modal || !modalBody) return;

    const iconContent = project.iconImage
      ? '<img src="' + safeUrl(project.iconImage) + '" alt="Ikon ' + project.title + '" width="60" height="60">'
      : ICONS[project.iconKey] || '';

    const badgesHtml = project.badges
      .map(function (b) {
        return '<span class="mono-tag">' + b + '</span>';
      })
      .join('');

    const techHtml = (project.techs || [])
      .map(function (t) {
        return '<span class="tech-tag">' + t + '</span>';
      })
      .join('');

    const galleryShots =
      project.screenshots && project.screenshots.length
        ? project.screenshots
        : project.coverImage
        ? [project.coverImage]
        : [];

    let screenshotsHtml = '';
    if (galleryShots.length) {
      screenshotsHtml =
        '<div>' +
        '<h4 style="margin-bottom:10px;">Galeri Visual (' +
        galleryShots.length +
        ')</h4>' +
        '<div class="screenshot-strip">' +
        galleryShots
          .map(function (shot, idx) {
            return (
              '<button type="button" class="shot-thumb-btn" data-shot-index="' +
              idx +
              '" aria-label="Perbesar tampilan ' +
              (idx + 1) +
              ' ' +
              project.title +
              '">' +
              '<img src="' +
              safeUrl(shot) +
              '" alt="Visual ' +
              (idx + 1) +
              ' ' +
              project.title +
              '" width="180" height="300" loading="lazy" decoding="async">' +
              '</button>'
            );
          })
          .join('') +
        '</div>' +
        '</div>';
    }

    const extraButtonsHtml = (project.extraActions || [])
      .map(function (act) {
        const attrs = act.download ? 'download' : 'target="_blank" rel="noopener noreferrer"';
        return (
          '<a href="' +
          safeUrl(act.href) +
          '" class="btn btn-secondary" ' +
          attrs +
          '>' +
          (ICONS.download || '') +
          '<span>' +
          act.label +
          '</span></a>'
        );
      })
      .join('');

    const primaryModalAct = project.primaryAction
      ? '<a href="' +
        safeUrl(project.primaryAction.href) +
        '" class="btn btn-gold" ' +
        (project.primaryAction.download
          ? 'download'
          : project.primaryAction.external
          ? 'target="_blank" rel="noopener noreferrer"'
          : '') +
        '>' +
        (ICONS[project.primaryAction.iconKey] || '') +
        '<span>' +
        project.primaryAction.label +
        '</span></a>'
      : '';

    modalBody.innerHTML =
      '<div class="modal-header">' +
      '<div class="modal-icon-box">' +
      iconContent +
      '</div>' +
      '<div>' +
      '<h2 id="modalTitle">' +
      project.title +
      '</h2>' +
      '<div class="modal-meta">' +
      badgesHtml +
      '<span class="mono-tag">' +
      project.version +
      '</span><span class="mono-tag">' +
      project.size +
      '</span></div>' +
      '</div>' +
      '</div>' +
      '<div class="modal-body">' +
      project.detailHtml +
      '<div><h4 style="margin-bottom:8px;">Tech Stack &amp; Tag</h4><div class="tech-stack">' +
      techHtml +
      '</div></div>' +
      screenshotsHtml +
      '<div class="modal-actions">' +
      primaryModalAct +
      extraButtonsHtml +
      '<button type="button" class="btn btn-secondary" id="modalFooterCloseBtn">Tutup</button>' +
      '</div>' +
      '</div>';

    // Bind screenshot lightbox triggers
    modalBody.querySelectorAll('[data-shot-index]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-shot-index') || 0);
        openLightbox(galleryShots, idx, project.title);
      });
    });

    const footerCloseBtn = document.getElementById('modalFooterCloseBtn');
    if (footerCloseBtn) {
      footerCloseBtn.addEventListener('click', closeProjectModal);
    }

    if (modalDialog) modalDialog.scrollTop = 0;
    if (!modal.open) modal.showModal();
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (modal && modal.open) modal.close();
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  /* ---------- Native Screenshot Lightbox ---------- */
  function renderLightboxFrame() {
    if (!state.lightboxShots.length || !lightboxImage || !lightboxCounter) return;
    const total = state.lightboxShots.length;
    const current = state.lightboxShots[state.lightboxIndex];
    lightboxImage.src = safeUrl(current);
    lightboxCounter.textContent = state.lightboxIndex + 1 + ' / ' + total;
  }

  function openLightbox(shots, index, title) {
    if (!lightbox || !shots || !shots.length) return;
    state.lightboxShots = shots;
    state.lightboxIndex = index;
    if (lightboxImage) lightboxImage.alt = 'Pratinjau ' + title + ' #' + (index + 1);
    renderLightboxFrame();
    if (!lightbox.open) lightbox.showModal();
  }

  function closeLightbox() {
    if (lightbox && lightbox.open) lightbox.close();
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function () {
      if (!state.lightboxShots.length) return;
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxShots.length) % state.lightboxShots.length;
      renderLightboxFrame();
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', function () {
      if (!state.lightboxShots.length) return;
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxShots.length;
      renderLightboxFrame();
    });
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  // Lightbox arrow navigation (Esc is handled natively by <dialog>)
  document.addEventListener('keydown', function (e) {
    if (lightbox && lightbox.open) {
      if (e.key === 'ArrowLeft' && lightboxPrev) {
        lightboxPrev.click();
      } else if (e.key === 'ArrowRight' && lightboxNext) {
        lightboxNext.click();
      }
    }
  });

  /* ---------- Interactive Consultation Brief Form ---------- */
  function buildBriefText() {
    const name = (document.getElementById('briefName') || {}).value || '';
    const service = (document.getElementById('briefService') || {}).value || '';
    const notes = (document.getElementById('briefNotes') || {}).value || '';
    return (
      'Halo Mas Ansor,\n' +
      'Nama/Usaha: ' +
      name.trim() +
      '\nLayanan: ' +
      service +
      '\nKebutuhan: ' +
      notes.trim()
    );
  }

  if (briefForm) {
    briefForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const text = encodeURIComponent(buildBriefText());
      window.open('https://wa.me/6287859000779?text=' + text, '_blank', 'noopener,noreferrer');
      showToast('Membuka WhatsApp dengan ringkasan brief Anda...');
    });
  }

  if (copyBriefBtn) {
    copyBriefBtn.addEventListener('click', function () {
      const nameVal = ((document.getElementById('briefName') || {}).value || '').trim();
      const notesVal = ((document.getElementById('briefNotes') || {}).value || '').trim();
      if (!nameVal || !notesVal) {
        showToast('Isi nama dan kebutuhan singkat terlebih dahulu.');
        return;
      }
      const text = buildBriefText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('Ringkasan brief berhasil disalin ke clipboard.');
        });
      } else {
        showToast('Salin manual tidak didukung di browser ini.');
      }
    });
  }
})();
