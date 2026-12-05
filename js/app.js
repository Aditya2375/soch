/* Soch app shell — language, reveal-on-scroll, toast, certificate, PWA. */
(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  let lang = Engine.get().lang || 'en';
  window.t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  window.sochan = (html) => html; // marker: strings already escaped where needed

  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('.lang-opt').forEach(el => el.classList.toggle('active', el.dataset.lang === lang));
  }
  $('#lang-toggle').addEventListener('click', () => {
    lang = lang === 'en' ? 'hi' : 'en';
    Engine.setLang(lang);
    applyLang();
    Lessons.renderAll();
    Quiz.render();
    renderPillars(); renderMastery(); renderCert();
    toast(t('toast.lang'));
  });

  let toastTimer;
  window.toast = (msg) => {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  };

  /* rangoli hero petals */
  const petals = $('#rangoli-petals');
  if (petals) {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * 30) * Math.PI / 180;
      const x1 = 180 + 54 * Math.cos(a), y1 = 150 + 54 * Math.sin(a);
      const x2 = 180 + 118 * Math.cos(a), y2 = 150 + 118 * Math.sin(a);
      const fill = i % 2 ? '#D64541' : '#0E7C7B';
      s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#1B2A6B" stroke-width="2"/>`;
      s += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${i % 3 ? 7 : 10}" fill="${fill}" opacity="${i % 3 ? '.85' : '1'}"/>`;
    }
    petals.innerHTML = s;
  }

  /* pillar cards */
  window.renderPillars = function () {
    const grid = $('#pillar-grid');
    grid.innerHTML = Engine.SKILLS.map((s, i) => {
      const done = Engine.isLessonDone(s);
      return `<article class="pillar reveal${done ? ' done' : ''}">
        <div class="p-num">0${i + 1}</div>
        <h3>${t('pillar.' + (i + 1) + '.t')}</h3>
        <p>${t('pillar.' + (i + 1) + '.d')}</p>
        <a class="p-link" href="#lesson-${s}">${t('pillar.go')} →</a>
      </article>`;
    }).join('');
    observeReveals(grid);
  };

  /* mastery meters */
  window.renderMastery = function () {
    const panel = $('#mastery-panel');
    panel.innerHTML = Engine.SKILLS.map(s => {
      const p = Math.round(Engine.mastery(s) * 100);
      return `<div class="meter"><div class="m-name">${t('mastery.' + s)}</div>
        <div class="m-bar"><div class="m-fill" style="width:${p}%"></div></div>
        <div class="m-pct">${p}%</div></div>`;
    }).join('');
  };

  /* certificate */
  window.renderCert = function () {
    const area = $('#cert-area');
    if (!(Engine.allLessonsDone() && Engine.allMastered())) {
      area.innerHTML = `<div class="cert-locked"><p>${t('cert.locked')}</p></div>`;
      return;
    }
    area.innerHTML = `
      <div class="cert-form">
        <input id="cert-name" type="text" maxlength="40" placeholder="${t('cert.name')}" autocomplete="name">
        <button class="btn btn-primary" id="cert-make" type="button">${t('cert.make')}</button>
        <button class="btn btn-ghost" id="cert-save" type="button">${t('cert.save')}</button>
      </div>
      <canvas id="cert-canvas" width="1080" height="700"></canvas>`;
    const draw = () => drawCard($('#cert-name').value.trim());
    $('#cert-make').addEventListener('click', draw);
    $('#cert-name').addEventListener('input', draw);
    $('#cert-save').addEventListener('click', () => {
      const a = document.createElement('a');
      a.download = 'soch-pathfinder.png';
      a.href = $('#cert-canvas').toDataURL('image/png');
      a.click();
    });
    draw();
  };
  function drawCard(name) {
    const c = $('#cert-canvas'); if (!c) return;
    const x = c.getContext('2d');
    x.fillStyle = '#FBF6EC'; x.fillRect(0, 0, 1080, 700);
    x.strokeStyle = '#1B2A6B'; x.lineWidth = 10; x.strokeRect(28, 28, 1024, 644);
    x.lineWidth = 3; x.strokeRect(52, 52, 976, 596);
    for (let i = 0; i < 24; i++) {
      const a = i * 15 * Math.PI / 180;
      x.fillStyle = i % 2 ? '#F2A007' : '#D64541';
      x.beginPath(); x.arc(540 + 250 * Math.cos(a), 210 + 90 * Math.sin(a), 7, 0, 7); x.fill();
    }
    x.textAlign = 'center';
    x.fillStyle = '#D64541'; x.font = '700 30px sans-serif';
    x.fillText('S O C H · सोच', 540, 120);
    x.fillStyle = '#1B2A6B'; x.font = '800 58px sans-serif';
    x.fillText(t('cert.titleline'), 540, 210);
    x.font = '800 72px sans-serif'; x.fillStyle = '#1B2A6B';
    x.fillText(name || '—', 540, 350);
    x.strokeStyle = '#F2A007'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(240, 385); x.lineTo(840, 385); x.stroke();
    x.font = '400 30px sans-serif'; x.fillStyle = '#3A468A';
    wrapText(x, t('cert.bodyline'), 540, 460, 880, 42);
    x.font = '600 26px sans-serif'; x.fillStyle = '#1B2A6B';
    x.fillText(t('cert.date') + ': ' + new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day:'numeric', month:'long', year:'numeric' }), 540, 610);
  }
  function wrapText(x, text, cx, y, maxW, lh) {
    const words = text.split(' '); let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (x.measureText(test).width > maxW && line) { x.fillText(line, cx, y); line = w; y += lh; }
      else line = test;
    }
    if (line) x.fillText(line, cx, y);
  }

  /* reveal on scroll */
  let io;
  window.observeReveals = function (root=document) {
    if (!('IntersectionObserver' in window)) { $$('.reveal', root).forEach(el => el.classList.add('in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('.reveal', root).forEach(el => io.observe(el));
  };

  /* boot */
  applyLang();
  renderPillars();
  Lessons.renderAll();
  Quiz.render();
  renderMastery();
  renderCert();
  observeReveals();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => {
      if (!Engine.get().answered) toast(t('toast.offline'));
    }).catch(() => {});
  }
})();
