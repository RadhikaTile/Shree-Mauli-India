/* ==========================================================================
   Shree Mauli India — Interactive Behaviors
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 0. Gold Scroll Progress Indicator
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.prepend(progressBar);
  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  });

  // 1. Sticky Header Scroll Effect
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 30);
    });
  }

  // 2. Mobile Navigation Toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
      mobileToggle.setAttribute(
        'aria-expanded',
        navLinks.classList.contains('mobile-open') ? 'true' : 'false'
      );
    });
  }

  // 3. Staggered Scroll Reveal & Directional Section Animations
  const grids = document.querySelectorAll('.grid-2, .grid-3, .grid-4, .process-grid');
  grids.forEach((grid) => {
    const items = grid.querySelectorAll('.reveal');
    items.forEach((item, idx) => {
      item.style.setProperty('--stagger', idx);
    });
  });

  document.querySelectorAll('.split-grid').forEach((split) => {
    const children = split.querySelectorAll(':scope > .reveal');
    if (children[0]) children[0].classList.add('reveal-left');
    if (children[1]) children[1].classList.add('reveal-right');
  });

  document.querySelectorAll('.cta-banner.reveal, .calendar-wrap.reveal').forEach((el) => {
    el.classList.add('reveal-scale');
  });

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 3b. Hero Metric Count-Up Animation
  const metricHeadings = document.querySelectorAll('.metric-item h3');
  metricHeadings.forEach((el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^(\d+)(.*)$/);
    if (!match) return;
    const target = parseInt(match[1], 10);
    const suffix = match[2] || '';
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  // 4. Product Filtering & Search (products.html)
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-item');
  const searchInput = document.getElementById('productSearch');
  let activeCategory = 'all';

  function applyProductFilters() {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    productCards.forEach((card) => {
      const cat = card.dataset.category || '';
      const text = card.textContent.toLowerCase();
      const matchesCategory = activeCategory === 'all' || cat === activeCategory;
      const matchesQuery = !query || text.includes(query);
      card.style.display = matchesCategory && matchesQuery ? 'flex' : 'none';
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.filter || 'all';
      applyProductFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyProductFilters);
  }

  // Pre-select category if URL hash matches (on load, hashchange, and same-page footer clicks)
  function applyHashFilter(shouldScroll = false) {
    if (!window.location.hash || filterButtons.length === 0) return;
    const hashCat = window.location.hash.replace('#', '');
    const matchingBtn = document.querySelector(`.filter-btn[data-filter="${hashCat}"]`);
    if (matchingBtn) {
      matchingBtn.click();
      if (shouldScroll) {
        const filterBar = document.querySelector('.filter-bar');
        if (filterBar) {
          const top = filterBar.getBoundingClientRect().top + window.scrollY - 105;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    }
  }

  applyHashFilter(true);
  window.addEventListener('hashchange', () => applyHashFilter(true));

  // Handle clicks on footer/nav links to products.html#category while already on products.html
  document.querySelectorAll('a[href^="products.html#"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (filterButtons.length > 0) {
        setTimeout(() => applyHashFilter(true), 20);
      }
    });
  });

  // 4b. Global Presence Region Filtering (global-presence.html)
  const regionButtons = document.querySelectorAll('[data-region-filter]');
  const regionCards = document.querySelectorAll('.region-item');
  regionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      regionButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const region = btn.dataset.regionFilter || 'all';
      regionCards.forEach((card) => {
        card.style.display = region === 'all' || card.dataset.region === region ? 'flex' : 'none';
      });
    });
  });

  // 5. Quote Modal Handling
  const modal = document.getElementById('quoteModal');
  const modalProductInput = document.getElementById('modalProduct');
  const openModalBtns = document.querySelectorAll('[data-open-quote]');
  const closeModalBtn = modal ? modal.querySelector('.modal-close') : null;

  function closeQuoteModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  openModalBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!modal) return;
      const productName = btn.dataset.product || 'General Export Portfolio / Multi-Category';
      if (modalProductInput) modalProductInput.value = productName;
      const feedback = modal.querySelector('.form-feedback');
      if (feedback) feedback.classList.remove('show');
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', closeQuoteModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeQuoteModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeQuoteModal();
      }
    });
  }

  // 6. Export Inquiry Forms (Contact & Modal)
  const forms = document.querySelectorAll('.js-inquiry-form');
  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      const nameInput = form.querySelector('[name="name"]');
      const nameVal = nameInput ? nameInput.value.trim() : 'Partner';
      if (feedback) {
        feedback.innerHTML = `<strong>Thank you, ${nameVal}.</strong> Your export inquiry has been registered with the Shree Mauli India Global Trade Desk. Our team will respond within 24 business hours with specifications and CIF/FOB pricing.`;
        feedback.classList.add('show');
      }
      form.reset();
    });
  });

  // 7. FAQ Accordion (contact.html)
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach((q) => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      if (item) item.classList.toggle('open');
    });
  });

  // 8. Footer Trade Dispatch Newsletter
  const newsletterForms = document.querySelectorAll('.js-newsletter-form');
  newsletterForms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = form.querySelector('.newsletter-status');
      const emailInput = form.querySelector('input[type="email"]');
      if (status) {
        status.textContent = `Subscribed (${emailInput ? emailInput.value : ''}). Monthly crop calendars & FOB rate alerts will be sent to your inbox.`;
        status.classList.add('show');
      }
      form.reset();
    });
  });
});
