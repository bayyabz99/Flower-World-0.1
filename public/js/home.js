(function () {
  const carousel = document.getElementById('productsCarousel');
  const prevBtn = document.getElementById('productsPrev');
  const nextBtn = document.getElementById('productsNext');

  if (carousel && prevBtn && nextBtn) {
    const scrollAmount = () => carousel.querySelector('.home-product-card')?.offsetWidth + 20 || 300;
    prevBtn.addEventListener('click', () => carousel.scrollBy({ left: -scrollAmount(), behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => carousel.scrollBy({ left: scrollAmount(), behavior: 'smooth' }));
  }

  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const duration = 1800;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(target * eased).toLocaleString('tr-TR');
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  const staggerBlocks = document.querySelectorAll('.reveal-stagger');
  const staggerObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          staggerObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  staggerBlocks.forEach((el) => staggerObserver.observe(el));

  const slider = document.getElementById('testimonialsSlider');
  const dots = document.querySelectorAll('#testimonialDots button');
  const cards = slider?.querySelectorAll('.testimonial-card');
  let testimonialIndex = 0;
  let testimonialTimer;

  function showTestimonial(i) {
    if (!cards?.length) return;
    testimonialIndex = ((i % cards.length) + cards.length) % cards.length;
    cards.forEach((card, idx) => card.classList.toggle('active', idx === testimonialIndex));
    dots.forEach((dot, idx) => dot.classList.toggle('active', idx === testimonialIndex));
  }

  function startTestimonialAuto() {
    testimonialTimer = setInterval(() => showTestimonial(testimonialIndex + 1), 5500);
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      clearInterval(testimonialTimer);
      showTestimonial(parseInt(dot.dataset.index, 10));
      startTestimonialAuto();
    });
  });

  if (cards?.length) {
    showTestimonial(0);
    startTestimonialAuto();
  }

  const hero = document.querySelector('.home-hero');
  if (hero && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      hero.querySelectorAll('.hero-blob').forEach((blob, i) => {
        const factor = (i + 1) * 12;
        blob.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
      });
    });
  }
})();
