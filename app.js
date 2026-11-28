/* ==========================================================================
   LOUISE VICTOR L. BELLO — PORTFOLIO INTERACTIVE SCRIPT
   ========================================================================== */

const PDF_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const THEME_STORAGE_KEY = 'portfolio-theme-v2';

function refreshIcons() {
  if (typeof window.lucide !== 'undefined') {
    window.lucide.createIcons();
  }
}

function configurePdfWorker() {
  if (typeof window.pdfjsLib !== 'undefined') {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
    return true;
  }
  return false;
}

/* --------------------------------------------------------------------------
   1. Theme Toggle (Light default + localStorage persistence)
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');

  let saved = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch (e) {
    saved = null;
  }

  const initialTheme = saved === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme, false);

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (e) {
        // Ignore storage errors in restricted contexts
      }
    }
    if (toggleBtn) {
      const isDark = theme === 'dark';
      toggleBtn.setAttribute('aria-pressed', String(!isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }
}

/* --------------------------------------------------------------------------
   2. Sticky Navbar & Mobile Drawer
   -------------------------------------------------------------------------- */
function initNavigation() {
  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');

  const updateHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if (!menuBtn || !drawer) return;

  const setDrawerState = (open) => {
    drawer.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('open');
    setDrawerState(!isOpen);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerState(false));
  });

  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('open') && header && !header.contains(e.target)) {
      setDrawerState(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      setDrawerState(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && drawer.classList.contains('open')) {
      setDrawerState(false);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Subtle Scroll Reveal
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (items.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   4. Home Page: Profile & Contact Info Modal
   -------------------------------------------------------------------------- */
function initInfoModal() {
  const modal = document.getElementById('info-modal');
  const titleEl = document.getElementById('info-modal-title');
  const bodyEl = document.getElementById('info-modal-body');
  const closeBtn = document.getElementById('info-modal-close');
  const triggers = document.querySelectorAll('.info-trigger-btn');

  if (!modal || !titleEl || !bodyEl || triggers.length === 0) return;

  const templates = {
    about: {
      title: 'Profile & Academic Background',
      html: `
        <table class="info-table">
          <tbody>
            <tr><th scope="row">Full Name</th><td>Louise Victor L. Bello</td></tr>
            <tr><th scope="row">Program</th><td>Bachelor of Science in Information Technology (4th Year)</td></tr>
            <tr><th scope="row">Institution</th><td>JH Cerilles State College</td></tr>
            <tr><th scope="row">Focus Areas</th><td>Web &amp; Mobile Development, Hardware &amp; Networking, AI Workflows</td></tr>
            <tr><th scope="row">Core Stack</th><td>PHP, JavaScript, HTML5, CSS3, Flutter, Java, MySQL</td></tr>
            <tr><th scope="row">Location</th><td>Poblacion, Guipos, Zamboanga del Sur</td></tr>
            <tr><th scope="row">Birthdate</th><td>October 1, 2003</td></tr>
          </tbody>
        </table>`
    },
    contact: {
      title: 'Contact Information',
      html: `
        <table class="info-table">
          <tbody>
            <tr><th scope="row">Email</th><td><a href="mailto:louisevictoebello@gmail.com">louisevictoebello@gmail.com</a></td></tr>
            <tr><th scope="row">Phone</th><td><a href="tel:09559077368">09559077368</a></td></tr>
            <tr><th scope="row">Location</th><td>Poblacion, Guipos, Zamboanga del Sur</td></tr>
            <tr><th scope="row">GitHub</th><td><a href="https://github.com/louisevictoebello-spec" target="_blank" rel="noopener noreferrer">github.com/louisevictoebello-spec</a></td></tr>
            <tr><th scope="row">Facebook</th><td><a href="https://www.facebook.com/louise.bello.37" target="_blank" rel="noopener noreferrer">facebook.com/louise.bello.37</a></td></tr>
          </tbody>
        </table>`
    }
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-info');
      const data = templates[key];
      if (!data) return;
      titleEl.textContent = data.title;
      bodyEl.innerHTML = data.html;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });
}

/* --------------------------------------------------------------------------
   5. Shared PDF Preview Modal (Certificates + Application Letter CTA)
   -------------------------------------------------------------------------- */
function initPdfModal() {
  const modal = document.getElementById('pdf-modal');
  const titleEl = document.getElementById('pdf-modal-title');
  const metaEl = document.getElementById('pdf-modal-meta');
  const viewport = document.getElementById('pdf-modal-viewport');
  const pagesEl = document.getElementById('pdf-modal-pages');
  const openLink = document.getElementById('pdf-modal-open');
  const downloadLink = document.getElementById('pdf-modal-download');
  const closeBtn = document.getElementById('pdf-modal-close');

  if (!modal || !viewport) return;

  let activeRenderToken = 0;

  const closeModal = () => {
    activeRenderToken++;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    viewport.innerHTML = '';
  };

  const showSpinner = () => {
    viewport.innerHTML = `
      <div class="viewer-state">
        <div class="doc-spinner" aria-hidden="true"></div>
        <span>Rendering PDF preview…</span>
      </div>`;
  };

  const openPdfPreview = (trigger) => {
    const filePath = trigger.getAttribute('data-pdf');
    if (!filePath) return;

    const title = trigger.getAttribute('data-title') || 'Document Preview';
    const category = trigger.getAttribute('data-category') || '';
    const issuer = trigger.getAttribute('data-issuer') || '';
    const date = trigger.getAttribute('data-date') || '';
    const downloadName = trigger.getAttribute('data-download') || filePath.split('/').pop();
    const encodedPath = encodeURI(filePath);

    if (titleEl) titleEl.textContent = title;

    if (metaEl) {
      const chips = [];
      if (category) chips.push(`<span class="tag tag-accent">${category}</span>`);
      if (issuer) chips.push(`<span>${issuer}</span>`);
      if (date) chips.push(`<span>${date}</span>`);
      metaEl.innerHTML = chips.join('');
    }

    if (openLink) openLink.href = encodedPath;
    if (downloadLink) {
      downloadLink.href = encodedPath;
      downloadLink.setAttribute('download', downloadName);
    }

    if (pagesEl) pagesEl.textContent = 'Loading…';

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    showSpinner();

    const token = ++activeRenderToken;

    if (!configurePdfWorker()) {
      viewport.innerHTML = `<iframe class="pdf-fallback-frame" src="${encodedPath}#toolbar=0" title="${title}"></iframe>`;
      if (pagesEl) pagesEl.textContent = 'PDF Preview';
      return;
    }

    window.pdfjsLib
      .getDocument(encodedPath)
      .promise.then(async (pdf) => {
        if (token !== activeRenderToken) return;
        viewport.innerHTML = '';

        const total = pdf.numPages;
        if (pagesEl) pagesEl.textContent = `${total} ${total === 1 ? 'Page' : 'Pages'} · PDF`;

        const containerWidth = Math.max((viewport.clientWidth || 720) - 48, 300);

        for (let pageNum = 1; pageNum <= total; pageNum++) {
          if (token !== activeRenderToken) return;
          const page = await pdf.getPage(pageNum);
          if (token !== activeRenderToken) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const fitScale = Math.min(2.2, Math.max(1.2, (containerWidth / baseViewport.width) * (window.devicePixelRatio || 1.5)));
          const renderViewport = page.getViewport({ scale: fitScale });

          const canvas = document.createElement('canvas');
          canvas.className = 'pdf-canvas-page';
          canvas.width = renderViewport.width;
          canvas.height = renderViewport.height;
          canvas.style.width = `${Math.min(containerWidth, baseViewport.width * 1.4)}px`;

          viewport.appendChild(canvas);
          const ctx = canvas.getContext('2d');
          await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
        }
      })
      .catch((err) => {
        if (token !== activeRenderToken) return;
        console.warn('PDF.js preview fallback:', err);
        viewport.innerHTML = `<iframe class="pdf-fallback-frame" src="${encodedPath}#toolbar=0" title="${title}"></iframe>`;
        if (pagesEl) pagesEl.textContent = 'PDF Preview';
      });
  };

  // Bind certificate buttons, preview thumbnails, and Home Application Letter CTA
  document.querySelectorAll('.view-cert-btn, .view-cert-trigger, #open-application-letter-btn').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openPdfPreview(el);
    });

    if (el.classList.contains('view-cert-trigger')) {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPdfPreview(el);
        }
      });
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });
}

/* --------------------------------------------------------------------------
   6. Certificates Page: Sorting & Lazy PDF Thumbnails
   -------------------------------------------------------------------------- */
function initCertificatesPage() {
  const grid = document.getElementById('cert-cards-grid');
  if (!grid) return;

  const sortSelect = document.getElementById('certificates-sort');
  const countEl = document.getElementById('cert-result-count');
  const originalCards = Array.from(grid.querySelectorAll('.cert-card'));
  const totalCount = originalCards.length;

  if (countEl) {
    countEl.textContent = `${totalCount} Verified Certificates`;
  }

  const applySort = () => {
    const sortVal = sortSelect ? sortSelect.value : 'default';
    let ordered = [...originalCards];

    if (sortVal !== 'default') {
      ordered.sort((a, b) => {
        const dateA = a.getAttribute('data-date') || '';
        const dateB = b.getAttribute('data-date') || '';
        const titleA = (a.getAttribute('data-title') || '').trim();
        const titleB = (b.getAttribute('data-title') || '').trim();

        if (sortVal === 'latest') return dateB.localeCompare(dateA);
        if (sortVal === 'oldest') return dateA.localeCompare(dateB);
        if (sortVal === 'az') return titleA.localeCompare(titleB);
        return 0;
      });
    }

    ordered.forEach((card) => {
      card.classList.add('is-revealed');
      grid.appendChild(card);
    });
  };

  if (sortSelect) {
    sortSelect.addEventListener('change', applySort);
  }

  // Render PDF thumbnails lazily as cards enter viewport
  const canvases = document.querySelectorAll('.cert-thumb-canvas[data-pdf]');
  if (canvases.length > 0 && configurePdfWorker()) {
    const renderThumbnail = (canvas) => {
      if (canvas.dataset.rendered === 'true') return;
      canvas.dataset.rendered = 'true';

      const pdfPath = canvas.getAttribute('data-pdf');
      if (!pdfPath) return;

      window.pdfjsLib
        .getDocument(encodeURI(pdfPath))
        .promise.then((pdf) => pdf.getPage(1))
        .then((page) => {
          const previewBox = canvas.parentElement;
          const boxW = previewBox.clientWidth || 320;
          const boxH = previewBox.clientHeight || 196;
          const unscaled = page.getViewport({ scale: 1 });
          const scale = Math.min(boxW / unscaled.width, boxH / unscaled.height) * 2;
          const viewport = page.getViewport({ scale });

          canvas.width = viewport.width;
          canvas.height = viewport.height;

          const ctx = canvas.getContext('2d');
          return page.render({ canvasContext: ctx, viewport }).promise.then(() => {
            canvas.classList.add('rendered');
            previewBox.classList.add('loaded');
          });
        })
        .catch(() => {
          canvas.parentElement.classList.add('loaded');
        });
    };

    if ('IntersectionObserver' in window) {
      const thumbObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              renderThumbnail(entry.target);
              thumbObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '120px' }
      );
      canvases.forEach((c) => thumbObserver.observe(c));
    } else {
      canvases.forEach(renderThumbnail);
    }
  } else if (canvases.length > 0) {
    canvases.forEach((c) => c.parentElement.classList.add('loaded'));
  }
}

/* --------------------------------------------------------------------------
   7. Activities Page: Timeline Sort & Enhanced Document Viewer Modal
   -------------------------------------------------------------------------- */
function initActivitiesPage() {
  const list = document.getElementById('activities-list');
  if (!list) return;

  const sortSelect = document.getElementById('activities-sort');
  const countEl = document.getElementById('activity-result-count');
  const originalItems = Array.from(list.querySelectorAll('.timeline-item'));
  const totalCount = originalItems.length;

  if (countEl) {
    countEl.textContent = `${totalCount} Documents`;
  }

  const applySort = () => {
    const sortVal = sortSelect ? sortSelect.value : 'default';
    let ordered = [...originalItems];

    if (sortVal !== 'default') {
      ordered.sort((a, b) => {
        const dateA = a.getAttribute('data-date') || '';
        const dateB = b.getAttribute('data-date') || '';
        const titleA = (a.getAttribute('data-title') || '').trim();
        const titleB = (b.getAttribute('data-title') || '').trim();

        if (sortVal === 'latest') return dateB.localeCompare(dateA);
        if (sortVal === 'oldest') return dateA.localeCompare(dateB);
        if (sortVal === 'az') return titleA.localeCompare(titleB);
        return 0;
      });
    }

    ordered.forEach((item) => {
      item.classList.add('is-revealed');
      list.appendChild(item);
    });
  };

  if (sortSelect) {
    sortSelect.addEventListener('change', applySort);
  }

  // Document Viewer Modal
  const modal = document.getElementById('doc-viewer-modal');
  const titleEl = document.getElementById('doc-viewer-title');
  const formatBadge = document.getElementById('doc-format-badge');
  const viewerBody = document.getElementById('doc-viewer-body');
  const paperWrapper = document.getElementById('doc-paper-wrapper');
  const paperContent = document.getElementById('doc-paper-content');
  const pageIndicator = document.getElementById('doc-page-indicator');
  const downloadLink = document.getElementById('doc-download-link');
  const printBtn = document.getElementById('doc-print-btn');
  const closeBtn = document.getElementById('doc-close-btn');
  const zoomInBtn = document.getElementById('zoom-in-btn');
  const zoomOutBtn = document.getElementById('zoom-out-btn');
  const zoomResetBtn = document.getElementById('zoom-reset-btn');
  const zoomPercent = document.getElementById('zoom-percentage');
  const viewBtns = document.querySelectorAll('.view-activity-btn');

  if (!modal || !paperContent || viewBtns.length === 0) return;

  const zoomScales = [0.6, 0.75, 0.9, 1.0, 1.15, 1.3, 1.5, 1.75];
  let zoomIdx = 3; // 100%
  let pageObserver = null;
  let activeDocToken = 0;

  const updateZoom = () => {
    const scale = zoomScales[zoomIdx];
    if (paperWrapper) {
      if ('zoom' in paperWrapper.style) {
        paperWrapper.style.zoom = String(scale);
        paperWrapper.style.transform = '';
      } else {
        paperWrapper.style.transform = `scale(${scale})`;
      }
    }
    if (zoomPercent) {
      zoomPercent.textContent = `${Math.round(scale * 100)}%`;
    }
  };

  const showLoadingSpinner = () => {
    paperContent.innerHTML = `
      <div class="viewer-state" id="doc-loading-state">
        <div class="doc-spinner" aria-hidden="true"></div>
        <span>Loading document…</span>
      </div>`;
  };

  const attachPageObserver = () => {
    if (!pageIndicator) return;
    const pages = paperContent.querySelectorAll('section');
    const total = pages.length;

    if (total <= 1) {
      pageIndicator.style.display = 'none';
      return;
    }

    pageIndicator.style.display = 'inline-flex';
    pageIndicator.textContent = `1 / ${total}`;

    if (pageObserver) pageObserver.disconnect();
    if (!('IntersectionObserver' in window)) return;

    pageObserver = new IntersectionObserver(
      (entries) => {
        let best = null;
        entries.forEach((entry) => {
          if (!best || entry.intersectionRatio > best.intersectionRatio) {
            best = entry;
          }
        });
        if (best && best.isIntersecting) {
          const idx = Array.from(pages).indexOf(best.target) + 1;
          if (idx > 0) pageIndicator.textContent = `${idx} / ${total}`;
        }
      },
      {
        root: viewerBody,
        threshold: [0.1, 0.25, 0.5, 0.75, 1.0]
      }
    );

    pages.forEach((page) => pageObserver.observe(page));
  };

  const closeViewer = () => {
    activeDocToken++;
    modal.classList.remove('active');
    document.body.style.overflow = '';
    paperContent.innerHTML = '';
    if (pageIndicator) {
      pageIndicator.style.display = 'none';
      pageIndicator.textContent = '1 / 1';
    }
    if (pageObserver) {
      pageObserver.disconnect();
      pageObserver = null;
    }
  };

  const openDocument = async (btn) => {
    const filePath = btn.getAttribute('data-file') || btn.getAttribute('data-docx') || btn.getAttribute('data-pdf');
    if (!filePath) return;

    const title = btn.getAttribute('data-title') || 'Document Viewer';
    const cleanPath = filePath.split('?')[0].split('#')[0];
    const ext = cleanPath.substring(cleanPath.lastIndexOf('.') + 1).toLowerCase();
    const encodedPath = encodeURI(filePath);
    const filename = cleanPath.split('/').pop();

    if (titleEl) titleEl.textContent = title;
    if (formatBadge) formatBadge.textContent = ext.toUpperCase();
    if (downloadLink) {
      downloadLink.href = encodedPath;
      downloadLink.setAttribute('download', filename);
    }

    zoomIdx = 3;
    updateZoom();
    if (viewerBody) viewerBody.scrollTop = 0;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    showLoadingSpinner();

    const token = ++activeDocToken;

    try {
      if (ext === 'pdf') {
        if (!configurePdfWorker()) {
          throw new Error('PDF.js library did not load.');
        }
        const pdf = await window.pdfjsLib.getDocument(encodedPath).promise;
        if (token !== activeDocToken) return;

        paperContent.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'docx-wrapper pdf-viewer-wrapper';
        paperContent.appendChild(wrapper);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (token !== activeDocToken) return;
          const page = await pdf.getPage(pageNum);
          if (token !== activeDocToken) return;

          const section = document.createElement('section');
          section.className = 'docx pdf-page';

          const canvas = document.createElement('canvas');
          const viewport = page.getViewport({ scale: 2.0 });
          canvas.width = viewport.width;
          canvas.height = viewport.height;

          section.appendChild(canvas);
          wrapper.appendChild(section);

          await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        }
      } else {
        if (typeof window.docx === 'undefined') {
          throw new Error('docx-preview library is not available.');
        }
        const response = await fetch(encodedPath);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const buffer = await response.arrayBuffer();
        if (token !== activeDocToken) return;

        paperContent.innerHTML = '';
        await window.docx.renderAsync(buffer, paperContent, null, {
          inWrapper: true,
          ignoreLastRenderedPageBreak: false,
          breakPages: true,
          useBase64URL: true
        });
      }

      if (token !== activeDocToken) return;
      attachPageObserver();
    } catch (error) {
      if (token !== activeDocToken) return;
      console.error('Document viewer error:', error);
      paperContent.innerHTML = `
        <div class="viewer-state">
          <p style="color: var(--text-primary); font-weight: 600;">Unable to render this document inline.</p>
          <p style="font-size: 0.86rem; max-width: 400px;">${error.message || 'Please download the file directly to view it.'}</p>
          <a href="${encodedPath}" download="${filename}" class="btn btn-primary btn-sm">Download ${filename}</a>
        </div>`;
    }
  };

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => openDocument(btn));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeViewer);
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === viewerBody) closeViewer();
  });

  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => {
      if (zoomIdx < zoomScales.length - 1) {
        zoomIdx++;
        updateZoom();
      }
    });
  }

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => {
      if (zoomIdx > 0) {
        zoomIdx--;
        updateZoom();
      }
    });
  }

  if (zoomResetBtn) {
    zoomResetBtn.addEventListener('click', () => {
      zoomIdx = 3;
      updateZoom();
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closeViewer();
    } else if (e.key === '+' || e.key === '=') {
      if (zoomIdx < zoomScales.length - 1) {
        zoomIdx++;
        updateZoom();
      }
    } else if (e.key === '-') {
      if (zoomIdx > 0) {
        zoomIdx--;
        updateZoom();
      }
    }
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  refreshIcons();
  initThemeToggle();
  initNavigation();
  initScrollReveal();
  initInfoModal();
  initPdfModal();
  initCertificatesPage();
  initActivitiesPage();
});
