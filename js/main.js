/* ==========================================================================
   MOHAMED NASSER — MAIN INTERACTION & TELEMETRY CONTROLLER
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. PREMIUM PRELOADER
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloader-bar');

  function finishPreloader() {
    if (!preloader) return;
    if (preloaderBar) preloaderBar.style.width = '100%';
    window.setTimeout(() => {
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      revealHeroImmediately();
    }, 320);
  }

  if (preloader) {
    document.body.classList.add('is-loading');
    let progress = 18;
    if (preloaderBar) preloaderBar.style.width = `${progress}%`;

    const tick = window.setInterval(() => {
      progress = Math.min(92, progress + 18);
      if (preloaderBar) preloaderBar.style.width = `${progress}%`;
      if (progress >= 92) window.clearInterval(tick);
    }, 110);

    if (document.readyState === 'complete') {
      window.clearInterval(tick);
      window.setTimeout(finishPreloader, 350);
    } else {
      window.addEventListener('load', () => {
        window.clearInterval(tick);
        window.setTimeout(finishPreloader, 350);
      });
      // Safety fallback in case external fonts take too long
      window.setTimeout(() => {
        window.clearInterval(tick);
        finishPreloader();
      }, 1500);
    }
  }

  function revealHeroImmediately() {
    document.querySelectorAll('.hero-section .reveal-up, .hero-section .reveal-scale').forEach((el) => {
      const delay = Number(el.dataset.delay || 0);
      window.setTimeout(() => el.classList.add('is-visible'), prefersReducedMotion ? 0 : delay);
    });
    revealInViewport();
  }

  function revealInViewport() {
    const vh = window.innerHeight || 900;
    document.querySelectorAll('.reveal-up, .reveal-scale, .case-study, .comparison-panel, .portfolio-summary').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05) {
        el.classList.add('is-visible');
        el.querySelectorAll('.counter').forEach(animateCounter);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. HEADER, SCROLL PROGRESS & ACTIVE NAV TRACKING
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const scrollProgressBar = document.getElementById('scroll-progress-bar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  const timeline = document.getElementById('experience-timeline');
  const timelineProgress = document.getElementById('timeline-progress');

  function updateScrollState() {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (scrollProgressBar) {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      scrollProgressBar.style.width = `${pct.toFixed(2)}%`;
    }

    // Active navigation highlight
    const probe = scrollY + window.innerHeight * 0.35;
    let activeId = sections[0]?.id || 'home';
    for (const sec of sections) {
      if (sec.offsetTop <= probe) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === activeId);
    });

    // Experience timeline vertical fill
    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const start = window.innerHeight * 0.78;
      const filled = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, rect.height)));
      timelineProgress.style.height = `${(filled * 100).toFixed(1)}%`;
    }
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  /* ------------------------------------------------------------------------
     3. MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const drawerBackdrop = document.getElementById('mobile-drawer-backdrop');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));

  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuToggle?.addEventListener('click', () => setDrawerOpen(true));
  drawerClose?.addEventListener('click', () => setDrawerOpen(false));
  drawerBackdrop?.addEventListener('click', () => setDrawerOpen(false));
  mobileLinks.forEach((link) => link.addEventListener('click', () => setDrawerOpen(false)));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer?.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     4. HERO 3D STAGE PARALLAX & 3D CARD TILT + SPECULAR GLARE
     ------------------------------------------------------------------------ */
  const heroStage = document.getElementById('hero-3d-stage');

  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    if (heroStage) {
      heroStage.addEventListener('pointermove', (e) => {
        const rect = heroStage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        heroStage.style.transform = `rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
      });
      heroStage.addEventListener('pointerleave', () => {
        heroStage.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    document.querySelectorAll('.glass-panel').forEach((panel) => {
      panel.addEventListener('pointermove', (e) => {
        const rect = panel.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        panel.style.setProperty('--mx', `${px}px`);
        panel.style.setProperty('--my', `${py}px`);

        if (panel.classList.contains('tilt-card')) {
          const rx = ((py / rect.height - 0.5) * -7).toFixed(2);
          const ry = ((px / rect.width - 0.5) * 7).toFixed(2);
          panel.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
        }
      });

      panel.addEventListener('pointerleave', () => {
        if (panel.classList.contains('tilt-card')) {
          panel.style.transform = '';
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. SCROLL REVEAL & ANIMATED KPI COUNTERS
     ------------------------------------------------------------------------ */
  function formatMetric(value, decimals) {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);

    if (prefersReducedMotion) {
      el.textContent = formatMetric(target, decimals);
      return;
    }

    const duration = 1250;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutExpo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el.textContent = formatMetric(target * eased, decimals);
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatMetric(target, decimals);
      }
    }

    window.requestAnimationFrame(step);
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        const delay = Number(target.dataset.delay || 0);
        window.setTimeout(() => {
          target.classList.add('is-visible');
          target.querySelectorAll('.counter').forEach(animateCounter);
        }, prefersReducedMotion ? 0 : delay);
        observer.unobserve(target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal-up, .reveal-scale, .case-study, .comparison-panel, .portfolio-summary').forEach((el) => {
    if (!el.closest('.hero-section')) {
      revealObserver.observe(el);
    }
  });

  // Fallback for counters outside revealed containers
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );
  document.querySelectorAll('.counter').forEach((c) => counterObserver.observe(c));

  /* ------------------------------------------------------------------------
     6. INTERACTIVE WORK PROCESS EXPLORER
     ------------------------------------------------------------------------ */
  const processDetails = [
    {
      badge: 'STAGE 01',
      title: 'Research',
      desc: 'Understanding the business, market, competitors, and audience.',
      tags: ['Business Model Audit', 'Competitor Positioning', 'Audience Insights'],
      progress: '16.66%',
    },
    {
      badge: 'STAGE 02',
      title: 'Strategy',
      desc: 'Building the marketing plan and defining objectives.',
      tags: ['Campaign Objectives', 'Funnel Architecture', 'Budget Allocation'],
      progress: '33.33%',
    },
    {
      badge: 'STAGE 03',
      title: 'Campaign Setup',
      desc: 'Preparing campaigns, audiences, creatives, and tracking.',
      tags: ['Audience Segmentation', 'Creative Angles', 'Event & KPI Tracking'],
      progress: '50%',
    },
    {
      badge: 'STAGE 04',
      title: 'Launch',
      desc: 'Launching and monitoring advertising campaigns.',
      tags: ['Live Delivery Checks', 'Early Signal Pacing', 'Budget Protection'],
      progress: '66.66%',
    },
    {
      badge: 'STAGE 05',
      title: 'Analysis',
      desc: 'Analyzing CTR, CPC, CPM, CPA, conversations, and other KPIs.',
      tags: ['CTR & CPC Diagnostics', 'CPM & Reach Trends', 'Cost Per Conversation'],
      progress: '83.33%',
    },
    {
      badge: 'STAGE 06',
      title: 'Optimization',
      desc: 'Testing, improving, and scaling campaigns based on data.',
      tags: ['Creative Iteration', 'Audience Refinement', 'Data-Driven Scaling'],
      progress: '100%',
    },
  ];

  const stepButtons = Array.from(document.querySelectorAll('.process-step'));
  const stageBadge = document.getElementById('stage-badge');
  const stageTitle = document.getElementById('stage-title');
  const stageDesc = document.getElementById('stage-desc');
  const stageMetrics = document.getElementById('stage-metrics');
  const stageProgressFill = document.getElementById('stage-progress-fill');

  function activateProcessStep(index) {
    const data = processDetails[index];
    if (!data) return;

    stepButtons.forEach((btn, idx) => {
      const active = idx === index;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (stageBadge) stageBadge.textContent = data.badge;
    if (stageTitle) stageTitle.textContent = data.title;
    if (stageDesc) stageDesc.textContent = data.desc;
    if (stageMetrics) {
      stageMetrics.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
    }
    if (stageProgressFill) stageProgressFill.style.width = data.progress;
  }

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.step || 0);
      activateProcessStep(idx);
    });
  });

  /* ------------------------------------------------------------------------
     7. CAMPAIGN CASE STUDY MODAL ("View Campaign Results")
     ------------------------------------------------------------------------ */
  const PROJECT_DATA = {
    yasmin: {
      index: 'PROJECT 01',
      title: 'YASMIN ABDO DRESSES',
      subtitle: 'Fashion / Women’s Dresses • Campaign Objective: Messaging',
      image: 'assets/images/project-yasmin-abdo.jpg',
      alt: 'Meta Ads Manager screenshot for Yasmin Abdo Dresses showing 477 conversations at EGP 2.10 CPC',
      kpis: [
        { label: 'Conversations', value: '477' },
        { label: 'Cost Per Conversation', value: 'EGP 2.10' },
        { label: 'Total Ad Spend', value: 'EGP 999.95' },
        { label: 'Impressions', value: '74,189' },
        { label: 'Reach', value: '37,865' },
        { label: 'Campaign Objective', value: 'Messaging' },
      ],
      summary:
        'Delivered 477 customer conversations at an average Cost Per Conversation of EGP 2.10 on EGP 999.95 total ad spend, generating 74,189 impressions and reaching 37,865 people.',
      vizLabel: 'Budget Utilization (EGP 999.95 / EGP 1,000.00)',
      vizPct: '99.99%',
    },
    mak: {
      index: 'PROJECT 02',
      title: 'MAK KIDS',
      subtitle: 'Kids / Children’s Products • Campaign Objective: Messaging',
      image: 'assets/images/project-mak-kids.jpg',
      alt: 'Meta Ads Manager screenshot for MAK KIDS showing 415 conversations at EGP 3.60 CPC',
      kpis: [
        { label: 'Conversations', value: '415' },
        { label: 'Cost Per Conversation', value: 'EGP 3.60' },
        { label: 'Total Ad Spend', value: 'EGP 1,492.78' },
        { label: 'Impressions', value: '36,803' },
        { label: 'Reach', value: '25,695' },
        { label: 'Campaign Objective', value: 'Messaging' },
      ],
      summary:
        'Generated 415 direct messaging conversations at EGP 3.60 per conversation with EGP 1,492.78 total ad spend, achieving 36,803 impressions and 25,695 reach.',
      vizLabel: 'Unique Reach Ratio (25,695 / 36,803 Impressions)',
      vizPct: '69.82%',
    },
    ghawya: {
      index: 'PROJECT 03',
      title: 'AL GHAWYA',
      subtitle: 'Retail / E-commerce • Campaign Objective: Messaging',
      image: 'assets/images/project-al-ghawya.jpg',
      alt: 'Meta Ads Manager screenshot for AL GHAWYA showing 441 conversations at EGP 3.27 CPC',
      kpis: [
        { label: 'Conversations', value: '441' },
        { label: 'Cost Per Conversation', value: 'EGP 3.27' },
        { label: 'Total Ad Spend', value: 'EGP 1,442.17' },
        { label: 'Campaign Budget', value: 'EGP 2,220' },
      ],
      summary:
        'Produced 441 messaging conversations at EGP 3.27 cost per conversation using EGP 1,442.17 of a EGP 2,220 campaign budget.',
      vizLabel: 'Budget Deployed (EGP 1,442.17 / EGP 2,220)',
      vizPct: '64.96%',
    },
  };

  const modal = document.getElementById('campaign-modal');
  const modalClose = document.getElementById('modal-close');
  const modalDiscussBtn = document.getElementById('modal-discuss-btn');
  const modalIndex = document.getElementById('modal-project-index');
  const modalTitle = document.getElementById('modal-project-title');
  const modalIndustry = document.getElementById('modal-project-industry');
  const modalImg = document.getElementById('modal-project-img');
  const modalKpis = document.getElementById('modal-kpis');
  const modalSummaryText = document.getElementById('modal-summary-text');
  const modalVizLabel = document.getElementById('modal-viz-label');
  const modalVizPct = document.getElementById('modal-viz-pct');
  const modalVizFill = document.getElementById('modal-viz-fill');

  function openProjectModal(key) {
    const project = PROJECT_DATA[key];
    if (!project || !modal) return;

    if (modalIndex) modalIndex.textContent = project.index;
    if (modalTitle) modalTitle.textContent = project.title;
    if (modalIndustry) modalIndustry.textContent = project.subtitle;
    if (modalImg) {
      modalImg.src = project.image;
      modalImg.alt = project.alt;
    }
    if (modalKpis) {
      modalKpis.innerHTML = project.kpis
        .map(
          (k) => `
          <div class="modal-kpi-card">
            <span>${k.label}</span>
            <strong>${k.value}</strong>
          </div>`
        )
        .join('');
    }
    if (modalSummaryText) modalSummaryText.textContent = project.summary;
    if (modalVizLabel) modalVizLabel.textContent = project.vizLabel;
    if (modalVizPct) modalVizPct.textContent = project.vizPct;
    if (modalVizFill) modalVizFill.style.width = project.vizPct;

    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
  }

  function closeProjectModal() {
    if (!modal) return;
    if (typeof modal.close === 'function') {
      modal.close();
    } else {
      modal.removeAttribute('open');
    }
  }

  document.querySelectorAll('[data-open-project]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openProjectModal(trigger.getAttribute('data-open-project'));
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(trigger.getAttribute('data-open-project'));
      }
    });
  });

  modalClose?.addEventListener('click', closeProjectModal);
  modalDiscussBtn?.addEventListener('click', () => {
    closeProjectModal();
  });

  modal?.addEventListener('click', (e) => {
    const rect = modal.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    if (clickedOutside) closeProjectModal();
  });

  /* ------------------------------------------------------------------------
     8. WHATSAPP CAMPAIGN BRIEF LAUNCHER
     ------------------------------------------------------------------------ */
  const briefForm = document.getElementById('whatsapp-brief-form');
  briefForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (document.getElementById('brief-name')?.value || '').trim();
    const goal = (document.getElementById('brief-goal')?.value || 'Meta Ads Management').trim();
    const message = (document.getElementById('brief-message')?.value || '').trim();

    const parts = [
      'Hello Mohamed Nasser,',
      name ? `My name / brand: ${name}` : '',
      `Interested in: ${goal}`,
      message ? `Project details: ${message}` : 'I would like to discuss launching a performance marketing campaign.',
    ].filter(Boolean);

    const url = `https://wa.me/201205650867?text=${encodeURIComponent(parts.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });
})();
