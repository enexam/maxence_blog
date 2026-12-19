window.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('menu-toggle');
  const links = document.getElementById('main-links');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const close = () => toggle.setAttribute('aria-expanded', 'false');

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(!isOpen()));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      close();
      toggle.focus();
    }
  });

  function closeOutside(event) {
    if (isOpen() && !toggle.contains(event.target) && !links.contains(event.target)) {
      close();
    }
  }
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('click', closeOutside);
});
