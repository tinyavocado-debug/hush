/* Hush: the sessions of the "What do you need?" cards, shared by the home page and the rooms (2026-12-03).
   The steps' names and breaths (ST, STEP_P), the words for each breath, a runner that plays a card's steps,
   each card's colours for a room's background, and the handoff when a visitor takes a card's session into a room.
   The cards themselves (which steps, their shares, lines and aftercare) stay in index.html; they travel with the handoff. */
(() => {
  'use strict';
  const Spa = window.Spa;
  const WORD_BREATHS = 4, FREE_WORD_BREATHS = 2;
  const ST = {
    steady: { w: 'Steady', c: '4 in · 6 out' },
    sigh: { w: 'Sigh', c: '2 in · 1 more · 6 out', how: ['In through your nose, then a little more. A long breath out through your mouth.'] },
    recovery: { w: 'Long out', c: '4 in · 8 out' }, hum: { w: 'Hum', c: '4 in · 8 hum', how: ['Lips closed. Hum as you breathe out.'] },
    balance: { w: 'Balance', c: '4 in · 4 out' }, body: { w: 'Fill', c: '6 in · 6 out' }, // was Body, belly · ribs · chest, until 2026-12-05 (Ingrid: no body-part cues)
    ocean: { w: 'Ocean', c: '5 in · 5 out' }, lift: { w: 'Lift', c: '6 in · 4 out' },
    slow: { w: 'Slow', c: '5 in · 8 out' }, pause: { w: 'Pause', c: '4 in · 2 hold · 4 out' }, box: { w: 'Box', c: '4 · 4 · 4 · 4' },
    lengthen: { w: 'Lengthen', c: '4 in · 6 to 8 out', how: ['Normal-sized breaths through your nose. Each breath out grows a little longer. Watch the light.',
      'When a worry pulls you away, notice it, and come back to the breath out.'] },
    free: { w: 'Free', c: 'your own pace' },
    heavy: { w: 'Heavy', c: '4 in · 6 out' }, count: { w: 'Count', c: 'ten to one' }, drift: { w: 'Let go', c: 'your own pace' }, // Sleepy
    low: { w: 'Even', c: '5 in · 5 out' }, // At ease: small breaths at 5 · 5 (was Low, belly · ribs, until 2026-12-05)
    rise: { w: 'Lift', c: '4 in · 3 out' }, // Lighter's last step since 2026-12-03: quicker than the old Lift (6 · 4), sitting up
    even: { w: 'Even', c: '5 in · 5 out' }, tally: { w: 'Count', c: 'one to ten' }, // Focused (2026-12-03)
  };
  const STEP_P = {
    steady: { t: [4, 0, 6, 0] }, sigh: { t: [3, 0, 6, 0], split: 2 / 3 }, recovery: { t: [4, 0, 8, 0] }, hum: { t: [4, 0, 8, 0], out: 'hum' },
    balance: { t: [4, 0, 4, 0] }, body: { t: [6, 0, 6, 0] }, ocean: { t: [5, 0, 5, 0] }, lift: { t: [6, 0, 4, 0] },
    slow: { t: [5, 0, 8, 0] }, pause: { t: [4, 2, 4, 0] }, box: { t: [4, 4, 4, 4] },
    lengthen: { t: [4, 0, 6, 0], grow: { to: 8, by: 0.5, every: 3 } }, // the breath out grows half a second every three breaths, up to 8
    free: { t: [4, 0, 7, 0], free: true }, // no counts: the scene keeps a slow rhythm while you breathe your own way
    low: { t: [5, 0, 5, 0] },
    rise: { t: [4, 0, 3, 0], inw: 'sit up tall', out: 'let go' }, // about 8.5 breaths a minute, the breath in a little longer
    // Sleepy (2026-12-03): `outs` gives each breath out its own word, going round; `count` counts the breaths out down to one;
    // `words` is how many breaths of a step show their words (one round here, then you carry on in your head).
    heavy: { t: [4, 0, 6, 0] }, // the body parts on each breath out (jaw loose, shoulders down…) were taken off the screen 2026-12-05 (Ingrid), and later that day out of the how line too
    count: { t: [4, 0, 8, 0], count: 10, words: 10 },
    even: { t: [5, 0, 5, 0] }, // Focused: Ocean's counts without the throat sound it never asked for
    tally: { t: [5, 0, 5, 0], count: 10, up: true, words: 3 }, // Focused: the first three breaths out are counted for you, then you count on in your head
    drift: { t: [4, 0, 8, 0], free: true, say: 'let go', grow: { to: 11, by: 0.5, every: 2 } }, // no counts; the scene's rhythm keeps slowing
  };
  const toPat = (id, t, d = {}, n = 0) => { const [a, b, c2, d2] = t.map((x) => x * 1000);
    return { id, n, inhale: a, holdIn: b, exhale: c2, holdOut: d2, cycle: a + b + c2 + d2, out: d.out || '', inw: d.inw || '', parts: d.parts || null, split: d.split || 0, free: !!d.free,
      outs: d.outs || null, count: d.count || 0, up: !!d.up, say: d.say || '' }; };
  const patternOf = (id, n = 0) => { const d = STEP_P[id]; let t = d.t;
    if (d.grow) { const g = d.grow; t = [t[0], t[1], Math.min(g.to, t[2] + g.by * Math.floor(n / g.every)), t[3]]; }
    return toPat(id, t, d, n); };
  const NUMS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const wordsOf = (id) => STEP_P[id].words || (STEP_P[id].free ? FREE_WORD_BREATHS : WORD_BREATHS);
  const wordFor = (b, P) => {
    if (P.free) return P.say || 'breathe your own way';
    if (b.stage === 'out' && P.outs) return P.outs[P.n % P.outs.length];
    if (b.stage === 'out' && P.count) return NUMS[P.up ? P.n % P.count : P.count - 1 - (P.n % P.count)];
    if (b.stage === 'in' && P.parts) return P.parts[Math.min(P.parts.length - 1, Math.floor(b.f * P.parts.length))];
    if (b.stage === 'in' && P.split) return b.f < P.split ? 'breathe in' : 'a little more';
    if (b.stage === 'out' && P.split) return 'breathe out or sigh'; // the Sigh step's breath out (2026-12-06, Ingrid: the info sheets talk about sighs)
    if (b.stage === 'in' && P.inw) return P.inw;
    if (b.stage === 'out') return P.out || 'breathe out';
    return b.stage === 'in' ? 'breathe in' : 'hold';
  };

  // A card's session, played breath by breath, as the home page plays it: an optional lead-in that slows towards the
  // first step, steps sharing the length (`share`, `least`), words for the first breaths of each step, and with `nudge`
  // the breath-out word back about once a minute. `at(into)` gives the breath at `into` ms after the opening stillness.
  function runner(spec) {
    const n = spec.steps.length, sum = spec.share ? spec.share.reduce((a, x) => a + x, 0) : n;
    const R = { spec, step: 0, bN: 0, bAll: 0, bStart: 0, cueAt: 0, cueBreath: -1, onStep: null,
      share: spec.share ? spec.share.map((x) => x / sum) : spec.steps.map(() => 1 / n), total: spec.minutes * 60000,
      wordsUntil: (spec.lead ? spec.lead.breaths : 0) + WORD_BREATHS };
    const inLead = (k) => !!spec.lead && k < spec.lead.breaths;
    const pattern = () => {
      if (inLead(R.bAll)) { const L = spec.lead, u = L.breaths > 1 ? R.bAll / (L.breaths - 1) : 1; return toPat('lead', L.from.map((x, q) => x + (L.to[q] - x) * u)); }
      return patternOf(spec.steps[R.step], R.bN);
    };
    const stepAt = (el) => { let acc = 0, k = 0; for (; k < R.share.length - 1; k++) { acc += R.share[k]; if (el < acc * R.total) break; } return k; };
    function next(el) {
      const wasLead = R.cur.id === 'lead';
      R.bStart += R.cur.cycle; R.bAll++; if (!wasLead) R.bN++;
      if (!inLead(R.bAll)) {
        const want = stepAt(el);
        if (want > R.step && R.bN >= ((spec.least || [])[R.step] || 0)) { R.step = want; R.bN = 0; R.wordsUntil = R.bAll + wordsOf(spec.steps[want]); R.onStep?.(want, true); }
        else if (wasLead) { R.wordsUntil = R.bAll + WORD_BREATHS; R.onStep?.(R.step, true); }
      }
      if (R.bAll < R.wordsUntil) R.cueAt = el;
      else if (spec.nudge && !STEP_P[spec.steps[R.step]].free && el - R.cueAt >= spec.nudge) { R.cueBreath = R.bAll; R.cueAt = el; }
      R.cur = pattern();
    }
    R.cur = pattern();
    R.at = (into) => { const el = into + Spa.SETTLE; while (into - R.bStart >= R.cur.cycle) next(el); const b = Spa.breathAt(into - R.bStart, R.cur); b.cycle = R.bAll; return b; };
    R.word = (b) => ((b.cycle < R.wordsUntil || (b.cycle === R.cueBreath && b.stage === 'out')) ? wordFor(b, R.cur) : '');
    R.stepOf = (k) => (k < 0 ? spec.lead : ST[spec.steps[k]]); // { w: name, c: counts }
    R.first = () => (spec.lead ? -1 : 0);
    return R;
  }

  // Each card's colours for a room's background: a glow (g1) fading through g2 to g3, and two light colours (rgb)
  // for the rooms that paint drifting light (Orbit's violet light, Pond's light under the water).
  const THEMES = {
    calm: { g1: '#2c5d8c', g2: '#15304e', g3: '#07111d', glow: [90, 150, 214], glow2: [70, 120, 200] },     // the sea
    ready: { g1: '#97582e', g2: '#3e2315', g3: '#110906', glow: [232, 150, 84], glow2: [196, 112, 64] },    // the desert at sunrise
    ease: { g1: '#52744a', g2: '#22331d', g3: '#0a1109', glow: [156, 204, 124], glow2: [214, 186, 120] },  // the valley of evergreens
    lighter: { g1: '#5a9446', g2: '#22402a', g3: '#09150c', glow: [172, 222, 124], glow2: [120, 186, 214] }, // a spring meadow
    sleepy: { g1: '#3a3888', g2: '#161a44', g3: '#060818', glow: [104, 92, 222], glow2: [80, 180, 170] },  // northern lights
    focused: { g1: '#4a7aa2', g2: '#1d3450', g3: '#08111b', glow: [156, 196, 232], glow2: [110, 156, 214] }, // a winter morning
  };

  // The handoff: the home page stores the card's session (with the chosen room, sound and length) and opens the room
  // with ?need=<id>. The room reads it back. Kept in localStorage so a reload of the room still has it.
  const KEY = 'hush-journey';
  function handoff(spec) { try { localStorage.setItem(KEY, JSON.stringify(spec)); return true; } catch { return false; } }
  function journey() {
    const id = new URLSearchParams(location.search).get('need'); if (!id) return null;
    let spec = null; try { spec = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable */ }
    if (!spec || spec.id !== id || !spec.steps) { console.warn(`Hush: no session found for "${id}"; showing the room as usual.`); return null; }
    if (!spec.steps.every((k) => STEP_P[k])) { console.warn('Hush: the session has a step this page does not know; showing the room as usual.', spec.steps); return null; }
    return spec;
  }
  // In a room opened from a card: the card's colours, set before the room draws.
  const spec = /\/(orbit|ember|pond)\//.test(location.pathname) ? journey() : null;
  const theme = spec ? THEMES[spec.id] || null : null;
  if (theme) {
    const r = document.documentElement.style; r.setProperty('--g1', theme.g1); r.setProperty('--g2', theme.g2); r.setProperty('--g3', theme.g3);
    document.documentElement.classList.add('journey', `need-${spec.id}`);
  }

  Spa.needs = { ST, STEP_P, toPat, patternOf, NUMS, wordsOf, wordFor, WORD_BREATHS, FREE_WORD_BREATHS, runner, THEMES, handoff, journey, spec, theme };
})();
