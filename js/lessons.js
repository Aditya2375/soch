/* Soch lessons — four interactive computational-thinking challenges. */
const Lessons = (() => {
  const $ = (s, r=document) => r.querySelector(s);
  const esc = (s) => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function shell(skill, tagKey, titleKey, storyKey) {
    return `
      <div class="lesson-inner reveal">
        <span class="lesson-tag">${t(tagKey)}</span>
        <h2>${t(titleKey)}</h2>
        <div class="story">${t(storyKey)}</div>
        <div class="challenge" id="ch-${skill}"></div>
      </div>`;
  }
  function feedbackEl(host){ return host.querySelector('.feedback'); }
  function showFeedback(host, ok, msg){
    const f = feedbackEl(host);
    f.className = 'feedback show ' + (ok ? 'good' : 'bad');
    f.innerHTML = msg;
  }
  function done(skill){
    Engine.lessonDone(skill);
    toast(t('toast.lesson_done'));
    renderPillars(); renderMastery(); renderCert();
  }
  const btn = (cls, key, id) => `<button type="button" class="btn ${cls}" id="${id}">${t(key)}</button>`;

  /* ---------- Lesson 1: decomposition ---------- */
  function renderL1(host) {
    const real = ['l1.pool.1','l1.pool.2','l1.pool.3','l1.pool.4','l1.pool.5','l1.pool.6'];
    const noise = ['l1.noise.1','l1.noise.2'];
    const pool = [...real, ...noise].map((k,i)=>({k, real: i < real.length, ord: i}))
      .sort(() => 0.5 - Math.random());
    host.innerHTML = shell('decomposition','l1.tag','l1.title','l1.story');
    const ch = $('#ch-decomposition', host);
    ch.innerHTML = `
      <h3>${t('l1.c.t')}</h3><p class="c-sub">${t('l1.c.sub')}</p>
      <div class="tile-row" id="l1-pool"></div>
      <p class="c-sub" id="l1-hint" style="display:none">${t('l1.order_hint')}</p>
      <div class="seq-slots" id="l1-slots"></div>
      <div class="challenge-actions">${btn('btn-primary','check_order','l1-check')}${btn('btn-ghost','reset','l1-reset')}</div>
      <div class="feedback"></div>`;
    const poolEl = $('#l1-pool', ch), slotsEl = $('#l1-slots', ch), hint = $('#l1-hint', ch);
    let phase = 'pick', picked = [], order = [];
    function drawSlots() {
      slotsEl.innerHTML = real.map((_, i) =>
        `<div class="slot${order[i] !== undefined ? ' filled' : ''}"><span class="slot-n">${i+1}</span>${order[i] !== undefined ? esc(t(pool[order[i]].k)) : ''}</div>`).join('');
    }
    pool.forEach((it, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tile'; b.textContent = t(it.k);
      b.addEventListener('click', () => {
        if (phase === 'pick') {
          if (picked.includes(idx)) { picked = picked.filter(x => x !== idx); b.classList.remove('picked'); }
          else { picked.push(idx); b.classList.add('picked'); }
          if (picked.length >= real.length) { phase = 'order'; hint.style.display = 'block'; }
        } else {
          if (!picked.includes(idx) || order.includes(idx)) return;
          order.push(idx); b.disabled = true; b.classList.add('picked');
          drawSlots();
          if (order.length === real.length) $('#l1-check', ch).focus();
        }
      });
      poolEl.appendChild(b);
    });
    drawSlots();
    $('#l1-reset', ch).addEventListener('click', () => renderL1(host));
    $('#l1-check', ch).addEventListener('click', () => {
      const sel = picked.filter(i => pool[i].real).length === real.length && picked.length === real.length;
      if (!sel) { showFeedback(ch, false, t('l1.bad_pick')); return; }
      if (order.length !== real.length) { showFeedback(ch, false, t('l1.order_hint')); return; }
      const correctOrder = pool.map((p,i)=>i).filter(i=>pool[i].real).sort((a,b)=>pool[a].ord-pool[b].ord);
      const ok = order.every((v,i)=>v===correctOrder[i]);
      if (ok) { showFeedback(ch, true, t('l1.good')); done('decomposition'); }
      else showFeedback(ch, false, t('l1.bad_order'));
    });
  }

  /* ---------- Lesson 2: patterns ---------- */
  const ROUNDS = [
    { seq: ['🟥','🟦','🟥','🟦','🟥'], opts: ['🟦','🟥','🟨','🟩'], ans: 0 },
    { seq: ['•','• •','• • •','• • • •'], opts: ['• • • • •','• • •','• •','• • • • • •'], ans: 0 },
    { seq: ['↑','→','↓','←','↑'], opts: ['→','↓','↑','←'], ans: 0 }
  ];
  const SQ = {'🟥':'#D64545','🟦':'#1B5FB0','🟨':'#F2B705','🟩':'#2E9E5B'};
  const glyph = (g) => SQ[g] ? `<span class="sq" style="background:${SQ[g]}"></span>` : esc(g);
  function renderL2(host) {
    host.innerHTML = shell('patterns','l2.tag','l2.title','l2.story');
    const ch = $('#ch-patterns', host);
    let round = 0;
    function draw() {
      const r = ROUNDS[round];
      ch.innerHTML = `
        <h3>${t('l2.c.t')} <span class="quiz-count">${round+1} / ${ROUNDS.length}</span></h3>
        <p class="c-sub">${t('l2.c.sub')}</p>
        <div class="tile-row">${r.seq.map(s=>`<span class="tile" style="cursor:default" tabindex="-1">${glyph(s)}</span>`).join('')}
          <span class="tile ghost" tabindex="-1">?</span></div>
        <div class="tile-row" id="l2-opts"></div>
        <div class="feedback"></div>`;
      const opts = r.opts.map((o,i)=>({o, c: i===r.ans})).sort(() => 0.5 - Math.random());
      const row = $('#l2-opts', ch);
      opts.forEach(({o, c}) => {
        const b = document.createElement('button');
        b.type='button'; b.className='tile'; b.innerHTML = glyph(o); b.setAttribute('aria-label', SQ[o] ? ({'🟥':'red','🟦':'blue','🟨':'yellow','🟩':'green'})[o] : o); b.dataset.g = o;
        b.addEventListener('click', () => {
          if (c) {
            b.classList.add('correct');
            round++;
            if (round >= ROUNDS.length) { showFeedback(ch, true, t('l2.good')); done('patterns'); }
            else setTimeout(draw, 650);
          } else {
            b.classList.add('wrong'); b.disabled = true;
            showFeedback(ch, false, t('l2.bad'));
          }
        });
        row.appendChild(b);
      });
    }
    draw();
  }

  /* ---------- Lesson 3: abstraction ---------- */
  const L3_ITEMS = [
    { en:'Take MG Road straight, then right at the big banyan', hi:'MG रोड सीधे, फिर बड़े बरगद से right', key: true },
    { en:'The ride takes about 12 minutes', hi:'सफ़र करीब 12 मिनट का है', key: true },
    { en:'The last train leaves at 9:45 PM', hi:'आख़िरी ट्रेन रात 9:45 पर है', key: true },
    { en:'It leaves from platform 2', hi:'वह प्लेटफ़ॉर्म 2 से जाती है', key: true },
    { en:'A mango cart stands at the corner today', hi:'कोने पर आज आमों की ठेली लगी है', key: false },
    { en:'The cinema poster got a new coat of paint', hi:'सिनेमा पोस्टर पर नया पेंट चढ़ा है', key: false },
    { en:'Rafiq’s radio is playing old songs', hi:'रफ़ीक़ के रेडियो पर पुराने गाने चल रहे हैं', key: false },
    { en:'A dog sleeps under the bench at the stop', hi:'स्टॉप की बेंच के नीचे कुत्ता सो रहा है', key: false }
  ];
  function renderL3(host) {
    host.innerHTML = shell('abstraction','l3.tag','l3.title','l3.story');
    const ch = $('#ch-abstraction', host);
    ch.innerHTML = `
      <h3>${t('l3.c.t')}</h3><p class="c-sub">${t('l3.c.sub')}</p>
      <div class="tile-row" id="l3-items"></div>
      <div class="challenge-actions">${btn('btn-primary','check_order','l3-check')}${btn('btn-ghost','reset','l3-reset')}</div>
      <div class="feedback"></div>`;
    const lang = Engine.get().lang;
    const items = [...L3_ITEMS].sort(() => 0.5 - Math.random());
    const row = $('#l3-items', ch);
    items.forEach(it => {
      const b = document.createElement('button');
      b.type='button'; b.className='tile'; b.textContent = lang === 'hi' ? it.hi : it.en;
      b.addEventListener('click', () => b.classList.toggle('picked'));
      row.appendChild(b);
    });
    $('#l3-reset', ch).addEventListener('click', () => renderL3(host));
    $('#l3-check', ch).addEventListener('click', () => {
      const tiles = [...row.children];
      let allRight = true, any = false;
      tiles.forEach((b, i) => {
        const want = items[i].key, got = b.classList.contains('picked');
        if (got) any = true;
        b.classList.remove('correct','wrong');
        if (got && want) b.classList.add('correct');
        if (got && !want) { b.classList.add('wrong'); allRight = false; }
        if (!got && want) allRight = false;
      });
      if (allRight && any) { showFeedback(ch, true, t('l3.good')); done('abstraction'); }
      else showFeedback(ch, false, t('l3.bad'));
    });
  }

  /* ---------- Lesson 4: algorithms ---------- */
  const GRID = { rows: 3, cols: 5, home: [0,0], school: [2,4] };
  const ROADS = new Set(['0,0','0,1','0,2','0,3','0,4','1,0','1,4','2,0','2,1','2,2','2,3','2,4']);
  const MOVES = { R:[0,1], L:[0,-1], D:[1,0], U:[-1,0] };
  function renderL4(host) {
    host.innerHTML = shell('algorithms','l4.tag','l4.title','l4.story');
    const ch = $('#ch-algorithms', host);
    const lang = Engine.get().lang;
    const moveLabel = (m) => lang === 'hi' ? ({R:'दाएँ',L:'बाएँ',D:'नीचे',U:'ऊपर'})[m] : ({R:'Right',L:'Left',D:'Down',U:'Up'})[m];
    let route = ['R']; // one fixed pre-placed step
    let phase = 'build';

    function trace(steps){
      let [r,c] = GRID.home; const path = [[r,c]];
      for (const s of steps){
        const [dr,dc] = MOVES[s]; r += dr; c += dc;
        if (r < 0 || r >= GRID.rows || c < 0 || c >= GRID.cols || !ROADS.has(r+','+c)) return { ok:false, path };
        path.push([r,c]);
      }
      return { ok: path[path.length-1].join(',') === GRID.school.join(','), path };
    }
    function mapSVG(path){
      const cell = 64, w = GRID.cols*cell, h = GRID.rows*cell;
      let s = `<svg class="mini-svg" viewBox="0 0 ${w} ${h}" role="img">`;
      for (let r=0;r<GRID.rows;r++) for (let c=0;c<GRID.cols;c++){
        const road = ROADS.has(r+','+c);
        s += `<rect x="${c*cell+3}" y="${r*cell+3}" width="${cell-6}" height="${cell-6}" rx="10"
          fill="${road?'#fff':'#EDE3CB'}" stroke="${road?'#1B2A6B':'#C9BC9C'}" stroke-width="2"/>`;
      }
      if (path && path.length){
        s += `<polyline fill="none" stroke="#F2A007" stroke-width="5" stroke-linecap="round" points="${path.map(([r,c])=>`${c*cell+cell/2},${r*cell+cell/2}`).join(' ')}"/>`;
      }
      const [hr,hc] = GRID.home, [sr,sc] = GRID.school;
      s += `<circle cx="${hc*cell+cell/2}" cy="${hr*cell+cell/2}" r="11" fill="#1B2A6B"/>`;
      s += `<text x="${sc*cell+cell/2}" y="${sr*cell+cell/2+10}" font-size="26" text-anchor="middle"></text><path d="M${sc*cell+cell/2-8} ${sr*cell+cell/2+14} V${sr*cell+cell/2-14} L${sc*cell+cell/2+14} ${sr*cell+cell/2-7} L${sc*cell+cell/2-8} ${sr*cell+cell/2}" fill="#D64545" stroke="#1B2A6B" stroke-width="3" stroke-linejoin="round"/>`;
      return s + '</svg>';
    }
    function drawBuild(){
      ch.innerHTML = `
        <h3>${t('l4.c.t')}</h3><p class="c-sub">${t('l4.c.sub')}</p>
        <div class="tile-row" id="l4-cards"></div>
        <div class="seq-slots" id="l4-route"></div>
        <div class="challenge-actions">${btn('btn-primary','run','l4-run')}${btn('btn-ghost','reset','l4-reset')}</div>
        <div id="l4-map-live">${mapSVG(null)}</div>
        <div class="feedback"></div>`;
      const cards = $('#l4-cards', ch), routeEl = $('#l4-route', ch);
      ['R','L','D','U'].forEach(m => {
        const b = document.createElement('button');
        b.type='button'; b.className='tile'; b.textContent = moveLabel(m);
        b.addEventListener('click', () => { route.push(m); drawRoute(); });
        cards.appendChild(b);
      });
      function drawRoute(){
        routeEl.innerHTML = route.map((m,i)=>`<span class="slot filled"><span class="slot-n">${i+1}</span>${moveLabel(m)}${i===0?' •':''}</span>`).join('');
      }
      drawRoute();
      $('#l4-reset', ch).addEventListener('click', () => { route=['R']; drawRoute(); $('#l4-map-live',ch).innerHTML = mapSVG(null); feedbackEl(ch).className='feedback'; });
      $('#l4-run', ch).addEventListener('click', () => {
        const res = trace(route);
        $('#l4-map-live',ch).innerHTML = mapSVG(res.path);
        if (res.ok) { showFeedback(ch, true, t('l4.good')); phase='debug'; setTimeout(drawDebug, 1200); }
        else showFeedback(ch, false, t('l4.bad'));
      });
    }
    function drawDebug(){
      const buggy = ['R','R','D','R','R','D'];
      const wrongIdx = 2;
      ch.innerHTML = `
        <h3>${t('l4.d.t')}</h3><p class="c-sub">${t('l4.d.sub')}</p>
        ${mapSVG(trace(buggy.slice(0, wrongIdx+1)).path)}
        <div class="seq-slots" id="l4-bug"></div>
        <div class="feedback"></div>`;
      const row = $('#l4-bug', ch);
      buggy.forEach((m,i)=>{
        const b = document.createElement('button');
        b.type='button'; b.className='tile'; b.innerHTML = `<span class="slot-n">${i+1}</span> ${moveLabel(m)}`;
        b.addEventListener('click', () => {
          if (i === wrongIdx) {
            b.classList.add('correct');
            showFeedback(ch, true, t('l4.d.good')); done('algorithms');
          } else { b.classList.add('wrong'); b.disabled = true; showFeedback(ch, false, t('l4.d.bad')); }
        });
        row.appendChild(b);
      });
    }
    drawBuild();
  }

  return {
    renderAll(){
      renderL1(document.getElementById('lesson-decomposition'));
      renderL2(document.getElementById('lesson-patterns'));
      renderL3(document.getElementById('lesson-abstraction'));
      renderL4(document.getElementById('lesson-algorithms'));
      observeReveals();
    }
  };
})();
