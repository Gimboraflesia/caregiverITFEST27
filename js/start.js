/* Boot */
(function () {
  // Keep the landing layout usable when the optional remote photos fail.
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.matches('.hero-photo, .care-photo img') || img.dataset.fallback) return;
    img.dataset.fallback = 'true';
    img.alt = CC.language() === 'id' ? 'Ilustrasi pendampingan perawatan' : 'Illustration of care support';
    img.src = 'vendor/care-illustration.svg';
  }, true);
  CC.S();
  const boot = () => {
    const scene = document.getElementById('boot-scene');
    CC.icons();
    window.setTimeout(() => {
      CC.render();
      if (!scene) return;
      scene.classList.add('is-leaving');
      window.setTimeout(() => scene.remove(), 420);
    }, 780);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
