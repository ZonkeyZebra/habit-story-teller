// Guided help tour: a Help button in the nav starts a short walkthrough of the page you are on.
// Each step dims the page, outlines the thing it explains and points at it with a callout.
// Steps use CSS selectors. A step whose element is not on the page right now is skipped.
const TOURS = {
  today: [
    { title: 'Today', text: 'This is where you check off your habits each day. Every habit you finish earns an item in your story.' },
    { sel: '.timeline', title: 'Campaign timeline', text: 'One block for each day of your campaign. Filled blocks are the days you have reached.' },
    { sel: '.tasks', title: 'Check off a habit', text: 'Tick each habit as you finish it. A gold tag means it is waiting to become part of the story. A green tag means it already is.' },
    { sel: 'button[data-act=beat]', title: 'Continue the story', text: 'Click this to write the next part of your story from the habits you have checked off.' },
    { sel: '.forecast', title: 'Ending forecast', text: 'Red is a bad ending, yellow is bittersweet and green is good. The marker moves as you finish habits.' },
    { sel: '#view button[data-act=readstory]', title: 'Latest story beat', text: 'Jump straight to the newest part of your story.' },
    { sel: '#nav a[href="#story"]', title: 'Read it on Story', text: 'Your full story is on the Story page.' }
  ],
  habits: [
    { title: 'Habits', text: 'Add the habits you want to keep, and change or remove them any time.' },
    { sel: 'button[data-act=new]', title: 'Add a habit', text: 'Click to open the form for a new habit.' },
    { sel: '#taskform input[name=name]', title: 'Name your habit', text: 'Type what you want to do, like "Morning run".' },
    { sel: '#taskform .seg', title: 'How often', text: 'Pick every day, certain days of the week, or every few days.' },
    { sel: '#taskform .seg.effort', title: 'Effort', text: 'Harder habits are worth more points. Points decide how good your ending is.' },
    { sel: '#taskform button.primary', title: 'Save it', text: 'Click to save the habit. It shows up on Today right away.' },
    { sel: '.tasks', title: 'Your habits', text: 'Edit or delete a habit here. Edits recalculate your score for the whole campaign.' }
  ],
  story: [
    { title: 'Story', text: 'Read your story so far. The newest part is last.' },
    { sel: 'article.beat:last-of-type', title: 'Latest story beat', text: 'Each beat is written from the habits you finished that day.' },
    { sel: 'article.beat:last-of-type ul.found', title: 'Items you found', text: 'One item for each habit you finished. They also show next to the day title.' },
    { sel: 'button[data-act=finale]', title: 'Write the finale', text: 'On the last day, click here to write the ending of your story.' },
    { sel: '#nav a[href="#today"]', title: 'Add more story', text: 'Check off habits on Today, then click on the "Continue the story" or "Start the story" button.' },
  ],
  summary: [
    { title: 'Summary', text: 'See how your campaign is going and what you have collected.' },
    { sel: '#view .card', title: 'Score and ending', text: 'Shows the share of effort points you have earned and which ending you are heading toward.' },
    { sel: '#view h3', title: 'Highlights', text: 'One line for each day of your story so far.' },
    { sel: '#view .row', title: 'Collected items', text: 'Every item you have found.' },
    { sel: 'button[data-act=restart]', title: 'New campaign', text: 'Finish this story and start a new one. This one is saved under Past.' }
  ],
  past: [
    { title: 'Past campaigns', text: 'Stories you have finished or ended early are saved here.' },
    { sel: '#view .card', title: 'Storage', text: 'Shows how much of your saved-data space is used.' },
    { sel: '.hist', title: 'A past story', text: 'Click one to read it again, export it or delete it.' },
    { sel: 'button[data-act=exportall]', title: 'Back up', text: 'Download every past story as one backup file.' }
  ],
  settings: [
    { title: 'Settings', text: 'Change how the app looks and how your story works. Changes save as you go.' },
    { sel: '.scene-grid', title: 'Pick a scene', text: 'Choose the picture behind the app. It changes right away.' },
    { sel: '#s-hero', title: 'Your hero', text: 'The main character of your story. Genre and notes are right below.' },
    { sel: '#s-length', title: 'Campaign length', text: 'How many days your story lasts, from 3 to 90. It cannot be shorter than the day you are on.' },
    { sel: '.meter', title: 'Chaos', text: 'Higher chaos makes a plot twist more likely in the next beat.' },
    { sel: '#view .check', title: 'Item pop-ups', text: 'Turn the "Item found!" pop-up on or off, and choose how long it stays.' }
  ]
};

export function initTour(views, current) {
  const btn = document.querySelector('#helpbtn'); if (!btn) return;
  const root = document.createElement('div');
  root.id = 'tour'; root.hidden = true;
  root.innerHTML = '<div class="dim"></div><div class="spot"></div><div class="bubble" role="dialog" aria-label="Guided tour" aria-live="polite"><i class="arrow"></i><div class="b-head"><b></b><button type="button" class="x" aria-label="Close tour">&times;</button></div><p></p><div class="b-foot"><span class="count"></span><span><button type="button" class="link back">Back</button><button type="button" class="primary next"></button></span></div><button type="button" class="link nextpage"></button></div>';
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const bubble = $('.bubble'), spot = $('.spot'), dim = $('.dim');
  let steps = [], i = 0, open = false, raf = 0;
  const label = v => v[0].toUpperCase() + v.slice(1);

  function build() {
    const view = current();
    steps = (TOURS[view] || []).filter(s => !s.sel || document.querySelector(s.sel));
  }
  function place() {
    raf = 0; if (!open) return;
    const st = steps[i], el = st.sel && document.querySelector(st.sel);
    bubble.classList.remove('center', 'arrow-up', 'arrow-down', 'arrow-left');
    bubble.style.cssText = '';
    const vw = innerWidth, vh = innerHeight, W = Math.min(bubble.offsetWidth || 340, vw - 24), H = bubble.offsetHeight;
    bubble.style.width = W + 'px';
    if (!el) { spot.hidden = true; dim.hidden = false; bubble.classList.add('center'); return; }
    spot.hidden = false; dim.hidden = true;
    const r = el.getBoundingClientRect(), P = 6, G = 18;
    spot.style.cssText = `top:${r.top - P}px;left:${r.left - P}px;width:${r.width + 2 * P}px;height:${r.height + 2 * P}px`;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const clampX = x => Math.max(12, Math.min(vw - W - 12, x)), clampY = y => Math.max(12, Math.min(vh - H - 12, y));
    const arrow = (prop, pos) => bubble.querySelector('.arrow').style.cssText = `${prop}:${pos}px`;
    if (r.left < 260 && r.right + G + W < vw && r.width < 320 && vw >= 800) {
      const top = clampY(cy - 40);
      bubble.classList.add('arrow-left'); bubble.style.top = top + 'px'; bubble.style.left = r.right + P + G + 'px';
      arrow('top', Math.max(14, Math.min(H - 30, cy - top - 8)));
    } else if (r.bottom + P + G + H < vh) {
      const left = clampX(cx - W / 2);
      bubble.classList.add('arrow-up'); bubble.style.top = r.bottom + P + G + 'px'; bubble.style.left = left + 'px';
      arrow('left', Math.max(18, Math.min(W - 34, cx - left - 8)));
    } else if (r.top - P - G - H > 0) {
      const left = clampX(cx - W / 2);
      bubble.classList.add('arrow-down'); bubble.style.top = r.top - P - G - H + 'px'; bubble.style.left = left + 'px';
      arrow('left', Math.max(18, Math.min(W - 34, cx - left - 8)));
    } else { bubble.classList.add('center'); }
  }
  const schedule = () => { if (open && !raf) raf = requestAnimationFrame(place); };
  function show(n, scroll = true) {
    i = n; const st = steps[i], last = i === steps.length - 1;
    $('.b-head b').textContent = st.title; $('p').textContent = st.text;
    $('.count').textContent = `${i + 1} of ${steps.length}`;
    $('.back').hidden = i === 0;
    $('.next').textContent = last ? 'Done' : 'Next';
    const views = Object.keys(TOURS).filter(v => views_.includes(v)), nx = views[(views.indexOf(current()) + 1) % views.length];
    $('.nextpage').hidden = !last; $('.nextpage').textContent = `Tour the ${label(nx)} page`; $('.nextpage').dataset.view = nx;
    const el = st.sel && document.querySelector(st.sel);
    if (el && scroll) el.scrollIntoView({ block: 'nearest' });
    place(); setTimeout(place, 120);
    $('.next').focus({ preventScroll: true });
  }
  const views_ = views;
  function start() {
    build(); if (!steps.length) return;
    open = true; root.hidden = false; btn.setAttribute('aria-expanded', 'true'); show(0);
  }
  function close(refocus = true) {
    open = false; root.hidden = true; btn.setAttribute('aria-expanded', 'false');
    if (refocus) btn.focus({ preventScroll: true });
  }
  btn.addEventListener('click', () => (open ? close() : start()));
  $('.x').addEventListener('click', () => close());
  $('.back').addEventListener('click', () => show(i - 1));
  $('.next').addEventListener('click', () => (i >= steps.length - 1 ? close() : show(i + 1)));
  $('.nextpage').addEventListener('click', e => {
    const v = e.currentTarget.dataset.view; close(false);
    location.hash = '#' + v; setTimeout(start, 80);
  });
  document.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && !e.target.matches('input,textarea,select')) (i >= steps.length - 1 ? close() : show(i + 1));
    else if (e.key === 'ArrowLeft' && i > 0 && !e.target.matches('input,textarea,select')) show(i - 1);
  });
  window.addEventListener('hashchange', () => { if (open) close(false); });
  window.addEventListener('resize', schedule);
  window.addEventListener('scroll', schedule, true);
  new MutationObserver(schedule).observe(document.querySelector('#view'), { childList: true, subtree: true });
}
