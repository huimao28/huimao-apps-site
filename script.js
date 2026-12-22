(() => {
  'use strict';

  // Mobile navigation menu with Escape and outside-click dismissal
  const menu = document.querySelector('.menu');
  const links = document.querySelector('.navlinks');
  const setMenuOpen = (open) => {
    if (!menu || !links) return;
    menu.setAttribute('aria-expanded', String(open));
    links.classList.toggle('open', open);
  };

  menu?.addEventListener('click', (event) => {
    event.stopPropagation();
    setMenuOpen(menu.getAttribute('aria-expanded') !== 'true');
  });

  links?.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (!links?.classList.contains('open')) return;
    if (!links.contains(event.target) && event.target !== menu) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && links?.classList.contains('open')) {
      setMenuOpen(false);
      menu?.focus();
    }
  });

  // Subtle floating header elevation on scroll
  const header = document.querySelector('header');
  if (header) {
    const syncHeader = () => {
      header.toggleAttribute('data-scrolled', window.scrollY > 10);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // Scroll-spy active pill highlight for in-page navigation links (arkm.ing inspired)
  const sectionAnchors = Array.from(document.querySelectorAll('.navlinks a[href^="#"]'))
    .map((anchor) => {
      const id = anchor.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      return target ? { anchor, target } : null;
    })
    .filter(Boolean);

  if (sectionAnchors.length) {
    const syncSpy = () => {
      const offset = Math.min(200, window.innerHeight * 0.28);
      let active = null;
      for (const { anchor, target } of sectionAnchors) {
        if (target.getBoundingClientRect().top <= offset) {
          active = anchor;
        }
      }
      if (!active && window.scrollY > 120) {
        active = sectionAnchors[0].anchor;
      }
      sectionAnchors.forEach(({ anchor }) => {
        anchor.classList.toggle('is-active', anchor === active);
      });
    };
    syncSpy();
    window.addEventListener('scroll', syncSpy, { passive: true });
  }

  // Dynamic copyright year
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Progressive reveal: defer to CSS view() timeline when supported, IntersectionObserver otherwise
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nativeScrollTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

    if (reduced || nativeScrollTimeline || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('visible'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              io.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.05, rootMargin: '0px 0px -4% 0px' }
      );

      reveals.forEach((el) => {
        if (el.closest('.hero')) {
          el.classList.add('visible');
        } else {
          io.observe(el);
        }
      });
    }
  }

  // Native accessible lightbox for app-detail screenshot galleries
  const galleryItems = document.querySelectorAll('.detail-page .gallery img');
  if (galleryItems.length && 'showModal' in HTMLDialogElement.prototype) {
    const dialog = document.createElement('dialog');
    dialog.className = 'site-lightbox';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-label', 'Image preview');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'site-lightbox-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.textContent = '×';

    const previewImg = document.createElement('img');
    previewImg.alt = '';

    dialog.append(closeBtn, previewImg);
    document.body.append(dialog);

    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => previewImg.removeAttribute('src'));

    // Light-dismiss fallback for browsers without closedby support
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }

    galleryItems.forEach((img) => {
      const parentLink = img.closest('a');
      const trigger = parentLink || img;
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        previewImg.src = parentLink?.getAttribute('href') || img.currentSrc || img.src;
        previewImg.alt = img.alt || '';
        dialog.showModal();
        closeBtn.focus();
      });
    });
  }
})();