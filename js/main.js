// Good by Nature — interactions. Plain JavaScript, no libraries.
(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- laurels: one for finishing each activity, kept in this browser only ---------- */
  const ACTIVITIES = ['judge', 'dilemmas', 'quiz', 'facts'];
  const KEY = 'gbn-laurels';
  const laurels = (() => {
    let got = [];
    try { got = JSON.parse(localStorage.getItem(KEY) || '[]').filter((a) => ACTIVITIES.includes(a)); } catch (e) { got = []; }
    const link = $('#laurels');
    const label = $('#laurel-count');
    const nextTarget = () => ACTIVITIES.find((a) => !got.includes(a));
    const paint = (bump) => {
      if (!link) return;
      label.textContent = `${got.length} of ${ACTIVITIES.length} laurels`;
      link.classList.toggle('is-zero', got.length === 0);
      const next = nextTarget();
      link.setAttribute('href', next ? `#${next}` : '#top');
      link.setAttribute('aria-label', next
        ? `${got.length} of ${ACTIVITIES.length} laurels earned. Go to the next activity.`
        : `All ${ACTIVITIES.length} laurels earned.`);
      if (bump && !reduceMotion) { link.classList.remove('bump'); void link.offsetWidth; link.classList.add('bump'); }
    };
    paint(false);
    return {
      has: (id) => got.includes(id),
      earn(id) {
        if (got.includes(id)) return false;
        got.push(id);
        try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) { /* private mode: keep it for this visit */ }
        paint(true);
        return true;
      },
    };
  })();
  const earnedNote = (container, id) => {
    const isNew = laurels.earn(id);
    const old = $('.earned', container);
    if (old) old.remove();
    const p = document.createElement('p');
    p.className = 'earned';
    p.innerHTML = '<img src="img/px/laurel.png" width="24" height="24" alt="" class="px"><span></span>';
    p.querySelector('span').textContent = isNew ? 'You earned a laurel.' : 'Laurel already earned.';
    container.appendChild(p);
  };

  /* ---------- reveal sections once as they enter (content is never left hidden) ---------- */
  (() => {
    const targets = $$('[data-reveal]');
    if (!targets.length) return;
    const show = (el) => el.classList.add('is-in');
    if (!('IntersectionObserver' in window)) { targets.forEach(show); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    targets.forEach((el) => io.observe(el));
    // catch anything a fast jump skipped past (anchor links, long flicks), so nothing above the fold stays hidden
    let queued = false;
    const sweep = () => {
      queued = false;
      targets.forEach((el) => { if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < innerHeight) { show(el); io.unobserve(el); } });
    };
    window.addEventListener('scroll', () => { if (!queued) { queued = true; setTimeout(sweep, 120); } }, { passive: true });
    window.addEventListener('load', () => setTimeout(sweep, 2500));
  })();

  /* ---------- hero: slow crossfade between four living things ---------- */
  (() => {
    const stack = $('[data-crossfade]');
    if (!stack) return;
    const imgs = $$('img', stack);
    const nameEl = $('.hero-caption-name');
    const names = ['An oak', 'A wolf', 'A honeybee', 'People'];
    if (reduceMotion || imgs.length < 2) return;
    let i = 0;
    let timer = null;
    const step = () => {
      const next = (i + 1) % imgs.length;
      const nextImg = imgs[next];
      const go = () => {
        imgs[i].classList.remove('is-on');
        nextImg.classList.add('is-on');
        nameEl.style.opacity = '0';
        setTimeout(() => { nameEl.textContent = names[next]; nameEl.style.opacity = '1'; }, 400);
        i = next;
      };
      if (nextImg.complete) go(); else nextImg.addEventListener('load', go, { once: true });
    };
    const start = () => { if (!timer) timer = setInterval(step, 5600); };
    const stop = () => { clearInterval(timer); timer = null; };
    // the later pictures are lazy; ask for them now so the first change is ready
    imgs.forEach((img) => { img.loading = 'eager'; });
    start();
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  })();

  /* ---------- the big idea: one open stage at a time ---------- */
  (() => {
    const root = $('[data-stages]');
    if (!root) return;
    const stages = $$('.stage', root);
    stages.forEach((stage) => {
      const btn = $('.stage-btn', stage);
      btn.addEventListener('click', () => {
        if (stage.classList.contains('is-open')) return;
        stages.forEach((s) => {
          const open = s === stage;
          s.classList.toggle('is-open', open);
          $('.stage-btn', s).setAttribute('aria-expanded', String(open));
        });
      });
    });
  })();

  /* ---------- judge a living thing ---------- */
  (() => {
    const KINDS = {
      oak: {
        img: 'img/oak.jpg', w: 1600, h: 1064, alt: 'A huge old oak tree with autumn leaves', noun: 'an oak',
        traits: [
          { text: 'Its roots grow deep and spread wide.', good: true,
            why: 'Deep roots find water and hold the tree up in a storm. That is exactly what an oak needs.' },
          { text: 'It drops all its leaves every autumn.', good: true,
            why: 'Sounds like a problem, but it isn\'t. Many oaks lose their leaves to get through winter. Unusual-looking is not the same as defective.' },
          { text: 'Its roots are short and shallow.', good: false,
            why: 'An oak with weak roots can\'t reach water or stay standing. It is a poor oak, even if it looks fine from above. This is a classic example in natural goodness.' },
        ],
      },
      wolf: {
        img: 'img/wolf.jpg', w: 1600, h: 1064, alt: 'A grey wolf resting in the snow', noun: 'a wolf',
        traits: [
          { text: 'It hunts together with its pack.', good: true,
            why: 'Wolves catch big prey by working as a team. Doing its part in the hunt is part of being a good wolf.' },
          { text: 'It eats the kill but never helps with the hunt.', good: false,
            why: 'This is Philippa Foot\'s "free-riding" wolf. Wolves live by hunting together, so a wolf that only takes is falling short as a wolf.' },
          { text: 'It howls to find the rest of its pack.', good: true,
            why: 'Howling helps wolves find each other and keep the pack together across long distances. Good, for a wolf.' },
        ],
      },
      bee: {
        img: 'img/bee.jpg', w: 1600, h: 1218, alt: 'A honeybee walking across golden honeycomb', noun: 'a bee',
        traits: [
          { text: 'It dances to show other bees where the flowers are.', good: true,
            why: 'Honeybees really do this: the "waggle dance" tells the hive which way to fly and how far. A bee that does it is doing its job.' },
          { text: 'It has no sting.', good: false,
            why: 'Worker honeybees defend the hive with their stings. Peter Geach turned this into a famous line: "Men need virtues as bees need stings."' },
          { text: 'It stings an intruder and dies.', good: true,
            why: 'Surprising, but yes. A worker\'s barbed sting often gets stuck in skin like ours, and the bee dies. Hard on that bee, but it protects the hive, which is how honeybees live.' },
        ],
      },
      human: {
        img: 'img/school-of-athens.jpg', w: 1600, h: 898, alt: 'Raphael\'s fresco The School of Athens, full of people talking and thinking', noun: 'a human',
        traits: [
          { text: 'She keeps her promises, even when it\'s a pain.', good: true,
            why: 'Humans can only live together if we can trust each other. Foot used promise-keeping as one of her main examples: we need it the way wolves need the hunt.' },
          { text: 'He tells the truth only when it helps him.', good: false,
            why: 'People depend on what others tell them, about directions, danger, everything. Someone who lies whenever it suits them lacks something humans need: honesty.' },
          { text: 'They feel no fear at all, ever.', good: false,
            why: 'Courage isn\'t zero fear. Aristotle said someone who feared nothing would be a kind of madman. Fear warns us about real danger; courage is handling it well.' },
        ],
      },
    };
    const TOTAL = Object.values(KINDS).reduce((n, k) => n + k.traits.length, 0);

    const radios = $$('input[name="kind"]');
    if (!radios.length) return;
    const img = $('#judge-img');
    const traitEl = $('#judge-trait');
    const askEl = $('#judge-ask');
    const countEl = $('#judge-count');
    const fb = $('#judge-feedback');
    const verdictEl = $('#judge-verdict');
    const whyEl = $('#judge-why');
    const nextBtn = $('#judge-next');
    const goodBtn = $('#btn-good');
    const badBtn = $('#btn-bad');

    const progress = Object.fromEntries(Object.keys(KINDS).map((k) => [k, 0]));
    const answered = new Set();
    let kind = 'oak';

    const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    const render = () => {
      const k = KINDS[kind];
      const idx = progress[kind];
      const done = idx >= k.traits.length;
      countEl.textContent = `You've judged ${answered.size} of ${TOTAL} traits.`;
      fb.hidden = true;
      goodBtn.disabled = badBtn.disabled = done;
      goodBtn.textContent = `Good for ${k.noun}`;
      badBtn.textContent = 'Something\u2019s missing';
      if (done) {
        traitEl.textContent = `That's every trait for ${k.noun}.`;
        askEl.textContent = answered.size >= TOTAL
          ? 'You\u2019ve judged them all. Notice that you never needed your own opinion of wolves or bees, only facts about how each kind lives.'
          : 'Pick another living thing above to keep going.';
        const oldNote = $('.earned', askEl.parentElement);
        if (oldNote) oldNote.remove();
        if (answered.size >= TOTAL) earnedNote(askEl.parentElement, 'judge');
      } else {
        const staleNote = $('.earned', askEl.parentElement);
        if (staleNote) staleNote.remove();
        traitEl.textContent = k.traits[idx].text;
        askEl.textContent = `Is that good or bad, for ${k.noun}?`;
      }
    };

    const swapImage = () => {
      const k = KINDS[kind];
      if (img.getAttribute('src') === k.img) return;
      const set = () => { img.src = k.img; img.width = k.w; img.height = k.h; img.alt = k.alt; };
      if (reduceMotion) { set(); return; }
      img.classList.add('is-swapping');
      setTimeout(() => {
        set();
        const show = () => img.classList.remove('is-swapping');
        if (img.complete) show(); else img.addEventListener('load', show, { once: true });
      }, 300);
    };

    radios.forEach((r) => r.addEventListener('change', () => {
      if (!r.checked) return;
      kind = r.value;
      swapImage();
      render();
    }));

    const answer = (saysGood) => {
      const k = KINDS[kind];
      const t = k.traits[progress[kind]];
      if (!t) return;
      const right = saysGood === t.good;
      answered.add(`${kind}-${progress[kind]}`);
      verdictEl.textContent = right
        ? (t.good ? `Agreed: that's good for ${k.noun}.` : `Agreed: something's missing in this one.`)
        : (t.good ? `Actually, that's good for ${k.noun}.` : `Actually, that's a defect in ${k.noun}.`);
      whyEl.textContent = t.why;
      countEl.textContent = `You've judged ${answered.size} of ${TOTAL} traits.`;
      goodBtn.disabled = badBtn.disabled = true;
      progress[kind] += 1;
      nextBtn.textContent = progress[kind] >= k.traits.length ? 'Finish' : 'Next trait';
      fb.hidden = false;
      nextBtn.focus({ preventScroll: true });
    };

    goodBtn.addEventListener('click', () => answer(true));
    badBtn.addEventListener('click', () => answer(false));
    nextBtn.addEventListener('click', () => { render(); goodBtn.focus({ preventScroll: true }); });

    // the first picture is already in the HTML; prefetch the rest quietly
    Object.values(KINDS).forEach((k) => { const p = new Image(); p.src = k.img; });
    render();
  })();

  /* ---------- the middle way: dial ---------- */
  (() => {
    const V = {
      courage: {
        mean: 'Courage', little: 'Cowardice', much: 'Recklessness',
        texts: [
          'You won\u2019t speak up or stand by a friend, even when the risk is tiny.',
          'You back down a bit too fast when things get scary.',
          'You still feel fear, but you do the right thing anyway, like telling a teacher when someone is being bullied.',
          'You take risks that aren\u2019t worth it, just to look brave.',
          'You\u2019d jump off a roof for a dare. That isn\u2019t bravery; it\u2019s ignoring real danger.',
        ],
      },
      control: {
        mean: 'Self-control', little: 'Enjoying nothing', much: 'Self-indulgence',
        texts: [
          'You refuse cake, games and fun with friends. Aristotle thought this was rare, but still a fault.',
          'You feel guilty about enjoying anything.',
          'You enjoy food, games and your phone, and you can stop when it\u2019s time to stop.',
          'One more episode turns into four.',
          'Every night ends at 2 a.m. on a screen. Pleasure is running your life.',
        ],
      },
      generosity: {
        mean: 'Generosity', little: 'Stinginess', much: 'Wastefulness',
        texts: [
          'You never share, and you keep score of every favour.',
          'You give, but only when someone is watching.',
          'You give the right amount, to the right people, for the right reasons.',
          'You lend things you actually need.',
          'You spend all your birthday money on other people and have nothing left for what you need.',
        ],
      },
      truth: {
        mean: 'Truthfulness', little: 'Fake modesty', much: 'Boasting',
        texts: [
          'You got the top mark but tell everyone you did terribly.',
          'You play down things you\u2019re genuinely good at.',
          'You\u2019re honest about what you can and can\u2019t do.',
          'You round your score up a little when you retell it.',
          'You claim you\u2019re basically a pro at every game you\u2019ve played twice.',
        ],
      },
      wit: {
        mean: 'Wit', little: 'No sense of fun', much: 'Clowning',
        texts: [
          'You never laugh at a joke and think fun is a waste of time.',
          'You only relax when everything is finished.',
          'You\u2019re funny at the right moments, and you know when a joke would hurt.',
          'You can\u2019t let a serious moment stay serious.',
          'You\u2019ll make any joke for a laugh, even if it embarrasses someone.',
        ],
      },
      temper: {
        mean: 'Good temper', little: 'Not caring', much: 'Hot temper',
        texts: [
          'Someone treats your friend unfairly, and you feel nothing at all.',
          'You let things slide that you should call out.',
          'You get angry at the right things, as much as they deserve, and then calm down.',
          'You stay annoyed long after it matters.',
          'You lose it when someone takes the last chair.',
        ],
      },
      friendly: {
        mean: 'Friendliness', little: 'Quarrelsomeness', much: 'People-pleasing',
        texts: [
          'You argue with everything people say, just to be difficult.',
          'You\u2019re a bit prickly with people you don\u2019t know.',
          'You\u2019re pleasant to people, and you still disagree when it matters.',
          'You go along with things to avoid awkwardness.',
          'You agree with everyone about everything so they\u2019ll like you.',
        ],
      },
    };
    const LEVELS = ['Way too little', 'Too little', 'Just right', 'Too much', 'Way too much'];

    const input = $('#dial-input');
    if (!input) return;
    const dial = input.closest('.dial');
    const stateEl = $('#dial-state');
    const descEl = $('#dial-desc');
    const bubble = $('#dial-bubble');
    const items = $$('[data-virtue]');
    let virtue = 'courage';

    const update = () => {
      const v = Number(input.value);
      const level = Math.round(v / 25);
      const d = V[virtue];
      const name = level < 2 ? d.little : level > 2 ? d.much : d.mean;
      dial.style.setProperty('--v', String(v));
      stateEl.textContent = name;
      descEl.textContent = d.texts[level];
      bubble.textContent = LEVELS[level];
      input.setAttribute('aria-valuetext', `${LEVELS[level]}: ${name}`);
      input.setAttribute('aria-label', `How much ${d.mean.toLowerCase()}`);
    };
    input.addEventListener('input', update);
    items.forEach((btn) => btn.addEventListener('click', () => {
      virtue = btn.dataset.virtue;
      items.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      input.value = '50';
      update();
    }));
    update();
  })();


  /* ---------- what would a good human do? ---------- */
  (() => {
    const DILEMMAS = [
      {
        q: 'Someone in your group chat posts a mean meme about a classmate. Everyone is reacting with laughing faces.',
        choices: [
          { t: 'Send a laughing face too. You don\u2019t want to be the odd one out.', k: 'little',
            why: 'Going along to fit in is exactly the kind of fear courage is meant to handle. It\u2019s also not much of a friend to the classmate.' },
          { t: 'Message the group \u201cnot cool\u201d, then check the classmate is okay.', k: 'mean',
            why: 'You felt the pressure and acted well anyway. That\u2019s courage and friendliness working together.' },
          { t: 'Screenshot everything and post it publicly to get them all in trouble.', k: 'much',
            why: 'Wanting to fix it is good, but blasting everyone in public is about anger, not fairness. And the classmate gets dragged into it again.' },
        ],
      },
      {
        q: 'Your best friend sends you a song they made and asks what you honestly think. It\u2019s\u2026 not great.',
        choices: [
          { t: '\u201cIt\u2019s amazing, honestly the best thing I\u2019ve heard all year!\u201d', k: 'much',
            why: 'Aristotle warned about people who praise everything just to keep others happy. It feels kind, but it doesn\u2019t help your friend get better.' },
          { t: '\u201cHonestly? It\u2019s bad.\u201d Then you change the subject.', k: 'little',
            why: 'True, but careless. Being a friend means being honest in a way that is actually for them.' },
          { t: 'Tell them what works, and one thing that would make it better.', k: 'mean',
            why: 'Honest and kind at once. That\u2019s what Aristotle\u2019s friendliness looks like: you still disagree when it matters.' },
        ],
      },
      {
        q: 'There\u2019s a big test tomorrow. Your friends invite you to an all-night gaming session.',
        choices: [
          { t: 'Game all night. You\u2019ll wing the test.', k: 'much',
            why: 'The fun is real, but it\u2019s running you. That\u2019s the self-indulgent end.' },
          { t: 'Refuse everything, study until 3 a.m. and skip dinner.', k: 'little',
            why: 'Refusing every pleasure and wrecking your sleep isn\u2019t self-control. Aristotle thought people who enjoy nothing are rare, but still missing something.' },
          { t: 'Study first, play for an hour, then get some sleep.', k: 'mean',
            why: 'You enjoy it and you stay in charge. That\u2019s self-control: not zero fun, the right amount.' },
        ],
      },
      {
        q: 'Someone pushes in front of you in the lunch line.',
        choices: [
          { t: 'Say nothing, then stay annoyed about it all afternoon.', k: 'little',
            why: 'Some things deserve a reaction. Aristotle said people who never get angry at what they should are thought to be fools.' },
          { t: 'Shove them out of the line.', k: 'much',
            why: 'Right to be annoyed, wrong amount and wrong way. That\u2019s a hot temper.' },
          { t: 'Say calmly, \u201cHey, the line starts back there.\u201d', k: 'mean',
            why: 'Angry at the right thing, as much as it deserves, and then it\u2019s over. That\u2019s good temper.' },
        ],
      },
      {
        q: 'A new student is sitting alone at lunch on their first day.',
        choices: [
          { t: 'Ignore it. It\u2019s not your job.', k: 'little',
            why: 'Nobody is forcing you, but a small risk for a big kindness is usually worth it. Humans are social animals: we need each other.' },
          { t: 'Go over and ask if they want to sit with you and your friends.', k: 'mean',
            why: 'Kind, simple, and about them, not you. That\u2019s friendliness with a bit of courage.' },
          { t: 'Announce to the whole cafeteria that nobody should be left out, then lead them to your table.', k: 'much',
            why: 'Good intention, but it puts them on the spot and makes the moment about you. The right way matters as much as the right action.' },
        ],
      },
    ];
    const TAGS = { little: 'Too little', mean: 'Just right', much: 'Too much' };

    const card = $('[data-dilemma]');
    if (!card) return;
    const stepEl = $('#dil-step');
    const qEl = $('#dil-q');
    const box = $('#dil-choices');
    const result = $('#dil-result');
    const verdictEl = $('#dil-verdict');
    const whyEl = $('#dil-why');
    const nextBtn = $('#dil-next');
    const scoreEl = $('#dil-score');
    let i = 0;
    let found = 0;

    const show = () => {
      const d = DILEMMAS[i];
      stepEl.textContent = `Situation ${i + 1} of ${DILEMMAS.length}`;
      qEl.textContent = d.q;
      result.hidden = true;
      const old = $('.earned', card); if (old) old.remove();
      box.replaceChildren(...d.choices.map((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'choice';
        b.innerHTML = '<span class="choice-text"></span><span class="choice-tag" hidden></span>';
        b.querySelector('.choice-text').textContent = c.t;
        b.querySelector('.choice-tag').textContent = TAGS[c.k];
        b.addEventListener('click', () => pick(c, b));
        return b;
      }));
    };

    const pick = (c, btn) => {
      const d = DILEMMAS[i];
      $$('.choice', box).forEach((b, n) => {
        const kind = d.choices[n].k;
        b.disabled = true;
        b.classList.add(kind === 'mean' ? 'is-mean' : 'is-off');
        $('.choice-tag', b).hidden = false;
      });
      btn.classList.add('is-picked');
      btn.setAttribute('aria-label', `${btn.textContent}. Your pick.`);
      if (c.k === 'mean') found += 1;
      scoreEl.textContent = `Middle way found: ${found} of ${DILEMMAS.length}`;
      verdictEl.textContent = c.k === 'mean' ? 'Just right.' : `${TAGS[c.k]}.`;
      whyEl.textContent = c.why;
      const last = i === DILEMMAS.length - 1;
      nextBtn.textContent = last ? 'See how you did' : 'Next situation';
      result.hidden = false;
      nextBtn.focus({ preventScroll: true });
    };

    const finish = () => {
      stepEl.textContent = 'All five done';
      qEl.textContent = `You found the middle way in ${found} of ${DILEMMAS.length}.`;
      box.replaceChildren();
      verdictEl.textContent = 'Notice something?';
      whyEl.textContent = 'The right answer was never just "the opposite of the bad choice". It depended on the situation each time. Working that out is what Aristotle called practical wisdom.';
      nextBtn.textContent = 'Start again';
      result.hidden = false;
      earnedNote(card, 'dilemmas');
    };

    nextBtn.addEventListener('click', () => {
      const go = () => {
        if (i === -1) { i = 0; found = 0; scoreEl.textContent = `Middle way found: 0 of ${DILEMMAS.length}`; show(); }
        else if (i < DILEMMAS.length - 1) { i += 1; show(); }
        else { i = -1; finish(); }
        const first = $('.choice', box);
        (first || nextBtn).focus({ preventScroll: true });
      };
      if (reduceMotion) { go(); return; }
      card.classList.add('is-leaving');
      setTimeout(() => { go(); card.classList.remove('is-leaving'); }, 250);
    });
    show();
  })();

  /* ---------- which virtue is your strength? ---------- */
  (() => {
    const VIRTUES = {
      courage: { name: 'Courage', greek: 'andreia', img: 'img/helmet.jpg', w: 1312, h: 1600, alt: 'A bronze Corinthian helmet', field: 'var(--accent)',
        text: 'You face hard things instead of running from them. Remember the middle way: courage still listens to fear, it just doesn\u2019t obey it.' },
      wisdom: { name: 'Practical wisdom', greek: 'phron\u0113sis', img: 'img/owl-coin.jpg', w: 1000, h: 1280, alt: 'An Athenian silver coin stamped with an owl', field: 'var(--ink)',
        text: 'You\u2019re good at working out what to actually do. Aristotle thought this one holds all the others together: without it, courage turns reckless and kindness turns clumsy.' },
      control: { name: 'Self-control', greek: 's\u014dphrosyn\u0113', img: 'img/kylix.jpg', w: 1600, h: 1600, alt: 'A painted Greek drinking cup', field: 'var(--surface)',
        text: 'You can enjoy things without letting them run you. In a world built to grab your attention, that\u2019s rare.' },
      generosity: { name: 'Generosity', greek: 'eleutheriot\u0113s', img: 'img/amphora.jpg', w: 1200, h: 1600, alt: 'A Greek amphora, a jar for storing oil or wine', field: 'var(--t5)',
        text: 'You give: time, help, stuff. Aristotle\u2019s version is giving the right amount to the right people, so keep enough for yourself too.' },
      friendship: { name: 'Friendship', greek: 'philia', img: 'img/stele.jpg', w: 1067, h: 1600, alt: 'A stone carving of two men shaking hands', field: 'var(--accent)',
        text: 'People matter to you. Aristotle wrote that nobody would choose to live without friends, even if they had every other good thing.' },
    };
    const QUESTIONS = [
      { q: 'Your group project is falling apart. What do you do?', o: [
        ['courage', 'Offer to present the part nobody wants to.'],
        ['wisdom', 'Make a plan and split up the jobs.'],
        ['control', 'Put your phone away and do your own part properly.'],
        ['generosity', 'Help whoever is furthest behind.'],
        ['friendship', 'Keep everyone\u2019s spirits up so nobody quits.'] ] },
      { q: 'It\u2019s a free Saturday. What sounds best?', o: [
        ['friendship', 'Hanging out with my favourite people.'],
        ['courage', 'Trying something I\u2019ve never done before.'],
        ['generosity', 'Helping out at home or volunteering.'],
        ['control', 'Getting my stuff done first, then properly relaxing.'],
        ['wisdom', 'Planning the day so I fit in everything I want.'] ] },
      { q: 'A friend is going through something hard. You\u2026', o: [
        ['wisdom', 'Help them think through what to do next.'],
        ['friendship', 'Listen for as long as they want to talk.'],
        ['courage', 'Stand up for them if anyone gives them a hard time.'],
        ['control', 'Stay calm for them, even if you\u2019re upset too.'],
        ['generosity', 'Give them your time, your snacks, whatever helps.'] ] },
      { q: 'Which compliment would mean the most?', o: [
        ['generosity', '\u201cYou\u2019re so generous.\u201d'],
        ['wisdom', '\u201cYou always know what to do.\u201d'],
        ['friendship', '\u201cYou\u2019re a really good friend.\u201d'],
        ['courage', '\u201cYou\u2019re really brave.\u201d'],
        ['control', '\u201cYou\u2019ve got serious willpower.\u201d'] ] },
      { q: 'Pick a job in ancient Athens.', o: [
        ['control', 'Runner in training for the Olympic Games.'],
        ['generosity', 'Host of the city\u2019s biggest festival feast.'],
        ['courage', 'Rower on a warship.'],
        ['friendship', 'Singer in a theatre chorus.'],
        ['wisdom', 'Adviser to the city\u2019s leaders.'] ] },
    ];

    const body = $('#quiz-body');
    if (!body) return;
    const stepEl = $('#quiz-step');
    const qEl = $('#quiz-q');
    const box = $('#quiz-options');
    const frame = $('#quiz-frame');
    const img = $('#quiz-img');
    const leadEl = $('#quiz-lead');
    const result = $('#quiz-result');
    const nameEl = $('#quiz-result-name');
    const textEl = $('#quiz-result-text');
    const practiseEl = $('#quiz-practise');
    const shareBtn = $('#quiz-share');
    const sharedEl = $('#quiz-shared');
    const againBtn = $('#quiz-again');
    const ORDER = Object.keys(VIRTUES);
    let n = 0;
    let tally = {};
    let top = null;

    const setFrame = (key) => {
      const v = VIRTUES[key];
      if (img.getAttribute('src') === v.img) { frame.style.setProperty('--field', v.field); return; }
      const swap = () => { img.src = v.img; img.width = v.w; img.height = v.h; img.alt = v.alt; frame.style.setProperty('--field', v.field); };
      if (reduceMotion) { swap(); return; }
      img.classList.add('is-swapping');
      setTimeout(() => { swap(); const showIt = () => img.classList.remove('is-swapping'); if (img.complete) showIt(); else img.addEventListener('load', showIt, { once: true }); }, 300);
    };
    const leader = () => ORDER.reduce((best, k) => ((tally[k] || 0) > (tally[best] || 0) ? k : best), ORDER[0]);
    const lowest = (exclude) => ORDER.filter((k) => k !== exclude).reduce((low, k) => ((tally[k] || 0) < (tally[low] || 0) ? k : low), ORDER.find((k) => k !== exclude));

    const show = () => {
      const item = QUESTIONS[n];
      stepEl.textContent = `Question ${n + 1} of ${QUESTIONS.length}`;
      qEl.textContent = item.q;
      box.replaceChildren(...item.o.map(([key, label]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'choice'; b.textContent = label;
        b.addEventListener('click', () => answer(key));
        return b;
      }));
    };
    const answer = (key) => {
      tally[key] = (tally[key] || 0) + 1;
      const lead = leader();
      setFrame(lead);
      leadEl.textContent = `Leading so far: ${VIRTUES[lead].name}`;
      n += 1;
      if (n < QUESTIONS.length) { show(); const f = $('.choice', box); if (f) f.focus({ preventScroll: true }); return; }
      top = lead;
      const v = VIRTUES[top];
      const grow = VIRTUES[lowest(top)];
      body.hidden = true;
      nameEl.textContent = `Your strength: ${v.name} (${v.greek})`;
      textEl.textContent = v.text;
      practiseEl.textContent = `One to practise: ${grow.name.toLowerCase()}. Aristotle\u2019s advice is to get it by doing it, a little at a time.`;
      leadEl.textContent = `${v.name}: ${v.alt.charAt(0).toLowerCase()}${v.alt.slice(1)}.`;
      sharedEl.hidden = true;
      result.hidden = false;
      const old = $('.earned', result); if (old) old.remove();
      earnedNote(result, 'quiz');
      nameEl.setAttribute('tabindex', '-1'); nameEl.focus({ preventScroll: true });
    };
    shareBtn.addEventListener('click', async () => {
      const v = VIRTUES[top];
      const url = `${location.href.split('#')[0]}#quiz`;
      const text = `My strongest virtue is ${v.name} (${v.greek}). Find yours:`;
      try {
        if (navigator.share) { await navigator.share({ title: 'Good by Nature', text, url }); return; }
        await navigator.clipboard.writeText(`${text} ${url}`);
        sharedEl.textContent = 'Copied to your clipboard. Paste it anywhere.';
      } catch (e) {
        sharedEl.textContent = `${text} ${url}`;
      }
      sharedEl.hidden = false;
    });
    againBtn.addEventListener('click', () => {
      n = 0; tally = {}; top = null;
      result.hidden = true; body.hidden = false;
      leadEl.textContent = 'Your answers will fill this frame.';
      show();
      const f = $('.choice', box); if (f) f.focus({ preventScroll: true });
    });
    show();
  })();

  /* ---------- Aristotle: true or false? ---------- */
  (() => {
    const FACTS = [
      { s: 'Aristotle was Alexander the Great\u2019s teacher.', a: true,
        why: 'King Philip II of Macedon hired him around 343 BC to teach his son, then about 13.' },
      { s: 'Aristotle thought we do our thinking with our brains.', a: false,
        why: 'He thought the heart was the centre of thought and feeling. The brain\u2019s job, he believed, was to cool the blood.' },
      { s: 'Aristotle studied at Plato\u2019s Academy for about 20 years.', a: true,
        why: 'He joined at around 17 and stayed until Plato died, about two decades later.' },
      { s: 'Aristotle believed heavier things fall faster than lighter ones.', a: true,
        why: 'He did, and the idea lasted for centuries until Galileo and others tested it.' },
      { s: 'Aristotle claimed men have more teeth than women.', a: true,
        why: 'He wrote it in his History of Animals. It\u2019s wrong: adults have the same number. Even great thinkers need to check.' },
      { s: 'Aristotle\u2019s followers were named after a walkway.', a: true,
        why: 'They were called Peripatetics, after the peripatos, a covered walk at his school. The story goes that he taught while walking.' },
      { s: 'Most of Aristotle\u2019s writing has survived.', a: false,
        why: 'Most is lost, including the polished works he published. What we have are mainly his teaching notes.' },
      { s: 'Aristotle thought happiness was a feeling you have in the moment.', a: false,
        why: 'For him eudaimonia is a whole life lived well. As he put it, one swallow does not make a summer.' },
    ];
    const COLOURS = [
      ['var(--accent)', 'var(--paper)'], ['var(--surface)', 'var(--ink)'], ['var(--t1)', 'var(--paper)'], ['var(--t5)', 'var(--ink)'],
      ['var(--ink)', 'var(--paper)'], ['var(--t4)', 'var(--ink)'], ['var(--surface-2)', 'var(--ink)'], ['var(--accent)', 'var(--paper)'],
    ];
    const grid = $('#facts-grid');
    if (!grid) return;
    const scoreEl = $('#facts-score');
    let done = 0;
    let right = 0;
    const section = grid.closest('section');

    const paintScore = () => {
      scoreEl.textContent = done < FACTS.length ? `${done} of ${FACTS.length} answered \u00b7 ${right} right` : `You got ${right} of ${FACTS.length} right`;
    };
    FACTS.forEach((f, idx) => {
      const li = document.createElement('li');
      li.className = 'fact';
      li.style.setProperty('--f', COLOURS[idx][0]);
      li.style.setProperty('--fi', COLOURS[idx][1]);
      li.innerHTML = '<p class="fact-text"></p><div class="fact-btns" role="group"><button class="tf" type="button">True</button><button class="tf" type="button">False</button></div>';
      const textEl = $('.fact-text', li);
      textEl.textContent = f.s;
      const group = $('.fact-btns', li);
      group.setAttribute('aria-label', `True or false: ${f.s}`);
      $$('.tf', li).forEach((b, bi) => b.addEventListener('click', () => {
        const said = bi === 0;
        const ok = said === f.a;
        done += 1; if (ok) right += 1;
        textEl.innerHTML = '<b></b><span></span>';
        $('b', textEl).textContent = f.a ? 'True.' : 'False.';
        $('span', textEl).textContent = f.why;
        const note = document.createElement('p');
        note.className = 'fact-note';
        note.textContent = ok ? `You said ${said ? 'true' : 'false'}. Nice.` : `You said ${said ? 'true' : 'false'}. Not quite.`;
        group.replaceWith(note);
        li.classList.add('is-flipped');
        li.setAttribute('tabindex', '-1'); li.focus({ preventScroll: true });
        paintScore();
        if (done === FACTS.length) earnedNote(section.querySelector('.facts-head'), 'facts');
      }));
      grid.appendChild(li);
    });
    paintScore();
  })();

  /* ---------- the bee clip: respect reduced motion ---------- */
  (() => {
    const video = $('.band-clip video');
    if (!video) return;
    if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); }
  })();
})();
