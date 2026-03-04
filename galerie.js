document.addEventListener('DOMContentLoaded', () => {

  // --- FILTRES ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.masonry-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      items.forEach(item => {
        if (filter === 'all' || item.dataset.cat === filter) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // --- LIGHTBOX ---
  const cursor = document.querySelector('.cursor');
  const follower = document.querySelector('.cursor-follower');

  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.innerHTML = `
    <div class="lightbox__overlay"></div>
    <div class="lightbox__container">
      <button class="lightbox__close" aria-label="Fermer">
        <span></span><span></span>
      </button>
      <button class="lightbox__prev" aria-label="Précédent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 19l-7-7 7-7"/></svg>
      </button>
      <div class="lightbox__img-wrap">
        <img src="" alt="" class="lightbox__img" />
        <div class="lightbox__loader"></div>
      </div>
      <button class="lightbox__next" aria-label="Suivant">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5l7 7-7 7"/></svg>
      </button>
      <div class="lightbox__caption"></div>
    </div>
  `;
  document.body.appendChild(lightbox);

  // Construire la liste des images à partir des items visibles
  let currentIndex = 0;
  let images = [];

  function buildImageList() {
    images = [];
    document.querySelectorAll('.masonry-item:not(.hidden) .masonry-item__inner').forEach((inner) => {
      const style = inner.getAttribute('style') || '';
      const match = style.match(/url\(['"]?([^'")\s]+)['"]?\)/);
      const url = match ? match[1] : null;
      const label = inner.getAttribute('data-label') || '';
      if (url) images.push({ url, label });
    });
  }

  // Rebuild quand filtre change
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setTimeout(buildImageList, 50);
    });
  });

  buildImageList();

  const lbImg = lightbox.querySelector('.lightbox__img');
  const lbCaption = lightbox.querySelector('.lightbox__caption');
  const lbLoader = lightbox.querySelector('.lightbox__loader');
  const lbOverlay = lightbox.querySelector('.lightbox__overlay');
  const lbClose = lightbox.querySelector('.lightbox__close');
  const lbPrev = lightbox.querySelector('.lightbox__prev');
  const lbNext = lightbox.querySelector('.lightbox__next');

  function openLightbox(index) {
    const { url, label } = images[index];
    if (!url) return;

    lightbox.classList.add('lightbox--open');
    document.body.style.overflow = 'hidden';

    if (cursor) cursor.style.zIndex = '10002';
    if (follower) follower.style.zIndex = '10002';

    lbLoader.style.display = 'block';
    lbImg.style.opacity = '0';
    lbImg.src = url;
    lbCaption.textContent = label;

    lbImg.onload = () => {
      lbLoader.style.display = 'none';
      lbImg.style.opacity = '1';
    };

    lbPrev.style.opacity = index === 0 ? '0.2' : '1';
    lbNext.style.opacity = index === images.length - 1 ? '0.2' : '1';
  }

  function closeLightbox() {
    lightbox.classList.remove('lightbox--open');
    document.body.style.overflow = '';

    if (cursor) cursor.style.zIndex = '10000';
    if (follower) follower.style.zIndex = '9999';

    setTimeout(() => { lbImg.src = ''; }, 300);
  }

  function goTo(index) {
    if (index < 0 || index >= images.length) return;
    currentIndex = index;
    lbImg.style.opacity = '0';
    setTimeout(() => openLightbox(currentIndex), 150);
  }

  // Clic sur un item
  document.querySelectorAll('.masonry-item').forEach((item) => {
    item.addEventListener('click', () => {
      buildImageList();
      const inner = item.querySelector('.masonry-item__inner');
      const style = inner?.getAttribute('style') || '';
      const match = style.match(/url\(['"]?([^'")\s]+)['"]?\)/);
      const url = match ? match[1] : null;
      if (!url) return;
      const idx = images.findIndex(img => img.url === url);
      if (idx !== -1) {
        currentIndex = idx;
        openLightbox(currentIndex);
      }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbOverlay.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => goTo(currentIndex - 1));
  lbNext.addEventListener('click', () => goTo(currentIndex + 1));

  // Clavier
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('lightbox--open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
  });

  // Swipe mobile
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goTo(currentIndex + 1);
      else goTo(currentIndex - 1);
    }
  });

});