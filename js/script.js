/* =============================================
   FIRE FITNESS — script.js
   ============================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ── Active Nav Link ── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ── Navbar Scroll Effect ── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  /* ── Back to Top Button ── */
  const backTop = document.querySelector('.btn-back-top');
  if (backTop) {
    window.addEventListener('scroll', () => {
      backTop.classList.toggle('visible', window.scrollY > 300);
    });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Counter Animation ── */
  function animateCounters() {
    document.querySelectorAll('.stat-number[data-count]').forEach(el => {
      const target = parseInt(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      let start = 0;
      const duration = 2000;
      const step = Math.ceil(target / (duration / 16));
      const timer = setInterval(() => {
        start += step;
        if (start >= target) { start = target; clearInterval(timer); }
        el.textContent = prefix + start + suffix;
      }, 16);
    });
  }

  const statsBar = document.querySelector('.stats-bar');
  if (statsBar) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });
    observer.observe(statsBar);
  }

  /* ── AOS Init ── */
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 700,
      easing: 'ease-out-quad',
      once: true,
      offset: 60
    });
  }

  /* ── Gallery Filter ── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.getAttribute('data-filter');
        galleryItems.forEach(item => {
          if (cat === 'all' || item.getAttribute('data-category') === cat) {
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /* ── Lightbox ── */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  let currentIndex = 0;
  const galleryImgs = Array.from(document.querySelectorAll('.gallery-item img'));

  if (lightbox) {
    document.querySelectorAll('.gallery-item').forEach((item, idx) => {
      item.addEventListener('click', () => {
        const visibleImgs = Array.from(document.querySelectorAll('.gallery-item:not([style*="display: none"]) img'));
        currentIndex = visibleImgs.indexOf(item.querySelector('img'));
        lightboxImg.src = visibleImgs[currentIndex].src;
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });

    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });

    document.getElementById('lightbox-prev').addEventListener('click', e => {
      e.stopPropagation();
      const visibleImgs = Array.from(document.querySelectorAll('.gallery-item:not([style*="display: none"]) img'));
      currentIndex = (currentIndex - 1 + visibleImgs.length) % visibleImgs.length;
      lightboxImg.src = visibleImgs[currentIndex].src;
    });

    document.getElementById('lightbox-next').addEventListener('click', e => {
      e.stopPropagation();
      const visibleImgs = Array.from(document.querySelectorAll('.gallery-item:not([style*="display: none"]) img'));
      currentIndex = (currentIndex + 1) % visibleImgs.length;
      lightboxImg.src = visibleImgs[currentIndex].src;
    });

    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') document.getElementById('lightbox-prev').click();
      if (e.key === 'ArrowRight') document.getElementById('lightbox-next').click();
    });

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  /* ── Contact Form (AJAX) ── */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.classList.add('was-validated');
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const msgDiv = document.getElementById('formMessage');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending...';

      const formData = new FormData(contactForm);

      try {
        const res = await fetch('contact_process.php', {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        msgDiv.innerHTML = `<div class="alert ${data.status === 'success' ? 'alert-success' : 'alert-danger'} mt-3">${data.message}</div>`;
        if (data.status === 'success') {
          contactForm.reset();
          contactForm.classList.remove('was-validated');
        }
      } catch (err) {
        msgDiv.innerHTML = '<div class="alert alert-danger mt-3">Something went wrong. Please try again.</div>';
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane me-2"></i>Send Message';
    });
  }

});
