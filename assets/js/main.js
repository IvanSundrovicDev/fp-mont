/* FP MONT — site interactions */
(() => {
  'use strict';

  const translations = window.FPMONT_I18N || {};
  const supported = ['hr', 'en', 'de'];
  const DEFAULT_LANG = 'hr';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  let currentLang = DEFAULT_LANG;
  let langTimer = null;

  const getStoredLang = () => {
    try {
      const queryLang = new URLSearchParams(window.location.search).get('lang');
      if (supported.includes(queryLang)) return queryLang;
      const storedLang = window.localStorage.getItem('fpmont-lang');
      if (supported.includes(storedLang)) return storedLang;
    } catch (error) {
      /* Storage or URL access can be unavailable — Croatian stays the default. */
    }
    return DEFAULT_LANG;
  };

  const text = (key) => {
    const dictionary = translations[currentLang] || translations[DEFAULT_LANG] || {};
    const fallback = translations[DEFAULT_LANG] || {};
    return dictionary[key] !== undefined ? dictionary[key] : (fallback[key] !== undefined ? fallback[key] : key);
  };

  /* =========================================================
     Language
     ========================================================= */

  const setMeta = (selector, value) => {
    const element = $(selector);
    if (element) element.setAttribute('content', value);
  };

  const updateLanguageUi = (lang) => {
    $$('.lang-btn').forEach((button) => {
      const isActive = button.dataset.lang === lang;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    $$('.lang-switch').forEach((switcher) => {
      switcher.setAttribute('aria-label', text('a11y.language'));
    });

    const skipLink = $('[data-a11y="skip"]');
    if (skipLink) skipLink.textContent = text('a11y.skip');

    const menuToggle = $('#menuToggle');
    if (menuToggle) {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-label', isOpen ? text('a11y.menuClose') : text('a11y.menuOpen'));
    }

    const lightbox = $('#lightbox');
    if (lightbox) lightbox.setAttribute('aria-label', text('a11y.gallery'));

    const projectMap = $('#projectMap');
    if (projectMap) projectMap.setAttribute('aria-label', text('a11y.map'));

    const lbClose = $('.lb-close');
    const lbPrev = $('#lbPrev');
    const lbNext = $('#lbNext');
    if (lbClose) lbClose.setAttribute('aria-label', text('a11y.close'));
    if (lbPrev) lbPrev.setAttribute('aria-label', text('a11y.prev'));
    if (lbNext) lbNext.setAttribute('aria-label', text('a11y.next'));

    $$('.gallery-item').forEach((item) => {
      const caption = $('.gallery-caption', item);
      const image = $('img', item);
      const captionText = caption ? caption.textContent.trim() : '';
      if (image) image.alt = captionText;
      item.setAttribute('aria-label', `${text('gallery.open')}: ${captionText}`);
    });

    refreshLightboxText();
  };

  const applyLanguageNow = (lang) => {
    const dictionary = translations[lang] || translations[DEFAULT_LANG];
    if (!dictionary) return;

    currentLang = lang;
    document.documentElement.setAttribute('lang', lang);

    $$('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      if (dictionary[key] !== undefined) element.textContent = dictionary[key];
    });

    $$('[data-i18n-html]').forEach((element) => {
      const key = element.dataset.i18nHtml;
      if (dictionary[key] !== undefined) element.innerHTML = dictionary[key];
    });

    $$('[data-i18n-placeholder]').forEach((element) => {
      const key = element.dataset.i18nPlaceholder;
      if (dictionary[key] !== undefined) element.setAttribute('placeholder', dictionary[key]);
    });

    $$('[data-i18n-alt]').forEach((element) => {
      const key = element.dataset.i18nAlt;
      if (dictionary[key] !== undefined) element.setAttribute('alt', dictionary[key]);
    });

    $$('[data-i18n-aria]').forEach((element) => {
      const key = element.dataset.i18nAria;
      if (dictionary[key] !== undefined) element.setAttribute('aria-label', dictionary[key]);
    });

    document.title = text('meta.title');
    setMeta('meta[name="description"]', text('meta.description'));
    setMeta('meta[property="og:title"]', text('meta.title'));
    setMeta('meta[property="og:description"]', text('meta.description'));
    setMeta('meta[name="twitter:title"]', text('meta.title'));
    setMeta('meta[name="twitter:description"]', text('meta.description'));

    const localeMap = { hr: 'hr_HR', en: 'en_US', de: 'de_DE' };
    setMeta('meta[property="og:locale"]', localeMap[lang] || 'hr_HR');

    updateLanguageUi(lang);

    const formStatus = $('#formStatus');
    if (formStatus) {
      formStatus.textContent = '';
      formStatus.classList.remove('is-error');
    }

    try {
      window.localStorage.setItem('fpmont-lang', lang);
    } catch (error) {
      /* Ignore private-mode storage failures. */
    }

    try {
      const url = new URL(window.location.href);
      if (lang === DEFAULT_LANG) url.searchParams.delete('lang');
      else url.searchParams.set('lang', lang);
      window.history.replaceState({}, '', url);
    } catch (error) {
      /* file:// previews may not allow history updates. */
    }
  };

  const setLanguage = (lang, animate = true) => {
    if (!supported.includes(lang)) lang = DEFAULT_LANG;
    window.clearTimeout(langTimer);

    if (lang === currentLang) {
      document.body.classList.remove('is-translating');
      updateLanguageUi(lang);
      return;
    }

    if (!animate) {
      applyLanguageNow(lang);
      return;
    }

    document.body.classList.add('is-translating');
    langTimer = window.setTimeout(() => {
      applyLanguageNow(lang);
      window.requestAnimationFrame(() => document.body.classList.remove('is-translating'));
    }, 130);
  };

  $$('.lang-btn').forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.lang));
  });

  /* =========================================================
     Header / scroll progress / active nav
     ========================================================= */

  const header = $('#siteHeader');
  const progress = $('#scrollProgress');
  const backToTop = $('.back-to-top');
  const BACK_TO_TOP_IDLE = 1200;
  const BACK_TO_TOP_COOLDOWN = 1400;
  let backToTopTimer = null;
  let backToTopCooldownUntil = 0;
  const navSections = ['about', 'services', 'areas', 'work', 'process', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = $$('[data-nav]');

  const hideBackToTop = () => {
    if (!backToTop) return;
    if (backToTop.matches(':hover') || backToTop.matches(':focus')) return;
    backToTop.classList.remove('is-visible');
  };

  const scheduleBackToTopHide = (delay = BACK_TO_TOP_IDLE) => {
    if (!backToTop) return;
    window.clearTimeout(backToTopTimer);
    backToTopTimer = window.setTimeout(hideBackToTop, delay);
  };

  const revealBackToTop = () => {
    if (!backToTop) return;
    backToTop.classList.add('is-visible');
    scheduleBackToTopHide();
  };

  const updateActiveNav = () => {
    const y = window.scrollY;
    const offset = 170;
    let active = '';

    navSections.forEach((section) => {
      if (section.offsetTop - offset <= y) active = section.id;
    });

    if (window.innerHeight + y >= document.documentElement.scrollHeight - 90) active = 'contact';

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === active);
    });
  };

  let scrollTicking = false;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 28);

    if (backToTop) {
      if (y > 240 && Date.now() >= backToTopCooldownUntil) {
        revealBackToTop();
      } else {
        window.clearTimeout(backToTopTimer);
        backToTop.classList.remove('is-visible');
      }
    }

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : '0%';
    }

    updateActiveNav();
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll();

  if (backToTop) {
    backToTop.addEventListener('mouseenter', () => {
      window.clearTimeout(backToTopTimer);
      backToTop.classList.add('is-visible');
    });
    backToTop.addEventListener('mouseleave', () => {
      if (window.scrollY > 240) scheduleBackToTopHide(500);
    });
    backToTop.addEventListener('focus', () => {
      window.clearTimeout(backToTopTimer);
      backToTop.classList.add('is-visible');
    });
    backToTop.addEventListener('blur', () => {
      if (window.scrollY > 240) scheduleBackToTopHide(500);
    });
    backToTop.addEventListener('click', () => {
      backToTopCooldownUntil = Date.now() + BACK_TO_TOP_COOLDOWN;
      window.clearTimeout(backToTopTimer);
      backToTop.classList.remove('is-visible');
    });
  }

  /* =========================================================
     Mobile menu
     ========================================================= */

  const menu = $('#mobileMenu');
  const menuToggle = $('#menuToggle');
  let menuIsOpen = false;
  let menuReturnFocus = null;

  const setMenu = (open, restoreFocus = true) => {
    if (!menu || !menuToggle || open === menuIsOpen) return;

    menuIsOpen = open;
    document.body.classList.toggle('menu-open', open);
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    $$('main, .site-footer').forEach((element) => { element.inert = open; });
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? text('a11y.menuClose') : text('a11y.menuOpen'));

    if (open) {
      menuReturnFocus = document.activeElement;
      window.setTimeout(() => {
        const firstLink = $('.mobile-nav a', menu);
        if (firstLink) firstLink.focus({ preventScroll: true });
      }, 260);
    } else if (restoreFocus && menuReturnFocus && typeof menuReturnFocus.focus === 'function') {
      menuReturnFocus.focus({ preventScroll: true });
    }
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', () => setMenu(!menuIsOpen));
  }

  $$('.mobile-menu a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => setMenu(false, false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuIsOpen) setMenu(false);
  });

  /* =========================================================
     Reveal on scroll
     ========================================================= */

  const revealElements = $$('[data-reveal]');
  revealElements.forEach((element) => {
    if (element.dataset.delay) element.style.setProperty('--delay', `${element.dataset.delay}ms`);
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -6% 0px'
    });

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('is-revealed'));
  }

  /* =========================================================
     Gallery filtering
     ========================================================= */

  const gallery = $('#gallery');
  const galleryItems = $$('.gallery-item');
  const filterButtons = $$('.filter-btn');
  let activeFilter = 'all';

  const getVisibleItems = () => galleryItems.filter((item) => !item.hidden);

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (!gallery) return;
      activeFilter = button.dataset.filter || 'all';

      filterButtons.forEach((filterButton) => {
        const active = filterButton === button;
        filterButton.classList.toggle('is-active', active);
        filterButton.setAttribute('aria-pressed', String(active));
      });

      gallery.classList.add('is-filtering');
      window.setTimeout(() => {
        galleryItems.forEach((item) => {
          item.hidden = activeFilter !== 'all' && item.dataset.cat !== activeFilter;
        });
        window.requestAnimationFrame(() => gallery.classList.remove('is-filtering'));
      }, 170);
    });
  });

  /* =========================================================
     Services → prefill enquiry
     ========================================================= */

  const serviceSelect = $('#serviceSelect');

  $$('.service-card[data-service]').forEach((card) => {
    card.addEventListener('click', () => {
      if (!serviceSelect) return;
      const option = serviceSelect.querySelector(`option[data-service="${card.dataset.service}"]`);
      if (option) serviceSelect.value = option.value;
      serviceSelect.classList.remove('is-invalid');
      serviceSelect.removeAttribute('aria-invalid');
    });
  });

  /* =========================================================
     Lightbox
     ========================================================= */

  const lightbox = $('#lightbox');
  const lbImage = $('#lbImage');
  const lbCount = $('#lbCount');
  const lbCat = $('#lbCat');
  const lbTitle = $('#lbTitle');
  const lbPrev = $('#lbPrev');
  const lbNext = $('#lbNext');
  const lbClose = $('.lb-close');

  const lbState = {
    isOpen: false,
    list: [],
    index: 0,
    lastFocused: null
  };

  const refreshLightboxText = () => {
    if (!lbState.isOpen) return;
    const item = lbState.list[lbState.index];
    if (!item) return;

    const caption = $('.gallery-caption', item);
    const category = $('.gallery-cat', item);
    const captionText = caption ? caption.textContent.trim() : '';
    const categoryText = category ? category.textContent.trim() : '';

    if (lbCat) lbCat.textContent = categoryText;
    if (lbTitle) lbTitle.textContent = captionText;
    if (lbImage) lbImage.alt = captionText;
    if (lbCount) {
      const total = String(lbState.list.length).padStart(2, '0');
      const position = String(lbState.index + 1).padStart(2, '0');
      lbCount.textContent = `${position} / ${total}`;
    }
  };

  const renderLightbox = () => {
    const item = lbState.list[lbState.index];
    if (!item || !lbImage) return;

    const thumb = $('img', item);
    const fullSrc = item.dataset.full || (thumb ? thumb.src : '');

    lbImage.classList.add('is-loading');
    lbImage.onload = () => lbImage.classList.remove('is-loading');
    lbImage.src = fullSrc;

    refreshLightboxText();

    [lbState.index - 1, lbState.index + 1].forEach((neighbourIndex) => {
      const neighbour = lbState.list[(neighbourIndex + lbState.list.length) % lbState.list.length];
      if (neighbour && neighbour.dataset.full) {
        const preload = new Image();
        preload.src = neighbour.dataset.full;
      }
    });
  };

  const openLightbox = (item) => {
    if (!lightbox) return;

    lbState.list = getVisibleItems();
    lbState.index = Math.max(0, lbState.list.indexOf(item));
    lbState.isOpen = true;
    lbState.lastFocused = document.activeElement;

    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');

    $$('main, .site-header, .mobile-menu, .site-footer').forEach((element) => {
      element.inert = true;
    });

    renderLightbox();

    window.requestAnimationFrame(() => lightbox.classList.add('is-open'));
    window.setTimeout(() => {
      if (lbClose) lbClose.focus({ preventScroll: true });
    }, 80);
  };

  const closeLightbox = () => {
    if (!lightbox || !lbState.isOpen) return;

    lbState.isOpen = false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');

    $$('main, .site-header, .mobile-menu, .site-footer').forEach((element) => {
      element.inert = false;
    });

    window.setTimeout(() => {
      if (!lbState.isOpen) {
        lightbox.hidden = true;
        if (lbState.lastFocused && typeof lbState.lastFocused.focus === 'function') {
          lbState.lastFocused.focus({ preventScroll: true });
        }
      }
    }, 380);
  };

  const stepLightbox = (direction) => {
    if (!lbState.isOpen || lbState.list.length === 0) return;
    lbState.index = (lbState.index + direction + lbState.list.length) % lbState.list.length;
    renderLightbox();
  };

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
  });

  $$('[data-lb-close]').forEach((button) => {
    button.addEventListener('click', closeLightbox);
  });
  if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));

  document.addEventListener('keydown', (event) => {
    if (!lbState.isOpen) return;

    if (event.key === 'Escape') {
      closeLightbox();
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepLightbox(-1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepLightbox(1);
      return;
    }

    if (event.key === 'Tab') {
      const focusable = [lbClose, lbPrev, lbNext].filter(Boolean);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* =========================================================
     Enquiry form
     ========================================================= */

  const form = $('#inquiryForm');

  if (form) {
    const nameField = form.querySelector('[name="ime"]');
    const contactField = form.querySelector('[name="kontakt"]');
    const messageField = form.querySelector('[name="poruka"]');
    const consentField = form.querySelector('#privacyAck');
    const consentWrap = $('.consent', form);
    const status = $('#formStatus');
    const honeypot = form.querySelector('[name="company"]');
    const submitButton = $('.btn-submit', form);

    /* Keep native validation as a no-JS fallback; use the localized
       validation below once JavaScript is running. */
    form.setAttribute('novalidate', '');

    const setStatus = (message, isError = false) => {
      if (!status) return;
      status.textContent = message;
      status.classList.toggle('is-error', isError);
    };

    const isValidContact = (value) => {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
      const phonePattern = /^\+?[0-9][0-9\s()./-]{5,19}$/;
      const digits = value.replace(/\D/g, '');
      return emailPattern.test(value) || (phonePattern.test(value) && digits.length >= 6 && digits.length <= 15);
    };

    const getRecaptchaToken = () => {
      try {
        return window.grecaptcha && typeof window.grecaptcha.getResponse === 'function'
          ? window.grecaptcha.getResponse()
          : '';
      } catch (error) {
        return '';
      }
    };

    const resetRecaptcha = () => {
      try {
        if (window.grecaptcha && typeof window.grecaptcha.reset === 'function') {
          window.grecaptcha.reset();
        }
      } catch (error) {
        /* Ignore reCAPTCHA reset errors. */
      }
    };

    const clearInvalid = (element) => {
      if (!element) return;
      element.classList.remove('is-invalid');
      element.removeAttribute('aria-invalid');
      if (element === consentField && consentWrap) consentWrap.classList.remove('is-invalid');
    };

    const markInvalid = (element) => {
      if (!element) return;
      element.classList.add('is-invalid');
      element.setAttribute('aria-invalid', 'true');
      if (element === consentField && consentWrap) consentWrap.classList.add('is-invalid');
    };

    [nameField, contactField, serviceSelect, messageField, consentField].forEach((field) => {
      if (!field) return;
      const eventName = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(eventName, () => {
        clearInvalid(field);
        if (status && status.classList.contains('is-error')) setStatus('');
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (honeypot && honeypot.value.trim() !== '') return;

      [nameField, contactField, serviceSelect, messageField, consentField].forEach(clearInvalid);

      let firstInvalid = null;

      [nameField, contactField, messageField].forEach((field) => {
        if (!field || field.value.trim() === '') {
          if (field) {
            markInvalid(field);
            if (!firstInvalid) firstInvalid = field;
          }
        }
      });

      if (!serviceSelect || !serviceSelect.value) {
        markInvalid(serviceSelect);
        if (!firstInvalid) firstInvalid = serviceSelect;
      }

      if (!consentField || !consentField.checked) {
        markInvalid(consentField);
        if (!firstInvalid) firstInvalid = consentField;
      }

      if (firstInvalid) {
        setStatus(text('form.error'), true);
        if (typeof firstInvalid.focus === 'function') firstInvalid.focus({ preventScroll: false });
        return;
      }

      if (contactField && !isValidContact(contactField.value.trim())) {
        markInvalid(contactField);
        setStatus(text('form.contactError'), true);
        contactField.focus({ preventScroll: false });
        return;
      }

      const recaptchaToken = getRecaptchaToken();
      if (!recaptchaToken) {
        setStatus(text('form.captchaError'), true);
        const captcha = $('.form-captcha', form);
        if (captcha) captcha.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      if (nameField) nameField.value = nameField.value.trim();
      if (contactField) contactField.value = contactField.value.trim();
      if (messageField) messageField.value = messageField.value.trim();

      const formData = new FormData(form);
      formData.set('g-recaptcha-response', recaptchaToken);

      if (submitButton) submitButton.disabled = true;
      setStatus(text('form.sending'));

      try {
        const response = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(formData).toString(),
          redirect: 'manual'
        });

        if (response.type === 'opaqueredirect' || response.status === 0) {
          throw new Error('Netlify Forms rejected the submission');
        }

        if (!response.ok) throw new Error(`Netlify Forms returned ${response.status}`);

        form.reset();
        resetRecaptcha();
        setStatus(text('form.success'));
      } catch (error) {
        resetRecaptcha();
        setStatus(text('form.sendError'), true);
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });
  }

  /* =========================================================
     Leaflet map
     ========================================================= */

  const projectMapElement = $('#projectMap');
  let mapStarted = false;

  const initProjectMap = () => {
    if (!projectMapElement || !window.L || projectMapElement.dataset.mapReady === 'true') return;
    projectMapElement.dataset.mapReady = 'true';

    const map = window.L.map(projectMapElement, {
      center: [45.7540, 18.1620],
      zoom: 16,
      minZoom: 13,
      maxZoom: 19,
      zoomControl: false,
      scrollWheelZoom: false,
      tap: false,
      worldCopyJump: true
    });

    window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a> — Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, and the GIS user community'
    }).addTo(map);

    map.attributionControl.setPrefix(false);
    window.L.control.zoom({ position: 'topright' }).addTo(map);

    const pin = `
      <span class="fpm-map-pulse"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/>
        <circle cx="12" cy="10" r="2.4" fill="#0a0b0c" stroke="none"/>
      </svg>`;

    const marker = window.L.marker([45.7540, 18.1620], {
      keyboard: true,
      title: 'FP MONT — Đanovačka 11',
      icon: window.L.divIcon({
        className: 'fpm-map-marker',
        html: pin,
        iconSize: [38, 38],
        iconAnchor: [19, 37],
        popupAnchor: [0, -35]
      })
    }).addTo(map);

    marker.bindPopup(
      '<div class="map-popup">' +
        '<span class="map-popup-kicker">FP MONT</span>' +
        '<strong>Đanovačka 11</strong>' +
        '<span>31540 Donji Miholjac</span>' +
        '<a href="tel:+385919070195">091 907 0195</a>' +
      '</div>',
      { maxWidth: 240, offset: [0, -2] }
    );

    map.scrollWheelZoom.disable();
    map.on('click focus', () => map.scrollWheelZoom.enable());
    map.on('mouseout blur', () => map.scrollWheelZoom.disable());

    window.setTimeout(() => map.invalidateSize(), 90);
  };

  const startProjectMap = () => {
    if (mapStarted) return;
    mapStarted = true;
    initProjectMap();
  };

  if (projectMapElement) {
    if ('IntersectionObserver' in window) {
      const mapObserver = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        mapObserver.disconnect();
        startProjectMap();
      }, { rootMargin: '320px 0px' });
      mapObserver.observe(projectMapElement);
    } else {
      startProjectMap();
    }
  }

  /* =========================================================
     Small utilities
     ========================================================= */

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* Apply the stored or requested language after every component is ready. */
  currentLang = getStoredLang();
  applyLanguageNow(currentLang);
})();
