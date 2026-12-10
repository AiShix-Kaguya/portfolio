try {
  document.documentElement.dataset.theme = localStorage.getItem('portfolio-theme') || 'dark';
} catch {}

const buttons = document.querySelectorAll('[data-filter]');
buttons.forEach(button => button.addEventListener('click', () => {
  buttons.forEach(b => b.classList.toggle('active', b === button));
  document.querySelectorAll('[data-type]').forEach(card => {
    card.hidden = button.dataset.filter !== 'all' && card.dataset.type !== button.dataset.filter;
  });
}));
const themeButton = document.querySelector('#theme');
const themeRoot = document.documentElement;
const themeMotion = matchMedia('(prefers-reduced-motion: reduce)');
let themeTransition;
let iconAnimation;

function updateThemeButton() {
  const dark = themeRoot.dataset.theme === 'dark';
  themeButton.textContent = dark ? '☀' : '☾';
  themeButton.setAttribute('aria-label', dark ? 'Activer le thème clair' : 'Activer le thème sombre');
}

updateThemeButton();
themeButton.addEventListener('click', () => {
  const next = themeRoot.dataset.theme === 'dark' ? 'light' : 'dark';
  const applyTheme = () => {
    themeRoot.dataset.theme = next;
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch {}
    updateThemeButton();
  };

  iconAnimation?.cancel();
  if (themeMotion.matches) {
    applyTheme();
    return;
  }

  if (typeof document.startViewTransition === 'function' && !themeTransition) {
    const transition = document.startViewTransition(applyTheme);
    themeTransition = transition;
    transition.finished.then(() => {
      themeTransition = undefined;
    });
    transition.ready.then(animateThemeIcon, () => {});
    return;
  }

  if (themeTransition) return;
  applyTheme();
  themeRoot.classList.remove('theme-glitch');
  void themeRoot.offsetWidth;
  themeRoot.classList.add('theme-glitch');
  animateThemeIcon();
});

function animateThemeIcon() {
  if (themeMotion.matches) return;
  iconAnimation = themeButton.animate?.(
    [{ transform: 'rotate(-18deg) scale(.9)' }, { transform: 'rotate(0) scale(1)' }],
    { duration: 300, easing: 'ease-out' }
  );
}

const subtitle = document.querySelector('[data-rotate]');
if (subtitle && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const phrases = [subtitle.textContent, 'Je développe des outils.', 'Je crée des jeux.'];
  let phraseIndex = 0;
  let length = phrases[0].length;
  let deleting = true;

  function typeSubtitle() {
    const phrase = phrases[phraseIndex];
    length += deleting ? -1 : 1;
    subtitle.textContent = phrase.slice(0, length);
    if (deleting && length === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setTimeout(typeSubtitle, 220);
    } else if (!deleting && length === phrase.length) {
      deleting = true;
      setTimeout(typeSubtitle, 2000);
    } else {
      setTimeout(typeSubtitle, deleting ? 38 : 68);
    }
  }

  setTimeout(typeSubtitle, 2000);
}

const menuButton = document.querySelector('.nav-toggle');
const primaryNav = document.querySelector('#primary-nav');
const mobileMenu = matchMedia('(max-width: 720px)');

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  menuButton.firstElementChild.textContent = open ? '×' : '☰';
}

menuButton.parentElement.dataset.mobileMenu = '';
menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});
primaryNav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target) && !primaryNav.contains(event.target)) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});
mobileMenu.addEventListener('change', () => setMenuOpen(false));
