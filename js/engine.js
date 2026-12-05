/* Soch engine — on-device mastery tracking (Bayesian Knowledge Tracing) + safe storage.
   BKT: classic Corbett & Anderson model. pKnown updated per skill from answer outcomes.
   slip=0.10, guess=0.20, learn=0.15. Everything stays in localStorage on this device. */
const Engine = (() => {
  const KEY = 'soch.v1';
  const PARAMS = { slip: 0.10, guess: 0.20, learn: 0.15, mastery: 0.85 };
  const SKILLS = ['decomposition', 'patterns', 'abstraction', 'algorithms'];

  const blank = () => ({
    lang: 'en',
    lessonsDone: { decomposition:false, patterns:false, abstraction:false, algorithms:false },
    pKnown: { decomposition:0.25, patterns:0.25, abstraction:0.25, algorithms:0.25 },
    answered: 0
  });

  let state = blank();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = Object.assign(blank(), parsed);
        state.lessonsDone = Object.assign(blank().lessonsDone, parsed.lessonsDone || {});
        state.pKnown = Object.assign(blank().pKnown, parsed.pKnown || {});
      }
    }
  } catch (e) { state = blank(); }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: run in-memory */ }
  }
  function updateBKT(skill, correct) {
    const p = state.pKnown[skill];
    if (p === undefined) return;
    const num = correct ? p * (1 - PARAMS.slip) : p * PARAMS.slip;
    const den = correct ? num + (1 - p) * PARAMS.guess : num + (1 - p) * (1 - PARAMS.guess);
    const post = num / den;
    state.pKnown[skill] = Math.min(0.99, post + (1 - post) * PARAMS.learn);
    state.answered++;
    save();
  }
  return {
    SKILLS, PARAMS,
    get: () => state,
    setLang(l){ state.lang = l; save(); },
    lessonDone(skill){ state.lessonsDone[skill] = true; save(); },
    isLessonDone: (s) => !!state.lessonsDone[s],
    answer: (skill, correct) => updateBKT(skill, correct),
    mastery: (s) => state.pKnown[s],
    isMastered: (s) => state.pKnown[s] >= PARAMS.mastery,
    weakestSkill(){
      let best = null, bestP = Infinity;
      for (const s of SKILLS) if (state.pKnown[s] < bestP) { bestP = state.pKnown[s]; best = s; }
      return best;
    },
    allMastered: () => SKILLS.every(s => state.pKnown[s] >= PARAMS.mastery),
    allLessonsDone: () => SKILLS.every(s => state.lessonsDone[s]),
    reset(){ state = blank(); save(); }
  };
})();
