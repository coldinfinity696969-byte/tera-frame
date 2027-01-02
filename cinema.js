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
    document.title = kk ? 'Mira | Астанадағы Reels-мейкер және монтажер' : originalTitle;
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

const catalog = all('.work');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let items = [];
  for (const shelf of all('.chapter')) {
    const row = shelf.querySelector('.track');
    const pager = shelf.querySelector('.stepper');
    const movies = [...row.querySelectorAll('.work')];
    const back = pager.querySelector('.prev');
    const next = pager.querySelector('.next');
    const update = () => {
      const room = row.scrollWidth - row.clientWidth;
      pager.hidden = room < 2;
      back.disabled = row.scrollLeft < 2;
      next.disabled = row.scrollLeft > room - 2;
    };
    const by = direction => {
      const left = row.getBoundingClientRect().left;
      const coords = movies.map(a => a.getBoundingClientRect().left - left);
      const delta = direction > 0 ? coords.find(x => x > 2) : coords.reverse().find(x => x < -2);
      row.scrollBy({left:delta ?? direction * row.clientWidth,behavior:reduced.matches?'instant':'smooth'});
    };
    back.addEventListener('click',()=>by(-1));
    next.addEventListener('click',()=>by(1));
    row.addEventListener('scroll',update,{passive:true});
    row.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      const i=movies.indexOf(e.target);
      if(i<0)return;
      e.preventDefault();
      const n=e.key==='Home'?0:e.key==='End'?movies.length-1:i+(e.key==='ArrowRight'?1:-1);
      const a=movies[Math.max(0,Math.min(n,movies.length-1))];
      a.focus({preventScroll:true});
      a.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced.matches?'instant':'smooth'});
    });
    let drag, skipClick=false;
    row.addEventListener('dragstart',e=>e.preventDefault());
    row.addEventListener('pointerdown',e=>{
      skipClick=false;
      if(e.pointerType!=='mouse'||e.button!==0||pager.hidden)return;
      drag={x:e.clientX,initial:row.scrollLeft,id:e.pointerId};
    });
    row.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId||e.buttons!==1)return;
      const distance=drag.x-e.clientX;
      if(!skipClick && Math.abs(distance)<6)return;
      skipClick=true;
      if(!row.hasPointerCapture(e.pointerId))row.setPointerCapture(e.pointerId);
      row.classList.add('panning');
      row.scrollLeft=drag.initial+distance;
    });
    function settle() {
      drag=null;
      row.classList.remove('panning');
    }
    row.addEventListener('pointerup',settle);
    row.addEventListener('pointercancel',settle);
    row.addEventListener('lostpointercapture',settle);
    row.addEventListener('pointerleave',()=>{if(!skipClick)drag=null;});
    row.addEventListener('click',e=>{
      if(skipClick&&e.detail){e.preventDefault();e.stopPropagation();skipClick=false;}
    },true);
    if('ResizeObserver' in window)new ResizeObserver(update).observe(row);
    else window.addEventListener('resize',update);
    update();
  }

  if ('IntersectionObserver' in window) {
    for (const story of all('.story, .portfolio')) {
      if(story.getBoundingClientRect().top <= innerHeight) continue;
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
    dialog.classList.toggle('wide', item.classList.contains('landscape'));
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
  catalog.forEach(item => {
    item.addEventListener('click', event => {
      if(!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      items = [...item.closest('.track').querySelectorAll('.work')];
      qs('dialog .stepper').hidden = items.length < 2;
      const index = items.indexOf(item);
      if (index < 0) return;
      show(index);
      dialog.showModal();
    });
  });
  const change = by => {if(items.length>1){release();show(current+by);}};
  let start;
  dialog.addEventListener('touchstart', event => {
    const point = event.touches[0];
    const rect = screenBox.getBoundingClientRect();
    start = event.touches.length===1 && point.clientY<rect.bottom-70 &&
      !event.target.closest('button') ? [point.clientX,point.clientY] : null;
  },{passive:true});
  dialog.addEventListener('touchcancel',()=>{start=null;});
  dialog.addEventListener('touchend', event => {
    if(!start) return;
    const point=event.changedTouches[0];
    const dx=point.clientX-start[0], dy=point.clientY-start[1];
    start=null;
    if(Math.abs(dx)>58 && Math.abs(dx)>2*Math.abs(dy)) change(dx<0?1:-1);
  },{passive:true});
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
const jump=qs('.picker select');
  jump.addEventListener('change',()=>{
    const chapter=document.getElementById(jump.value);
    if(!chapter)return;
    jump.selectedIndex=0;
    chapter.tabIndex=-1;
    chapter.focus({preventScroll:true});
    chapter.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  });
  const toList=qs('.back-to-list');
  const gallery=qs('#works');
  const updateListLink=()=>{
    const r=gallery.getBoundingClientRect();
    toList.hidden=!(r.top<-innerHeight*.65 && r.bottom>innerHeight*.25);
  };
  window.addEventListener('scroll',updateListLink,{passive:true});
  window.addEventListener('resize',updateListLink);
  updateListLink();
  const slot=qs('.reel-slot');
  const toggle=qs('.toggle');
  const compact=matchMedia('(max-width:720px)');
  const bar=qs('.progress i');
  /* show media start */
  const demo=document.createElement('video');
  demo.playsInline=true;
  demo.defaultMuted=true;
  demo.muted=true;
  demo.loop=true;
  demo.preload='none';
  demo.disablePictureInPicture=true;
  demo.setAttribute('aria-hidden','true');
  slot.append(demo);
  const loadEdit=()=>{
    const key=compact.matches?'mobile':'desktop';
    if(key!==demo.dataset.key){
      demo.dataset.key=key;
      demo.src='assets/show-'+key+'.mp4';
    }
  };
  const begin=()=>demo.play();
  const pauseDemo=()=>demo.pause();
  /* show media end */
  let stopped=reduced.matches||Boolean(navigator.connection?.saveData);
  let onScreen=true;
  let generation=0;
  function paintToggle(){
    const running=!demo.paused;
    const kk=document.documentElement.lang==='kk';
    toggle.setAttribute('aria-label',running?(kk?'Шоу-рилді тоқтату':'Остановить шоурил'):(kk?'Шоу-рилді қосу':'Запустить шоурил'));
    toggle.classList.toggle('running',running);
  }
  function syncEdit(){
    const token=++generation;
    if(stopped||!onScreen||document.hidden||dialog.open){
      pauseDemo();paintToggle();return;
    }
    loadEdit();
    begin().catch(()=>{
      if(token!==generation)return;
      stopped=true;
      paintToggle();
    });
  }
  demo.addEventListener('playing',()=>{slot.classList.add('ready');paintToggle()});
  demo.addEventListener('pause',paintToggle);
  demo.addEventListener('error',()=>{slot.classList.remove('ready');qs('.show-tools').hidden=true});
  demo.addEventListener('timeupdate',()=>{if(demo.duration)bar.style.transform='scaleX('+demo.currentTime/demo.duration+')'});
  toggle.addEventListener('click',()=>{stopped=!demo.paused;onScreen=true;syncEdit()});
  new MutationObserver(paintToggle).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new MutationObserver(syncEdit).observe(dialog,{attributes:true,attributeFilter:['open']});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting;syncEdit();
  },{threshold:0}).observe(slot);
  document.addEventListener('visibilitychange',syncEdit);
  window.addEventListener('pageshow',syncEdit);
  compact.addEventListener('change',()=>{
    slot.classList.remove('ready');
    bar.style.transform='scaleX(0)';
    syncEdit();
  });
  reduced.addEventListener('change',()=>{stopped=reduced.matches;syncEdit()});
  qs('.show-tools').hidden=false;
  paintToggle();
  syncEdit();

})();
