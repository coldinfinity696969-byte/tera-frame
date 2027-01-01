(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const {films, featured, genres, highlights, scenes} = portfolio;
  const byId = id => id===highlights.id ? highlights : films.find(f => f.id === id);
  const pad = x => String(x).padStart(2, '0');
  const duration = s => Math.floor(s / 60) + ':' + pad(s % 60);
  const cover = id => 'assets/covers/' + id + '.webp';
  const movie = id => '../assets/' + id + '.mp4';
  const ui = {
    grid:['Обложки','Мұқабалар'], list:['Список','Тізім'],view:['Вид подборки','Көрініс'],
    stills:['Кадры из работ','Жұмыстарымнан кадрлар'], seek:['Перемотка по кадрам','Кадрлар арқылы айналдыру'],
    play:['Воспроизвести','Ойнату'], pause:['Пауза','Кідірту'],
    mute:['Выключить звук','Дыбысты өшіру'], unmute:['Включить звук','Дыбысты қосу'],
    full:['На весь экран','Толық экран'], shrink:['Выйти из полноэкранного режима','Толық экраннан шығу'],
    whole:['Смотреть целиком','Толық көру'], returnReel:['К подборке','Топтамаға оралу'],
    made:['Смонтировала в день свадьбы','Той күні монтаждап үлгердім'],
    chapters:['Сцены из фильма','Фильм көріністері'], replay:['Сначала','Басынан'],
    greeting:['Привет!', 'Сәлем!'],
    hello:['Я Катя Тера','Мен Катя Терамын'],
    title:['Ekaterina Tera | Рилс-мейкер и монтажёр в Астане', 'Ekaterina Tera | Астанадағы рилс-мейкер әрі монтажер'],
    description:['Портфолио Екатерины Тера. Реклама, концерты, КВН, свадьбы и ресторанные обзоры. Смотрите работы прямо на сайте.', 'Екатерина Тераның портфолиосы. Жарнама, концерттер, КВН, үйлену тойлары және мейрамханаларға шолу. Видеоларды сайттан көріңіз.'],
    skip:['Перейти к работам','Жұмыстарға өту'], nav:['Навигация','Мәзір'],
    work:['Работы','Жұмыстарым'], about:['Обо мне','Мен туралы'], connect:['Связаться','Байланыс'],
    language:['Язык сайта','Сайт тілі'], location:['Астана, Казахстан','Астана, Қазақстан'],
    role:['Рилс-мейкер и монтажёр','Рилс-мейкер әрі монтажер'], selection:['Избранные видео','Таңдаулы видеолар'],
    allWork:['Все работы','Барлық жұмыстар'], watch:['Смотреть','Көру'],
    prev:['Предыдущий ролик','Алдыңғы видео'], next:['Следующий ролик','Келесі видео'],
    filter:['Фильтр по жанру','Жанр бойынша сүзу'], more:['Показать ещё','Тағы көрсету'],
    resume:['Включить предпросмотр','Алдын ала қарауды қосу'], stop:['Приостановить предпросмотр','Алдын ала қарауды кідірту'],
    bio:['Живу в Астане, снимаю и монтирую с 2024 года. За это время успела поработать с командой Высшей лиги КВН, снять уборку картофеля в Казахстане и собрать фильм о свадьбе прямо в день торжества.', 'Астанада тұрамын. 2024 жылдан бері видео түсіріп, монтаж жасаймын. Осы уақыт ішінде КВН Жоғары лигасының командасымен жұмыс істедім, Қазақстанда картоп жинау науқанын түсірдім. Бір тойдың фильмін сол күні монтаждап үлгердім.'],
    invite:['Есть идея для съёмки или нужен монтаж?', 'Түсірілімге идеяңыз бар ма? Монтаж керек пе?'],
    write:['Написать в WhatsApp','WhatsApp арқылы жазу'], top:['Наверх','Жоғары'],
    copy:['Скопировать ссылку на видео','Видео сілтемесін көшіру'], copied:['Ссылка скопирована','Сілтеме көшірілді'],
    close:['Закрыть','Жабу'], error:['Не удалось открыть видео. Попробуйте ещё раз.','Видео ашылмады. Қайталап көріңіз.'],
    prior:['Назад','Артқа'],forward:['Дальше','Келесі'], count:['Видео в подборке', 'Топтамадағы видео саны']
  };
  const query = new URLSearchParams(location.search);
  let lang = query.get('lang');
  if (!['ru','kk'].includes(lang)) {
    try { lang = localStorage.getItem('tera-language'); } catch {}
    if (lang !== 'kk') lang = 'ru';
  }
  const loc = value => Array.isArray(value) ? value[lang === 'kk' ? 1 : 0] : value;
  const t = key => loc(ui[key]);
  const web = ['http:', 'https:'].includes(location.protocol);
  const viewer = $('#viewer');
  const video = $('#film');
  const stage = $('#stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer:fine)');
  let filter = 'all', expanded = false, focusIndex = 0, visible = !location.hash;
  let playing = !reduced.matches && !navigator.connection?.saveData;
  let playlist = [], current, gesture, pendingTap, blockTap = false;
  const frames = [];
  const selected = () => films.filter(f => filter === 'all' || f.genre === filter);
  const rotate = (n, length) => (n % length + length) % length;
  const icon = key => '<svg aria-hidden="true"><use href="#'+key+'"/></svg>';
  function link(f, cl, picture) {
    const a = document.createElement('a');
    a.className = cl;
    a.href = movie(f.id);
    a.dataset.id = f.id;
    a.style.setProperty('--pos',f.pos || 'center');

    const img = document.createElement('img');
    const hero=cl==='frame';
    img.loading=hero||cl==='project'&&!navigator.connection?.saveData?'eager':'lazy';
    img.fetchPriority=hero && f===highlights?'high':hero?'auto':'low';
    img.decoding = 'async';
    img.alt = '';
    img.width = f.wide ? 960 : 540;
    img.height = f.wide ? 540 : 960;
    img.src = picture || cover(cl === 'project' && f.grid ? f.id+'-grid' : f.id);
    a.append(img);
    a.draggable = false;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (viewer.open || (blockTap && cl === 'frame' && e.detail)) return;
      openFilm(f,cl === 'frame' ? deck : cl === 'negative' ? negatives : selected(),a);
    });
    return a;
  }

// The central print runs its own silent edit. One live decoder at a time.
  const ruler = $('.ruler');
  const halo = $('.halo');
  const selectors = [];
  const atmospheres = new Map();
  const deck = featured.map(byId);
  const photo = id=>id==='kokshetau'?'assets/paper/dusk.webp':cover(id);
  let manual = false, oldPointer = false, pulseFrame = 0;
  let activePreview;
  const retiring=new WeakMap();

  function removePreview(v) {
    if(!v)return;
    clearTimeout(retiring.get(v));
    retiring.delete(v);
    v.pause();
    v.remove();
    v.removeAttribute('src');
    v.load();
  }
  function stopPreview(box,soft=false) {
    const v=box?.querySelector('video');
    if(!v)return;
    v.pause();
    if(soft&&!reduced.matches&&v.classList.contains('live')){
      v.classList.remove('live');
      retiring.set(v,setTimeout(()=>removePreview(v),310));
    }else if(!soft||!retiring.has(v))removePreview(v);
  }
  function runPreview(v,isHero) {
    v.play().catch(e=>{
      if(!v.isConnected || e.name==='AbortError')return;
      removePreview(v);
      if(isHero && activePreview===v){
        playing=false;
        updateMotion();
      }
    });
  }
  function advance(){
    if(!activePreview)return;
    activePreview.loop=manual||oldPointer||!!gesture||reduced.matches;
  }
  function tick(){
    pulseFrame=0;
    const v=activePreview;
    if(!v||!v.isConnected||v.paused||v.ended||!visible||viewer.open)return;
    const p=v.duration ? v.currentTime/v.duration : 0;
    selectors[focusIndex].style.setProperty('--played',(p*100).toFixed(2)+'%');
    pulseFrame=requestAnimationFrame(tick);
  }
  function preview(box,id,isHero=false) {
    let v=box.querySelector('video');
    if(!v){
      v=document.createElement('video');
      v.muted=v.defaultMuted=v.playsInline=true;
      v.loop=!isHero;
      v.setAttribute('aria-hidden','true');
      v.tabIndex=-1;
      v.src='../assets/loops/'+id+'.mp4';
      box.append(v);
      v.addEventListener('playing',()=>{
        v.classList.add('live');
        if(isHero&&!pulseFrame)tick();
      });
      if(isHero)v.addEventListener('ended',()=>{
        if(v!==activePreview||!visible||!playing||viewer.open||document.hidden)return;
        if(!manual&&!oldPointer&&!gesture&&!reduced.matches)select(focusIndex+1,true);
        else runPreview(v,true);
      });
    }else{
      clearTimeout(retiring.get(v));
      retiring.delete(v);
      if(v.readyState>=2)v.classList.add('live');
    }
    if(isHero){
      activePreview=v;
      advance();
    }
    if(v.paused)runPreview(v,isHero);
    return v;
  }
  function updateMotion() {
    const button=$('#motion');
    button.setAttribute('aria-label',t(playing?'stop':'resume')+' '+$('.position').textContent);
    button.querySelector('use').setAttribute('href',playing?'#pause':'#play');
    const onPage=visible&&!document.hidden&&!viewer.open;
    if(!onPage||!playing){
      cancelAnimationFrame(pulseFrame);
      pulseFrame=0;
    }
    activePreview=null;
    frames.forEach((frame,i)=>{
      if(i===focusIndex&&viewer.open&&visible&&!document.hidden){
        frame.querySelector('video')?.pause();
        return;
      }
      if(i!==focusIndex||!onPage){
        stopPreview(frame,onPage);
        selectors[i].style.removeProperty('--played');
        return;
      }
      const box=frame.querySelector('.image');
      if(!playing){
        const v=box.querySelector('video');
        if(v&&!retiring.has(v))v.pause();
        return;
      }
      preview(box,featured[i],true);
    });
  }
  function light(index) {
    for(const node of atmospheres.values()) node.classList.remove('on');
    if(reduced.matches) return;
    for(const [delta,side] of [[-1,'left'],[0,'center'],[1,'right']]){
      const id = featured[rotate(index+delta,featured.length)];
      const key=id+side;
      if(!atmospheres.has(key)) {
        const node=document.createElement('i');
        node.className=side;
        node.style.backgroundImage='url("'+photo(id)+'")';
        halo.append(node);
        atmospheres.set(key,node);
      }
      atmospheres.get(key).classList.add('on');
    }
  }
  function placeFrames(delta = 0) {
    const w=frames[0].offsetWidth;
    const stageWidth=stage.clientWidth;
    const step=w*1.082;
    const n=featured.length;
    frames.forEach((frame,i)=>{
      const offset=rotate(i-focusIndex+Math.floor(n/2),n)-Math.floor(n/2);
      const old=Number(frame.dataset.slot);
      if(!isNaN(old) && Math.abs(offset-old)>n/2){
        frame.classList.add('reset');
        requestAnimationFrame(()=>requestAnimationFrame(()=>frame.classList.remove('reset')));
      }
      frame.dataset.slot=offset;
      // Use a cylinder for depth and a shallow bend along its top edge.
      const d=offset+delta/step;
      const radius=w*7.9;
      const theta=d*step/radius;
      const x=radius*Math.sin(theta);
      const z=radius*(Math.cos(theta)-1);
      const y=step*(.039*d*d + .020*Math.min(1,Math.abs(d)));
      const scale=1-.026*Math.min(1,Math.abs(d));
      frame.style.transform='translateX(-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+theta+'rad) rotateZ('+d*5.45+'deg) scale('+scale+')';
      frame.classList.toggle('active', offset===0);
      const off=(Math.abs(x)-w*.52)/(1-z/(w*4.9))>=stageWidth/2;
      if (frame.inert!==off) frame.inert=off;
      frame.tabIndex=off?-1:0;
    });
  }
  function select(index,automatic=false) {
    if(focusIndex!==rotate(index,featured.length))levelCard();
    if(!automatic)manual=true;
    focusIndex=rotate(index,featured.length);
    placeFrames();
    selectors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===focusIndex)));
    $('.position').innerHTML=pad(focusIndex+1)+' <span>/ '+pad(featured.length)+'</span>';
    light(focusIndex);
    updateMotion();
  }
  deck.forEach((f,i)=>{
    const a=link(f,'frame',photo(f.id));
    const box=document.createElement('span');
    box.className='image';
    box.append(a.firstChild);
    a.append(box);
    a.insertAdjacentHTML('beforeend','<span class="sr" data-i="watch"></span> <span class="note"><span class="pencil"></span> <time datetime="PT'+f.seconds+'S">'+duration(f.seconds)+'</time></span><i class="tape" aria-hidden="true"></i><span class="start">'+icon('play')+'</span>');
    const b=document.createElement('button');
    b.type='button';
    b.innerHTML='<i aria-hidden="true"></i>';
    b.onclick=()=>select(i);
    if(f===highlights){
      a.querySelector('time').insertAdjacentHTML('beforebegin','<svg aria-hidden="true" class="star" viewBox="0 0 42 39"><path pathLength="1" d="M5 32L19 3Q20 1 21 5L31 34Q31 36 29 34L3 15Q1 14 4 14L38 12Q41 12 37 15L5 33L10 26" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>');
    }
    selectors.push(b);
    ruler.append(b);
    frames.push(a);
    stage.append(a);
  });
  $('#back').onclick=()=>select(focusIndex-1);
  $('#next').onclick=()=>select(focusIndex+1);
  $('#motion').onclick=()=>{playing=!playing;manual=reduced.matches;updateMotion()};
  reduced.addEventListener('change',()=>{
    playing=!reduced.matches && !navigator.connection?.saveData;
    light(focusIndex);
    updateMotion();
  });
  stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){oldPointer=true;advance()}});
  stage.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){oldPointer=false;advance()}});
  stage.addEventListener('focusin',()=>{manual=true;advance()});
  new ResizeObserver(()=>placeFrames()).observe(stage);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    updateMotion();
  },{threshold:.05}).observe(stage);
  document.addEventListener('visibilitychange',updateMotion);
  $('.showcase').addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select(focusIndex+(e.key==='ArrowLeft'?-1:1));
    if(e.target.closest('.frame')) frames[focusIndex].focus({preventScroll:true});
    if(e.target.closest('.ruler')) selectors[focusIndex].focus({preventScroll:true});
  });
  let dragFrame;
  function cancelDrag(){
    cancelAnimationFrame(dragFrame);
    gesture=null;
    pendingTap=null;
    stage.classList.remove('drag');
    placeFrames();
    advance();
  }
  stage.addEventListener('pointerdown',e=>{
    pendingTap=null;
    if(!e.isPrimary){cancelDrag(); return;}
    if(e.button!==0) return;
    blockTap=false;
    gesture={x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp,frame:e.target.closest('.frame')};
    advance();
  });
  stage.addEventListener('pointermove',e=>{
    if(!gesture || gesture.id!==e.pointerId) return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.drag){
      if(Math.abs(dy)>Math.abs(dx) && Math.abs(dy)>7){cancelDrag();return;}
      if(Math.abs(dx)<8) return;
      gesture.drag=true;
      blockTap=true;
      manual=true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('drag');
    }
    cancelAnimationFrame(dragFrame);
    dragFrame=requestAnimationFrame(()=>{
      if(!gesture?.drag)return;
      const limit=frames[0].offsetWidth;
      placeFrames(Math.max(-limit,Math.min(dx,limit)));
    });
  });
  function release(e) {
    if(!gesture || gesture.id!==e.pointerId)return;
    cancelAnimationFrame(dragFrame);
    const d=gesture.x-e.clientX;
    if(gesture.drag){
      stage.classList.remove('drag');
      const move=e.type==='pointerup' && Math.abs(d)>32;
      select(focusIndex+(move?Math.sign(d):0));
      setTimeout(()=>{blockTap=false},250);
    }else if(e.pointerType==='touch' && e.type==='pointerup' &&
      e.timeStamp-gesture.time<600 && Math.hypot(d,gesture.y-e.clientY)<9){
      pendingTap=gesture.frame;
    }
    gesture=null;
    advance();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('blur',()=>{if(gesture) cancelDrag()});
  stage.addEventListener('touchmove',e=>{
    if(gesture?.drag&&e.touches.length===1&&e.cancelable)e.preventDefault();
  },{passive:false});
  stage.addEventListener('touchend',e=>{
    if(blockTap&&e.cancelable)e.preventDefault();
    const frame=pendingTap;
    pendingTap=null;
    if(!frame || e.touches.length || viewer.open)return;
    if(e.cancelable)e.preventDefault();
    openFilm(byId(frame.dataset.id),deck,frame);
  },{passive:false});
  requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.remove('init')));

  // The glossy print catches the pointer. Never move a touch target under a finger.
  let tilted;
  function levelCard(){
    if(!tilted)return;
    tilted.style.removeProperty('rotate');
    tilted.style.removeProperty('--shine');
    tilted=null;
  }
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!hover.matches||reduced.matches||gesture||viewer.open)return;
    const active=e.target.closest('.frame.active');
    if(!active)return levelCard();
    const r=active.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    tilted=active;
    active.style.rotate=[-y,x,0,Math.hypot(x,y)*4.2+'deg'].join(' ');
    active.style.setProperty('--shine',((.5+x)*100)+'%');
  });
  for(const name of ['pointerleave','pointerdown','focusout'])stage.addEventListener(name,levelCard);
  reduced.addEventListener('change',levelCard);

let listMode=false;
  const container=$('#collection');
  const more=$('#more');
  const still = name => 'assets/paper/'+name+'.webp';
  let previewTimer, liveBox;
  function endSample() {
    clearTimeout(previewTimer);
    if(liveBox)stopPreview(liveBox);
    liveBox=null;
  }
  function hoverSample(a,f,box){
    a.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch'||!hover.matches||reduced.matches||navigator.connection?.saveData) return;
      endSample();
      previewTimer=setTimeout(()=>{
        if(!a.matches(':hover') || viewer.open || !a.isConnected || document.hidden) return;
        const dest=box.querySelector('.middle')||box;
        liveBox=dest;
        preview(dest,f.id);
      },270);
    });
    a.addEventListener('pointerleave',endSample);
    a.addEventListener('pointerdown',()=>clearTimeout(previewTimer));
  }
  const coverImage = src => {
    const img = document.createElement('img');
    img.loading=navigator.connection?.saveData?'lazy':'eager';
    img.fetchPriority='low';
    img.alt='';
    img.decoding='async';
    img.src=src;
    return img;
  };
  function tile(f,index) {
    const a=link(f,'project');
    const box=document.createElement('div');
    box.className='poster';
    const img=a.firstChild;
    if(f.panels && !listMode) {
      img.remove();
      box.classList.add('triptych');
      f.panels.forEach((name,j)=>{
        const panel=document.createElement('span');
        panel.className=j===1?'middle':'wing';
        panel.append(coverImage(still(name)));
        box.append(panel);
      });
    }else{
      box.append(img);
    }
    const num=document.createElement('span');
    num.className='ordinal';
    num.setAttribute('aria-hidden','true');
    num.textContent=pad(index+1);
    const play=document.createElement('span');
    play.className='mini-play';
    play.innerHTML=icon('play');
    const info=document.createElement('div');
    info.className='caption';
    const name=document.createElement('h3');
    name.textContent=loc(f.title);
    const note=document.createElement('p');
    note.textContent=loc(f.info);
    const time=document.createElement('span');
    time.className='duration';
    time.textContent=duration(f.seconds);
    info.append(name,note,time);
    box.append(play);
    a.append(num,box,info);
    a.insertAdjacentHTML('beforeend','<span class="end-arrow" aria-hidden="true">'+icon('right')+'</span>');
    if(f.wide||f.panels)a.classList.add('wide');
    hoverSample(a,f,box);
    return a;
  }
  function featureFilm(f,index){
    const spread=document.createElement('article');
    spread.className='spread';
    spread.setAttribute('aria-labelledby','story-title');
    const card=tile(f,index);
    const caption=card.querySelector('.caption');
    card.setAttribute('aria-label',t('watch')+' '+loc(f.title)+', '+duration(f.seconds));
    const durationTag=caption.querySelector('.duration');
    card.append(durationTag);
    caption.remove();
    card.insertAdjacentHTML('beforeend','<svg class="heart" aria-hidden="true" viewBox="0 0 94 87"><path pathLength="1" d="M56 77C45 63 3 49 6 24C7 6 26 6 36 27C38 5 61 -4 73 9C89 26 63 61 54 80C39 60 17 58 8 37M46 15C60 -7 94 2 76 41" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    const head=document.createElement('div');
    head.className='story-head';
    head.innerHTML='<h3 id="story-title"></h3><p></p>';
    head.firstChild.textContent=loc(f.title);
    head.lastChild.textContent=t('made');
    const chapters=document.createElement('div');
    chapters.className='chapters';
    chapters.setAttribute('role','group');
    chapters.setAttribute('aria-label',t('chapters'));
    const large=card.querySelector('.poster');
    for(const scene of scenes){
      const b=document.createElement('button');
      b.type='button';
      b.className='chapter';
      b.dataset.start=scene.start;
      const previewShot=coverImage('assets/story/'+scene.start+'.webp');
      b.innerHTML='<span class="chapter-pic"></span><span class="chapter-title"></span><time></time>'+icon('right');
      b.firstChild.append(previewShot);
      b.querySelector('.chapter-title').textContent=loc(scene.name);
      const when=b.querySelector('time');
      when.textContent=duration(scene.start);
      when.dateTime='PT'+scene.start+'S';
      const projected=previewShot.cloneNode();
      projected.className='scene-photo';
      large.append(projected);
      const expose=()=>{if(innerWidth>820)projected.classList.add('expose')};
      const restore=()=>projected.classList.remove('expose');
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&hover.matches)expose()});
      b.addEventListener('pointerleave',restore);
      b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))expose()});
      b.addEventListener('blur',restore);
      b.onclick=()=>openFilm(f,selected(),b,scene.start);
      chapters.append(b);
    }
    spread.append(head,card,chapters);
    return spread;
  }
  let layoutRevision=0;
  async function grid(revealFrom=-1) {
    const revision=++layoutRevision;
    container.setAttribute('aria-busy','true');
    endSample();
    $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(filter===b.dataset.filter)));
    $('#grid-view').setAttribute('aria-pressed',String(!listMode));
    $('#list-view').setAttribute('aria-pressed',String(listMode));
    const list=selected();
    const album=filter==='all'&&!listMode;
    const cap=(album&&!expanded)?6:list.length;
    const frag=document.createDocumentFragment();
    const keep=revealFrom>0?revealFrom:0;
    for(let i=keep;i<cap;i++){
      const f=list[i];
      frag.append(album&&f.id==='sde'?featureFilm(f,i):tile(f,i));
    }
    // Preserve the previous layout while decoding just the first screen of the new one.
    if(revealFrom>=0){
      const initial=Array.from(frag.querySelectorAll('.poster img:not(.scene-photo)')).slice(0,listMode?6:5);
      const ready=initial.map(img=>{img.loading='eager';return img.decode().catch(()=>{})});
      let deadline;
      await Promise.race([Promise.all(ready),new Promise(resolve=>{deadline=setTimeout(resolve,380)})]);
      clearTimeout(deadline);
      if(revision!==layoutRevision)return;
    }
    endSample();
    $('#total').textContent=pad(list.length);
    $('#result').textContent=t('count')+' '+list.length;
    more.hidden=cap>=list.length;
    $('.remaining').textContent=String(list.length-cap);
    container.className=listMode?'as-list':(album?'as-album':'as-filter');
    if(keep)container.append(frag);
    else container.replaceChildren(frag);
    container.setAttribute('aria-busy','false');
    observePrints();
    if(revealFrom<0||reduced.matches)return;
    for(const [j,item] of Array.from(container.children).slice(revealFrom,revealFrom+8).entries()){
      const target=listMode?item.querySelector('.caption'):item.querySelector('.poster');
      target.animate([
        {clipPath:'inset(0 0 19% 0)',transform:'translateY(10px)'},
        {clipPath:'inset(0 0 0 0)',transform:'translateY(0)'}
      ],{duration:420,delay:j*31,easing:'cubic-bezier(.15,.64,.25,1)',fill:'backwards'});
    }
  }
  for(const id of Object.keys(genres)){
    const b=document.createElement('button');
    b.type='button';
    b.dataset.filter=id;
    b.addEventListener('click',()=>{
      if(filter===id)return;
      filter=id;
      grid(0);
    });
    $('#filters').append(b);
  }
  $('#grid-view').onclick=()=>{if(listMode){listMode=false;grid(0)}};
  $('#list-view').onclick=()=>{if(!listMode){listMode=true;grid(0)}};
  more.onclick=async ()=>{
    if(expanded||listMode||filter!=='all')return;
    const from=$$('.project').length;
    expanded=true;
    await grid(from);
    const first=$$('.project')[from];
    first?.focus({preventScroll:true});
    first?.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)endSample()});

function addBioLinks(){
    const bio=$('.about-copy p');
    // Keep the text a readable sentence even without links or motion.
    const fragments=[
      ['kokshetau',['уборку картофеля','картоп жинау науқанын']],
      ['sde',['фильм о свадьбе','тойдың фильмін']]
    ];
    let tail=t('bio');
    bio.replaceChildren();
    for(const [id,pair] of fragments){
      const words=loc(pair);
      const ix=tail.indexOf(words);
      if(ix<0)continue;
      const link=document.createElement('a');
      link.textContent=words;
      link.href=movie(id);
      link.dataset.id=id;
      link.setAttribute('aria-label',words+', '+t('watch').toLowerCase()+' '+loc(byId(id).title));
      link.onclick=e=>{
        if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return;
        e.preventDefault();
        openFilm(byId(id),films,link);
      };
      bio.append(tail.slice(0,ix),link);
      tail=tail.slice(ix+words.length);
    }
    bio.append(tail);
  }
  function setLanguage(next) {
    lang=next;
    document.documentElement.lang=lang;
    document.title=t('title');
    $('meta[name=description]').content=t('description');
    $$('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));
    $$('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));
    $$('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
    $$('[data-filter]').forEach(el=>el.textContent=loc(genres[el.dataset.filter]));

    selectors.forEach((b,i)=>{
      const name=loc(deck[i].title);
      frames[i].querySelector('.pencil').textContent=loc(deck[i].note)||name;
      if(deck[i].note)frames[i].setAttribute('aria-label',t('watch')+' '+loc(deck[i].info)+', '+loc(deck[i].note)+', '+duration(deck[i].seconds));
      b.setAttribute('aria-label',name);
      b.title=name;
    });
    addBioLinks();
    select(focusIndex,true);
    grid();
    exposures.forEach((a,i)=>{
      const f=negatives[i];
      a.setAttribute('aria-label',t('watch')+' '+loc(f.title)+', '+duration(f.seconds));
    });
    for(const b of $$('.view button'))b.title=b.getAttribute('aria-label');
  }
  $$('[data-lang]').forEach(b=>b.onclick=()=>{
    setLanguage(b.dataset.lang);
    try { localStorage.setItem('tera-language',lang); } catch {}
    if (web) {
      const url=new URL(location.href);
      url.searchParams.set('lang',lang);
      history.replaceState(history.state,'',url);
    }
  });

// A contact print follows a smooth curve across the page. Links track the
  // projections of their own frames, including during dragging and resizing.
  const roll=[
    ['pro-hinkali','chef',.4],
    ['wedding','glass',.54],
    ['concert','piano',.36],
    ['aima','feature',.39],
    ['kokshetau','dusk',.48],
    ['sde','dream',.5],
    ['space','lead',.31],
    ['beauty','hand',.49]
  ];
  const negatives=roll.map(([id])=>byId(id));
  const wall=$('.film-wall');
  const track=$('#prints');
  const ribbon=$('#ribbon');
  const surface=ribbon.getContext('2d');
  const printWidth=460, printHeight=436;
  const textures=[];
  const exposures=negatives.map((f,i)=>{
    const a=link(f,'negative',still(roll[i][1]));
    a.insertAdjacentHTML('beforeend','<span aria-hidden="true">'+icon('play')+'</span>');
    track.append(a);
    return a;
  });
  const size=()=>wall.offsetHeight/1.5;
  let shift=0, follow=0, inView=false, painting=0, pull, dragged=false, developing=false;
  function makePrint(image,index){
    const sheet=document.createElement('canvas');
    const w=sheet.width=printWidth,h=sheet.height=printHeight;
    const ctx=sheet.getContext('2d');
    ctx.fillStyle='#211910';
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#0b0908';
    ctx.fillRect(0,4,w,h-8);
    ctx.globalCompositeOperation='destination-out';
    // Sprocket holes are cut through both edges of the film.
    for(let i=0;i<8;i++){
      for(const y of [10,h-34]){
        const x=(i+.5)*w/8-8;
        ctx.beginPath();
        if(ctx.roundRect) ctx.roundRect(x,y,16,24,3);
        else ctx.rect(x,y,16,24);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#c38644';
    ctx.font='bold 14px monospace';
    ctx.fillText('TERA',13,52);
    ctx.fillText(pad(index+1)+' A',w-50,52);
    ctx.fillText(pad(index+1),19,h-42);
    ctx.fillText('▶',w*.5,h-42);
    ctx.fillText(duration(negatives[index].seconds),w-50,h-42);
    const iw=image.naturalWidth,ih=image.naturalHeight;
    const dw=w-18,dh=h-120;
    const scale=Math.max(dw/iw,dh/ih);
    ctx.drawImage(image,(iw-dw/scale)/2,(ih-dh/scale)*roll[index][2],dw/scale,dh/scale,9,60,dw,dh);
    textures[index]=sheet;
  }
  function develop(){
    if(!surface||developing)return;
    developing=true;
    Promise.all(exposures.map(async(a,i)=>{
      const image=a.firstChild;
      image.loading='eager';
      try{await image.decode();}
      catch{
        if(!image.naturalWidth){
          image.src=cover(negatives[i].id);
          await image.decode();
        }
      }
      makePrint(image,i);
    })).then(()=>{
      wall.classList.add('developed');
      paint();
    }).catch(()=>{ribbon.hidden=true;});
  }
  // Pre-develop the small film strip at idle, and load it on approach when
  // the visitor has enabled data saving.
  if(!navigator.connection?.saveData){
    if('requestIdleCallback' in window)requestIdleCallback(develop,{timeout:1300});
    else setTimeout(develop,720);
  }
  function schedulePaint(){
    if(inView&&!painting&&wall.classList.contains('developed'))painting=requestAnimationFrame(paint);
  }
  function paint(){
    painting=0;
    const w=wall.clientWidth,h=wall.clientHeight,card=size();
    if(!w||!h||!card)return;
    const compact=w<710;
    // Render only the part on screen and leave the browser idle at rest.
    const density=Math.min(2,window.devicePixelRatio || 1,2600/w);
    const width=Math.round(w*density),height=Math.round(h*density);
    if(ribbon.width!==width||ribbon.height!==height){
      ribbon.width=width;
      ribbon.height=height;
    }
    const progress=(innerHeight*.5-wall.getBoundingClientRect().top-h*.5)/(innerHeight+h);
    if(!pull)follow=reduced.matches?0:Math.min(.5,Math.max(-.5,progress))*(compact?1.34:1.75);
    const offset=3.31+(follow+shift);
    const middle=u=>.495+Math.sin((u-.04)*5.5)*(compact?.063:.095)+(.5-u)*(compact?.08:.123);
    const scale=u=>.92+.072*Math.cos((u-.38)*5.8);
    const unit=card*density;
    surface.clearRect(0,0,width,height);
    const n=roll.length;
    const dx=Math.max(1,Math.round(density));
    for(let x=0;x<width;x+=dx){
      const u=x/width;
      const pos=rotate((x-width*.5)/unit+offset+.5,n);
      const column=pos%1;
      const slab=scale(u)*unit;
      const top=middle(u)*height-slab*.5;
      const sw=Math.min(printWidth,(dx+.22)*printWidth/unit);
      surface.drawImage(textures[Math.floor(pos)],Math.min(column*printWidth,printWidth-sw),0,sw,printHeight,x,top,dx,slab);
    }
    const sheen=surface.createLinearGradient(0,0,width,0);
    sheen.addColorStop(0,'#e253182e');
    sheen.addColorStop(.21,'#b5350b00');
    sheen.addColorStop(.35,'#fbedcc10');
    sheen.addColorStop(.63,'#02020212');
    sheen.addColorStop(.87,'#02020200');
    sheen.addColorStop(1,'#fd551026');
    surface.globalCompositeOperation='source-atop';
    surface.fillStyle=sheen;
    surface.fillRect(0,0,width,height);
    surface.globalCompositeOperation='source-over';
    exposures.forEach((a,i)=>{
      const x=w*.5+(rotate(i-offset+n*.5,n)-n*.5)*card;
      const u=x/w;
      const angle=Math.atan((middle(u+.01)-middle(u-.01))*h/(w*.02));
      const shown=x+card*.47>=0&&x-card*.47<=w;
      a.style.transform='translate3d('+x+'px,'+h*middle(u)+'px,0) translate(-50%,-50%) rotate('+angle+'rad) scaleY('+(scale(u)/.92)+')';
      a.style.visibility=shown?'visible':'hidden';
      a.tabIndex=x>0&&x<w?0:-1;
    });
  }
  wall.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    if(!wall.classList.contains('developed'))return;
    const i=exposures.indexOf(e.target.closest('a'));
    const next=rotate(i+(e.key==='ArrowRight'?1:-1),exposures.length);
    e.preventDefault();
    shift=next-3.31-follow;
    paint();
    exposures[next].focus({preventScroll:true});
  });
  wall.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!wall.classList.contains('developed'))return;
    dragged=false;
    pull={id:e.pointerId,x:e.clientX,y:e.clientY,start:shift};
  });
  wall.addEventListener('pointermove',e=>{
    if(!pull||pull.id!==e.pointerId)return;
    const dx=e.clientX-pull.x;
    if(!dragged) {
      if(Math.abs(e.clientY-pull.y)>Math.abs(dx)&&Math.abs(e.clientY-pull.y)>6){pull=null;return;}
      if(Math.abs(dx)<7)return;
      dragged=true;
      wall.classList.add('dragging');
      wall.setPointerCapture(e.pointerId);
    }
    shift=pull.start-dx/size();
    schedulePaint();
  });
  wall.addEventListener('touchmove',e=>{
    if(dragged&&pull&&e.touches.length===1&&e.cancelable)e.preventDefault();
  },{passive:false});
  wall.addEventListener('touchend',e=>{
    if(dragged&&e.cancelable)e.preventDefault();
  },{passive:false});
  wall.addEventListener('click',e=>{
    if(dragged&&e.detail){
      e.preventDefault();
      e.stopPropagation();
    }
  },true);
  function releasePrint(e){
    if(!pull||e.pointerId!==pull.id)return;
    pull=null;
    wall.classList.remove('dragging');
    schedulePaint();
  }
  window.addEventListener('pointerup',releasePrint);
  window.addEventListener('pointercancel',releasePrint);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView){develop(); schedulePaint();}
  },{rootMargin:'320px'}).observe(wall);
  new ResizeObserver(schedulePaint).observe(wall);
  window.addEventListener('scroll',()=>{if(!reduced.matches)schedulePaint();},{passive:true});
  reduced.addEventListener('change',schedulePaint);

// Playback, frame previews and deep links.
  const share=$('#share'), seek=$('#seek'), scrub=$('#scrub'), clock=$('#time');
  const screenBox=$('.screen');
  for(let i=0;i<16;i++){
    const cell=document.createElement('span');
    cell.style.setProperty('--slot',i/15*100+'%');
    $('.stills').append(cell);
  }
  let toastTimer, swipe, seeking=false, rows=1, activeSheet, fractionAtCursor=0;
  // A larger contact sheet is fetched only if the viewer uses the timeline.
  // Leave the sixteen lightweight keyframes available while it loads.
  function detail(){
    if(!current||current.seconds<=32||activeSheet||navigator.connection?.saveData)return;
    const sheet=activeSheet=new Image();
    sheet.onload=()=>{
      if(activeSheet!==sheet)return;
      rows=Math.max(1,Math.round(sheet.naturalHeight/104));
      seek.style.setProperty('--sheet','url("'+sheet.getAttribute('src')+'")');
      seek.style.setProperty('--rows',rows*100+'%');
      showPoint(fractionAtCursor);
    };
    sheet.src='assets/seek/'+current.id+'.webp';
  }
  const stamp=seconds=>duration(Math.max(0,Math.floor(seconds||0)));
  const totalTime=()=>Number.isFinite(video.duration)&&video.duration>0 ? video.duration : current?.seconds||0;
  function showPoint(fraction) {
    const part=Math.max(0,Math.min(fraction,1));
    seek.style.setProperty('--at',part*100+'%');
    fractionAtCursor=part;
    const cells=rows*16;
    const shot=Math.min(cells-1,Math.floor(part*cells));
    seek.style.setProperty('--shot',(shot%16)/15*100+'%');
    seek.style.setProperty('--row',Math.floor(shot/16)/Math.max(1,rows-1)*100+'%');
    clock.textContent=part>=.999?duration(current.seconds):stamp(part*totalTime());
  }
  function position(value){
    const length=totalTime();
    if(!length)return;
    const t=Math.max(0,Math.min(length,value||0));
    scrub.max=length;
    scrub.value=t;
    const now=t>=length-.06?duration(current.seconds):stamp(t);
    const total=duration(current.seconds);
    if(elapsed.textContent!==now)elapsed.textContent=now;
    if(lengthLabel.textContent!==total)lengthLabel.textContent=total;
    scrub.setAttribute('aria-valuetext',now+' / '+total);
    if(current===highlights)sourceLabel(t);
    if(current?.id==='sde'){
      for(const b of $('#jump-cues').children){
        const inScene=t>=+b.dataset.start&&(!b.nextElementSibling||t<+b.nextElementSibling.dataset.start);
        if(inScene!==b.hasAttribute('aria-current')){
          if(inScene)b.setAttribute('aria-current','true');
          else b.removeAttribute('aria-current');
        }
      }
    }
    seek.style.setProperty('--position',t/length*100+'%');
  }
  video.addEventListener('loadedmetadata',()=>{
    if(!viewer.open)return;
    scrub.disabled=false;
    if(pendingTime){
      video.currentTime=Math.max(0,Math.min(video.duration-.05,pendingTime));
      pendingTime=0;
    }
    position(video.currentTime);
  });
  video.addEventListener('timeupdate',()=>{if(viewer.open&&!seeking&&!pendingTime)position(video.currentTime);});
  function jump(value){
    if(scrub.disabled||!viewer.open||!Number.isFinite(video.duration))return;
    const t=Math.min(video.duration,Math.max(0,value));
    position(t);
    showPoint(t/totalTime());
    video.currentTime=t;
    if(viewer.open&&current.id==='sde')sceneStart=t;
  }
  scrub.addEventListener('pointerenter',detail);
  scrub.addEventListener('pointerdown',e=>{
    detail();
    if(!e.isPrimary||e.button!==0)return;
    seeking=true;
    seek.classList.add('scrubbing');
    showPoint((e.clientX-scrub.getBoundingClientRect().left)/scrub.clientWidth);
  });
  scrub.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||seeking)return;
    const r=scrub.getBoundingClientRect();
    showPoint((e.clientX-r.left)/r.width);
  });
  scrub.addEventListener('input',()=>jump(scrub.valueAsNumber));
  function finishSeeking(){
    if(!seeking)return;
    seeking=false;
    seek.classList.remove('scrubbing');
    position(video.currentTime);
    if(!animationId)drawTime();
  }
  window.addEventListener('pointercancel',finishSeeking);
  window.addEventListener('pointerup',finishSeeking);
  window.addEventListener('blur',finishSeeking);
  scrub.addEventListener('keydown',e=>{
    const dir={ArrowRight:1,ArrowLeft:-1,ArrowUp:1,ArrowDown:-1}[e.key];
    if(!dir)return;
    e.preventDefault();
    jump(video.currentTime+(e.shiftKey?5:1)*dir);
  });
  scrub.addEventListener('focus',()=>{detail();showPoint(video.currentTime/totalTime())});
  video.addEventListener('touchstart', e => {
    const p=e.touches[0];
    swipe=e.touches.length===1 && !video.controls
      ? [p.clientX,p.clientY] : null;
  }, {passive:true});
  // Consume a horizontal flick before the browser can turn it into a fling
  // and swallow the next tap. Preserve pinching and native full-screen controls.
  video.addEventListener('touchmove',e=>{
    if(!swipe||e.touches.length!==1||document.fullscreenElement||!e.cancelable)return;
    const dx=Math.abs(e.touches[0].clientX-swipe[0]);
    const dy=Math.abs(e.touches[0].clientY-swipe[1]);
    if(dx>8&&dx>2*dy)e.preventDefault();
  },{passive:false});
  video.addEventListener('touchend', e => {
    if (!swipe || e.touches.length || document.fullscreenElement) return;
    const dx=e.changedTouches[0].clientX-swipe[0];
    const dy=e.changedTouches[0].clientY-swipe[1];
    if (Math.abs(dx)>68 && Math.abs(dx)>2*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      cycle(dx<0 ? 1 : -1);
    }
    swipe=null;
  }, {passive:false});
  video.addEventListener('touchcancel',()=>{swipe=null;});

  // Photograph the exact frame being watched. The movie itself starts on the
  // original click, so an entrance transition cannot delay the user's play request.
  let trigger,flight;
  function projectionRect(node){
    if(!node?.isConnected)return null;
    const rect=node.getBoundingClientRect();
    if(rect.right<=0||rect.left>=innerWidth||rect.top>=innerHeight||rect.bottom<=0||rect.width<8)return null;
    const angle=Number(node.closest('.frame')?.dataset.slot||0)*5.45;
    return {left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',transform:'rotate('+angle+'deg)'};
  }
  function launchNode(origin){
    if(!origin)return null;
    return origin.querySelector('.middle,.image,.chapter-pic')||origin.querySelector('.poster')||origin;
  }
  function photoFrom(node) {
    if(!node||reduced.matches||navigator.connection?.saveData)return;
    const from=projectionRect(node);
    if(!from)return;
    const src=node===video ? video : node.querySelector('video.live,.scene-photo.expose')||node.querySelector('img');
    if(!src)return;
    const w=src.videoWidth||src.naturalWidth;
    const h=src.videoHeight||src.naturalHeight;
    if(!w||!h)return;
    const image=document.createElement('canvas');
    const scale=Math.min(1,930/Math.max(w,h));
    image.width=Math.round(w*scale);
    image.height=Math.round(h*scale);
    image.className='flight';
    image.setAttribute('aria-hidden','true');
    image.style.objectPosition=getComputedStyle(src).objectPosition;
    try{image.getContext('2d').drawImage(src,0,0,image.width,image.height)}
    catch{return}
    return {from,image};
  }
  function clearFlight(){
    if(!flight)return;
    flight.getAnimations().forEach(a=>a.cancel());
    flight.remove();
    flight=null;
  }
  function project(take,dest,back=false){
    clearFlight();
    if(!take||!dest||reduced.matches)return;
    const to=projectionRect(dest);
    if(!to)return;
    const {from,image}=take;
    (back?document.body:viewer).append(image);
    flight=image;
    const animation=image.animate([
      {...from,opacity:1,borderRadius:'2px'},
      {...to,opacity:.93,borderRadius:'0px',offset:.76},
      {...to,opacity:0}
    ],{duration:back?300:395,fill:'both',easing:'cubic-bezier(.27,.65,.25,1)'});
    if(!back){
      video.animate([{opacity:0},{opacity:0,offset:.46},{opacity:1}],{duration:280,easing:'ease-in',fill:'backwards'});
    }
    animation.onfinish=()=>{image.remove();if(image===flight)flight=null;};
  }

  const sourceButton=$('#source'), returnButton=$('#returnReel'),context=$('.context');
  const elapsed=$('#elapsed'), lengthLabel=$('#length'),toggle=$('#toggle'),sound=$('#sound'),fill=$('#fill');
  let spot=null, pendingTime=0, sourceLock=null, waitTimer, sceneStart=0;
  let animationId=0;
  const sourceAt=time=>{
    let key=highlights.cuts[0][1];
    for(const [at,id] of highlights.cuts){
      if(time+.001<at)break;
      key=id;
    }
    return byId(key);
  };
  function sourceLabel(time){
    if(current!==highlights||sourceLock)return;
    const f=sourceAt(time);
    if(sourceButton.dataset.id===f.id)return;
    sourceButton.dataset.id=f.id;
    const label=$('#source-name');
    label.textContent=loc(f.short||f.title);
    sourceButton.setAttribute('aria-label',label.textContent+', '+t('whole'));
    if(!reduced.matches&&viewer.open)label.animate([{opacity:.48,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:170,easing:'ease-out'});
  }
  function contextButtons(){
    const reel=current===highlights;
    sourceButton.removeAttribute('data-id');
    sourceButton.hidden=!reel;
    returnButton.hidden=reel||!spot;
    context.hidden=!reel&&!spot;
    if(spot&&!reel)returnButton.querySelector('time').textContent=stamp(spot.time);
    sourceLock=null;
    sourceLabel(pendingTime);
  }
  function snapshotSource(){
    const time=video.currentTime;
    return {film:sourceAt(time),time:video.ended?Math.max(0,time-.75):time,paused:video.paused};
  }
  sourceButton.onpointerdown=e=>{
    if(e.isPrimary&&e.button===0)sourceLock=snapshotSource();
  };
  function unlock(){
    sourceLock=null;
    if(viewer.open)sourceLabel(video.currentTime);
  }
  sourceButton.onpointercancel=unlock;
  window.addEventListener('pointerup',()=>{if(sourceLock)setTimeout(unlock,80)});
  sourceButton.onclick=()=>{
    if(current!==highlights)return;
    const {film,time,paused}=sourceLock||snapshotSource();
    spot={time,paused};
    playlist=films;
    replaceMovie(film);
    show(film,true);
    returnButton.focus({preventScroll:true});
  };
  returnButton.onclick=()=>{
    if(!spot)return;
    const {time,paused}=spot;
    spot=null;
    playlist=deck;
    replaceMovie(highlights,time);
    show(highlights,!paused,time);
    sourceButton.focus({preventScroll:true});
  };
  function changeButton(button,name,symbol){
    const text=t(name);
    button.setAttribute('aria-label',text);
    button.title=text;
    button.querySelector('use').setAttribute('href','#'+symbol);
  }
  function spinner(wait){
    clearTimeout(waitTimer);
    const loading=$('#loading');
    loading.hidden=true;
    if(wait)waitTimer=setTimeout(()=>{
      if(viewer.open&&!video.paused&&!video.error&&video.readyState<3)loading.hidden=false;
    },360);
  }
  // Blend a tiny, unfiltered sample of the film into the light around it.
  // Never read pixel data or ask the compositor to blur a full-size video.
  const spill=$('#spill');
  const tint=spill.getContext('2d',{alpha:false});
  let lastGlow=-1;
  function glow(){
    if(!tint||video.readyState<2||reduced.matches||navigator.connection?.saveData||document.hidden)return;
    const now=performance.now();
    if(now-lastGlow<158&&lastGlow>=0)return;
    tint.globalAlpha=lastGlow<0?1:.27;
    try{tint.drawImage(video,0,0,spill.width,spill.height)}
    catch{return}
    lastGlow=now;
    spill.classList.add('lit');
  }
  video.addEventListener('seeked',glow);
  function drawTime(){
    animationId=0;
    if(!viewer.open||video.paused||video.ended||document.hidden||seeking)return;
    glow();
    if(video.duration)seek.style.setProperty('--position',(100*video.currentTime/video.duration).toFixed(3)+'%');
    if(current===highlights)sourceLabel(video.currentTime);
    animationId=requestAnimationFrame(drawTime);
  }
  function playbackState(){
    if(!viewer.open)return;
    const paused=video.paused||video.ended;
    viewer.classList.toggle('is-paused',paused&&!video.error);
    changeButton(toggle,video.ended?'replay':paused?'play':'pause',paused?'play':'pause');
    if(paused)spinner(false);
    if(!paused&&!animationId)drawTime();
  }
  function audioState(){changeButton(sound,video.muted?'unmute':'mute',video.muted?'quiet':'volume')}
  function play(){
    video.play().catch(e=>{
      if(e.name!=='AbortError'&&viewer.open)playbackState();
    });
  }
  function toggleFilm(){
    if(!viewer.open)return;
    if(video.paused||video.ended)play();
    else video.pause();
  }
  video.controls=false;
  video.tabIndex=-1;
  toggle.onclick=toggleFilm;
  sound.onclick=()=>{video.muted=!video.muted};
  video.onclick=()=>{if(!video.controls)toggleFilm()};
  video.addEventListener('volumechange',audioState);
  video.addEventListener('waiting',()=>spinner(true));
  for(const name of ['canplay','playing','seeked','loadeddata'])video.addEventListener(name,()=>spinner(false));
  for(const name of ['play','pause','playing','ended'])video.addEventListener(name,playbackState);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&viewer.open&&!video.paused)video.pause();
    else if(!document.hidden)playbackState();
  });
  const fullscreen=()=>document.fullscreenElement===video||video.webkitDisplayingFullscreen;
  function restoreControls(){
    video.controls=!!fullscreen();
    changeButton(fill,fullscreen()?'shrink':'full',fullscreen()?'contract':'expand');
    if(!fullscreen()&&viewer.open)playbackState();
  }
  async function fullScreen(){
    if(!viewer.open)return;
    try{
      if(document.fullscreenElement){await document.exitFullscreen();return;}
      video.controls=true;
      if(video.requestFullscreen&&document.fullscreenEnabled)await video.requestFullscreen();
      else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
      else video.controls=false;
    }catch{video.controls=false;}
  }
  fill.hidden=!(video.requestFullscreen&&document.fullscreenEnabled||video.webkitEnterFullscreen);
  fill.onclick=fullScreen;
  document.addEventListener('fullscreenchange',restoreControls);
  video.addEventListener('webkitendfullscreen',restoreControls);

  function movieURL(id,start=0) {
    const url=new URL(location.href);
    const params=new URLSearchParams({video:id});
    if(start>0)params.set('t',Math.round(start*100)/100);
    url.hash=params.toString();
    return url;
  }
  function entry(){return {film:true,ids:playlist.map(f=>f.id),spot}}
  function replaceMovie(f,start=0){
    if(web)history.replaceState(history.state?.film?entry():null,'',movieURL(f.id,start));
  }
  function show(f, automatic, start=0, take) {
    const changing=viewer.open;
    clearFlight();
    endSample();
    finishSeeking();
    spinner(false);
    if(!changing){lastGlow=-1;spill.classList.remove('lit')}
    current=f;
    rows=1;
    activeSheet=null;
    pendingTime=Number.isFinite(start)?Math.max(0,Math.min(start,f.seconds-.2)):0;
    sceneStart=f.id==='sde'?pendingTime:0;
    seek.style.removeProperty('--rows');
    seek.style.removeProperty('--sheet');
    seek.style.setProperty('--frames','url("assets/frames/'+f.id+'.webp")');
    seek.classList.toggle('simple',f.seconds<=12);
    $('#marks').replaceChildren();
    const jumpCues=$('#jump-cues');
    jumpCues.hidden=f.id!=='sde';
    jumpCues.replaceChildren();
    viewer.classList.toggle('has-cues',!jumpCues.hidden);
    if(f.id==='sde'){
      for(const scene of scenes){
        const mark=document.createElement('i');
        mark.style.left=(scene.start/f.seconds*100)+'%';
        $('#marks').append(mark);
        const button=document.createElement('button');
        const image=coverImage('assets/story/'+scene.start+'.webp');
        button.type='button';
        button.innerHTML='<span></span><time></time>';
        button.firstChild.textContent=loc(scene.name);
        button.lastChild.textContent=duration(scene.start);
        button.dataset.start=scene.start;
        button.prepend(image);
        button.onclick=()=>{
          if(scrub.disabled)pendingTime=scene.start;
          else jump(scene.start);
          play();
        };
        jumpCues.append(button);
      }
    }
    $('#film-title').textContent=loc(f.title);
    $('#film-type').textContent=loc(f.info);
    const index=playlist.indexOf(f);
    $('#counter').textContent=pad(index+1)+' / '+pad(playlist.length);
    $('.player-nav').hidden=playlist.length<=1;
    $('#error').hidden=true;
    $('#message').textContent='';
    viewer.classList.toggle('wide',!!f.wide);
    viewer.style.setProperty('--photo','url("'+cover(f.id)+'")');
    const chapter=f.id==='sde'&&scenes.find(s=>s.start===pendingTime);
    video.poster=chapter?'assets/story/'+chapter.start+'.webp':cover(f.id);
    video.preload='metadata';
    video.src=movie(f.id);
    video.setAttribute('aria-label',loc(f.title));
    scrub.disabled=true;
    contextButtons();
    audioState();
    position(pendingTime);
    showPoint(pendingTime/f.seconds);
    if(!changing)viewer.showModal();
    updateMotion();
    if(automatic)play();
    playbackState();
    project(take,video);
    if(changing&&!reduced.matches){
      video.animate([{opacity:.42,transform:'scale(.994)'},{opacity:1,transform:'none'}],{duration:225,easing:'ease-out'});
    }
  }
  function openFilm(f,list,origin,start=0) {
    manual=true;
    trigger=origin;
    const take=photoFrom(launchNode(trigger));
    spot=null;
    playlist=list;
    if(web)history.pushState(entry(),'',movieURL(f.id,start));
    show(f,true,start,take);
  }
  function cycle(delta) {
    if(!current||playlist.length<=1)return;
    const f=playlist[rotate(playlist.indexOf(current)+delta,playlist.length)];
    replaceMovie(f);
    show(f,true);
  }
  function dismiss() {
    if(!viewer.open)return;
    const destination=launchNode(trigger);
    const take=destination&&photoFrom(video);
    finishSeeking();
    spinner(false);
    cancelAnimationFrame(animationId);
    animationId=0;
    activeSheet=null;
    viewer.close();
    spill.classList.remove('lit');
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    updateMotion();
    if(destination)project(take,destination,true);
    else clearFlight();
    trigger=null;
    spot=null;
  }
  function close() {
    dismiss();
    if(web&&history.state?.film)history.back();
    else if(location.hash.startsWith('#video='))history.replaceState(null,'',location.href.split('#')[0]);
  }
  function route(){
    const hash=new URLSearchParams(location.hash.slice(1));
    const f=byId(hash.get('video'));
    if(!f){dismiss();return;}
    const previous=history.state?.ids;
    const group=Array.isArray(previous)?previous.map(byId).filter(Boolean):[];
    playlist=group.includes(f)?group:f===highlights?deck:films;
    spot=history.state?.spot||null;
    show(f,false,Number(hash.get('t')));
  }
  viewer.addEventListener('cancel',e=>{e.preventDefault();if(!fullscreen())close()});
  viewer.addEventListener('click',e=>{if(e.target===viewer||e.target===screenBox||e.target===$('.cinema'))close()});
  viewer.addEventListener('keydown',e=>{
    if(fullscreen()||e.metaKey||e.ctrlKey||e.altKey||e.target===scrub)return;
    if(e.key==='ArrowRight')cycle(1);
    else if(e.key==='ArrowLeft')cycle(-1);
    else if(e.code==='KeyM')sound.click();
    else if(e.code==='KeyF')fullScreen();
    else if(e.code==='KeyK'||e.code==='Space'&&(!e.target.matches('button')||e.target.id==='close'))toggleFilm();
    else return;
    e.preventDefault();
  });
  $('#close').onclick=close;
  $('#prior').onclick=()=>cycle(-1);
  $('#forward').onclick=()=>cycle(1);
  video.addEventListener('error',()=>{
    if(!video.hasAttribute('src'))return;
    spinner(false);
    $('#error').hidden=false;
    viewer.classList.remove('is-paused');
  });
  share.hidden=!(web&&navigator.clipboard?.writeText);
  share.onclick=async ()=>{
    const url=movieURL(current.id,sceneStart);
    url.searchParams.set('lang',lang);
    try{
      await navigator.clipboard.writeText(url.href);
      $('#message').textContent=t('copied');
      clearTimeout(toastTimer);
      toastTimer=setTimeout(()=>{$('#message').textContent=''},1800);
    }catch{window.prompt(t('copy'),url.href)}
  };
  window.addEventListener('popstate',route);

// A single, short pen stroke on each printed spread. Keep the text readable
  // immediately and leave scroll position entirely with the visitor.
  const sketches=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      sketches.unobserve(entry.target);
      const mark=entry.target;
      mark.dataset.drawn='true';
      if(reduced.matches)continue;
      if(mark.classList.contains('heart')){
        mark.firstElementChild.animate(
          [{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],
          {duration:640,easing:'ease-in-out'});
      }else if(mark.classList.contains('sparks')){
        mark.animate([{clipPath:'circle(0% at 0% 100%)'},{clipPath:'circle(145% at 0% 100%)'}],{duration:480,delay:180,fill:'backwards',easing:'ease-out'});
      }else if(mark.id==='total'){
        mark.animate([{opacity:0,translate:'0 .1em',rotate:'8deg',scale:.78},{opacity:1,translate:'0 0',rotate:'-6deg',scale:1.04,offset:.72},{opacity:1,rotate:'0deg',scale:1}],{duration:480,easing:'ease-out'});
      }
    }
  },{threshold:.38});
  function observePrints(){
    sketches.disconnect();
    for(const mark of $$('.heart,#total,.sparks'))if(!mark.dataset.drawn)sketches.observe(mark);
  }
  setLanguage(lang);
  route();
  if (!reduced.matches && !location.hash) {
    for(const [i,letter] of $$('.nameplate>use').entries()){
      letter.animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],
        {duration:420,delay:i*19,easing:'cubic-bezier(.16,.76,.32,1)',fill:'backwards'});
    }
    for(const frame of frames){
      const offset=Number(frame.dataset.slot);
      const entry=frame.animate([
        {translate:'0 '+(26+Math.abs(offset)*15)+'px',rotate:(offset*2.7)+'deg',opacity:0},
        {translate:'0 -3px',rotate:(offset*-.22)+'deg',opacity:1,offset:.77},
        {translate:'0 0',rotate:'0deg',opacity:1}
      ],{duration:730,delay:74+Math.abs(offset)*58,easing:'cubic-bezier(.15,.64,.26,1)',fill:'backwards'});
      const finish=()=>entry.cancel();
      frame.addEventListener('pointerdown',finish,{once:true});
      entry.onfinish=()=>frame.removeEventListener('pointerdown',finish);
    }
    const star=$('.star path');
    star.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],
      {duration:360,delay:800,easing:'ease-in-out',fill:'backwards'});
    const ink=$('.marker path');
    ink.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],
      {duration:640,delay:260,easing:'cubic-bezier(.3,.4,.32,1)',fill:'backwards'});
    $('.marker path:last-child').animate([{opacity:0},{opacity:1}],{duration:280,delay:660,fill:'backwards'});
  }
})();
