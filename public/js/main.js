const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

menuToggle?.addEventListener('click', () => {
  mainNav?.classList.toggle('open');
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => mainNav?.classList.remove('open'));
});

window.showToast = function (message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? '' : 'success'}`;
  toast.style.background = type === 'error' ? '#9f1239' : '';
  toast.innerHTML = `<span>${type === 'error' ? '⚠' : '✓'}</span> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 0.3s, transform 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

const filterToggle = document.getElementById('filterToggle');
const shopSidebar = document.getElementById('shopSidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

filterToggle?.addEventListener('click', () => {
  const open = shopSidebar?.classList.toggle('open');
  sidebarOverlay?.classList.toggle('visible', open);
  filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

sidebarOverlay?.addEventListener('click', () => {
  shopSidebar?.classList.remove('open');
  sidebarOverlay.classList.remove('visible');
  filterToggle?.setAttribute('aria-expanded', 'false');
});

const categorySearch = document.getElementById('categorySearch');
categorySearch?.addEventListener('input', () => {
  const q = categorySearch.value.toLowerCase();
  document.querySelectorAll('#categoryList li[data-name]').forEach((li) => {
    li.style.display = li.dataset.name.includes(q) ? '' : 'none';
  });
});
