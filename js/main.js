// Good by Nature — interactions. Plain JavaScript, no libraries.
(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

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
    window.addEventListener('load', () => setTimeout(() => {
      targets.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show(el); });
    }, 2500));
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
      } else {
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

  /* ---------- the bee clip: respect reduced motion ---------- */
  (() => {
    const video = $('.band-clip video');
    if (!video) return;
    if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); }
  })();
})();
