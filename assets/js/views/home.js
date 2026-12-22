// Home — the study dashboard: today's goal, what to do next, mastery at a glance.
(function (S) {
  const esc = S.esc;

  // Me3temed, the study owl
  const OWL = `<svg class="owl" viewBox="0 0 120 130" aria-hidden="true"><ellipse cx="60" cy="88" rx="30" ry="28" fill="#4a6741"/><ellipse cx="60" cy="92" rx="19" ry="20" fill="#f0e8c8"/><path d="M51 84 Q60 78 69 84 Q60 90 51 84Z" fill="#b8a060" opacity=".7"/><ellipse cx="30" cy="90" rx="10" ry="16" fill="#3a5332" transform="rotate(10 30 90)"/><ellipse cx="90" cy="90" rx="10" ry="16" fill="#3a5332" transform="rotate(-10 90 90)"/><circle cx="60" cy="55" r="30" fill="#4a6741"/><ellipse cx="60" cy="58" rx="23" ry="22" fill="#f0e8c8"/><circle cx="49" cy="54" r="11" fill="#1c1c2e"/><circle cx="49" cy="54" r="8.5" fill="#3a7a68"/><circle cx="49" cy="54" r="5" fill="#1c1c2e"/><circle cx="46.5" cy="51.5" r="2.2" fill="#fff"/><circle cx="71" cy="54" r="11" fill="#1c1c2e"/><circle cx="71" cy="54" r="8.5" fill="#3a7a68"/><circle cx="71" cy="54" r="5" fill="#1c1c2e"/><circle cx="68.5" cy="51.5" r="2.2" fill="#fff"/><path d="M56 63 Q60 69 64 63 Q62 67 60 68 Q58 67 56 63Z" fill="#c8a040"/><ellipse cx="44" cy="28" rx="7" ry="11" fill="#3a5332" transform="rotate(-20 44 28)"/><ellipse cx="76" cy="28" rx="7" ry="11" fill="#3a5332" transform="rotate(20 76 28)"/><polygon points="42,75 56,80 56,70" fill="#f0306a"/><polygon points="78,75 64,80 64,70" fill="#f0306a"/><circle cx="60" cy="75" r="5.5" fill="#c01050"/><path d="M50 113l-7 9M50 113v10M50 113l7 9M70 113l-7 9M70 113v10M70 113l7 9" stroke="#c8a040" stroke-width="3.5" stroke-linecap="round"/></svg>`;

  const tipText = (i) => MASCOT_TIPS[i].replace(/^[^\p{L}\d]+/u, '');
  const greeting = () => { const h = new Date().getHours(); return h < 11 ? 'おはよう' : h < 18 ? 'こんにちは' : 'こんばんは'; };

  // Mastery per area, shared with the progress page
  S.mastery = () => {
    const cards = S.store.cards.all();
    const ids = (deck) => S.decks[deck].cards({}).map((c) => c.id);
    const grammarTotal = GRAMMAR_SECTIONS.reduce((a, s) => a + s.items.length, 0);
    const listenTotal = LISTEN_CATEGORIES.reduce((a, c) => a + c.items.length, 0);
    return [
      { label: 'Kana', glyph: 'あ', route: 'review?deck=kana', done: S.store.cards.mastered(ids('kana'), cards), total: ids('kana').length, how: 'mastered in flashcards' },
      { label: 'Kanji', glyph: '漢', route: 'review?deck=kanji', done: S.store.cards.mastered(ids('kanji'), cards), total: KANJI.length, how: 'mastered in flashcards' },
      { label: 'Vocabulary', glyph: '語', route: 'review?deck=vocab', done: S.store.cards.mastered(ids('vocab'), cards), total: ids('vocab').length, how: 'mastered in flashcards' },
      { label: 'Grammar course', glyph: '学', route: 'course', done: S.course.doneCount(), total: GRAMMAR_COURSE.length, how: 'lessons completed' },
      { label: 'Grammar', glyph: '文', route: 'grammar', done: S.store.srs.count('grammar', 'known'), total: grammarTotal, how: 'marked “Know it”' },
      { label: 'Phrases', glyph: '話', route: 'phrases', done: S.store.srs.count('phrases', 'known'), total: SURVIVAL_PHRASES.length, how: 'marked “Know it”' },
      { label: 'Listening', glyph: '聴', route: 'listening', done: S.store.srs.count('listen', 'known'), total: listenTotal, how: 'marked “Know it”' },
    ];
  };

  function nextSteps(due) {
    const steps = [];
    if (due) steps.push({ glyph: '覚', title: `Review ${due} due card${due > 1 ? 's' : ''}`, sub: 'Spaced repetition keeps them in long-term memory', route: 'review' });
    const cm = S.course.nextModule();
    if (cm) steps.push({ glyph: '学', title: `Lesson ${cm.n}: ${cm.title}`, sub: `Grammar course, ${S.course.doneCount()} of ${GRAMMAR_COURSE.length} lessons done`, route: `course/${cm.id}` });
    const ai = S.aiPlanNext();
    if (ai) steps.push({ glyph: '計', title: ai.task.text, sub: `Your plan, ${ai.week.label}: ${ai.week.focus}`, route: ai.task.section !== 'none' ? ai.task.section : 'myplan' });
    const plan = S.store.plan.all();
    for (let w = 0; !ai && w < STUDY_PLAN.length && steps.length < 2; w++) {
      const t = STUDY_PLAN[w].tasks.findIndex((_, i) => !plan[`${w}-${i}`]);
      if (t >= 0) { steps.push({ glyph: '計', title: STUDY_PLAN[w].tasks[t], sub: `${STUDY_PLAN[w].week}: ${STUDY_PLAN[w].title}`, route: 'plan' }); break; }
    }
    const scores = S.store.scores.list();
    if (!scores.some((s) => /mock exam/i.test(s.type)) && scores.length >= 3) steps.push({ glyph: '試', title: 'Take your first mock exam', sub: 'See where you stand across grammar, kanji and vocab', route: 'exam' });
    else if (!scores.length) steps.push({ glyph: 'あ', title: 'Warm up with a kana quiz', sub: '20 quick questions — about two minutes', route: 'quiz?type=kana' });
    else steps.push({ glyph: '読', title: 'Read a short passage', sub: 'Comprehension practice with explanations', route: 'reading' });
    return steps.slice(0, 3);
  }

  S.view('home', {
    render(root) {
      const u = S.cloud.user;
      const name = u ? (u.displayName || u.email.split('@')[0]) : '';
      const st = S.store.streak();
      const goal = S.store.settings.get('dailyGoal');
      const today = S.store.activity.today();
      const due = S.dueCount();
      const scores = S.store.scores.list();
      const tipStart = Math.floor(Math.random() * MASCOT_TIPS.length);

      const steps = nextSteps(due);
      // A different kanji every day, the same one all day
      const k = KANJI[Math.floor(new Date(new Date().setHours(12, 0, 0, 0)).getTime() / 864e5) % KANJI.length];
      const kRead = (k.kun || k.on).split('・')[0];

      root.innerHTML = `
        <header class="page-head home-head">
          <div class="page-head-text">
            <p class="hello" lang="ja">${greeting()}${name ? `、${esc(name)}さん` : ''}</p>
            <h1>${st.studiedToday ? 'Nice work today. One more round?' : st.current ? `Study today to keep your ${st.current}-day streak.` : 'Learn Japanese, one square at a time.'}</h1>
            <div class="page-head-actions">
              <a class="btn primary lg" href="#/${steps[0].route}">${due ? `Review ${due} card${due > 1 ? 's' : ''}` : S.course.doneCount() ? 'Continue the course' : 'Start lesson 1'}</a>
              <a class="btn lg" href="#/myplan">${S.aiPlanNext() ? 'My study plan' : 'Build a study plan'}</a>
            </div>
            <dl class="tally">
              <div><dt>Today</dt><dd>${today}<small> of ${goal} items</small></dd></div>
              <div><dt>Streak</dt><dd>${st.current}<small> day${st.current === 1 ? '' : 's'}</small></dd></div>
              <div><dt>Cards due</dt><dd>${due}</dd></div>
            </dl>
          </div>
          <aside class="today-kanji" aria-label="Kanji of the day">
            <a class="sq today-sq" href="#/kanji/${esc(k.char)}" lang="ja" title="Open ${esc(k.char)}">${esc(k.char)}</a>
            <div class="today-strip"><span lang="ja">${esc(kRead)}</span></div>
            <p><b>${esc(k.meaning)}</b><span>Kanji of the day, ${esc(k.strokes)} strokes</span>${S.ui.speak(kRead.replace(/[()（）]/g, ''), { slow: false })}</p>
          </aside>
        </header>

        <div class="home-cols">
          <section>
            <h2 class="section-title">Up next</h2>
            <div class="next-list">${steps.map((x) => `<a class="next-item" href="#/${x.route}"><span class="sq" lang="ja">${x.glyph}</span><span><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></span>${S.icon('right')}</a>`).join('')}</div>
            <div class="tip-card">${OWL}<div><h3>Me3temed’s tip</h3><p data-tip>${esc(tipText(tipStart))}</p><button class="link" data-next-tip>Another tip</button></div></div>
          </section>
          <section>
            <div class="section-head"><h2 class="section-title">Your N5 so far</h2><a class="link" href="#/progress">See all progress</a></div>
            <ul class="bars">${S.mastery().map((m) => `<li title="${m.done} ${m.how}"><a href="#/${m.route}">${esc(m.label)}</a>${S.ui.bar(S.pct(m.done, m.total))}<b>${m.done}<small>/${m.total}</small></b></li>`).join('')}</ul>
            ${scores.length ? `<h3 class="mini-title">Latest results</h3><ul class="history">${scores.slice(0, 4).map((x) => `<li><span>${esc(x.type)}</span><small class="muted">${S.fmtDate(x.date)}</small><b>${x.score}<small>/${x.total}</small></b></li>`).join('')}</ul>` : ''}
          </section>
        </div>

        ${S.NAV.slice(1, 3).map((g) => `<section class="section-block" data-season="${g.group === 'Learn' ? 'spring' : 'summer'}">
          <h2 class="section-title">${esc(g.group)}</h2>
          <div class="tile-grid">${g.items.map((n) => `<a class="tile" href="#/${n.id}"><span class="sq" lang="ja">${n.glyph}</span><span><b>${esc(n.label)}</b><small>${esc(n.desc)}</small></span></a>`).join('')}</div>
        </section>`).join('')}`;

      let tip = tipStart;
      S.$('[data-next-tip]', root).addEventListener('click', () => { tip = (tip + 1) % MASCOT_TIPS.length; S.$('[data-tip]', root).textContent = tipText(tip); });
    },
  });
})(window.S);
