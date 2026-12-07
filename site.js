const filterBar = document.querySelector('.filters');
const grid = document.querySelector('.work-grid');
const projects = [...grid.querySelectorAll('article')];
const projectLinks = new Map(projects.map((project) => [project.id, project.querySelector('a')]));
const status = document.querySelector('#filter-status');

filterBar.hidden = false;
filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  const filter = button.dataset.filter;
  for (const option of filterBar.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
  grid.toggleAttribute('data-filtered', filter !== 'all');
  let visible = 0;
  for (const project of projects) {
    project.hidden = filter !== 'all' && project.dataset.category !== filter;
    if (!project.hidden) visible += 1;
  }
  document.querySelector('#work-count').textContent = visible + ' видео';
  status.textContent = 'Показано работ: ' + visible;
});

const player = document.querySelector('.player');
const video = player.querySelector('video');
const title = player.querySelector('h2');
const error = player.querySelector('.player-error');
let opener = null;

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-project]');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      typeof player.showModal !== 'function') return;
  const projectLink = projectLinks.get(link.dataset.project);
  if (!projectLink) return;
  event.preventDefault();
  opener = link;
  title.textContent = projectLink.dataset.title;
  error.hidden = true;
  video.poster = projectLink.querySelector('img').src;
  video.src = projectLink.href;
  player.showModal();
  video.play().catch(() => {});
});

video.addEventListener('error', () => {
  if (player.open && video.hasAttribute('src')) error.hidden = false;
});

player.addEventListener('click', (event) => {
  if (event.target !== player) return;
  const rect = player.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) player.close();
});

player.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.load();
  opener?.focus({ preventScroll: true });
  opener = null;
});
/* The cover uses a single silent edit. Defer selecting its source until playback is wanted. */
const screen = document.querySelector('.screening');
const film = screen.querySelector('.motion-film');
const motionControl = screen.querySelector('.motion-control');
const compact = matchMedia('(max-width: 650px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let wantsMotion = !reduced.matches && !navigator.connection?.saveData;
let inView = false;
let playbackAttempt = 0;

function syncFilm() {
  const attempt = ++playbackAttempt;
  if (!inView || document.hidden || player.open || !wantsMotion) {
    film.pause();
    return;
  }
  if (!film.hasAttribute('src')) {
    film.src = compact.matches ? 'assets/cut-mobile.mp4' : 'assets/cut-wide.mp4';
  }
  film.play().catch(() => {
    if (attempt === playbackAttempt) wantsMotion = false;
  });
}

function updateControl() {
  const playing = !film.paused;
  motionControl.classList.toggle('is-playing', playing);
  motionControl.setAttribute('aria-label', playing ? 'Приостановить шоурил' : 'Воспроизвести шоурил');
}

motionControl.hidden = false;
film.muted = true;
film.addEventListener('playing', () => {
  film.classList.add('has-frame');
  updateControl();
});
film.addEventListener('pause', updateControl);
film.addEventListener('error', () => {
  film.classList.remove('has-frame');
  wantsMotion = false;
  updateControl();
});
motionControl.addEventListener('click', () => {
  wantsMotion = film.paused;
  syncFilm();
});
compact.addEventListener('change', () => {
  film.pause();
  film.removeAttribute('src');
  film.classList.remove('has-frame');
  film.load();
  syncFilm();
});
reduced.addEventListener('change', () => {
  wantsMotion = !reduced.matches && !navigator.connection?.saveData;
  syncFilm();
});
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncFilm();
}, { threshold: 0 }).observe(screen);
document.addEventListener('visibilitychange', syncFilm);
new MutationObserver(syncFilm).observe(player, { attributes: true, attributeFilter: ['open'] });
