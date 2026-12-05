/* Soch quiz — adaptive practice. Picks the weakest skill, serves an unseen question. */
const Quiz = (() => {
  const $ = (s, r=document) => r.querySelector(s);
  const BANK = [
    { s:'decomposition', q:{en:'You must organise a school fair for 2,000 visitors. What is the best first move?',hi:'2,000 लोगों का स्कूल मेला करना है। सबसे पहला सही क़दम क्या है?'},
      opts:[{en:'Split it into food, games, tickets and safety, then split each again',hi:'इसे खाना, खेल, टिकट और सुरक्षा में बाँटो, फिर हर हिस्सा और तोड़ो',c:1},
            {en:'Start booking stalls and hope the rest works out',hi:'स्टॉल बुक करना शुरू करो, बाक़ी देखा जाएगा',c:0},
            {en:'Wait for someone to send a plan',hi:'किसी के प्लान भेजने का इंतज़ार करो',c:0},
            {en:'Cancel it — too big',hi:'रद्द कर दो — बहुत बड़ा है',c:0}]},
    { s:'decomposition', q:{en:'“Clean the house” keeps getting delayed. Why does decomposition help?',hi:'“घर साफ़ करना” बार-बार टल जाता है। तोड़ना क्यों मदद करता है?'},
      opts:[{en:'Small clear tasks are easier to start and assign',hi:'छोटे साफ़ काम शुरू करना और बाँटना आसान होता है',c:1},
            {en:'It makes the house smaller',hi:'इससे घर छोटा हो जाता है',c:0},
            {en:'It removes the need to clean',hi:'इससे सफ़ाई की ज़रूरत ख़त्म हो जाती है',c:0},
            {en:'It hides the mess',hi:'यह गंदगी छिपा देता है',c:0}]},
    { s:'decomposition', q:{en:'Which is the best decomposition of “cook dinner for 8”?',hi:'“8 लोगों का खाना बनाओ” को तोड़ने का सबसे अच्छा तरीका?'},
      opts:[{en:'Decide menu → check ingredients → buy what is missing → prep → cook → serve',hi:'मेनू तय → सामान देखो → जो कमी हो ख़रीदो → तैयारी → पकाओ → परोसो',c:1},
            {en:'Cook → panic → order food',hi:'पकाओ → घबराओ → खाना मँगाओ',c:0},
            {en:'Buy plates',hi:'प्लेटें ख़रीदो',c:0},
            {en:'Cook everything at the same time in one pot',hi:'सब कुछ एक ही बर्तन में एक साथ पकाओ',c:0}]},
    { s:'patterns', q:{en:'A bus arrives at 8:05, 8:20, 8:35, 8:50. When is the next one?',hi:'बस आती है 8:05, 8:20, 8:35, 8:50। अगली कब?'},
      opts:[{en:'9:05',hi:'9:05',c:1},{en:'9:00',hi:'9:00',c:0},{en:'8:55',hi:'8:55',c:0},{en:'No way to know',hi:'बताया नहीं जा सकता',c:0}]},
    { s:'patterns', q:{en:'Your shop sells 10, 14, 18, 22 cups of chai on four days. If the pattern holds, day five sells…',hi:'आपकी दुकान पर चाय बिकी 10, 14, 18, 22 कप। पैटर्न चला तो पाँचवें दिन?'},
      opts:[{en:'26',hi:'26',c:1},{en:'24',hi:'24',c:0},{en:'30',hi:'30',c:0},{en:'22 again',hi:'फिर 22',c:0}]},
    { s:'patterns', q:{en:'Why do farmers watch patterns in the monsoon?',hi:'किसान मानसून के पैटर्न क्यों देखते हैं?'},
      opts:[{en:'Patterns in past seasons help predict when to sow',hi:'पिछले मौसमों के पैटर्न से बुआई का समय अंदाज़ा होता है',c:1},
            {en:'It is just tradition, no reason',hi:'बस परंपरा है, कोई वजह नहीं',c:0},
            {en:'Rain is fully random',hi:'बारिश पूरी random है',c:0},
            {en:'Patterns change the rain itself',hi:'पैटर्न से बारिश बदल जाती है',c:0}]},
    { s:'abstraction', q:{en:'A map app shows only roads and turns, not every tree and shop. Why?',hi:'मैप-ऐप सिर्फ़ सड़कें और मोड़ दिखाता है, हर पेड़-दुकान नहीं। क्यों?'},
      opts:[{en:'Only those details change your route; the rest is noise',hi:'बस यही बातें रास्ता बदलती हैं; बाक़ी शोर है',c:1},
            {en:'Phones cannot draw trees',hi:'फ़ोन पेड़ नहीं बना सकते',c:0},
            {en:'Shops pay to stay hidden',hi:'दुकानें छिपने के पैसे देती हैं',c:0},
            {en:'It saves battery only',hi:'बस बैटरी बचती है',c:0}]},
    { s:'abstraction', q:{en:'Which detail matters for “when does the bus reach the station”?',hi:'“बस स्टेशन कब पहुँचेगी” के लिए कौन-सी बात ज़रूरी है?'},
      opts:[{en:'Its speed and the distance left',hi:'उसकी रफ़्तार और बची दूरी',c:1},
            {en:'The colour of the bus',hi:'बस का रंग',c:0},
            {en:'The driver’s favourite song',hi:'ड्राइवर का पसंदीदा गाना',c:0},
            {en:'The size of the windows',hi:'खिड़कियों का आकार',c:0}]},
    { s:'abstraction', q:{en:'A recipe says “fry onions till golden” but not the pan’s brand. That is…',hi:'रेसिपी कहती है “प्याज़ सुनहरा भुनो”, पर पैन का ब्रांड नहीं। यह है…'},
      opts:[{en:'Abstraction — only what changes the result is written',hi:'Abstraction — बस वही लिखा जो नतीजा बदलता है',c:1},
            {en:'A printing mistake',hi:'छपाई की गलती',c:0},
            {en:'A secret code',hi:'कोई गुप्त कोड',c:0},
            {en:'Bad writing',hi:'ख़राब लेखन',c:0}]},
    { s:'algorithms', q:{en:'“Add two spoons of sugar, stir ten times, taste, then decide” is closest to…',hi:'“दो चम्मच चीनी डालो, दस बार हिलाओ, चखो, फिर तय करो” — यह किसके करीब है?'},
      opts:[{en:'An algorithm — exact steps with a check',hi:'Algorithm — सटीक स्टेप और एक जाँच',c:1},
            {en:'A guess',hi:'एक अंदाज़ा',c:0},
            {en:'A shopping list',hi:'ख़रीद की सूची',c:0},
            {en:'A poem',hi:'एक कविता',c:0}]},
    { s:'algorithms', q:{en:'Your phone unlock steps work for you but fail for your friend. The algorithm is fine. What is most likely wrong?',hi:'आपके फ़ोन के अनलॉक स्टेप आपके लिए चलते हैं पर दोस्त के लिए नहीं। तरीका सही है। गलती कहाँ?'},
      opts:[{en:'A wrong input — it is their finger, not yours',hi:'गलत input — उंगली उनकी है, आपकी नहीं',c:1},
            {en:'The steps forgot themselves',hi:'स्टेप खुद भूल गए',c:0},
            {en:'Phones have moods',hi:'फ़ोन का मूड ख़राब है',c:0},
            {en:'Algorithms work only at night',hi:'Algorithm बस रात में चलते हैं',c:0}]},
    { s:'algorithms', q:{en:'One wrong step in a 40-step route makes the delivery fail. This shows…',hi:'40-स्टेप के रास्ते में एक गलत स्टेप से डिलीवरी फेल। इससे क्या सीखा?'},
      opts:[{en:'Every step matters; you find the wrong one by checking one at a time',hi:'हर स्टेप मायने रखता है; गलत स्टेप एक-एक कर जाँचने से मिलता है',c:1},
            {en:'Long routes are impossible',hi:'लंबे रास्ते नामुमकिन हैं',c:0},
            {en:'Steps 2 to 40 were useless',hi:'स्टेप 2 से 40 बेकार थे',c:0},
            {en:'Deliveries should be banned',hi:'डिलीवरी बैन होनी चाहिए',c:0}]}
  ];
  let asked = [];
  let current = null, picked = null;

  function render() {
    const card = $('#quiz-card');
    if (Engine.allMastered()) {
      card.innerHTML = `<p class="quiz-q">${t('quiz.done')}</p>`;
      renderMastery(); renderCert(); return;
    }
    if (!current) {
      card.innerHTML = `<p class="quiz-q">${t('quiz.prompt')}</p>
        <div class="challenge-actions"><button type="button" class="btn btn-primary" id="q-start">${t('quiz.start')}</button></div>`;
      $('#q-start', card).addEventListener('click', () => { next(); render(); });
      return;
    }
    const lang = Engine.get().lang;
    const opts = current.opts.map((o,i)=>({o,c:o.c})).sort(()=>0.5-Math.random());
    card.innerHTML = `
      <p class="quiz-skill">${t('mastery.' + current.s)}</p>
      <p class="quiz-q">${lang==='hi'?current.q.hi:current.q.en}</p>
      <div class="quiz-opts" id="q-opts"></div>
      <div class="quiz-foot">
        <span class="quiz-count">${t('mastery.'+current.s)}: ${Math.round(Engine.mastery(current.s)*100)}%</span>
        <button type="button" class="btn btn-primary" id="q-check" disabled>${t('quiz.check')}</button>
      </div>
      <div class="feedback"></div>`;
    const row = $('#q-opts', card);
    opts.forEach(({o,c}) => {
      const b = document.createElement('button');
      b.type='button'; b.className='tile'; b.textContent = lang==='hi'?o.hi:o.en;
      b.addEventListener('click', () => {
        [...row.children].forEach(x=>x.classList.remove('picked'));
        b.classList.add('picked'); picked = c;
        $('#q-check', card).disabled = false;
      });
      row.appendChild(b);
    });
    $('#q-check', card).addEventListener('click', () => {
      const ok = !!picked;
      Engine.answer(current.s, ok);
      [...row.children].forEach(b => b.disabled = true);
      const f = $('.feedback', card);
      f.className = 'feedback show ' + (ok?'good':'bad');
      f.textContent = ok ? t('quiz.correct') : t('quiz.wrong');
      renderMastery();
      const oldBtn = $('#q-check', card);
      const btnEl = oldBtn.cloneNode(false);
      btnEl.textContent = t('quiz.next'); btnEl.disabled = false;
      oldBtn.replaceWith(btnEl);
      btnEl.addEventListener('click', () => { current = null; next(); render(); });
      if (Engine.allMastered()) { setTimeout(()=>{ current=null; render(); }, 900); }
    });
  }
  function next() {
    const skill = Engine.weakestSkill();
    const unseen = BANK.map((q,i)=>({q,i})).filter(x => x.q.s === skill && !asked.includes(x.i));
    const pool = unseen.length ? unseen : BANK.map((q,i)=>({q,i})).filter(x => x.q.s === skill);
    const pickQ = pool[Math.floor(Math.random()*pool.length)];
    asked.push(pickQ.i);
    if (asked.length > BANK.length) asked = [pickQ.i];
    current = pickQ.q; picked = null;
  }
  return { render };
})();
