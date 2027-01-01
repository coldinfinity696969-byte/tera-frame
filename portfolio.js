(() => {
  'use strict';
  const qs = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const languages = all('.languages button');
  const menu = qs('.menu');
  const originalTitle = document.title;
  const ru = new Map(all('[data-kk]').map(el => [el,el.textContent]));
  const attributes = ['aria-label','alt'].flatMap(attr => {
    const key = attr === 'alt' ? 'alt' : 'label';
    return all('[data-' + key + ']').map(el => [el,attr,el.getAttribute(attr),el.dataset[key]]);
  });
  const here = new URL(location.href);
  function language(lang) {
    document.documentElement.lang = lang;
    const kk = lang === 'kk';
    document.title = kk ? 'Екатерина Тера | Астанадағы рилс-мейкер және монтажер' : originalTitle;
    for (const [el, text] of ru) el.textContent = kk ? el.dataset.kk : text;
    attributes.forEach(([el,attr,a,b]) => el.setAttribute(attr, kk ? b : a));
    languages.forEach(btn => btn.setAttribute('aria-pressed', btn.lang === lang));
  }
  let saved;
  try { saved = localStorage.getItem('tera-language'); } catch {}
  language((here.searchParams.get('lang') || saved) === 'kk' ? 'kk' : 'ru');
  languages.forEach(btn => btn.addEventListener('click', () => {
    language(btn.lang);
    try { localStorage.setItem('tera-language', btn.lang); } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang',btn.lang);
    history.replaceState(null,'',url);
  }));

  const closeMenu = () => {menu.setAttribute('aria-expanded', 'false');qs('nav').classList.remove('active');};
  menu.addEventListener('click', () => {
    if(menu.getAttribute('aria-expanded') === 'true') return closeMenu();
    menu.setAttribute('aria-expanded', 'true');
    qs('nav').classList.add('active');
    qs('nav a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) closeMenu(); });
  document.addEventListener('focusin', e => { if (!e.target.closest('nav, .menu')) closeMenu(); });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true'){
      closeMenu();
      menu.focus();
    }
  });
  matchMedia('(max-width:920px)').addEventListener('change',closeMenu);

  const items = all('.work');
  const track = qs('.rail');
  const prev = qs('.portfolio .prev');
  const next = qs('.portfolio .next');
  const progress = qs('.position span');
  function update() {
    const {scrollLeft:pos,scrollWidth:width,clientWidth:visible} = track;
    prev.disabled = pos < 2;
    next.disabled = pos >= width-visible-2;
    progress.style.transform = 'translateX(' + 100*pos/width + '%) scaleX(' + visible/width + ')';
  }
  function move(direction) {
    const step = items[1].offsetLeft - items[0].offsetLeft;
    const i = direction > 0 ? Math.floor((track.scrollLeft+2)/step)+1 : Math.ceil((track.scrollLeft-2)/step)-1;
    track.scrollTo({left:step*i,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(track);
  update();

  if ('IntersectionObserver' in window) {
    const story = qs('.story');
    if(story.getBoundingClientRect().top > innerHeight) {
      story.classList.add('coming');
      const reveal = new IntersectionObserver(([entry]) => {
        if(entry.isIntersecting) {
          story.classList.remove('coming');
          reveal.disconnect();
        }
      }, {rootMargin:'0px 0px -8% 0px'});
      reveal.observe(story);
    }
  }

  const dialog = qs('dialog');
  const screenBox = qs('#screen');
  let current = 0;
  function show(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    const label = item.querySelector('strong').textContent + ' · ' + item.querySelector('small').textContent;
    qs('#caption').textContent = label;
    qs('#counter').textContent = (current+1) + ' / ' + items.length;
    /* player start */
    const movie = document.createElement('video');
    movie.preload = 'none';
    movie.playsInline = true;
    movie.controls = true;
    movie.defaultMuted = true;
    movie.muted = true;
    movie.poster = item.querySelector('img').src;
    movie.setAttribute('aria-label', label);
    movie.src = item.href;
    screenBox.replaceChildren(movie);
    /* player end */
  }
  function release() {
    const movie = screenBox.firstElementChild;
    if (movie?.pause) {
      movie.pause();
      movie.removeAttribute('src');
      movie.load();
    }
    screenBox.replaceChildren();
  }
  items.forEach((item, index) => {
    item.addEventListener('click', event => {
      if(!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      dialog.showModal();
    });
  });
  const change = by => {release();show(current+by);};
  qs('dialog .prev').addEventListener('click', () => change(-1));
  qs('dialog .next').addEventListener('click', () => change(1));
  qs('dialog .close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
  dialog.addEventListener('close',release);
  dialog.addEventListener('keydown', e => {
    if (screenBox.contains(e.target)) return;
    if (e.key === 'ArrowLeft') change(-1);
    if (e.key === 'ArrowRight') change(1);
  });
  window.addEventListener('pagehide', () => {if(dialog.open) dialog.close();release();});
})();
