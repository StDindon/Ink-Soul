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

// =============================================
// CONTACT FORM — TATTOO SITE
// =============================================

document.addEventListener('DOMContentLoaded', () => {

  const form = document.getElementById('contactForm');
  const fileInput = document.getElementById('fileInput');
  const fileDrop = document.getElementById('fileDrop');
  const fileDropText = document.getElementById('fileDropText');
  const submitBtn = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');

  let selectedFiles = [];

  // --- DRAG & DROP ---
  fileDrop.addEventListener('dragover', (e) => {
    e.preventDefault();
    fileDrop.style.borderColor = 'var(--gold)';
  });

  fileDrop.addEventListener('dragleave', () => {
    fileDrop.style.borderColor = '';
  });

  fileDrop.addEventListener('drop', (e) => {
    e.preventDefault();
    fileDrop.style.borderColor = '';
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    handleFiles(files);
  });

  fileInput.addEventListener('change', () => {
    const files = Array.from(fileInput.files);
    handleFiles(files);
  });

  function handleFiles(files) {
    selectedFiles = files;
    if (files.length > 0) {
      fileDropText.innerHTML = `✓ ${files.length} image${files.length > 1 ? 's' : ''} sélectionnée${files.length > 1 ? 's' : ''}`;
      fileDrop.style.borderColor = 'var(--gold)';
    } else {
      fileDropText.innerHTML = 'Glissez vos images ici ou <u>parcourir</u>';
      fileDrop.style.borderColor = '';
    }
  }

  // --- IMAGE COMPRESSION ---
  function compressImage(file, maxWidth = 1200, quality = 0.75) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const base64 = canvas.toDataURL('image/jpeg', quality);
          resolve({
            name: file.name,
            data: base64.split(',')[1], // retire le prefix data:image/jpeg;base64,
            type: 'image/jpeg'
          });
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // --- FORM SUBMIT ---
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      submitBtn.querySelector('span').textContent = 'Envoi en cours...';
      submitBtn.disabled = true;

      // Compresse toutes les images
      const images = await Promise.all(selectedFiles.map(f => compressImage(f)));

      const data = {
        prenom: form.querySelector('[name="prenom"]').value,
        nom: form.querySelector('[name="nom"]').value,
        email: form.querySelector('[name="email"]').value,
        telephone: form.querySelector('[name="telephone"]').value,
        date: form.querySelector('[name="date"]').value,
        heure: form.querySelector('[name="heure"]').value,
        style: form.querySelector('[name="style"]').value,
        zone: form.querySelector('[name="zone"]').value,
        description: form.querySelector('[name="description"]').value,
        images: images // tableau d'images compressées en base64
      };

      try {
        await fetch('WEBHOOK_URL_ICI', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        formSuccess.style.display = 'block';
        form.reset();
        selectedFiles = [];
        fileDropText.innerHTML = 'Glissez vos images ici ou <u>parcourir</u>';
        fileDrop.style.borderColor = '';

      } catch (err) {
        console.error('Erreur envoi formulaire:', err);
        alert('Une erreur est survenue. Veuillez réessayer.');
      } finally {
        submitBtn.querySelector('span').textContent = 'Envoyer ma demande';
        submitBtn.disabled = false;
      }
    });
  }

});