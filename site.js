(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const {films, featured, genres, highlights, scenes} = portfolio;
  const byId = id => id===highlights.id ? highlights : films.find(f => f.id === id);
  const pad = x => String(x).padStart(2, '0');
  const duration = s => Math.floor(s / 60) + ':' + pad(s % 60);
  const cover = id => 'assets/covers/' + id + '.webp';
  const movie = id => 'assets/' + id + '.mp4';
  const ui = {
    grid:['Обложки','Мұқабалар'], list:['Список','Тізім'],view:['Вид подборки','Көрініс'],
    stills:['Кадры из работ','Жұмыстарымнан кадрлар'], seek:['Перемотка по кадрам','Кадрлар арқылы айналдыру'],
    play:['Воспроизвести','Ойнату'], pause:['Пауза','Кідірту'],
    mute:['Выключить звук','Дыбысты өшіру'], unmute:['Включить звук','Дыбысты қосу'],
    full:['На весь экран','Толық экран'], shrink:['Выйти из полноэкранного режима','Толық экраннан шығу'],
    whole:['Смотреть целиком','Толық көру'], returnReel:['К подборке','Топтамаға оралу'],
    made:['Смонтировала в день свадьбы','Той күні монтаждап үлгердім'],
    chapters:['Сцены из фильма','Фильм көріністері'], replay:['Сначала','Басынан'],
    tune:['Выбрать ролик','Видео таңдау'],turn:['Крути','Бұра'],
    drag:['Тяни','Тарт'],wind:['Тяни за плёнку, следующий кадр','Тарт, келесі кадр'],
    reel:['Смотреть шоурил','Шоурилді көру'],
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
      if(viewer.open||(cl==='frame'&&((blockTap&&e.detail)||a!==frames[focusIndex])))return;
      openFilm(f,cl === 'frame' ? deck : cl === 'negative' ? negatives : selected(),a);
    });
    return a;
  }

// Observe only while a transition is already running. A single slow image
// decode or a backgrounded tab should never change the art direction.
  let lighter=!!navigator.connection?.saveData,measuring=false;
  document.documentElement.classList.toggle('lightweight',lighter);
  function checkPace(firstPaint=false){
    if(lighter||measuring||reduced.matches||document.hidden)return;
    measuring=true;
    let last=0,start=0,debt=0;
    function observe(now){
      if(document.hidden||reduced.matches){measuring=false;return}
      if(!start)start=now;
      const dt=now-last;
      if(last&&(!firstPaint||last-start>=265))debt=dt>55?debt+1:Math.max(0,debt-1);
      last=now;
      if(debt>=4){
        lighter=true;
        measuring=false;
        document.documentElement.classList.add('lightweight');
        centerSet();
        return;
      }
      if(now-start<(firstPaint?1450:800)||debt>=1&&now-start<2900)requestAnimationFrame(observe);
      else measuring=false;
    }
    requestAnimationFrame(observe);
  }

// A single preview decoder feeds the glass. Offscreen channels stay on their posters.
  const ruler = $('.ruler');
  const selectors = [];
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
      if(!isHero&&v.parentElement===liveBox)endSample();
      else removePreview(v);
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
  let lastPreviewTick=-1;
  function tick(timestamp=0){
    pulseFrame=0;
    const v=activePreview;
    if(!v||!v.isConnected||v.paused||v.ended||!visible||viewer.open)return;
    if(!timestamp||timestamp-lastPreviewTick>32){
      lastPreviewTick=timestamp;
      illuminate(v);
      const p=v.duration ? v.currentTime/v.duration : 0;
      selectors[focusIndex].style.setProperty('--played',p.toFixed(4));
    }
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
      v.src=box.classList.contains('triptych')?'assets/paper/triptych.mp4':'assets/loops/'+id+'.mp4';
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
    button.setAttribute('aria-label',t(playing?'stop':'resume'));
    button.title=t(playing?'stop':'resume');
    monitor.classList.toggle('paused',!playing);
    button.querySelector('use').setAttribute('href',playing?'#pause':'#play');
    const onPage=visible&&!document.hidden&&!viewer.open;
    if(!onPage||!playing){
      cancelAnimationFrame(pulseFrame);
      pulseFrame=0;
    }
    if(!onPage)centerSet();
    if(!onPage||lighter||reduced.matches||navigator.connection?.saveData){
      monitor.classList.remove('receiving');
      reflected=null;lastReflection=-1;
    }else if(!frames[focusIndex].querySelector('video.live'))reflectCover();
    else if(!reflected)illuminate(frames[focusIndex].querySelector('video.live'),true);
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
      // During a continuous turn the dial and stills respond immediately.
      // Only the channel the visitor stops on needs a new decoder.
      if(!tuning?.moved)preview(box,featured[i],true);
    });
  }
const monitor=$('#monitor'),dial=$('#dial'),tv=$('.television');
  const step=360/deck.length;
  const tuner=$('.counter-face');
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const writeNumber=value=>{
    tuner.innerHTML=pad(value).split('').map(v=>'<span>'+[...'abcdefg'].map(c=>'<i class="'+(segments[Number(v)].includes(c)?'on':'')+'"></i>').join('')+'</span>').join('');
  };
  let turns=-1,tuning,ignoreTap=0,chosen=false;
  let channelFx=[],lastRetune=-1000;
  function changeSignal(){
    for(const a of channelFx)a.cancel();
    if(lighter||reduced.matches||viewer.open||performance.now()-lastRetune<245)return;
    checkPace();
    lastRetune=performance.now();
    const play=frames[focusIndex].querySelector('.image');
    channelFx=[
      play.animate([
        {transform:'translateY(3%) scale(1.075)',opacity:.46},
        {transform:'translateY(-.4%) scale(1.022)',opacity:1,offset:.46},
        {transform:'none',opacity:1}
      ],{duration:315,easing:'cubic-bezier(.26,.64,.27,1)'}),
      $('.flash').animate([
        {opacity:.33,transform:'scaleY(.018)'},
        {opacity:.095,transform:'scaleY(.61)',offset:.47},
        {opacity:0,transform:'scaleY(1.04)'}
      ],{duration:210,easing:'ease-out'}),
      $('#tuned-name').animate([{opacity:.32,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:210})
    ];
  }
  function select(index,automatic=false) {
    if(!automatic){manual=true;chosen=true;}
    if(automatic&&!manual)chosen=false;
    const previous=focusIndex;
    const size=featured.length;
    focusIndex=rotate(index,size);
    const changed=previous!==focusIndex;
    const diff=rotate(focusIndex-previous+Math.floor(size/2),size)-Math.floor(size/2);
    turns+=diff;
    if(!tuning)dial.style.setProperty('--angle',turns*step+'deg');
    const f=deck[focusIndex], name=loc(f.title);
    dial.setAttribute('aria-valuenow',focusIndex+1);
    dial.setAttribute('aria-valuetext',pad(focusIndex+1)+' · '+name);
    writeNumber(focusIndex+1);
    register(focusIndex,changed);
    pointToChannel(changed&&Math.abs(focusIndex-previous)<=2);
    selectors.forEach((b,i)=>{
      const active=i===focusIndex;
      b.setAttribute('aria-pressed',String(active));
      frames[i].inert=!active;
      frames[i].tabIndex=active?0:-1;
      frames[i].classList.toggle('active',active);
    });
    $('.position').textContent=pad(focusIndex+1)+' / '+pad(size);
    $('#tuned-name').textContent=name;
    const button=$('#watch-reel');
    const chosenFilm=chosen?f:highlights;
    const call=chosenFilm===highlights?t('reel'):loc(chosenFilm.title);
    button.querySelector('span').textContent=call;
    button.querySelector('time').textContent=duration(chosenFilm.seconds);
    button.querySelector('time').dateTime='PT'+chosenFilm.seconds+'S';
    const spoken=chosenFilm===highlights?call:t('watch')+(lang==='kk'?', ':' ')+call;
    button.setAttribute('aria-label',spoken+' '+duration(chosenFilm.seconds));
    monitor.dataset.id=f.id;
    if(changed)changeSignal();
    updateMotion();
  }
  deck.forEach((f,i)=>{
    const a=link(f,'frame',photo(f.id));
    const box=document.createElement('span');
    box.className='image';
    box.append(a.firstChild);
    a.append(box);
    a.insertAdjacentHTML('beforeend','<span class="start">'+icon('play')+'</span>');
    const b=document.createElement('button');
    b.type='button';
    const img=document.createElement('img');
    img.src=photo(f.id);img.alt='';img.draggable=false;
    b.append(img);
    b.insertAdjacentHTML('beforeend','<i aria-hidden="true"></i>');
    b.onclick=()=>select(i);
    selectors.push(b);
    ruler.append(b);
    frames.push(a);
    stage.append(a);
  });
  let frameStep=0;
  function pointToChannel(glide){
    if(!frameStep)return;
    ruler.classList.toggle('tracking',glide&&!reduced.matches);
    ruler.style.setProperty('--mark-x',(focusIndex*frameStep).toFixed(3)+'px');
  }
  function rulerSize(){
    const a=selectors[0].getBoundingClientRect(),b=selectors[1].getBoundingClientRect();
    frameStep=b.x-a.x;
    if(!a.width||frameStep<1)return;
    ruler.style.setProperty('--frame-width',a.width.toFixed(3)+'px');
    pointToChannel(false);
    ruler.classList.add('aligned');
  }
  new ResizeObserver(rulerSize).observe(ruler);
  rulerSize();
  $('#back').onclick=()=>select(focusIndex-1);
  $('#next').onclick=()=>select(focusIndex+1);
  $('#motion').onclick=()=>{playing=!playing;manual=reduced.matches;updateMotion()};
  $('#watch-reel').onclick=()=>{
    if(viewer.open)return;
    if(!chosen&&focusIndex!==0)select(0,true);
    openFilm(deck[focusIndex],deck,frames[focusIndex]);
  };
  reduced.addEventListener('change',()=>{
    playing=!reduced.matches&&!navigator.connection?.saveData;
    updateMotion();
  });
  tv.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){oldPointer=true;advance()}});
  tv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){oldPointer=false;advance()}});
  tv.addEventListener('focusin',()=>{manual=true;advance()});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    updateMotion();onBrowse();
  },{threshold:.05}).observe(tv);
  document.addEventListener('visibilitychange',updateMotion);
  $('.showcase').addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.target===dial&&['Home','End','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      select({Home:0,End:featured.length-1,ArrowUp:focusIndex+1,ArrowDown:focusIndex-1}[e.key]);
      return;
    }
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select(focusIndex+(e.key==='ArrowLeft'?-1:1));
    if(e.target.closest('.frame'))frames[focusIndex].focus({preventScroll:true});
    if(e.target.closest('.ruler'))selectors[focusIndex].focus({preventScroll:true});
  });
  // The head moves in the direction of the hand. Near the spindle a straight
  // drag also works, so the control is comfortable to use on small screens.
  function beginTune(e){
    if(!e.isPrimary||e.button!==0)return;
    ignoreTap=0;
    const r=dial.getBoundingClientRect();
    const cx=r.x+r.width/2,cy=r.y+r.height/2;
    const x=e.clientX-cx,y=e.clientY-cy;
    tuning={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,origin:turns,from:focusIndex,
      polar:Math.hypot(x,y)>r.width*.17,angle:Math.atan2(y,x),distance:0,unit:Math.max(23,r.width*.49),moved:false};
    dial.setPointerCapture(e.pointerId);
    dial.classList.add('turning');
    manual=true;advance();
  }
  dial.addEventListener('pointerdown',beginTune);
  dial.addEventListener('pointermove',e=>{
    const g=tuning;
    if(!g||g.id!==e.pointerId)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?7:4))return;
    g.moved=true;
    if(g.polar){
      const x=e.clientX-g.cx,y=e.clientY-g.cy;
      if(Math.hypot(x,y)<g.unit*.24)return;
      const a=Math.atan2(y,x);
      g.distance+=(rotate(a-g.angle+Math.PI,Math.PI*2)-Math.PI)*180/Math.PI;
      g.angle=a;
    }else{
      g.distance=(Math.abs(dx)>Math.abs(dy)?dx:-dy)/g.unit*step;
    }
    const angle=g.distance-step*.083*Math.sin(2*Math.PI*g.distance/step);
    dial.style.setProperty('--angle',g.origin*step+angle+'deg');
    const n=Math.round(g.distance/step);
    if(rotate(g.from+n,deck.length)!==focusIndex)select(g.from+n);
    turns=g.origin+n;
  });
  function snapDial(e){
    const g=tuning;
    if(!g||e.pointerId!==undefined&&g.id!==e.pointerId)return;
    tuning=null;
    dial.classList.remove('turning');
    // A quick tap after turning the knob often has no synthetic click in
    // touch browsers. Use the actual release and consume only its own click.
    const touched=e.pointerType==='touch';
    if(g.moved||touched)ignoreTap=performance.now()+380;
    if(g.moved)updateMotion();
    else if(touched&&e.type==='pointerup'&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<10)select(focusIndex+1);
    dial.style.setProperty('--angle',turns*step+'deg');
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])dial.addEventListener(name,snapDial);
  dial.addEventListener('touchmove',e=>{if(tuning?.moved&&e.cancelable)e.preventDefault()},{passive:false});
  dial.addEventListener('touchend',e=>{if(e.cancelable&&performance.now()<ignoreTap)e.preventDefault()},{passive:false});
  dial.onclick=e=>{if(!e.detail||performance.now()>=ignoreTap)select(focusIndex+1)};
  dial.onkeydown=e=>{
    if(e.code==='Space'||e.code==='Enter'){e.preventDefault();select(focusIndex+1)}
  };
  let wheelTime=-500;
  dial.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaY)<.5)return;
    e.preventDefault();
    if(performance.now()-wheelTime<170)return;
    wheelTime=performance.now();
    select(focusIndex+Math.sign(e.deltaY));
  },{passive:false});
  // Horizontal swipe or drag across the glass. Vertical scrolling remains native.
  function endGlass(){
    gesture=null;
    stage.classList.remove('drag');
    stage.style.removeProperty('--pull');
    advance();
  }
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    blockTap=false;pendingTap=null;
    gesture={x:e.clientX,y:e.clientY,id:e.pointerId,frame:e.target.closest('.frame')};
    advance();
  });
  stage.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.drag){
      if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>7){endGlass();return}
      if(Math.abs(dx)<8)return;
      gesture.drag=true;blockTap=true;manual=true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('drag');
    }
    const ratio=dx/stage.getBoundingClientRect().width;
    stage.style.setProperty('--pull',Math.max(-8,Math.min(8,ratio*22))+'%');
  });
  function release(e){
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=gesture.x-e.clientX;
    if(gesture.drag){
      if(e.type==='pointerup'&&Math.abs(dx)>28)select(focusIndex+Math.sign(dx));
      pendingTap=null;
    }else if(e.pointerType==='touch'&&e.type==='pointerup'&&Math.hypot(dx,e.clientY-gesture.y)<9){
      pendingTap=gesture.frame;
    }
    endGlass();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('blur',e=>{snapDial(e);if(gesture)endGlass()});
  stage.addEventListener('touchmove',e=>{
    if(gesture?.drag&&e.touches.length===1&&e.cancelable)e.preventDefault();
  },{passive:false});
  stage.addEventListener('touchstart',()=>{pendingTap=null},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(blockTap&&e.cancelable)e.preventDefault();
    const frame=pendingTap;
    pendingTap=null;
    if(!frame||e.touches.length||viewer.open)return;
    if(e.cancelable)e.preventDefault();
    openFilm(byId(frame.dataset.id),deck,frame);
  },{passive:false});
// The physical controls and the texture are in a common space. Resize its
  // scale immediately; easing a scale change would move buttons under the hand.
  const hero=$('.hero'),reflection=$('#stage .reflection'),shade=$('.table-shadow');
  let shiftLight=0,lightX=0,lightY=0,aimX=0,aimY=0,lastShift=0,fit=.7;
  function lightPosition(){
    const x=lightX,y=lightY;
    monitor.style.transform=!x&&!y?'scale('+fit+')':'scale('+fit+') translate(500px,420px) perspective(2800px) rotateY('+(x*2.85).toFixed(3)+'deg) rotateX('+(-y*2.34).toFixed(3)+'deg) translate(-500px,-420px)';
    reflection.style.setProperty('--sheen',(-x*16.5).toFixed(2)+'%');
    shade.style.transform='translate3d('+(-x*1.7).toFixed(2)+'%,'+(-y*3.1).toFixed(2)+'%,0) rotate('+(-3+x*.65).toFixed(2)+'deg)';
  }
  function sizeDevice(){
    const width=tv.offsetWidth;
    if(!width)return;
    fit=width/1000;
    monitor.style.setProperty('--touch',Math.min(144,44/fit)+'px');
    lightPosition();
  }
  new ResizeObserver(sizeDevice).observe(tv);
  sizeDevice();
  function frameLight(ms){
    shiftLight=0;
    const dt=lastShift?Math.min(70,ms-lastShift):16;
    lastShift=ms;
    const decay=Math.exp(-dt/(aimX||aimY?78:121));
    lightX=aimX+(lightX-aimX)*decay;
    lightY=aimY+(lightY-aimY)*decay;
    if(Math.max(Math.abs(lightX-aimX),Math.abs(lightY-aimY))<.003){
      lightX=aimX;lightY=aimY;lastShift=0;
    }else shiftLight=requestAnimationFrame(frameLight);
    lightPosition();
  }
  function aimAt(x,y){
    aimX=x;aimY=y;
    if(!shiftLight)shiftLight=requestAnimationFrame(frameLight);
  }
  let pendingAim=0,pointerX=0,pointerY=0;
  hero.addEventListener('pointermove',e=>{
    if(lighter||!hover.matches||reduced.matches||e.pointerType!=='mouse'||tuning||gesture||viewer.open)return;
    pointerX=e.clientX;pointerY=e.clientY;
    if(!pendingAim)pendingAim=requestAnimationFrame(()=>{
      pendingAim=0;
      if(tuning||gesture||viewer.open||!visible)return;
      const r=tv.getBoundingClientRect();
      if(r.width&&r.height)aimAt(Math.max(-1,Math.min(1,(pointerX-r.x)/r.width*2-1)),Math.max(-1,Math.min(1,(pointerY-r.y)/r.height*2-1)));
    });
  });
  function centerSet(){
    cancelAnimationFrame(pendingAim);pendingAim=0;
    if(lighter||reduced.matches||viewer.open||document.hidden||!visible){
      cancelAnimationFrame(shiftLight);shiftLight=lastShift=0;
      lightX=lightY=aimX=aimY=0;
      lightPosition();
    }else if(lightX||lightY||shiftLight)aimAt(0,0);
  }
  hero.addEventListener('pointerleave',centerSet);
  reduced.addEventListener('change',centerSet);
  document.addEventListener('visibilitychange',centerSet);

// The graduations use the panel plane; the moving needle sits farther forward.
  const graduations=deck.map((f,i)=>{
    const line=document.createElement('i');
    line.style.rotate=(i-1)*step+'deg';
    $('[data-plane="scale"]').append(line);
    return line;
  });
// The glass and the wall both use the same small color sample. Feather it
// here once, so the browser never has to blur a large composited layer.
  const lamp=$('.edge-light canvas'), halo=$('.bounce');
  const lampPaint=lamp.getContext('2d'),haloPaint=halo.getContext('2d');
  const sample=document.createElement('canvas');
  sample.width=9;sample.height=8;
  const paintSample=sample.getContext('2d',{alpha:false});
  function lightFalloff(node,shape,inner){
    const mask=document.createElement('canvas');
    const w=mask.width=node.width,h=mask.height=node.height;
    const ctx=mask.getContext('2d');
    if(!ctx)return null;
    const pixels=ctx.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      const x=Math.abs(2*((i%w)+.5)/w-1),y=Math.abs(2*(Math.floor(i/w)+.5)/h-1);
      const r=(x**shape+y**shape)**(1/shape);
      const a=Math.max(0,Math.min(1,(1-r)/(1-inner)));
      pixels.data[i*4+3]=Math.round(255*a*a*(3-2*a));
    }
    ctx.putImageData(pixels,0,0);
    return mask;
  }
  const lampMask=lightFalloff(lamp,5.45,.793);
  const haloMask=lightFalloff(halo,2.4,.46);
  function cast(target,mask){
    const {width:w,height:h}=mask;
    target.globalCompositeOperation='copy';
    target.drawImage(sample,0,0,w,h);
    target.globalCompositeOperation='destination-in';
    target.drawImage(mask,0,0);
  }
  let lastReflection=-1, reflected=null,objectY=.5;
  function illuminate(src,force=false){
    if(lighter||!lampPaint||!haloPaint||!lampMask||!haloMask||!paintSample||!src||viewer.open||document.hidden||!visible||reduced.matches||navigator.connection?.saveData)return;
    const time=performance.now();
    if(!force&&lastReflection>0&&time-lastReflection<151)return;
    const w=src.videoWidth||src.naturalWidth,h=src.videoHeight||src.naturalHeight;
    if(!w||!h||src.readyState<2)return;
    const ratio=524/453,sw=Math.min(w,ratio*h),sh=sw/ratio;
    if(reflected!==src){
      const pos=parseFloat(getComputedStyle(src).objectPosition.split(' ')[1]);
      objectY=Number.isFinite(pos)?pos*.01:.5;
    }
    paintSample.globalAlpha=lastReflection<0?1:force ? .7 : .37;
    try{
      paintSample.drawImage(src,(w-sw)/2,(h-sh)*objectY,sw,sh,0,0,sample.width,sample.height);
      cast(lampPaint,lampMask);
      cast(haloPaint,haloMask);
    }catch{return}
    reflected=src;
    lastReflection=time;
    monitor.classList.add('receiving');
  }

  function reflectCover(){
    const frame=frames[focusIndex];
    const shot=frame?.querySelector('img');
    if(!shot)return;
    if(shot.complete){
      if(shot!==reflected)illuminate(shot,true);
      return;
    }
    shot.onload=()=>{
      if(frame===frames[focusIndex]&&!frame.querySelector('video.live'))illuminate(shot,true);
    };
  }
  let settleAt=-1,beam,receive;
  function register(index,changed){
    graduations.forEach((g,i)=>g.classList.toggle('lit',i===index));
    if(!changed||lighter||reduced.matches)return;
    const now=performance.now();
    if(now-settleAt<285)return;
    settleAt=now;
    beam?.cancel();receive?.cancel();
    beam=$('.sweep').animate([
      {transform:'translateY(-85px)',opacity:0},
      {transform:'translateY(12px)',opacity:.77,offset:.21},
      {transform:'translateY(442px)',opacity:0}
    ],{duration:380,easing:'cubic-bezier(.39,.1,.4,.97)'});
    receive=tuner.animate([{opacity:.42},{opacity:1}],{duration:114,easing:'ease-out'});
  }
  const cue=$('.knob-hint');
  cue.addEventListener('click',()=>select(focusIndex+1));
  if(!reduced.matches&&!location.hash){
    cue.querySelector('span').animate([{opacity:0,translate:'-3px 4px'},{opacity:1,translate:'0px 0px'}],{duration:300,delay:590,fill:'backwards',easing:'ease-out'});
    cue.querySelector('path').animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:555,delay:685,easing:'cubic-bezier(.35,.03,.35,1)',fill:'backwards'});
  }

let listMode=false;
  const container=$('#collection');
  const more=$('#more');
  const still = name => 'assets/paper/'+name+'.webp';
  let previewTimer, liveBox;
  function endSample(soft=false) {
    clearTimeout(previewTimer);
    cancelAnimationFrame(sampleFrame);sampleFrame=0;
    if(liveBox){
      liveBox.classList.remove('in-motion');
      stopPreview(liveBox,soft===true);
    }
    liveBox=null;
  }
  function hoverSample(a,f,box){
    a.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch'||!hover.matches||reduced.matches||navigator.connection?.saveData) return;
      endSample();
      previewTimer=setTimeout(()=>{
        if(!a.matches(':hover') || viewer.open || !a.isConnected || document.hidden) return;
        const dest=box;
        liveBox=dest;
        observeSample(dest,preview(dest,f.id));
      },270);
    });
    a.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')endSample()});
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
    play.innerHTML=icon('play')+'<svg class="preview-ring" aria-hidden="true" viewBox="0 0 64 64"><circle class="preview-progress" transform="rotate(-90 32 32)" pathLength="1" cx="32" cy="32" r="30"/></svg>';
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
    onBrowse();
    if(revealFrom<0||lighter||reduced.matches)return;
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

// A touch screen has no hover. On a pause in scrolling, preview the nearest
// visible photograph once, with sound off and at most one decoder in use.
  const touchGallery=matchMedia('(hover: none) and (pointer: coarse)');
  const watched=new Set();
  let sampleAt=0, sampleFrame=0;
  function observeSample(box,v,once=false) {
    const indicator=box.querySelector('.preview-progress');
    const animate=()=>{
      sampleFrame=0;
      if(box!==liveBox||!v.isConnected||v.paused||v.ended)return;
      const length=once?Math.min(3.95,v.duration||3.95):v.duration;
      const part=length?Math.min(1,v.currentTime/length):0;
      if(indicator)indicator.style.strokeDashoffset=(1-part).toFixed(3);
      if(once&&part>.995){endSample(true);return}
      sampleFrame=requestAnimationFrame(animate);
    };
    v.loop=!once;
    v.addEventListener('playing',()=>{
      if(box!==liveBox)return;
      box.classList.add('in-motion');
      if(!sampleFrame&&!reduced.matches)animate();
    });
    if(once)v.addEventListener('ended',()=>{if(box===liveBox)endSample(true)},{once:true});
  }
  function maySample(){
    return touchGallery.matches && !listMode && !viewer.open && !visible && !document.hidden &&
      playing && !reduced.matches && !navigator.connection?.saveData;
  }
  function nearestPoster(){
    if(!maySample()||liveBox||container.ariaBusy==='true')return;
    const windowH=innerHeight;
    let nearest, distance=windowH*.32;
    for(const box of container.querySelectorAll('.project .poster')){
      const r=box.getBoundingClientRect();
      if(r.top<-.22*r.height||r.bottom-windowH>.22*r.height||r.width<100)continue;
      const delta=Math.abs(r.top+r.height/2-windowH*.49);
      if(delta<distance-.3){
        nearest=box;
        distance=delta;
      }
    }
    if(!nearest)return;
    const id=nearest.closest('.project').dataset.id;
    if(watched.has(id))return;
    watched.add(id);
    liveBox=nearest;
    observeSample(nearest,preview(nearest,id),true);
  }
  function onBrowse(){
    if(!touchGallery.matches)return;
    clearTimeout(sampleAt);
    if(liveBox){
      const r=liveBox.getBoundingClientRect();
      if(!maySample()||r.bottom<innerHeight*.19||r.top>innerHeight*.81)endSample();
    }
    if(maySample())sampleAt=setTimeout(nearestPoster,330);
  }
  window.addEventListener('scroll',onBrowse,{passive:true});
  window.addEventListener('resize',onBrowse,{passive:true});
  document.addEventListener('visibilitychange',onBrowse);
  touchGallery.addEventListener('change',()=>{endSample();onBrowse()});
  reduced.addEventListener('change',()=>{endSample();onBrowse()});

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
      frames[i].setAttribute('aria-label',t('watch')+' '+name+', '+duration(deck[i].seconds));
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
  const stock=$('.stock');
  stock.onclick=()=>openFilm(highlights,deck,stock);
  const size=()=>wall.offsetHeight/1.67;
  const stockPhoto=stock.querySelector('img');
  function loadStock(){
    stockPhoto.loading='eager';
    stockPhoto.decode().then(()=>{
      stock.hidden=false;
      schedulePaint();
    }).catch(()=>{stock.hidden=true});
  }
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
    loadStock();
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
  const home=width=>width<710?2.86:3.31;
  let windFrame=0;
  function glide(goal,ms=425){
    checkPace();
    if(lighter)ms=Math.min(ms,310);
    cancelAnimationFrame(windFrame);
    const from=shift,start=performance.now();
    function draw(now){
      const t=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/ms));
      shift=goal+(from-goal)*Math.pow(1-t,3.8);
      paint();
      windFrame=t<1?requestAnimationFrame(draw):0;
    }
    draw(start);
  }
  $('.feed').onclick=()=>glide(Math.round(shift)+1,530);
  function schedulePaint(){
    if(inView&&!painting&&wall.classList.contains('developed'))painting=requestAnimationFrame(paint);
  }
  let lastPrint=null;
  function paint(){
    painting=0;
    const w=wall.clientWidth,h=wall.clientHeight,card=size();
    if(!w||!h||!card)return;
    const compact=w<710;
    // Render only the part on screen and leave the browser idle at rest.
    const density=Math.min(lighter?1.5:2,window.devicePixelRatio || 1,(lighter?1540:2600)/w);
    const width=Math.round(w*density),height=Math.round(h*density);
    if(ribbon.width!==width||ribbon.height!==height){
      ribbon.width=width;
      ribbon.height=height;
    }
    const progress=(innerHeight*.5-wall.getBoundingClientRect().top-h*.5)/(innerHeight+h);
    if(!pull&&(!lighter||reduced.matches))follow=reduced.matches?0:Math.min(.5,Math.max(-.5,progress))*(compact?1.34:1.75);
    const offset=home(w)+(follow+shift);
    // Scroll events still arrive with the roll clamped against the viewport.
    // Avoid re-sampling a stationary strip or writing unchanged positions.
    if(lastPrint && lastPrint.w===w && lastPrint.h===h && lastPrint.width===width &&
       lastPrint.height===height && lastPrint.offset===offset && lastPrint.hidden===stock.hidden &&
       lastPrint.dragging===!!pull && lastPrint.card===card)return;
    lastPrint={w,h,width,height,offset,hidden:stock.hidden,dragging:!!pull,card};
    const middle=u=>.495+Math.sin((u-.04)*5.5)*(compact?.063:.095)+(.5-u)*(compact?.08:.123);
    const scale=u=>.92+.072*Math.cos((u-.38)*5.8);
    const unit=card*density;
    surface.clearRect(0,0,width,height);
    const n=roll.length;
    // The film leaves the physical slot. Project the roll to the tangent at
    // this point and leave the rest of the texture under its light trap.
    let slot=0;
    if(!stock.hidden){
      const margin=compact?w*.097:Math.min(w*.055,135);
      const u=Math.min(.395,(margin+card*.766)/w);
      slot=u*w;
      const side=card*scale(u)/.599;
      const slope=Math.atan((middle(u+.01)-middle(u-.01))*h/(w*.02));
      const y=middle(u)*h;
      const flex=pull&&dragged&&!reduced.matches?Math.max(-.048,Math.min(.048,(shift-pull.start)*.055)):0;
      const thickness=(side*.548).toFixed(2)+'px';
      if(stock.style.width!==thickness)stock.style.width=thickness;
      stock.style.transform='translate3d('+slot.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-96.9%,-55.29%) rotate('+(slope+flex).toFixed(4)+'rad)';
    }
    // On slow displays group pixels into narrow strips. The tangent at
    // each strip's centre keeps the perforations and faces on the same curve.
    const stride=Math.max(1,Math.round(density),Math.round(width/(lighter?158:1320)));
    const start=Math.max(0,Math.floor(slot*density-unit*.21));
    for(let x=start;x<width;){
      const pos=rotate((x-width*.5)/unit+offset+.5,n);
      const column=pos%1;
      const dx=Math.min(stride,Math.max(1,Math.ceil((1-column)*unit)));
      const u=(x+dx*.5)/width;
      const slab=scale(u)*unit;
      const top=middle(u)*height-slab*.5;
      const sw=Math.min(printWidth,(dx+.15)*printWidth/unit);
      const sx=Math.min(column*printWidth,printWidth-sw);
      if(stride>2){
        const slope=(Math.cos((u-.04)*5.5)*5.5*(compact?.063:.095)-(compact?.08:.123))*height/width;
        surface.setTransform(1,slope,0,1,x,top-slope*dx*.5);
        surface.drawImage(textures[Math.floor(pos)],sx,0,sw,printHeight,0,0,dx,slab);
      }else surface.drawImage(textures[Math.floor(pos)],sx,0,sw,printHeight,x,top,dx,slab);
      x+=dx;
    }
    if(stride>2)surface.resetTransform();
    if(!lighter){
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
    }
    exposures.forEach((a,i)=>{
      const x=w*.5+(rotate(i-offset+n*.5,n)-n*.5)*card;
      const u=x/w;
      const angle=Math.atan((middle(u+.01)-middle(u-.01))*h/(w*.02));
      const shown=x+card*.47>=slot&&x-card*.47<=w;
      a.style.transform='translate3d('+x+'px,'+h*middle(u)+'px,0) translate(-50%,-50%) rotate('+angle+'rad) scaleY('+(scale(u)/.92)+')';
      a.style.visibility=shown?'visible':'hidden';
      a.tabIndex=x>slot+8&&x<w?0:-1;
      a.style.pointerEvents=shown?'auto':'none';
    });
  }
  wall.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    if(!wall.classList.contains('developed')||e.target.closest('button'))return;
    const i=exposures.indexOf(e.target.closest('a'));
    const next=rotate(i+(e.key==='ArrowRight'?1:-1),exposures.length);
    e.preventDefault();
    cancelAnimationFrame(windFrame);
    shift=next-home(wall.clientWidth)-follow;
    paint();
    exposures[next].focus({preventScroll:true});
  });
  wall.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!wall.classList.contains('developed'))return;
    dragged=false;
    cancelAnimationFrame(windFrame);
    pull={id:e.pointerId,x:e.clientX,y:e.clientY,start:shift,stamp:e.timeStamp,last:e.clientX,speed:0};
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
    const elapsed=e.timeStamp-pull.stamp;
    if(elapsed>0){
      const instant=(pull.last-e.clientX)/elapsed;
      pull.speed=pull.speed*.5+instant*.5;
    }
    pull.stamp=e.timeStamp;pull.last=e.clientX;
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
    const momentum=e.timeStamp-pull.stamp>98?0:Math.min(.33,Math.max(-.33,pull.speed*86/size()));
    pull=null;
    wall.classList.remove('dragging');
    if(dragged&&e.type==='pointerup')glide(Math.round(shift+momentum));
    else schedulePaint();
  }
  window.addEventListener('pointerup',releasePrint);
  window.addEventListener('pointercancel',releasePrint);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView){develop(); schedulePaint();}
  },{rootMargin:'320px'}).observe(wall);
  new ResizeObserver(schedulePaint).observe(wall);
  window.addEventListener('scroll',()=>{if(!lighter&&!reduced.matches)schedulePaint();},{passive:true});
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
  // The head and shade are their own layers. Moving them does not require
  // laying out the sixteen thumbnail cells every time the clock advances.
  const playhead=$('#playhead'),trackShade=$('#track-shade');
  function moveHead(part){
    const value=Math.min(1,Math.max(0,part||0));
    playhead.style.transform='translate3d('+(value*100).toFixed(4)+'%,0,0)';
    trackShade.style.transform='scaleX('+(current.seconds<=12?value:1-value).toFixed(6)+')';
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
    moveHead(t/length);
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
  let trigger,flight,entrance;
  function projectionRect(node){
    if(!node?.isConnected)return null;
    const rect=node.getBoundingClientRect();
    if(rect.right<=0||rect.left>=innerWidth||rect.top>=innerHeight||rect.bottom<=0||rect.width<8||rect.height<8)return null;
    return rect;
  }
  function launchNode(origin){
    if(!origin)return null;
    return origin.querySelector('.triptych,.image,.chapter-pic')||origin.querySelector('.poster')||origin;
  }
  function photoFrom(node) {
    if(!node||reduced.matches)return;
    const from=projectionRect(node);
    if(!from)return;
    if(lighter)return {from};
    if(node.classList.contains('triptych')&&!node.querySelector('video.live')){
      // Preserve the full three-photo composition until it becomes one frame.
      const panes=[...node.querySelectorAll('.middle img,.wing img')];
      if(panes.length===3&&panes.every(p=>p.complete&&p.naturalWidth)){
        const image=document.createElement('canvas'),ctx=image.getContext('2d');
        if(!ctx)return;
        image.width=Math.min(1056,Math.round(from.width*devicePixelRatio));
        image.height=Math.round(image.width*from.height/from.width);
        ctx.fillStyle='#272623';ctx.fillRect(0,0,image.width,image.height);
        for(const [i,pane] of panes.entries()){
          const gap=Math.min(4,Math.round(image.width*.004));
          const width=(image.width-2*gap)/3, height=image.height;
          const w=pane.naturalWidth,h=pane.naturalHeight,k=Math.max(width/w,height/h);
          ctx.drawImage(pane,(w-width/k)/2,(h-height/k)/2,width/k,height/k,i*(width+gap),0,width,height);
        }
        image.setAttribute('aria-hidden','true');
        return {from,image,glass:null};
      }
    }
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
    return {from,image,glass:node.closest('#stage')?readGlass():null};
  }
  // Project a 2D image into the four actual corners of the curved monitor.
  // Interpolating the surface and its crop separately keeps people undistorted.
  const corners=[[0,0],[100,0],[100,100],[0,100]].map(([x,y])=>{
    const point=document.createElement('i');
    point.className='probe';
    point.setAttribute('aria-hidden','true');
    point.style.cssText='position:absolute;width:0;height:0;pointer-events:none;left:'+x+'%;top:'+y+'%';
    stage.append(point);
    return point;
  });
  const readGlass=()=>corners.map(p=>{
    const r=p.getBoundingClientRect();return [r.left,r.top];
  });
  const rectangle=r=>{
    const {left:x,top:y,width:w,height:h}=r;
    return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  };
  function projectPlane(pts,w,h){
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=pts;
    const a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3;
    const det=a*e-b*d;
    const g=(c*e-b*f)/det,k=(a*f-c*d)/det;
    return 'matrix3d('+[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1].join(',')+')';
  }
  function roundTube(amount){
    // Circle-based corners match the original glass to within a few pixels.
    // The projected plane is fixed in size throughout the transition.
    return (amount*20.55).toFixed(2)+'%';
  }
  function frameFlight(take,to,back,curved){
    const origin=curved?(take.glass||readGlass()):rectangle(back?to:take.from);
    const target=rectangle(back?take.from:to);
    const sequence=[],crop=[];
    const width=Math.max(1,target[1][0]-target[0][0]);
    const height=Math.max(1,target[2][1]-target[1][1]);
    const sourceRatio=take.image.width/take.image.height;
    const steps=curved?16:12;
    for(let i=0;i<=steps;i++){
      const t=i/steps,u=back?1-t:t;
      const quad=origin.map(([x,y],j)=>[x+(target[j][0]-x)*u,y+(target[j][1]-y)*u]);
      const w=Math.hypot(quad[1][0]-quad[0][0],quad[1][1]-quad[0][1]);
      const h=Math.hypot(quad[3][0]-quad[0][0],quad[3][1]-quad[0][1]);
      const ratio=w/h/sourceRatio;
      const transform=curved?projectPlane(quad,width,height):
        'translate3d('+quad[0][0]+'px,'+quad[0][1]+'px,0) scale('+(w/width)+','+(h/height)+')';
      sequence.push({transform,borderRadius:curved?roundTube(1-u):'0',
        opacity:Math.min(1,(1-t)*(back?4.7:6.4))});
      crop.push({transform:'scale('+Math.max(1,1/ratio)+','+Math.max(1,ratio)+')'});
    }
    // Keep the bevel and reflection in place as the picture leaves the tube.
    if(curved)stage.classList.add(back?'restoring':'projecting');
    const floating=document.createElement('div');
    floating.className='flight portal';
    floating.style.width=width+'px';
    floating.style.height=height+'px';
    take.image.className='';
    take.image.style.transformOrigin=take.image.style.objectPosition||'50% 50%';
    floating.append(take.image);
    const glare=curved?$('.reflection').cloneNode():null;
    if(glare)floating.append(glare);
    (back?document.body:viewer).append(floating);
    flight=floating;
    const ms=curved?(back?345:470):(back?295:390);
    const options={duration:ms,fill:'both',easing:back?'cubic-bezier(.28,.65,.26,1)':'cubic-bezier(.24,.62,.22,1)'};
    const anim=floating.animate(sequence,options);
    take.image.animate(crop,options);
    glare?.animate([{opacity:back?0:1},{opacity:back?1:0}],{duration:ms*.7,fill:'both'});
    if(!back){
      viewer.classList.add('expanding');
      entrance=$('.cinema').animate([{opacity:0},{opacity:0,offset:.36},{opacity:1}],{duration:ms*.78,fill:'backwards',easing:'ease-in'});
    }
    anim.onfinish=()=>{
      floating.remove();
      if(flight!==floating)return;
      viewer.classList.remove('expanding');
      stage.classList.remove('projecting','restoring');
      flight=null;
    };
  }
  // A phone can rotate between the first and last frame. Fall through
  // immediately to the responsive destination if the projection is stale.
  window.addEventListener('resize',()=>{if(flight)clearFlight()});
  reduced.addEventListener('change',()=>{if(reduced.matches)clearFlight()});
  function clearFlight(){
    entrance?.cancel();
    entrance=null;
    viewer.classList.remove('expanding');
    stage.classList.remove('projecting','restoring');
    if(!flight)return;
    flight.getAnimations().forEach(a=>a.cancel());
    flight.remove();
    flight=null;
  }
  function project(take,dest,back=false){
    clearFlight();
    if(!dest||reduced.matches)return;
    if(!take)return;
    const to=projectionRect(dest);
    if(!to)return;
    if(lighter){
      // One transform on the destination still starts at the selected picture.
      // No temporary canvas, perspective mesh, or readback on slow displays.
      if(back)return;
      const from=take.from;
      const x=from.left-to.left+(from.width-to.width)/2;
      const y=from.top-to.top+(from.height-to.height)/2;
      const scale=Math.max(.24,Math.min(.88,from.width/to.width,from.height/to.height));
      const transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
      entrance=video.animate([{opacity:.72,transform},{opacity:1,transform:'none'}],
        {duration:255,easing:'cubic-bezier(.22,.7,.25,1)'});
      return;
    }
    checkPace();
    frameFlight(take,to,back,!!(take.glass||dest.closest('#stage')));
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
    if(lighter||!tint||video.readyState<2||reduced.matches||navigator.connection?.saveData||document.hidden)return;
    const now=performance.now();
    if(now-lastGlow<171&&lastGlow>=0)return;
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
    if(video.duration)moveHead(video.currentTime/video.duration);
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
    if(playlist===deck&&trigger?.classList.contains('frame')){
      select(deck.indexOf(f));
      trigger=frames[focusIndex];
    }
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
    if(trigger?.classList.contains('frame')&&document.activeElement!==trigger)trigger.focus({preventScroll:true});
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
  if(!reduced.matches&&!location.hash){
    checkPace(true);
    for(const [i,letter] of $$('.nameplate>use').entries()){
      letter.animate([{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],
        {duration:485,delay:i*21,easing:'cubic-bezier(.16,.76,.32,1)',fill:'backwards'});
    }
    const strokes=[...$$('#ink-mask path')];
    const starts=[230,385,525,860];
    for(const [i,stroke] of strokes.entries()){
      stroke.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],
        {duration:[195,185,365,290][i],delay:starts[i],easing:'ease-in-out',fill:'backwards'});
    }
    $('.television').animate([
      {translate:'10% 12%',rotate:'7deg',opacity:0},
      {translate:'-1% -1%',rotate:'-.6deg',opacity:1,offset:.77},
      {translate:'0 0',rotate:'0deg',opacity:1}
    ],{duration:890,easing:'cubic-bezier(.16,.70,.2,1)'});
  }
})();
