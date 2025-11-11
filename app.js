/* ============================================================================
   ETM COLOMBIA ACADEMY — APP (Refactor UX v2)
   - IA clara: Onboarding → Auth → Explorar → Detalles → Dashboard
   - Layout gris grafito con acentos neón
   - Solo login (sin registro). Usuario válido: danielvigueras@etmcolombia.com.co / 123456
   - Favoritos persistentes, progreso por capítulo (auto al terminar video) + manual, comentarios persistentes
   - Estados accesibles, filtros, vacíos, fixes de dropdown y navegación
============================================================================ */
'use strict';

/* ----------------------------- HELPERS ----------------------------- */
const $  = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const byId = id => document.getElementById(id);
const smoothTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
const escapeHTML = (s) => s.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#039;'}[m]));
const pref = (k) => `etm:${k}`;

/* ----------------------------- STORAGE KEYS ----------------------------- */
const K = {
  USER: pref('user'),
  FAVS: pref('favorites'),
  PROG: (cid) => pref(`progress:${cid}`),
  COMM: (cid, ch) => pref(`comments:${cid}:${ch}`)
};

/* ----------------------------- APP STATE ----------------------------- */
const APP = {
  user: null,
  views: ['view-onboarding','view-categories','view-auth','view-category-detail','view-course-detail','view-dashboard'],
  activeView: 'view-onboarding',
  activeCategory: null,
  activeCourse: null
};

/* ----------------------------- DATA ----------------------------- */
const DATA = {
  categorias: {
    tejido: { id:'tejido', title:'Tejido', desc:'Fundamentos y técnicas avanzadas: tensiones, materiales, patrones y calidad.',
      cursos: ['tejido-basico-pro','tejido-avanzado'] },
    bordado: { id:'bordado', title:'Bordado', desc:'Bastidores, estabilizadores y operación de bordadoras ETM.',
      cursos: ['bordadora-industrial'] },
    mantenimiento: { id:'mantenimiento', title:'Mantenimiento', desc:'Rutinas preventivas y correctivas para máxima disponibilidad.', cursos:[] },
    calibracion: { id:'calibracion', title:'Calibración', desc:'Ajustes finos y pruebas para desempeño consistente.',
      cursos: ['calibracion-pro'] },
    software: { id:'software', title:'Software', desc:'Digitalización, drivers, formatos y workflows.', cursos:[] },
    operacion: { id:'operacion', title:'Operación', desc:'Procedimientos estándar, checklists y seguridad.', cursos:[] }
  },
  courseMeta: {
    'tejido-basico-pro':    {title:'Tejido Básico Profesional',desc:'Seguridad, montaje, tensiones y primeros patrones.',level:'Básico',dur:'4h 25m',inst:'María González', levelKey:'basico'},
    'tejido-avanzado':      {title:'Tejido Avanzado ETM',desc:'Patrones complejos y optimización de tiempos.',level:'Intermedio',dur:'3h 10m',inst:'Laura Méndez', levelKey:'intermedio'},
    'bordadora-industrial': {title:'Bordadora Industrial desde Cero',desc:'Enhebrado, bastidores y estabilizadores.',level:'Básico',dur:'2h 45m',inst:'Carlos Ruiz', levelKey:'basico'},
    'calibracion-pro':      {title:'Calibración y Ajustes',desc:'Alineaciones, tensiones y pruebas.',level:'Avanzado',dur:'2h 20m',inst:'Diego Pérez', levelKey:'avanzado'}
  },
  courses: {
    'tejido-basico-pro': {
      meta: { title: 'Tejido Básico Profesional', desc:'Curso integral: seguridad, montaje, tensiones, materiales, patrones base y control de calidad.',
              level:'Básico', dur:'4h 25m', inst:'María González' },
      chapters: [
        { title:'Introducción al Tejido', poster:'https://cdn.pixabay.com/photo/2016/11/29/12/54/knitting-1868431_960_720.jpg',
          src:'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
          summary:'Mapa del curso: materiales, tensión, patrón y calidad. Arquitectura y checklist de arranque.',
          synthesis:['Densidad y costo','Componentes críticos','Parámetros base','Checklist','Registro'] },
        { title:'Preparación y Materiales', poster:'https://cdn.pixabay.com/photo/2016/10/13/09/06/sewing-1736672_1280.jpg',
          src:'https://archive.org/download/SampleVideo1280x7205mb/SampleVideo_1280x720_5mb.mp4',
          summary:'Selección por fibra, torsión y acabado. Tensiones y validación con pruebas.',
          synthesis:['Catálogo de fibras','Comparativas','Calibración fina','Registro de variables','Decisiones de hilo'] },
        { title:'Muestra Básica', poster:'https://cdn.pixabay.com/photo/2016/10/31/18/14/yarn-1787656_1280.jpg',
          src:'https://filesamples.com/samples/video/mp4/sample_640x360.mp4',
          summary:'Muestra reproducible. Lectura de defectos y origen.',
          synthesis:['Puntos de control','Bandas/saltos/nudos','Muestra patrón','Checklist QA','Métricas entre turnos'] },
        { title:'Errores Comunes', poster:'https://cdn.pixabay.com/photo/2017/03/27/14/56/thread-2176121_1280.jpg',
          src:'https://filesamples.com/samples/video/mp4/sample_960x400_ocean_with_audio.mp4',
          summary:'Diagnóstico de atascos, saltos, bucles y desalineaciones.',
          synthesis:['Mapa de fallos','Descarte por costo','Validación AB','Escalamiento a soporte','Prevención'] },
        { title:'Acabados y Cierre', poster:'https://cdn.pixabay.com/photo/2016/11/29/09/08/yarn-1868393_1280.jpg',
          src:'https://archive.org/download/720p_10s/720p_10s.mp4',
          summary:'Remate, limpieza y presentación. Documentación de salida.',
          synthesis:['Remates','Limpieza segura','Presentación y empaque','Indicadores','Retro a muestra patrón'] }
      ]
    },
    'tejido-avanzado': {
      meta: { title:'Tejido Avanzado ETM', desc:'Patrones complejos y optimización de tiempos.', level:'Intermedio', dur:'3h 10m', inst:'Laura Méndez' },
      chapters: new Array(5).fill(0).map((_,i)=>({ title:`Módulo ${i+1}`, poster:'https://picsum.photos/seed/tejido/1200/700',
        src:'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', summary:'Contenido avanzado.', synthesis:['—','—','—'] }))
    },
    'bordadora-industrial': {
      meta: { title:'Bordadora Industrial desde Cero', desc:'Enhebrado, bastidores, estabilizadores, tensión y operación segura.',
              level:'Básico', dur:'2h 45m', inst:'Carlos Ruiz' },
      chapters: new Array(5).fill(0).map((_,i)=>({ title:`Unidad ${i+1}`, poster:'https://picsum.photos/seed/bordado/1200/700',
        src:'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', summary:'Operación y control.', synthesis:['—','—','—'] }))
    },
    'calibracion-pro': {
      meta: { title:'Calibración y Ajustes', desc:'Alineaciones, tensiones y pruebas de calidad.',
              level:'Avanzado', dur:'2h 20m', inst:'Diego Pérez' },
      chapters: new Array(5).fill(0).map((_,i)=>({ title:`Capítulo ${i+1}`, poster:'https://picsum.photos/seed/calib/1200/700',
        src:'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', summary:'Procedimientos y QA.', synthesis:['—','—','—'] }))
    }
  }
};

/* ----------------------------- AUTH ----------------------------- */
const load = (k, d=null) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const del  = (k) => localStorage.removeItem(k);

function setUser(user){
  APP.user = user;
  if (user) save(K.USER, user); else del(K.USER);
  document.body.dataset.auth = user ? 'true' : 'false';
  updateHeaderAuthUI();
}

function updateHeaderAuthUI(){
  const user = APP.user;
  const userMenu = byId('user-menu');
  const navAuth  = byId('nav-auth');
  const fnameEl  = byId('user-firstname');

  if (user){
    userMenu?.classList.remove('hidden');
    if (fnameEl) fnameEl.textContent = user.name || 'Daniel';
    if (navAuth){
      navAuth.textContent = 'Salir';
      navAuth.setAttribute('data-logout','true');
      navAuth.removeAttribute('data-goto');
      navAuth.setAttribute('aria-expanded','false');
    }
  } else {
    userMenu?.classList.add('hidden');
    if (navAuth){
      navAuth.textContent = 'Ingresar';
      navAuth.removeAttribute('data-logout');
      navAuth.setAttribute('data-goto','view-auth');
      navAuth.setAttribute('aria-expanded','true');
    }
  }
}

/* ----------------------------- FAVORITOS ----------------------------- */
const getFavs = () => load(K.FAVS, []);
function toggleFav(courseId){
  const set = new Set(getFavs());
  set.has(courseId) ? set.delete(courseId) : set.add(courseId);
  save(K.FAVS, [...set]);
}

/* ----------------------------- PROGRESO ----------------------------- */
function getProg(courseId, len=5){
  const cur = load(K.PROG(courseId));
  if (cur && Array.isArray(cur.completed) && cur.completed.length === len) return cur;
  const val = { completed: new Array(len).fill(false) };
  save(K.PROG(courseId), val);
  return val;
}
function setCompleted(courseId, idx, value){
  const st = getProg(courseId);
  st.completed[idx] = !!value;
  save(K.PROG(courseId), st);
}
function pct(courseId){
  const st = load(K.PROG(courseId));
  if (!st) return 0;
  const total = st.completed.length || 1;
  const done = st.completed.filter(Boolean).length;
  return Math.round((done/total)*100);
}

/* ----------------------------- COMENTARIOS ----------------------------- */
const readComments = (courseId, chIdx) => load(K.COMM(courseId, chIdx), []);
const writeComments = (courseId, chIdx, arr) => save(K.COMM(courseId, chIdx), arr);

/* ----------------------------- NAV ----------------------------- */
function showView(id){
  APP.views.forEach(v => byId(v)?.classList.remove('active'));
  const el = byId(id); if (!el) return;
  const requiresAuth = el.hasAttribute('data-requires-auth');
  const authed = !!APP.user;
  if (requiresAuth && !authed) {
    byId('view-auth')?.classList.add('active');
    APP.activeView = 'view-auth';
    $$('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('data-goto') === 'view-auth'));
    smoothTop(); return;
  }
  el.classList.add('active');
  APP.activeView = id;
  $$('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('data-goto') === id));
  smoothTop();
}

// goto links
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-goto]');
  if (!a) return;
  const target = a.getAttribute('data-goto');
  const needAuth = a.hasAttribute('data-auth-required');
  if (needAuth && !APP.user) { e.preventDefault(); showView('view-auth'); return; }
  if (target) { e.preventDefault(); showView(target); }
});

// logout / dropdown
document.addEventListener('click', (e) => {
  const logoutBtn = e.target.closest('[data-logout], #btn-logout');
  if (logoutBtn){ e.preventDefault(); setUser(null); showView('view-auth'); }
  const btn = e.target.closest('#user-menu-btn');
  const dd  = byId('user-dropdown');
  if (btn){ e.preventDefault(); dd?.classList.toggle('hidden'); btn.setAttribute('aria-expanded', dd && !dd.classList.contains('hidden') ? 'true' : 'false'); }
  if (dd && !dd.contains(e.target) && !btn){ dd.classList.add('hidden'); byId('user-menu-btn')?.setAttribute('aria-expanded','false'); }
});
// ESC para cerrar dropdown
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape'){ byId('user-dropdown')?.classList.add('hidden'); byId('user-menu-btn')?.setAttribute('aria-expanded','false'); }
});

/* ----------------------------- ONBOARDING ----------------------------- */
byId('ob-skip')?.addEventListener('click', ()=> showView( APP.user ? 'view-categories' : 'view-auth'));

/* ----------------------------- LOGIN ----------------------------- */
byId('login-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = byId('login-email').value.trim().toLowerCase();
  const pass  = byId('login-pass').value.trim();
  const allowed = (email === 'danielvigueras@etmcolombia.com.co' && pass === '123456');
  const invalid = (!email || pass.length < 6 || !allowed);
  byId('login-pass').classList.toggle('is-invalid', invalid);
  const help = byId('login-help');
  if (invalid) { if (help) help.textContent = 'Credenciales no válidas.'; byId('login-pass').focus(); return; }
  const user = { name:'Daniel', email, company:'ETM Colombia', interests:['Tejido','Bordado'] };
  setUser(user);
  hydrateDashboard();
  buildExplore(true);
  showView('view-categories');
});

/* ----------------------------- EXPLORE ----------------------------- */
function cardHTML(id, meta){
  const fav = getFavs().includes(id);
  const progressValue = pct(id);
  const hasProg = progressValue > 0;
  const progressHtml = hasProg
    ? [
        '<div class="card-progress" aria-label="Progreso">',
        '  <div class="bar"><div class="fill" style="width:' + progressValue + '%"></div></div>',
        '  <span class="pct">' + progressValue + '%</span>',
        '</div>'
      ].join('')
    : '';

  return [
    '<article class="course-card" data-course="' + id + '" data-level="' + meta.levelKey + '">',
    '  <button class="fav-toggle" data-fav="' + id + '" aria-pressed="' + (fav ? 'true' : 'false') + '" title="' + (fav ? 'Quitar de favoritos' : 'Agregar a favoritos') + '" aria-label="Favorito">❤</button>',
    '  <div class="course-thumb">🎬</div>',
    '  <div class="course-body">',
    '    <h4>' + meta.title + '</h4>',
    '    <p class="muted">' + meta.desc + '</p>',
    '    <div class="course-meta">',
    '      <span class="pill">Nivel: ' + meta.level + '</span>',
    '      <span class="pill">Duración: ' + meta.dur + '</span>',
    '      <span class="pill">Instructor: ' + meta.inst + '</span>',
    '    </div>',
         progressHtml,
    '    <div style="margin-top:10px;">',
    '      <a class="btn small" href="#view-course-detail" data-open-course="' + id + '">Entrar</a>',
    '    </div>',
    '  </div>',
    '</article>'
  ].join('');
}

function buildExplore(fromLogin=false){
  const rec = byId('rec-grid'); rec.innerHTML = '';
  const ids = Object.keys(DATA.courseMeta);
  ids.forEach(id => rec.insertAdjacentHTML('beforeend', cardHTML(id, DATA.courseMeta[id])));
  applyFilter('all');
  if (fromLogin){ /* gentle scroll to content */ }
  buildCategories();
}
buildExplore();

function buildCategories(){
  const cg = byId('categories-grid'); cg.innerHTML = '';
  Object.values(DATA.categorias).forEach(cat=>{
    const el = document.createElement('article');
    el.className = 'category-card'; el.setAttribute('data-cat', cat.id);
    el.innerHTML = `
      <div class="category-thumb">🧩</div>
      <div class="category-content">
        <h3>${cat.title}</h3>
        <p>${cat.desc}</p>
      </div>`;
    el.addEventListener('click', () => {
      if (!APP.user) { showView('view-auth'); return; }
      openCategory(cat.id);
    });
    cg.appendChild(el);
  });
}

// search
const searchInput = byId('search');
const searchBtn   = byId('search-btn');
function runSearch(){
  const q = (searchInput?.value||'').trim().toLowerCase();
  const match = (txt) => txt.toLowerCase().includes(q);
  let visible = 0;
  $$('#rec-grid .course-card').forEach(card=>{
    if (!q){ card.style.display=''; visible++; return; }
    const t = $('.course-body h4',card)?.textContent || '';
    const d = $('.course-body .muted',card)?.textContent || '';
    const ok = (match(t)||match(d));
    card.style.display = ok ? '' : 'none';
    if (ok) visible++;
  });
  byId('rec-empty')?.classList.toggle('hidden', visible !== 0);
}
searchBtn?.addEventListener('click', runSearch);
searchInput?.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ e.preventDefault(); runSearch(); }});

// filter chips
document.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip[data-filter]');
  if (!chip) return;
  $$('.chip').forEach(c=>c.classList.remove('active'));
  chip.classList.add('active');
  applyFilter(chip.getAttribute('data-filter'));
});
function applyFilter(key){
  let visible = 0;
  $$('#rec-grid .course-card').forEach(card=>{
    const lvl = card.getAttribute('data-level');
    const ok = (key==='all' || lvl===key);
    card.style.display = ok ? '' : 'none';
    if (ok) visible++;
  });
  byId('rec-empty')?.classList.toggle('hidden', visible !== 0);
}

// Delegados: abrir curso / toggle fav
document.addEventListener('click', (e) => {
  const openBtn = e.target.closest('[data-open-course]');
  if (openBtn){
    e.preventDefault();
    if (!APP.user){ showView('view-auth'); return; }
    const id = openBtn.getAttribute('data-open-course');
    const catId = Object.values(DATA.categorias).find(c=>c.cursos.includes(id))?.id || 'tejido';
    openCourse(catId, id);
  }
  const favBtn = e.target.closest('[data-fav]');
  if (favBtn){
    const cId = favBtn.getAttribute('data-fav');
    toggleFav(cId);
    favBtn.setAttribute('aria-pressed', getFavs().includes(cId) ? 'true' : 'false');
    hydrateDashboard();
  }
});

/* ----------------------------- CATEGORY DETAIL ----------------------------- */
function openCategory(catId){
  const cat = DATA.categorias[catId]; if (!cat) return;
  APP.activeCategory = catId;
  byId('bc-category').textContent = cat.title;
  byId('cat-title').textContent   = cat.title;
  byId('cat-desc').textContent    = cat.desc;

  const list = byId('courses-list');
  list.innerHTML = '';
  (cat.cursos || []).forEach(id=>{
    const m = DATA.courseMeta[id]; if (!m) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = cardHTML(id, m);
    list.appendChild(wrapper.firstElementChild);
  });
  byId('cat-empty')?.classList.toggle('hidden', (cat.cursos || []).length !== 0);
  showView('view-category-detail');
}

/* ----------------------------- COURSE DETAIL ----------------------------- */
function openCourse(catId, courseId){
  const course = DATA.courses[courseId] || DATA.courses['tejido-basico-pro'];
  APP.activeCategory = catId;
  APP.activeCourse   = courseId;

  byId('course-title').textContent    = course.meta.title;
  byId('course-desc').textContent     = course.meta.desc;
  byId('course-level').textContent    = `Nivel · ${course.meta.level}`;
  byId('course-duration').textContent = `Duración · ${course.meta.dur}`;
  byId('course-instructor').textContent = `Instructor · ${course.meta.inst}`;

  const favBtn = byId('course-fav-btn');
  favBtn.setAttribute('aria-pressed', getFavs().includes(courseId) ? 'true' : 'false');
  favBtn.onclick = () => { toggleFav(courseId); favBtn.setAttribute('aria-pressed', getFavs().includes(courseId) ? 'true' : 'false'); hydrateDashboard(); };

  const prog = getProg(courseId, course.chapters.length);

  const clist = byId('chapters-list'); clist.innerHTML = '';
  course.chapters.forEach((ch, i)=>{
    const li = document.createElement('li');
    li.innerHTML = `<a href="#ch${i+1}">${i+1}. ${ch.title}</a>`;
    clist.appendChild(li);
  });

  const container = byId('chapters-container'); container.innerHTML = '';
  course.chapters.forEach((ch, i)=>{
    const n = i+1;
    const checked = prog.completed[i] ? 'checked' : '';
    const art = document.createElement('article');
    art.className = 'chapter-section';
    art.id = `ch${n}`; art.setAttribute('aria-labelledby', `ch${n}-title`);
    art.innerHTML = `
      <h3 id="ch${n}-title">${n}. ${ch.title}</h3>
      <div class="video-wrapper">
        <video poster="${ch.poster}" controls controlsList="nodownload noremoteplayback" disablePictureInPicture playsinline webkit-playsinline>
          <source src="${ch.src}" type="video/mp4" />
        </video>
        <div class="watermark">ETM Colombia · ${APP.user ? `${APP.user.email} · ${APP.user.name}` : 'demo'}</div>
      </div>

      <div class="chapter-controls">
        <label class="check">
          <input type="checkbox" data-completed="${i}" ${checked} />
          <span>Marcar como completado</span>
        </label>
      </div>

      <section class="chapter-summary">
        <h4>Resumen</h4>
        <p>${ch.summary}</p>
      </section>

      <section class="synthesis">
        <h4>Síntesis extensa</h4>
        <ol>${ch.synthesis.map(s=>`<li>${escapeHTML(s)}</li>`).join('')}</ol>
      </section>

      <section class="comments-section">
        <h4>Foro del capítulo</h4>
        <div class="comment-input">
          <textarea placeholder="Comparte dudas, tips o soluciones…" data-ta="${i}"></textarea>
          <button class="btn-send" type="button" data-send="${i}">Enviar</button>
        </div>
        <div class="comment-list" aria-live="polite" data-list="${i}"></div>
      </section>
    `;
    container.appendChild(art);

    // --- AUTO MARCAR PROGRESO AL TERMINAR VIDEO ---
    const video = $('video', art);
    if (video){
      video.addEventListener('ended', () => {
        setCompleted(courseId, i, true);
        // Actualiza checkbox visual
        const cb = art.querySelector(`input[type="checkbox"][data-completed="${i}"]`);
        if (cb) cb.checked = true;
        updateProgressUI(courseId);
        hydrateDashboard();
      });
    }
  });

  // Handlers
  container.addEventListener('change', (e)=>{
    const cb = e.target.closest('input[type="checkbox"][data-completed]'); if (!cb) return;
    const idx = Number(cb.getAttribute('data-completed'));
    setCompleted(courseId, idx, cb.checked);
    updateProgressUI(courseId);
    hydrateDashboard();
  });

  container.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-send]'); if (!btn) return;
    const i = Number(btn.getAttribute('data-send'));
    const ta = container.querySelector(`textarea[data-ta="${i}"]`);
    const list = container.querySelector(`[data-list="${i}"]`);
    const text = (ta.value||'').trim(); if (!text) { alert('Escribe tu comentario'); return; }
    const entry = { name: APP.user?.name || 'Anónimo', text, ts: Date.now() };
    const arr = readComments(courseId, i); arr.push(entry);
    writeComments(courseId, i, arr);
    ta.value = '';
    renderCommentsList(list, arr);
    updateProgressUI(courseId); // opcional
  });

  course.chapters.forEach((_,i)=>{
    const list = container.querySelector(`[data-list="${i}"]`);
    renderCommentsList(list, readComments(courseId, i));
  });

  updateProgressUI(courseId);
  markActiveChapterFromHash();
  window.addEventListener('hashchange', markActiveChapterFromHash);

  showView('view-course-detail');
  if (!location.hash || !/^#ch[1-9]\d*$/.test(location.hash)) {
    location.hash = '#ch1';
    markActiveChapterFromHash();
  }
}

function updateProgressUI(courseId){
  const value = pct(courseId);
  const fill = byId('progress-fill'); const txt  = byId('progress-percent');
  if (fill) fill.style.width = value + '%';
  if (txt)  txt.textContent = `${value}% completado`;
}

function renderCommentsList(container, arr){
  if (!container) return;
  container.innerHTML = '';
  arr.forEach(c=>{
    const div = document.createElement('div'); div.className = 'comment';
    const date = new Date(c.ts).toLocaleString();
    div.innerHTML = `<b>${escapeHTML(c.name)}</b> — <span class="muted">${date}</span><br><span>${escapeHTML(c.text)}</span>`;
    container.appendChild(div);
  });
}

function markActiveChapterFromHash(){
  const hash = location.hash || '#ch1';
  const links = $$('#chapters-list li');
  links.forEach(li=>li.classList.remove('active'));
  const idx = Number(hash.replace('#ch','')) - 1;
  if (idx >= 0) links[idx]?.classList.add('active');
}

/* ----------------------------- DASHBOARD ----------------------------- */
function hydrateDashboard(){
  const u = APP.user; 
  if (!u) return;

  byId('dash-name').textContent    = u.name || '—';
  byId('dash-email').textContent   = u.email || '—';
  byId('dash-company').textContent = u.company || '—';
  byId('dash-interests').innerHTML = (u.interests || []).map(i => `<label>${i}</label>`).join('');

  // ----- Favoritos -----
  const favGrid = byId('dash-favorites'); 
  favGrid.innerHTML = '';
  const favs = getFavs();

  if (!favs.length){
    favGrid.innerHTML = '<p class="muted">Aún no tienes favoritos.</p>';
  } else {
    favs.forEach(id => {
      const m = DATA.courseMeta[id]; 
      if (!m) return;
      const value = pct(id);
      const card = document.createElement('article');
      card.className = 'course-card';
      card.innerHTML = `
        <button class="fav-toggle" data-fav="${id}" aria-pressed="true" title="Quitar de favoritos">❤</button>
        <div class="course-thumb">🎬</div>
        <div class="course-body">
          <h4>${m.title}</h4>
          <p class="muted">${m.desc}</p>
          <div class="course-meta">
            <span class="pill">Nivel: ${m.level}</span>
            <span class="pill">Duración: ${m.dur}</span>
            <span class="pill">Instructor: ${m.inst}</span>
          </div>
          <div class="card-progress" aria-label="Progreso">
            <div class="bar"><div class="fill" style="width:${value}%"></div></div>
            <span class="pct">${value}%</span>
          </div>
          <div style="margin-top:10px;"><a class="btn small" href="#view-course-detail" data-open-course="${id}">Entrar</a></div>
        </div>`;
      favGrid.appendChild(card);
    });
  }

  // ----- Continuar -----
  const contGrid = byId('dash-continue'); 
  contGrid.innerHTML = '';
  const allIds = Object.keys(DATA.courseMeta);
  const withPct = allIds
    .map(id => ({ id, value: pct(id) }))
    .filter(x => x.value > 0)
    .sort((a,b) => b.value - a.value)
    .slice(0, 6);

  if (!withPct.length){
    contGrid.innerHTML = '<p class="muted">No hay cursos en progreso.</p>';
  } else {
    withPct.forEach(({id, value}) => {
      const m = DATA.courseMeta[id]; 
      if (!m) return;
      const card = document.createElement('article'); 
      card.className = 'course-card';
      card.innerHTML = `
        <div class="course-thumb">🎬</div>
        <div class="course-body">
          <h4>${m.title}</h4>
          <p class="muted">Progreso: ${value}%</p>
          <div class="course-meta">
            <span class="pill">Nivel: ${m.level}</span>
            <span class="pill">Duración: ${m.dur}</span>
          </div>
          <div class="card-progress" aria-label="Progreso">
            <div class="bar"><div class="fill" style="width:${value}%"></div></div>
            <span class="pct">${value}%</span>
          </div>
          <div style="margin-top:10px;"><a class="btn small" href="#view-course-detail" data-open-course="${id}">Continuar</a></div>
        </div>`;
      contGrid.appendChild(card);
    });
  }
}

/* ----------------------------- BOOT ----------------------------- */
(function boot(){
  setUser( load(K.USER, null) );
  if (APP.user){
    showView('view-categories');
    hydrateDashboard();
  } else {
    showView('view-onboarding');
  }
  // accesibilidad: enfocar el primer control en Auth
  if (APP.activeView === 'view-auth'){ byId('login-email')?.focus(); }
})();
