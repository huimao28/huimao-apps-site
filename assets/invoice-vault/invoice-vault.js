(() => {
  'use strict';

  const dialog = document.querySelector('.iv-lightbox');
  const img = dialog?.querySelector('img');
  const closeBtn = dialog?.querySelector('.iv-close');
  if (!dialog || !img) return;

  dialog.setAttribute('closedby', 'any');

  document.querySelectorAll('[data-lightbox]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!dialog.showModal) return;
      event.preventDefault();
      img.src = link.href;
      img.alt = link.querySelector('img')?.alt || '产品截图';
      dialog.showModal();
      closeBtn?.focus();
    });
  });

  closeBtn?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => img.removeAttribute('src'));

  // Fallback for browsers without native closedby support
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
})();