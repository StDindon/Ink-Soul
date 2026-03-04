// =============================================
// TATTOO SITE — MAIN JS
// =============================================

document.addEventListener('DOMContentLoaded', () => {

  // --- PAGE LOADER ---
  const loader = document.querySelector('.page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('loaded');
    }, 2000);
  }

  // --- CUSTOM CURSOR ---
  const cursor = document.querySelector('.cursor');
  const follower = document.querySelector('.cursor-follower');

  if (cursor && follower) {
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top = mouseY + 'px';
    });

    const animateFollower = () => {
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      follower.style.left = followerX + 'px';
      follower.style.top = followerY + 'px';
      requestAnimationFrame(animateFollower);
    };
    animateFollower();

    const hoverTargets = document.querySelectorAll('a, button, .style-card, .gallery-item, .faq-item__header');
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('cursor--hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('cursor--hover'));
    });
  }

  // --- NAV SCROLL ---
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('nav--scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --- MOBILE MENU ---
  const burger = document.querySelector('.nav__burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileOverlay = document.querySelector('.mobile-overlay');

  if (burger && mobileMenu) {
    const toggle = (open) => {
      burger.classList.toggle('open', open);
      mobileMenu.classList.toggle('open', open);
      if (mobileOverlay) mobileOverlay.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };

    burger.addEventListener('click', () => toggle(!burger.classList.contains('open')));
    if (mobileOverlay) mobileOverlay.addEventListener('click', () => toggle(false));
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
  }

  // --- SCROLL REVEAL ---
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    reveals.forEach(el => observer.observe(el));
  }

  // --- FAQ ACCORDION ---
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const header = item.querySelector('.faq-item__header');
    if (header) {
      header.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        faqItems.forEach(i => i.classList.remove('open'));
        if (!isOpen) item.classList.add('open');
      });
    }
  });

  // --- MARQUEE DUPLICATE ---
  const track = document.querySelector('.marquee-track');
  if (track) {
    const items = track.innerHTML;
    track.innerHTML = items + items;
  }

  // --- ACTIVE NAV LINK ---
  const navLinks = document.querySelectorAll('.nav__links a');
  navLinks.forEach(link => {
    if (link.href === window.location.href) {
      link.classList.add('active');
    }
  });

  // --- PARALLAX HERO ---
  const heroBg = document.querySelector('.hero__bg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      heroBg.style.transform = `translateY(${scrollY * 0.4}px)`;
    }, { passive: true });
  }

  // --- COUNTER ANIMATION ---
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.dataset.count);
          const suffix = entry.target.dataset.suffix || '';
          let count = 0;
          const step = target / 60;
          const timer = setInterval(() => {
            count += step;
            if (count >= target) {
              count = target;
              clearInterval(timer);
            }
            entry.target.textContent = Math.floor(count) + suffix;
          }, 20);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));
  }

  // --- LIGHTBOX ---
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

  const galleryItems = document.querySelectorAll('.gallery-item');
  let currentIndex = 0;
  const images = [];

  galleryItems.forEach((item, index) => {
    const inner = item.querySelector('.gallery-item__inner');
    if (!inner) return;

    const style = inner.getAttribute('style') || '';
    const match = style.match(/url\(['"]?([^'"\)]+)['"]?\)/);
    const imgUrl = match ? match[1] : null;
    const label = inner.getAttribute('data-label') || '';

    images.push({ url: imgUrl, label });

    item.addEventListener('click', () => {
      if (!imgUrl) return;
      currentIndex = index;
      openLightbox(currentIndex);
    });
  });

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

    // Curseur au-dessus de la lightbox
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

    // Remettre le curseur à son z-index normal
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

  lbClose.addEventListener('click', closeLightbox);
  lbOverlay.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => goTo(currentIndex - 1));
  lbNext.addEventListener('click', () => goTo(currentIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('lightbox--open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
  });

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