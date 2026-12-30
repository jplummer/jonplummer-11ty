// A working Usage-Chan for the page at /sides/usage-chan/.
//
// fonts.js, lgfx.js, icons.js and screens.js are copied unchanged from
// docs/sim/ in github.com/jplummer/usage-chan. They draw every pixel. This file
// stands in for main.cpp: what is on screen, what a tap does, and when the
// numbers refresh. To update the demo, copy those four files over again.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const g = new LGFX(), T = SCREENS.SHIPPED, canvas = $('screen');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const PIN = '1234', MAX_TRIES = 10, LOCK_BASE = 5, RESET_AT = 3, HOLD_MS = 5000;
  const POLL_MS = 20000, FETCH_MS = 2700, FAIL_MARK_MS = 5000;
  const SPEED = 300000 / POLL_MS;          // five minutes pass in POLL_MS
  const BRIGHT = [32, 64, 110, 175, 255];  // hal.cpp

  let screen = 'dash', digits = '', pressed = -1, tries = 0, lockEnd = 0;
  let holdAt = 0, level = 4, notice = null, boot = 0;
  let lastTry = performance.now(), lastGood = lastTry, fetchAt = 0, failAt = 0, streak = 0;
  let timers = [], drawnAt = 0, dirty = true, seen = true;

  const say = text => { if ($('say').textContent !== text) $('say').textContent = text; };
  const HINT = {
    dash: 'Tap the menu at the top right. Five minutes pass in 20 seconds here.',
    menu: 'Pick a brightness, then tap the X.',
    pin: 'The PIN is 1234. Three wrong ones get you the reset button.',
  };

  // ui.cpp's fmtReset, before the device knows its timezone.
  function inTime(seconds) {
    const mins = Math.floor(seconds / 60), hours = Math.floor(mins / 60), days = Math.floor(hours / 24);
    if (seconds <= 0) return 'resetting';
    if (days > 0) return `in ${days}d ${hours % 24}h`;
    if (hours > 0) return `in ${hours}h ${String(mins % 60).padStart(2, '0')}m`;
    return `in ${mins}m`;
  }
  function age(seconds) {
    if (seconds < 90) return Math.floor(seconds) + 's';
    if (seconds < 5400) return Math.floor(seconds / 60) + 'm';
    return Math.floor(seconds / 3600) + 'h';
  }
  function untilNextMonth() {
    const d = new Date();
    return (Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - d) / 1000;
  }

  function drawDashboard(now) {
    const what = $('what').value, sevenBinds = $('binds').checked;
    const extra = what === 'allowed' || what === 'rejected';
    const e5 = $('e5').value / 100, e7 = $('e7').value / 100;
    const veil = what === 'wifi' ? 'wifi' : (what === 'api' || streak >= 3) ? 'api' : '';
    SCREENS.dashboard(g, T, {
      ok: true, sevenBinds, e5, e7,
      h5: extra && !sevenBinds ? 100 : +$('h5').value,
      d7: extra && sevenBinds ? 100 : +$('d7').value,
      reset5: inTime((1 - e5) * 5 * 3600), reset7: inTime((1 - e7) * 7 * 86400),
      rssi: what === 'wifi' ? 0 : -55,
      fetching: fetchAt > 0, spinPhase: Math.floor(now / 300),
      pollFrac: calm.matches ? 0.4 : Math.min(1, (now - lastTry) / POLL_MS),
      refreshFailed: failAt > 0 && now - failAt < FAIL_MARK_MS, refreshFailing: streak > 0,
      smoke: veil, ageTxt: age((now - lastGood) / 1000 * SPEED),
      overage: extra ? { active: true, status: what, remaining: 0.6, resetTxt: inTime(untilNextMonth()),
                         disabledReason: what === 'rejected' ? 'out_of_credits' : '' } : undefined,
    });
  }

  function draw(now) {
    if (screen === 'dash') drawDashboard(now);
    else if (screen === 'menu') SCREENS.menu(g, T, { highlight: -1, brightness: level });
    else if (screen === 'pin') SCREENS.pin(g, T, { entered: digits.length, pressed });
    else if (screen === 'lock') SCREENS.lockout(g, T, {
      attempt: tries, lockSec: Math.max(0, Math.ceil((lockEnd - now) / 1000)),
      heldMs: holdAt ? now - holdAt : undefined });
    else if (screen === 'boot') SCREENS.boot(g, T, { percent: boot, bootLabel: boot < 60 ? 'Initializing...' : 'Enter PIN...' });
    else SCREENS.error(g, T, notice);
    g.blit(canvas, 4);
    canvas.style.width = '';               // blit sets a fixed width; the page decides
    // The panel's backlight, softened: a browser can't dim as gracefully.
    canvas.style.filter = `brightness(${0.4 + 0.6 * BRIGHT[level] / 255})`;
    drawnAt = now; dirty = false;
  }

  function show(name) {
    screen = name; dirty = true; holdAt = 0; pressed = -1;
    canvas.classList.toggle('hold', name === 'pin' || name === 'lock');
    if (HINT[name]) say(HINT[name]);
  }
  const later = (ms, f) => timers.push(setTimeout(f, ms));

  function restart() {
    timers.forEach(clearTimeout); timers = [];
    digits = ''; boot = 10; show('boot'); say('Restarting.');
    later(500, () => { boot = 60; dirty = true; });
    later(1000, () => show('pin'));
  }
  function erase(title, detail, more) {
    notice = { title, detail, more }; tries = 0; show('error');
    say('Erased. A real one would start setup from the beginning. This one just restarts.');
    later(3500, restart);
  }
  function submit() {
    if (digits === PIN) {
      tries = 0; streak = 0; failAt = 0; fetchAt = 0;
      lastTry = lastGood = performance.now();
      show('dash');
      return;
    }
    tries++; digits = '';
    if (tries >= MAX_TRIES) {
      erase('TOO MANY TRIES', 'Erasing the token, PIN, and WiFi details.', 'When it restarts, you can set it up again.');
      return;
    }
    const seconds = LOCK_BASE * 2 ** (tries - 1);
    lockEnd = performance.now() + seconds * 1000;
    show('lock');
    say(`Wrong PIN, ${tries} of ${MAX_TRIES}. Locked for ${seconds} seconds.` +
        (tries >= RESET_AT ? ' Hold the button to erase and reset, or let go to cancel.' : ''));
  }
  function key(k) {
    if (screen !== 'pin' || k < 0) return;
    if (k === 10) digits = digits.slice(0, -1);
    else if (digits.length < 4) digits += k;
    dirty = true;
    if (digits.length === 4) later(120, submit);
  }
  const onReset = (x, y) => tries >= RESET_AT && x >= 40 && x < 280 && y >= 188 && y < 234;

  // ── Touch, in the panel's own coordinates ──
  function at(ev) {
    const r = canvas.getBoundingClientRect();
    return [(ev.clientX - r.left) * 320 / r.width, (ev.clientY - r.top) * 240 / r.height];
  }
  canvas.addEventListener('pointerdown', ev => {
    const [x, y] = at(ev);
    if (screen === 'pin') { pressed = SCREENS.pinKeyAt(x, y); dirty = true; }
    if (screen === 'lock' && onReset(x, y)) { holdAt = performance.now(); canvas.setPointerCapture(ev.pointerId); }
  });
  canvas.addEventListener('pointermove', ev => {
    if (holdAt && !onReset(...at(ev))) { holdAt = 0; dirty = true; }
  });
  canvas.addEventListener('pointerup', ev => {
    const [x, y] = at(ev);
    if (screen === 'pin') { pressed = -1; key(SCREENS.pinKeyAt(x, y)); dirty = true; }
    else if (screen === 'lock') { holdAt = 0; dirty = true; }
    else if (screen === 'dash') { if (SCREENS.menuButtonHit(x, y)) show('menu'); }
    else if (screen === 'menu') {
      if (x < 20 || x >= 300 || y < 56 || y >= 102) show('dash');
      else if (x >= 110) { level = Math.min(4, Math.floor((x - 110) / 36)); dirty = true; }
    }
  });
  const drop = () => { holdAt = 0; pressed = -1; dirty = true; };
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerleave', () => { if (pressed >= 0) drop(); });
  canvas.addEventListener('contextmenu', ev => { if (screen === 'lock') ev.preventDefault(); });

  // ── The same things from a keyboard ──
  canvas.addEventListener('keydown', ev => {
    const digit = /^[0-9]$/.test(ev.key) ? +ev.key : -1, go = ev.key === 'Enter' || ev.key === ' ';
    if (screen === 'pin' && (digit >= 0 || ev.key === 'Backspace')) key(digit >= 0 ? digit : 10);
    else if (screen === 'menu' && digit >= 1 && digit <= 5) { level = digit - 1; dirty = true; }
    else if (screen === 'menu' && (go || ev.key === 'Escape')) show('dash');
    else if (screen === 'dash' && go) show('menu');
    else if (screen === 'lock' && go && tries >= RESET_AT) { if (!holdAt) holdAt = performance.now(); }
    else return;
    ev.preventDefault();
  });
  canvas.addEventListener('keyup', () => { if (screen === 'lock' && holdAt) drop(); });
  canvas.addEventListener('blur', () => { if (holdAt) drop(); });

  // ── The controls ──
  function labels() {
    for (const id of ['h5', 'e5', 'd7', 'e7']) $(id + 'o').textContent = $(id).value + '%';
    dirty = true;
  }
  $('controls').addEventListener('input', labels);
  $('controls').addEventListener('submit', ev => ev.preventDefault());
  $('what').addEventListener('change', () => {
    streak = 0; failAt = 0; fetchAt = 0;
    lastTry = lastGood = performance.now();
    // Bad news starts now instead of at the next poll.
    if ($('what').value === 'fail') fetchAt = lastTry;
    if (screen === 'menu') show('dash');
    dirty = true;
  });
  $('restart').addEventListener('click', () => { restart(); canvas.focus({ preventScroll: true }); });

  // ── main.cpp's loop ──
  function tick() {
    if (!seen || document.hidden) return;
    const now = performance.now(), what = $('what').value;
    if (screen === 'lock') {
      if (holdAt && now - holdAt >= HOLD_MS) erase('ERASED', 'Restarting...');
      else if (now >= lockEnd && !holdAt) show('pin');
      else if (holdAt || now - drawnAt >= 250) dirty = true;
    }
    if (screen === 'dash') {
      const down = what === 'wifi' || what === 'api';
      if (fetchAt && now - fetchAt >= FETCH_MS) {
        fetchAt = 0; lastTry = now;
        if (what === 'fail') { failAt = now; streak++; } else { lastGood = now; streak = 0; failAt = 0; }
      } else if (!fetchAt && !down && !calm.matches && now - lastTry >= POLL_MS) fetchAt = now;
      if (now - drawnAt >= (fetchAt ? 300 : 1000)) dirty = true;
    }
    if (dirty) draw(now);
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = true; }).observe(canvas);
  labels(); show('dash'); tick();
  setInterval(tick, 50);
})();
