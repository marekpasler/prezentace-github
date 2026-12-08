/* Slide timelines. Each factory returns { tl, enter?, leave?, onStep?, loop? }; tl.step() marks a click stop (s0, s1, …).
   Motion system "Premium" — one family, no overshoot:
     enter / settle = power3.out    exit = power3.in    travel between two points = power3.inOut
     durations: Q = 0.3 s (swap, dim, state)   M = 0.6 s (enter, title)   L = 1.2 s (travel, count, draw)
     entrance = rise 24 px + fade; headings = word mask; stagger ≤ 4 items × 0.06 s
     banned: bounce, back/elastic overshoot, shake, glow, full-screen flash, decorative rotation */
(() => {
gsap.registerPlugin(SplitText, DrawSVGPlugin, MotionPathPlugin, ScrambleTextPlugin);
const Q = .3, M = .6, L = 1.2, RISE = 24, STEP = .06;
const IN = 'power3.out', OUT = 'power3.in', MOVE = 'power3.inOut';
gsap.defaults({ ease: IN, duration: M });

const NS = 'http://www.w3.org/2000/svg';
const T = () => { const tl = gsap.timeline({ paused: true }); let k = 0; tl.step = () => tl.addLabel('s' + k++); return tl; };
const $ = (el, q) => el.querySelector(q);
const $$ = (el, q) => [...el.querySelectorAll(q)];
const svg = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.append(n); return n; };
const C = DATA.commits;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// the one entrance: rise + fade
const rise = (tl, els, at, opts = {}) => tl.from(els, { y: RISE, autoAlpha: 0, duration: M, stagger: STEP, ...opts }, at);
// headings: words rise out of a line mask
const title = (tl, nodes, at = 0) => {
  [].concat(nodes).filter(Boolean).forEach((n, i) => {
    const sp = SplitText.create(n, { type: 'lines,words', mask: 'lines', linesClass: 'tl', wordsClass: 'tw' });
    tl.from(sp.words, { yPercent: 110, duration: M, stagger: .04 }, i ? '<.08' : at);
  });
};
// type a string one character per tick (seek-safe: display toggles revert on rewind) — only for code, never headings
const typeInto = (tl, el, text, cps = .045) => {
  el.innerHTML = [...text].map(c => `<span style="display:none">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
  $$(el, 'span').forEach(s => tl.set(s, { display: 'inline' }, `+=${cps}`));
};
// video slides: s0 = poster frame, s1 = the film plays to its end and holds
const film = (el, seconds) => {
  const tl = T(), v = $(el, 'video');
  tl.step();
  tl.to({}, { duration: seconds });
  tl.step();
  const at = (k, instant) => {
    if (k === 0) { v.pause(); v.currentTime = 0; return; }
    if (instant) { v.pause(); v.currentTime = Math.max(0, (v.duration || seconds) - .05); return; }
    v.currentTime = 0; v.play().catch(e => console.warn('film', e));
  };
  return { tl, film: true, onStep: at, enter() { v.pause(); v.currentTime = 0; }, leave() { v.pause(); } };
};

window.SLIDES = {
  /* 1 — cold open: git push becomes a commit, travels computer → GitHub → web, opens the live site.
     s0 = empty frame, one click plays the whole 8 s sequence in real time. */
  cold(el) {
    const tl = T(), cmd = $(el, '.co-cmd'), caret = $(el, '.co-caret'), path = $(el, '.co-path'), win = $(el, '.co-win');
    const nodes = $$(el, '.co-node'), dot = $(el, '.co-dot'), mint = { backgroundColor: '#5effc4', borderColor: '#5effc4', duration: M };
    tl.step();
    // the command rises out of its mask, holds, then collapses into the commit dot
    tl.fromTo($$(el, '.co-cmd .w'), { yPercent: 130 }, { yPercent: 0, duration: M, stagger: .08 }, .3);
    tl.fromTo(caret, { opacity: 0 }, { opacity: 1, duration: .01 }, .9);
    tl.to(caret, { opacity: 0, duration: .01 }, 2.4);
    tl.to(cmd, { scale: .05, x: 360 - 960, y: 492 - 530, opacity: 0, duration: M, ease: OUT }, 2.4);
    // the path; the dot travels node to node and lights each one
    tl.set(path, { autoAlpha: 1 }, 2.6);
    tl.fromTo($(el, '.co-base'), { drawSVG: 0 }, { drawSVG: '100%', duration: M, ease: MOVE }, 2.8);
    tl.fromTo(nodes, { y: RISE, opacity: 0 }, { y: 0, opacity: 1, duration: M, stagger: .08 }, 2.9);
    tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: M }, 2.9);
    tl.to($(nodes[0], '.d'), mint, 3.0);
    tl.to(dot, { x: 600, duration: L, ease: MOVE }, 3.6);
    tl.fromTo($(el, '.co-lit1'), { drawSVG: 0 }, { drawSVG: '100%', duration: L, ease: MOVE }, 3.6);
    tl.to($(nodes[1], '.d'), mint, 4.6);
    tl.to(dot, { x: 1200, duration: L, ease: MOVE }, 4.8);
    tl.fromTo($(el, '.co-lit2'), { drawSVG: 0 }, { drawSVG: '100%', duration: L, ease: MOVE }, 4.8);
    tl.to($(nodes[2], '.d'), mint, 5.8);
    // the web node opens into the live site
    tl.to(path, { autoAlpha: 0, duration: M, ease: OUT }, 6.3);
    tl.set(win, { autoAlpha: 1 }, 6.6);
    tl.fromTo(win, { x: 1560 - 960, y: 492 - 540, scale: .03 }, { x: 0, y: 0, scale: 1, duration: L, ease: MOVE }, 6.6);
    tl.fromTo($(el, '.co-site'), { opacity: 0 }, { opacity: 1, duration: M }, 6.9);
    tl.fromTo($(el, '.co-url'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: M }, 7.5);
    tl.step();
    return { tl };
  },

  /* 2 — question to the room, then the folder everyone has */
  zips(el) {
    const tl = T(), files = $$(el, '.file');
    title(tl, $(el, '.t-mask'));
    tl.step();
    rise(tl, files);
    tl.to($(el, '.file.last'), { borderColor: '#ff7b72', duration: Q }, '+=.1');
    tl.step();
    return { tl };
  },

  /* 3 — příběh GitHubu: one milestone per click. Only the year digits that change roll,
     the old title leaves up, the new one rises, the progress line fills to the next stop. */
  story(el) {
    const CH = [
      { year: '2005', title: 'Git', line: 'Linus Torvalds, pro jádro Linuxu', src: 'git-scm.com' },
      { year: '2008', title: 'GitHub', line: 'veřejný start, Git v cloudu', src: 'github.blog' },
      { year: '2018', title: 'Microsoft', line: 'kupuje GitHub za 7,5 mld. $ v akciích', src: 'blogs.microsoft.com' },
      { year: '2019', title: 'Actions', line: 'build a nasazení po každém pushi', src: 'github.blog, changelog' },
      { year: '2021', title: 'Copilot', line: 'AI doplňuje kód, technický preview', src: 'github.blog' },
      { year: '2025', title: '180+ milionů', line: 'vývojářů na GitHubu', src: 'GitHub Octoverse 2025' },
    ];
    const tl = T(), CELL = 300, last = CH.length - 1, on = { backgroundColor: '#5effc4', borderColor: '#5effc4', duration: Q };
    // each digit position is a column of the values it takes (repeats collapsed), so only changed digits move
    const cols = [0, 1, 2, 3].map(p => {
      const vals = [], at = [];
      CH.forEach(c => { if (vals[vals.length - 1] !== c.year[p]) vals.push(c.year[p]); at.push(vals.length - 1); });
      return { vals, at };
    });
    const year = $(el, '.st-year');
    year.innerHTML = cols.map(c => `<span class="m"><span class="col">${c.vals.map(v => `<span>${v}</span>`).join('')}</span></span>`).join('');
    const colEls = $$(year, '.col');
    $(el, '.st-blocks').innerHTML = CH.map(c => `<div class="st-block"><b>${esc(c.title)}</b><p>${esc(c.line)}</p><small>Zdroj: ${esc(c.src)}</small></div>`).join('');
    const blocks = $$(el, '.st-block'), bar = $(el, '.st-bar'), fill = $(el, '.st-fill');
    const stops = CH.map((_, i) => { const d = document.createElement('div'); d.className = 'st-stop'; d.style.left = `${i / last * 100}%`; bar.append(d); return d; });
    // first milestone settles on entry
    tl.from(colEls, { y: CELL * 1.1, duration: M, stagger: STEP }, 0);
    tl.from(bar, { autoAlpha: 0, duration: M }, 0);
    tl.to(stops[0], on, 0);
    tl.fromTo(blocks[0], { y: RISE, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: M }, .2);
    tl.step();
    for (let k = 1; k <= last; k++) {
      const at = tl.duration();
      colEls.forEach((c, p) => { if (cols[p].at[k] !== cols[p].at[k - 1]) tl.to(c, { y: -cols[p].at[k] * CELL, duration: L, ease: MOVE }, at); });
      tl.to(blocks[k - 1], { y: -RISE, autoAlpha: 0, duration: M, ease: OUT }, at);
      tl.fromTo(blocks[k], { y: RISE, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: M }, at + M);
      tl.to(fill, { width: `${k / last * 100}%`, duration: L, ease: MOVE }, at);
      tl.to(stops[k], on, at + L - Q);
      tl.step();
    }
    return { tl };
  },

  /* 4 — Git = camera, GitHub = album: one snapshot travels */
  gitvs(el) {
    const tl = T(), album = $(el, '.album'), photo = $(el, '.photo');
    album.innerHTML = Array.from({ length: 8 }, (_, i) => `<div style="height:130px;border-radius:8px;border:3px ${i === 7 ? 'dashed var(--muted)' : 'solid var(--line)'};background:${i === 7 ? 'transparent' : 'var(--surface)'}"></div>`).join('');
    tl.set(photo, { autoAlpha: 0 });
    title(tl, $$(el, '.col .t-mask'));
    rise(tl, $$(el, '.col .body'), '<.2');
    tl.from(album.children, { autoAlpha: 0, duration: M, stagger: { amount: .24 } }, '<.1');
    tl.step();
    tl.to(photo, { autoAlpha: 1, duration: Q });
    tl.to(photo, { motionPath: { path: [{ x: 700, y: -200 }, { x: 1410, y: 150 }], curviness: 1.1 }, duration: L, ease: MOVE });
    tl.to(album.children[7], { borderColor: '#f0f6fc', borderStyle: 'solid', duration: Q }, '-=.15');
    tl.step();
    return { tl };
  },


  /* repository (illustration): folders unfold top-down; .git is the memory */
  repo(el) {
    const tl = T(), box = $(el, '.tree'), LH = 46;
    const lines = [];
    const walk = (node, depth, prefix, path) => {
      const keys = Object.keys(node).sort((a, b) => (node[b] !== null) - (node[a] !== null) || a.localeCompare(b));
      keys.forEach((k, i) => {
        const lastChild = i === keys.length - 1, dir = node[k] !== null;
        lines.push({ text: prefix + (lastChild ? '└── ' : '├── '), name: k + (dir ? '/' : ''), dir, depth, path: path + k });
        if (dir) walk(node[k], depth + 1, prefix + (lastChild ? '    ' : '│   '), path + k + '/');
      });
    };
    walk({ css: { 'style.css': null }, img: { 'foto.jpg': null, 'projekt.png': null }, '.gitignore': null, 'index.html': null, 'README.md': null }, 0, '', '');
    const gitLines = [['├── ', '.git/'], ['│   ├── ', 'HEAD'], ['│   ├── ', 'objects/'], ['│   └── ', 'refs/']];
    const row = (cls, attrs, inner) => `<div class="ln ${cls}" ${attrs} style="height:${LH}px;line-height:${LH}px;overflow:hidden;white-space:pre">${inner}</div>`;
    box.innerHTML =
      row('root', '', '<b>moje-portfolio/</b>') +
      gitLines.map(([p, n]) => row('git', '', `<span class="muted">${p}</span><span class="mint" style="font-weight:600">${n}</span>${n === '.git/' ? '<span class="mint" style="font-family:var(--sans)">   ← tady je ta paměť</span>' : ''}`)).join('') +
      lines.map(l => row('', `data-path="${l.path}" data-depth="${l.depth}"`, `<span class="muted">${l.text}</span><span style="color:${l.dir ? 'var(--mint)' : 'var(--ink)'}">${esc(l.name)}</span>`)).join('');
    const sel = f => $$(box, '.ln[data-path]').filter(n => f(n.dataset.path, +n.dataset.depth));
    const top = sel((p, d) => d === 0), inner = sel((p, d) => d > 0);
    tl.set([...$$(box, '.ln.git'), ...sel((p, d) => d > 0)], { height: 0, autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, [$(el, '.body'), $(el, '.chip')], '<.2');
    tl.from([$(box, '.root'), ...top], { autoAlpha: 0, duration: M, stagger: { amount: .25 } }, '<');
    tl.step();
    // the tree grows downward: height is the mechanism here (children push siblings down)
    const unfold = group => tl.to(group, { height: LH, autoAlpha: 1, duration: M, stagger: { amount: .24 } });
    unfold(inner); tl.step();
    unfold($$(box, '.ln.git')); tl.step();
    return { tl };
  },

  /* commit (illustration): a one-line diff, then the snapshot gets its hash */
  commit(el) {
    const tl = T();
    const del = $(el, '.row.del'), add = $(el, '.row.add'), stamp = $(el, '.stamp'), hash = $(el, '.hash'), snap = $(el, '.snap');
    tl.set(add, { autoAlpha: 0, y: -RISE }).set([stamp, snap], { autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, [$(el, '.diff'), $(el, '.src')], '<.15');
    tl.step();
    // the old line leaves upward, the new one drops into the same slot
    tl.to(del, { y: -RISE, autoAlpha: 0, duration: Q, ease: OUT });
    tl.to(add, { y: 0, autoAlpha: 1, duration: M });
    tl.step();
    tl.fromTo(stamp, { autoAlpha: 0, y: RISE }, { autoAlpha: 1, y: 0, duration: M });
    tl.to(hash, { scrambleText: { text: '3f9a2c1', chars: '0123456789abcdef', revealDelay: .25, speed: .6 }, duration: .9, ease: 'none' }, '<');
    tl.step();
    // diff view: both lines, old above new — the diff is computed from two snapshots
    tl.to(add, { y: 90, duration: M, ease: MOVE });
    tl.to(del, { y: 0, autoAlpha: 1, duration: M }, '<.1');
    tl.to(snap, { autoAlpha: 1, duration: M }, '<.2').from(snap, { y: RISE, duration: M }, '<');
    tl.step();
    return { tl };
  },

  /* git na každý den: a change travels folder → staging → repository → GitHub, and comes back with pull */
  daily(el) {
    const tl = T(), zones = $$(el, '.zone'), mv = $$(el, '.mv'), ah = $$(el, '.ah'), cmd = $$(el, '.cmd'), stat = $(el, '.stat');
    tl.set(mv, { drawSVG: 0 }).set([...ah, ...cmd, stat], { autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, zones, '<.15');
    tl.step();
    [0, 1, 2].forEach(i => {
      tl.to(mv[i], { drawSVG: '100%', duration: M, ease: MOVE });
      tl.to([ah[i], cmd[i]], { autoAlpha: 1, duration: Q }, '-=.15');
      tl.to(zones[i + 1], { borderColor: '#5effc4', duration: Q }, '<');
      tl.step();
    });
    tl.to(mv[3], { drawSVG: '100%', duration: L, ease: MOVE });
    tl.to([ah[3], cmd[3]], { autoAlpha: 1, duration: Q }, '-=.2');
    tl.step();
    tl.to(stat, { autoAlpha: 1, duration: Q }).from(stat, { y: RISE, duration: M }, '<');
    tl.step();
    return { tl };
  },

  /* 8 — Ctrl+Z ×300 versus one revert */
  revert(el) {
    const tl = T(), zc = $(el, '.zc');
    tl.set(zc, { textContent: 0 }).set($(el, '.vs-r'), { autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, [$(el, '.chip'), $(el, '.vs-l')], '<.15');
    tl.step();
    tl.to(zc, { textContent: 300, snap: { textContent: 1 }, duration: L, ease: OUT });
    tl.step();
    tl.to($(el, '.vs-r'), { autoAlpha: 1, duration: Q }).from($(el, '.vs-r'), { y: RISE, duration: M }, '<');
    tl.step();
    return { tl };
  },

  /* the one real example: the ball website's git log on a time axis */
  history(el) {
    const tl = T(), s = $(el, '.tl'), notes = $(el, '.notes');
    const ts = C.map(c => +new Date(c.date)), t0 = ts[0], t1 = ts[ts.length - 1], xs = [];
    ts.forEach((t, i) => { const raw = 220 + (t - t0) / (t1 - t0) * 1560; xs.push(i ? Math.max(raw, xs[i - 1] + 9) : raw); });
    const kx = 1560 / (xs[xs.length - 1] - 220);
    const X = i => 220 + (xs[i] - 220) * kx, Y = 600;
    const base = svg('path', { d: `M220 ${Y} H1780`, stroke: '#3d444d', 'stroke-width': 6, fill: 'none' }, s);
    const dots = C.map((c, i) => svg('circle', { cx: X(i), cy: Y, r: Math.min(20, 8 + Math.sqrt(c.add + c.del) * .4), fill: '#1e5c47', stroke: '#5effc4', 'stroke-width': 3 }, s));
    const days = {};
    C.forEach((c, i) => { const key = `${+c.date.slice(8, 10)}. ${+c.date.slice(5, 7)}.`; if (!(key in days)) days[key] = i; });
    const TICKS = [['7. 10.', 'start'], ['26. 10.', 'middle'], ['6. 11.', 'end']];
    const ticks = TICKS.map(([k, a]) => { const t = svg('text', { x: a === 'end' ? 1780 : X(days[k]), y: Y + 90, 'text-anchor': a, fill: '#b7c0ca', 'font-family': 'Plex Mono', 'font-size': 40 }, s); t.textContent = k; return t; });
    const idx = h => C.findIndex(c => c.short === h);
    const STORIES = [
      { at: [idx('6a92b55')], x: 220, y: 240, when: '7. 10. 21:10', what: `první commit: celý web, ${C[0].add} řádků` },
      { at: [idx('ccc1664'), idx('ec31a86'), idx('87a9e0a')], x: X(idx('ccc1664')) - 40, y: 740, when: '13. 10. 13:59–14:02', what: 'Create, Delete, Create CNAME: 3,5 minuty' },
      { at: [idx('b63730d')], x: 1100, y: 240, when: '14. 10. 23:05', what: 'oprava v noci: © 2027 → 2026' },
    ];
    const counter = $(el, '.n');
    tl.set(counter, { textContent: 0 });
    tl.from(base, { drawSVG: 0, duration: L, ease: MOVE });
    tl.to(counter, { textContent: C.length, snap: { textContent: 1 }, duration: L, ease: MOVE }, '<');
    tl.from(dots, { autoAlpha: 0, duration: Q, stagger: { amount: L - .2 } }, '<.1');
    rise(tl, [...ticks, $(el, '.src')], '-=.3');
    tl.step();
    STORIES.forEach(st => {
      const n = document.createElement('div');
      n.style.cssText = `position:absolute;left:${st.x}px;top:${st.y}px`;
      n.innerHTML = `<div class="mono mint" style="font-size:40px">${st.when}</div><div style="font-size:44px;margin-top:8px;font-weight:600">${st.what}</div>`;
      notes.append(n);
      const leads = st.at.map(i => svg('path', { d: `M${X(i)} ${Y + (st.y < Y ? -24 : 24)} L${st.x + 20} ${st.y < Y ? st.y + 124 : st.y - 16}`, stroke: '#5effc4', 'stroke-width': 3, fill: 'none' }, s));
      tl.to(st.at.map(i => dots[i]), { fill: '#5effc4', duration: Q, stagger: STEP });
      tl.from(leads, { drawSVG: 0, duration: M, ease: MOVE }, '<');
      rise(tl, n, '<.2');
      tl.step();
    });
    return { tl };
  },

  /* commit messages: the bad ones first, then the same changes said properly */
  msgs(el) {
    const tl = T(), adds = $$(el, '.row.add'), rule = $(el, '.rule');
    tl.set([...adds, rule], { autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, $$(el, '.diff'), '<.15');
    tl.step();
    tl.to(adds, { autoAlpha: 1, duration: M, stagger: .25 }).from(adds, { y: -RISE, duration: M, stagger: .25 }, '<');
    tl.step();
    tl.to(rule, { autoAlpha: 1, duration: Q }).from(rule, { y: RISE, duration: M }, '<');
    tl.step();
    return { tl };
  },

  /* .gitignore: the files that must never reach GitHub */
  ignore(el) {
    const tl = T(), rows = $$(el, '.gi-row'), panel = $(el, '.gi-panel'), tags = $$(el, '.gi-tag'), warn = $(el, '.gi-warn');
    tl.set([panel, warn, ...tags], { autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, rows, '<.15');
    tl.step();
    tl.to(panel, { autoAlpha: 1, duration: Q }).from(panel, { y: RISE, duration: M }, '<');
    tl.to(tags, { autoAlpha: 1, duration: Q, stagger: .15 }, '-=.2');
    tl.to($$(el, '.gi-why'), { opacity: .5, duration: Q }, '<');
    tl.step();
    tl.to(warn, { autoAlpha: 1, duration: Q }).from(warn, { y: RISE, duration: M }, '<');
    tl.step();
    return { tl };
  },

  /* common problems: the message Git prints, and the fix — one card per click */
  trouble(el) {
    const tl = T(), cards = $$(el, '.tr-card');
    tl.set(cards, { autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    tl.step();
    cards.forEach(c => { tl.to(c, { autoAlpha: 1, duration: Q }).from(c, { y: RISE, duration: M }, '<'); tl.step(); });
    return { tl };
  },


  /* 12 — metro map; HEAD rides the branch; conflict as an inset card */
  branch(el) {
    const tl = T(), q = c => $(el, c);
    const head = q('.headptr'), stAfter = q('.st-after circle'), stMain = $$(el, '.st-main circle'), stBr = $$(el, '.st-br circle'), card = q('.cfcard'), metro = q('.metro');
    gsap.set([...stMain, stAfter], { attr: { fill: '#0d1117', stroke: '#b7c0ca', 'stroke-width': 10 } });
    gsap.set(stBr, { attr: { fill: '#0d1117', stroke: '#5effc4', 'stroke-width': 10 } });
    tl.set(head, { x: 760, y: 680 });
    tl.set([q('.out'), q('.in')], { drawSVG: 0 }).set([...stBr, stAfter, q('.st-merge'), q('.lb-br'), q('.lb-merge'), card], { autoAlpha: 0 });
    title(tl, q('.t-mask'));
    rise(tl, q('.chip'), '<.2');
    tl.from(q('.main'), { drawSVG: 0, duration: L, ease: MOVE }, '<');
    tl.from(stMain, { autoAlpha: 0, duration: Q, stagger: .1 }, '<.3');
    tl.from([q('.lb-main'), head], { autoAlpha: 0, duration: Q });
    tl.step();
    tl.to(q('.lb-br'), { autoAlpha: 1, duration: Q });
    tl.to(q('.out'), { drawSVG: '100%', duration: L, ease: MOVE }, '<');
    tl.to(head, { motionPath: { path: '#br-out' }, duration: L, ease: MOVE }, '<');
    stBr.forEach((c, i) => tl.to(c, { autoAlpha: 1, duration: Q }, `<${i ? .18 : .6}`));
    tl.step();
    tl.to(q('.in'), { drawSVG: '100%', duration: L, ease: MOVE });
    tl.to(head, { motionPath: { path: '#br-in' }, duration: L, ease: MOVE }, '<');
    tl.to(q('.st-merge'), { autoAlpha: 1, duration: Q }, '-=.2');
    tl.to([q('.lb-merge'), stAfter], { autoAlpha: 1, duration: Q });
    tl.step();
    tl.to(metro, { opacity: 0, duration: Q, ease: OUT });
    tl.to(card, { autoAlpha: 1, duration: Q }, '<').from(card, { y: RISE, duration: M }, '<');
    tl.step();
    return { tl };
  },

  /* 13 — a pull request (illustration): checks run, a review lands, merge */
  pr(el) {
    const tl = T(), card = $(el, '.prcard'), chk = $(el, '.chk'), rev = $(el, '.rev'), btn = $(el, '.pr-btn'), state = $(el, '.pr-state');
    tl.set($(chk, '.ok'), { autoAlpha: 0 }).set(rev, { autoAlpha: 0 }).set(btn, { opacity: .35 });
    title(tl, $(el, '.t-mask'));
    rise(tl, [$(el, '.chip'), card], '<.15');
    tl.step();
    tl.to($(chk, '.p'), { autoAlpha: 0, duration: Q }, '+=.5');
    tl.to($(chk, '.ok'), { autoAlpha: 1, duration: Q }, '<');
    tl.to(rev, { autoAlpha: 1, duration: Q }, '+=.2').from(rev, { y: RISE, duration: M }, '<');
    tl.to(btn, { opacity: 1, duration: Q });
    tl.step();
    tl.to(btn, { opacity: .35, duration: Q });
    tl.to(state, { opacity: 0, duration: .15, ease: OUT }, '<');
    tl.set(state, { className: 'pr-state merged' }).set($(state, '.o'), { display: 'none' }).set($(state, '.m'), { display: 'inline' });
    tl.to(state, { opacity: 1, duration: Q });
    tl.step();
    return { tl };
  },

  /* 14 — open source (illustration): star it, fork it, send a PR back */
  fork(el) {
    const tl = T(), a = $(el, '.rc-a'), b = $(el, '.rc-b'), star = $(el, '.star'), cnt = $(el, '.cnt'), fcnt = $(el, '.fcnt');
    tl.set([b, $(el, '.fork-pr')], { autoAlpha: 0 }).set([$(el, '.fa1'), $(el, '.fa2')], { drawSVG: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, [$(el, '.chip'), a], '<.15');
    tl.step();
    // sets sit just after the stop, otherwise they fire while the slide rests on the previous step
    tl.set(star, { className: 'rc-btn star on' }, '+=.01').set(cnt, { textContent: '1' }, '<');
    tl.fromTo(star, { opacity: .4 }, { opacity: 1, duration: Q, immediateRender: false }, '<');
    tl.step();
    tl.set(fcnt, { textContent: '1' }, '+=.01');
    tl.to(b, { autoAlpha: 1, duration: Q });
    tl.from(b, { x: -680, y: -320, duration: L, ease: MOVE }, '<');
    tl.to($(el, '.fa1'), { drawSVG: '100%', duration: M }, '-=.4');
    tl.step();
    tl.to($(el, '.fa2'), { drawSVG: '100%', duration: L, ease: MOVE });
    tl.to($(el, '.fork-pr'), { autoAlpha: 1, duration: Q }, '-=.3');
    tl.step();
    return { tl };
  },


  /* 16 — files leave the repo and become the website */
  pages(el) {
    const tl = T(), box = $(el, '.chips'), win = $(el, '.win'), site = $(el, '.site');
    const FILES = ['index.html', 'style.css', 'foto.jpg', 'README.md', 'img/'];
    box.innerHTML = FILES.map((f, i) => `<div class="file" style="left:220px;top:${260 + i * 124}px;font-size:42px;padding:16px 28px"><svg><use href="#i-${f.endsWith('/') ? 'dir' : 'file'}"/></svg>${f}</div>`).join('');
    const chips = [...box.children];
    tl.set(site, { clipPath: 'inset(0 0 100% 0)' });
    title(tl, $(el, '.t-mask'));
    rise(tl, chips, '<.15');
    rise(tl, win, '<.1');
    tl.step();
    const t1 = tl.duration();
    chips.forEach((c, i) => {
      const dx = 1340 - (220 + c.offsetWidth / 2), dy = 560 - (260 + i * 124 + c.offsetHeight / 2);
      tl.to(c, { x: dx, y: dy, scale: .3, autoAlpha: 0, duration: L, ease: MOVE }, t1 + i * STEP);
    });
    tl.to(win, { x: -380, y: 20, scale: 1.18, transformOrigin: '50% 50%', duration: L, ease: MOVE }, '-=.5');
    tl.to(site, { clipPath: 'inset(0 0 0% 0)', duration: L, ease: MOVE }, '<.3');
    tl.step();
    return { tl };
  },

  /* 17 — GitHub Actions statuses as a left-to-right flow: queued → in progress → success */
  pipeline(el) {
    const tl = T(), box = $(el, '.flow');
    const NODES = [['git push', 'na větev main'], ['GitHub Actions', 'upload-pages-artifact<br>deploy-pages'], ['web je živě', 'vas-ucet.github.io']];
    const icon = `<svg class="status" viewBox="0 0 72 72">
      <circle class="q" cx="36" cy="36" r="26" fill="none" stroke="#7d8590" stroke-width="7"/>
      <g class="p"><circle cx="36" cy="36" r="26" fill="none" stroke="rgba(210,153,34,.3)" stroke-width="7"/><g class="spin"><circle cx="36" cy="36" r="26" fill="none" stroke="#d29922" stroke-width="7" stroke-dasharray="44 120" stroke-linecap="round"/></g></g>
      <g class="ok"><circle cx="36" cy="36" r="32" fill="#5effc4"/><path d="M22 37l9 9 19-20" fill="none" stroke="#0d1117" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
    box.innerHTML = NODES.map(([a, b], i) => `<div class="node" style="position:absolute;left:${220 + i * 540}px;top:300px;width:460px">${icon}<div class="h2" style="margin-top:36px">${a}</div><div class="mono muted sub" style="font-size:36px;margin-top:10px;line-height:1.35">${b}</div></div>`).join('');
    const nodes = [...box.children], st = (r, s) => $(r, '.' + s), lines = [$(el, '.fl1'), $(el, '.fl2')];
    tl.set(nodes.flatMap(r => [st(r, 'p'), st(r, 'ok')]), { autoAlpha: 0 }).set(lines, { drawSVG: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, nodes, '<.15');
    tl.step();
    const run = r => tl.to(st(r, 'q'), { autoAlpha: 0, duration: Q }).to(st(r, 'p'), { autoAlpha: 1, duration: Q }, '<');
    const done = r => tl.to(st(r, 'p'), { autoAlpha: 0, duration: Q }, '+=.6').to(st(r, 'ok'), { autoAlpha: 1, duration: Q }, '<');
    const link = i => tl.to(lines[i], { drawSVG: '100%', stroke: '#5effc4', duration: M, ease: MOVE });
    run(nodes[0]); done(nodes[0]); link(0); run(nodes[1]); tl.step();
    done(nodes[1]); link(1); run(nodes[2]); tl.step();
    done(nodes[2]);
    tl.step();
    return { tl };
  },

  /* 18 — four real steps, lit one per click */
  own(el) {
    const tl = T(), ol = $(el, '.own');
    const ui = t => `<span class="mono" style="font-size:.8em;border:3px solid var(--line);border-radius:12px;padding:2px 18px;white-space:nowrap">${t}</span>`;
    const STEPS = ['Založit účet na github.com', ui('New repository'), `Nahrát ${ui('index.html')}`, `${ui('Settings')} → ${ui('Pages')} → ${ui('Deploy from a branch')}`];
    ol.innerHTML = STEPS.map((s, i) => `<li style="display:flex;gap:40px;align-items:baseline"><span class="num mono h2" style="color:var(--muted);font-size:60px">${i + 1}</span><span class="h2" style="font-weight:400;font-size:60px">${s}</span></li>`).join('');
    const li = [...ol.children];
    title(tl, $(el, '.t-mask'));
    tl.fromTo(li, { autoAlpha: 0, y: RISE }, { autoAlpha: .35, y: 0, duration: M, stagger: STEP }, '<.15');
    rise(tl, $(el, 'p.mono'), '<.2');
    tl.step();
    li.forEach(l => { tl.to(l, { opacity: 1, duration: Q }).to($(l, '.num'), { color: '#5effc4', duration: Q }, '<'); tl.step(); });
    return { tl };
  },



  limits(el) {
    const tl = T();
    rise(tl, [$(el, '.yes h2'), ...$$(el, '.yes li')], 0, { stagger: { amount: .24 } });
    tl.set([$(el, '.no'), $(el, '.lim'), $(el, '.src')], { autoAlpha: 0 }, 0);
    tl.step();
    tl.set($(el, '.no'), { autoAlpha: 1 }, '+=.01');
    rise(tl, [$(el, '.no h2'), ...$$(el, '.no li')], undefined, { stagger: { amount: .18 } });
    tl.step();
    tl.to([$(el, '.lim'), $(el, '.src')], { autoAlpha: 1, duration: Q }).from([$(el, '.lim'), $(el, '.src')], { y: RISE, duration: M }, '<');
    tl.step();
    return { tl };
  },

  /* 21 — Copilot (illustration): a comment becomes a suggestion, Tab accepts it */
  copilot(el) {
    const tl = T(), cm = $(el, '.cm'), sg = $$(el, '.sg'), ghosts = $$(el, '.ghost'), hint = $(el, '.tabhint');
    tl.set([...sg, hint], { autoAlpha: 0 });
    title(tl, $(el, '.t-mask'));
    rise(tl, [$(el, '.chip'), $(el, '.editor')], '<.15');
    tl.step();
    typeInto(tl, cm, '// vrať součet všech čísel v poli');
    tl.step();
    tl.to(sg, { autoAlpha: 1, duration: Q, stagger: STEP }, '+=.3');
    tl.to(hint, { autoAlpha: 1, duration: Q }, '<.1');
    tl.step();
    tl.to(ghosts, { color: '#f0f6fc', fontStyle: 'normal', duration: Q });
    tl.step();
    return { tl };
  },

  /* 22 — Student Pack, then the statement, then zoom out: the deck was a browser tab on github.io */
  reveal(el) {
    const tl = T(), box = $(el, '.tickets'), pack = $(el, '.pack'), stmt = $(el, '.stmt');
    const PERKS = [['GitHub Pro', 'zdarma, dokud studujete'], ['Copilot Student', 'pro ověřené studenty, s limity'], ['Doména', 'na rok zdarma u partnerů']];
    box.innerHTML = PERKS.map(([a, b]) => `<div class="ticket" style="height:440px;border:3px solid var(--mint);border-radius:24px;display:flex;background:var(--surface)">
      <div style="width:56px;border-right:4px dashed var(--muted)"></div>
      <div style="padding:52px 36px;display:flex;flex-direction:column;justify-content:space-between"><div class="h2" style="font-size:56px">${a}</div><div class="small" style="font-size:40px">${b}</div></div></div>`).join('');
    const browser = document.getElementById('browser'), chrome = document.getElementById('chrome'), vp = document.getElementById('viewport'), out = document.getElementById('outside');
    out.innerHTML = `<div style="position:absolute;left:1240px;top:200px;width:580px">
      <div style="background:#fff;border-radius:20px;padding:24px;width:460px;height:460px">${window.QR_SVG ? window.QR_SVG.replace(/width="424" height="424"/, 'width="412" height="412"') : ''}</div>
      <p class="h2" style="margin-top:36px;font-size:60px">Celý návod najdete tady.</p>
      <p class="mono muted" style="font-size:32px;margin-top:14px;line-height:1.35">marekpasler.github.io/<br>prezentace-github/navod.html</p></div>`;
    tl.set([out, chrome, stmt], { autoAlpha: 0 });
    title(tl, $(el, '.pack .t-mask'));
    rise(tl, [...box.children, $(el, '.src')], '<.15');
    tl.step();
    tl.to(pack, { autoAlpha: 0, y: -RISE, duration: Q, ease: OUT });
    tl.to(stmt, { autoAlpha: 1, duration: Q }).from($(stmt, 'p'), { y: RISE, duration: M }, '<');
    tl.from($$(stmt, '.cheat > div, .cheat ~ p'), { autoAlpha: 0, y: RISE, duration: M, stagger: .08 }, '-=.3');
    tl.step();
    tl.to(browser, { scale: .56, x: -320, y: 30, duration: L, ease: MOVE });
    tl.to(chrome, { autoAlpha: 1, duration: M }, '<.3');
    tl.fromTo(vp, { boxShadow: '0 0 0 0px #3d444d' }, { boxShadow: '0 0 0 4px #3d444d', duration: Q }, '<');
    tl.to(out, { autoAlpha: 1, duration: M }, '-=.4').from(out.firstElementChild, { y: RISE, duration: M }, '<');
    tl.step();
    return { tl, leave() { tl.pause(0); } };
  },
};
})();
