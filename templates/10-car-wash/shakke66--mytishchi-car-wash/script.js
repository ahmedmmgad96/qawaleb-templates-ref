(() => {
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('#siteNav');

  const setMenu = (open) => {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };

  menuToggle?.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  document.querySelectorAll('[data-menu-close]').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  const desktopQuery = window.matchMedia?.('(min-width: 761px)');
  desktopQuery?.addEventListener?.('change', (event) => {
    if (event.matches) setMenu(false);
  });

  document.querySelectorAll('[data-dialog-open]').forEach((button) => {
    button.addEventListener('click', () => {
      let dialog = null;

      try {
        dialog = button.dataset.dialogOpen
          ? document.querySelector(button.dataset.dialogOpen)
          : null;
      } catch {
        return;
      }

      if (dialog && !dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    });
  });

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close?.();
    });
  });

  document.querySelectorAll('[data-dialog-close]:not([type="submit"])').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog')?.close?.());
  });

  const galleryItems = [...document.querySelectorAll('[data-gallery-item]')];
  const galleryDialog = document.querySelector('#galleryDialog');
  const galleryImage = galleryDialog?.querySelector('img');
  let galleryIndex = 0;

  if (galleryItems.length && galleryDialog && galleryImage) {
    const showGalleryItem = (index) => {
      galleryIndex = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[galleryIndex];
      const preview = item.querySelector('img');
      const caption = preview?.alt || '';

      galleryImage.src = item.dataset.full || preview?.currentSrc || preview?.src || '';
      galleryImage.alt = caption;
      galleryDialog.setAttribute('aria-label', caption || 'Gallery image');
    };

    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => {
        showGalleryItem(index);
        if (!galleryDialog.open && typeof galleryDialog.showModal === 'function') {
          galleryDialog.showModal();
        }
      });
    });

    galleryDialog.querySelector('[data-gallery-prev]')?.addEventListener('click', () => {
      showGalleryItem(galleryIndex - 1);
    });

    galleryDialog.querySelector('[data-gallery-next]')?.addEventListener('click', () => {
      showGalleryItem(galleryIndex + 1);
    });

    document.addEventListener('keydown', (event) => {
      if (!galleryDialog.open || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      showGalleryItem(galleryIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    });
  }

  const header = document.querySelector('.site-header');
  const syncHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const restoreFocus = nav?.classList.contains('is-open')
      && nav.contains(document.activeElement);
    setMenu(false);
    if (restoreFocus) menuToggle?.focus();
  });

  const revealItems = document.querySelectorAll('[data-reveal]');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? true;

  if (reducedMotion || typeof IntersectionObserver !== 'function') {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    });

    revealItems.forEach((item) => observer.observe(item));
  }
})();
