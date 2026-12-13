'use strict';
(() => {
  const $ = (selector) => document.querySelector(selector);
  const main = $('main'),
    device = $('.device'),
    stage = $('#stage'),
    board = $('#board'),
    keys = $('#keys'),
    slider = $('#layout');
  const help = $('dialog'),
    toggle = $('#toggle'),
    full = $('#full');
  const menu = $('#menuButton');
  const nav = $('#siteLinks');
  const heading = $('.heading');
  const t = (zh, tw, en) => (currentLang === 'en' ? en : currentLang === 'zh-TW' ? tw : zh);
  const keyCount = (n) => n + t(' 键', ' 鍵', ' keys');
  const layouts = [61, 68, 84, 87, 98, 104];
  const variants = ['60%', '65%', '75%', 'TKL', '紧凑全尺寸', '全尺寸'];
  const icon = (id, cls = '') => '<svg class="' + cls + '"><use href="#i-' + id + '"/></svg>';
  const caps = new Map();
  function define(code, label, name = label, style = 'mod') {
    caps.set(code, { code, label, name, style });
  }
  function pair(code, upper, lower, name = lower, style = '') {
    define(code, '<span>' + upper + '</span><span>' + lower + '</span>', name, 'stack ' + style);
  }
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    define('Key' + letter, letter, letter, ['F', 'J'].includes(letter) ? 'homekey' : '');
  [...'1234567890'].forEach((d, i) => pair('Digit' + d, '!@#$%^&*()'[i], d));
  pair('Backquote', '~', '`');
  pair('Minus', '_', '-');
  pair('Equal', '+', '=');
  pair('BracketLeft', '{', '[');
  pair('BracketRight', '}', ']');
  pair('Backslash', '|', '\\');
  pair('Semicolon', ':', ';');
  pair('Quote', '"', "'");
  pair('Comma', '&lt;', ',');
  pair('Period', '&gt;', '.');
  pair('Slash', '?', '/');
  define('Escape', 'Esc');
  for (let n = 1; n <= 12; n++) define('F' + n, 'F' + n, 'F' + n, n >= 5 && n <= 8 ? 'mod' : 'small');
  for (const [code, text] of Object.entries({
    Insert: 'Ins',
    Home: 'Home',
    PageUp: 'PgUp',
    Delete: 'Del',
    End: 'End',
    PageDown: 'PgDn',
    PrintScreen: 'PrtSc',
    ScrollLock: 'ScrLk',
    Pause: 'Pause',
    CapsLock: 'Caps Lock',
  }))
    define(code, text, code === 'CapsLock' ? 'Caps Lock' : text, text.length === 5 ? 'mod tiny' : 'mod');
  define('Tab', icon('tab') + 'Tab', 'Tab');
  define('Backspace', 'Backspace' + icon('back'), 'Backspace');
  define('Enter', 'Enter' + icon('enter'), 'Enter');
  define('Space', '', 'Space', 'space');
  define('ContextMenu', icon('menu'), 'Menu');
  for (const side of ['Left', 'Right']) {
    const prefix = side === 'Left' ? '左 ' : '右 ';
    define('Shift' + side, icon('shift') + 'Shift', prefix + 'Shift');
    define('Control' + side, 'Ctrl', prefix + 'Ctrl');
    define('Alt' + side, 'Alt', prefix + 'Alt');
    define('Meta' + side, icon('win', 'windows'), prefix + 'Win');
  }
  for (const [i, dir] of ['Left', 'Up', 'Right', 'Down'].entries())
    define(
      'Arrow' + dir,
      '<svg class="arrow" style="transform:rotate(' + i * 90 + 'deg)"><use href="#i-back"/></svg>',
      '←↑→↓'[i],
    );
  for (let n = 0; n <= 9; n++) define('Numpad' + n, String(n), 'Num ' + n, n === 5 ? 'homekey' : '');
  for (const [op, symbol] of Object.entries({
    Divide: '/',
    Multiply: '*',
    Subtract: '−',
    Add: '+',
    Decimal: '.',
    Enter: 'Enter',
  }))
    define('Numpad' + op, symbol, 'Num ' + symbol, op === 'Decimal' ? '' : op === 'Enter' ? 'mod tiny' : 'mod');
  pair('NumLock', 'Num', 'Lock', 'Num Lock', 'mod tiny');

  // Geometry uses physical key pitch (U), including the gap on both sides.
  function geometry(size) {
    const list = [];
    const compact = size === 68 || size === 84,
      narrow = size === 98,
      short = compact || narrow;
    const y = size <= 68 ? 0 : compact ? 1 : 1.5;
    const width = { 61: 15, 68: 16, 84: 16, 87: 18.5, 98: 19.5, 104: 23 }[size];
    const row = (x, y, items) => {
      for (const item of items) {
        const [code, w = 1, h = 1] = Array.isArray(item) ? item : [item];
        list.push({ code, x, y, w, h });
        x += w;
      }
    };
    const letters = (s) => Array.from(s, (c) => 'Key' + c);
    const functions = Array.from({ length: 12 }, (_, i) => 'F' + (i + 1));
    const sys = ['PrintScreen', 'ScrollLock', 'Pause'];
    if (size === 84) row(0, 0, ['Escape', ...functions, ...sys]);
    if (size >= 87) {
      row(0, 0, ['Escape']);
      for (let i = 0; i < 3; i++) row(2 + 4.5 * i, 0, functions.slice(i * 4, i * 4 + 4));
      row(15.5, 0, narrow ? ['PrintScreen', 'Delete', 'Home', 'End'] : sys);
    }
    row(0, y, [
      size <= 68 ? 'Escape' : 'Backquote',
      ...Array.from('1234567890', (d) => 'Digit' + d),
      'Minus',
      'Equal',
      ['Backspace', 2],
    ]);
    row(0, y + 1, [['Tab', 1.5], ...letters('QWERTYUIOP'), 'BracketLeft', 'BracketRight', ['Backslash', 1.5]]);
    row(0, y + 2, [['CapsLock', 1.75], ...letters('ASDFGHJKL'), 'Semicolon', 'Quote', ['Enter', 2.25]]);
    row(0, y + 3, [
      ['ShiftLeft', 2.25],
      ...letters('ZXCVBNM'),
      'Comma',
      'Period',
      'Slash',
      ['ShiftRight', short ? 1.75 : 2.75],
    ]);
    const right = short
      ? ['AltRight', 'ContextMenu', 'ControlRight']
      : ['AltRight', 'MetaRight', 'ContextMenu', 'ControlRight'].map((k) => [k, 1.25]);
    row(0, y + 4, [['ControlLeft', 1.25], ['MetaLeft', 1.25], ['AltLeft', 1.25], ['Space', 6.25], ...right]);
    if (compact) ['Delete', 'Home', 'PageUp', 'PageDown'].forEach((k, i) => row(15, y + i, [k]));
    if (size === 87 || size === 104) {
      row(15.5, y, ['Insert', 'Home', 'PageUp']);
      row(15.5, y + 1, ['Delete', 'End', 'PageDown']);
    }
    if (size !== 61) {
      const x = compact ? 13 : narrow ? 13.25 : 15.5;
      row(x + 1, y + 3, ['ArrowUp']);
      row(x, y + 4, ['ArrowLeft', 'ArrowDown', 'ArrowRight']);
    }
    if (narrow || size === 104) {
      const x = width - 4;
      row(x, y, ['NumLock', 'NumpadDivide', 'NumpadMultiply', 'NumpadSubtract']);
      row(x, y + 1, ['Numpad7', 'Numpad8', 'Numpad9', ['NumpadAdd', 1, 2]]);
      row(x, y + 2, ['Numpad4', 'Numpad5', 'Numpad6']);
      row(x, y + 3, ['Numpad1', 'Numpad2', 'Numpad3', ['NumpadEnter', 1, 2]]);
      row(x + Number(narrow), y + 4, [['Numpad0', narrow ? 1 : 2], 'NumpadDecimal']);
    }
    return { list, width, height: y + 5 };
  }

  // No text values, sequences or timestamps are persisted.
  const storageKey = 'koomze.keyboard-test.v1';
  let saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(storageKey)) || {};
  } catch {}
  const tested = new Set(Array.isArray(saved.tested) ? saved.tested.filter((k) => caps.has(k)) : []);
  const pressed = new Set(),
    nodes = new Map(),
    lamps = new Map();
  let count = Number.isSafeInteger(saved.count) ? saved.count : 0;
  let index = layouts.includes(saved.size) ? layouts.indexOf(saved.size) : 3;
  let dark = saved.dark === true,
    active = window.top === window,
    away = false;
  let layout,
    last = '',
    escTimer,
    saveTimer,
    hintTimer;
  function save() {
    clearTimeout(saveTimer);
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          tested: [...tested].sort(),
          count,
          size: layouts[index],
          dark,
        }),
      );
    } catch {}
  }
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 180);
  }
  function hideHint() {
    clearTimeout(hintTimer);
    $('.hint').hidden = true;
  }
  function hint(message) {
    clearTimeout(hintTimer);
    $('#hint').textContent = message;
    $('.hint').hidden = false;
    hintTimer = setTimeout(hideHint, 4000);
  }
  function setTheme() {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
    $('#theme').title = $('#theme').ariaLabel = dark
      ? t('切换浅色模式', '切換淺色模式', 'Light mode')
      : t('切换深色模式', '切換深色模式', 'Dark mode');
  }
  function sizeBoard() {
    // The layout selector stays put even when the case loses its function row.
    const available = main.clientWidth - 2;
    // Measure the toolbar and wrist rest at the new viewport width, not the previous mobile width.
    device.style.width = available + 'px';
    const padding = parseFloat(getComputedStyle(device).paddingTop) * 2;
    const overhead = main.getBoundingClientRect().height - stage.getBoundingClientRect().height - padding;
    const spare = innerHeight - $('header').offsetHeight - overhead;
    const limit = innerWidth <= 760 && innerHeight > 540 ? 61 : Math.min(61, Math.max(38, (spare - 1) / 7.04));
    const zoomed = innerWidth <= 760 && stage.classList.contains('zoomed');
    const pitch = available / (layout.width + 0.54);
    const unit = zoomed ? Math.max(42, pitch) : Math.min(pitch, limit);
    const height = (layout.height + 0.54) * unit;
    // The tallest board is either the 84-key or the 87-key layout.
    const reserve = Math.max(6.54 * Math.min(limit, available / 16.54), 7.04 * Math.min(limit, available / 19.04));
    device.style.setProperty('--unit', unit + 'px');
    device.style.width = Math.min(available, (layout.width + 0.54) * unit) + 'px';
    device.style.paddingBlock = (zoomed ? 0 : Math.max(0, (reserve - height) / 2)) + 'px';
    board.style.width = layout.width + 'em';
    board.style.height = layout.height + 'em';
  }
  function draw(next, animate = true) {
    const frame = [$('#shell'), $('.meta'), $('.metrics')];
    const old = new Map();
    hideHint();
    const motion = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (motion) {
      for (const el of frame) old.set(el, el.getBoundingClientRect());
      nodes.forEach((el, code) => old.set(code, el.getBoundingClientRect()));
    }
    for (const el of [...frame, device]) el.getAnimations().forEach((a) => a.cancel());
    index = next;
    slider.value = index;
    $('.scale').style.setProperty('--pos', index * 20 + '%');
    const variant =
      index === 4
        ? t(variants[4], '緊湊全尺寸', 'Compact full-size')
        : index === 5
          ? t(variants[5], '全尺寸', 'Full-size')
          : variants[index];
    const text = keyCount(layouts[index]) + ' · ' + variant;
    $('#layoutName').textContent = text;
    slider.setAttribute('aria-valuetext', text);
    [...$('.steps').children].forEach((b, i) => {
      b.setAttribute('aria-pressed', i === index);
      $('.ticks').children[i].classList.toggle('filled', i <= index);
    });
    layout = geometry(layouts[index]);
    nodes.clear();
    const frag = document.createDocumentFragment();
    for (const { code, x, y, w, h } of layout.list) {
      const { label, style } = caps.get(code);
      const key = document.createElement('div');
      key.dataset.code = code;
      key.className = 'key ' + style;
      key.classList.toggle('done', tested.has(code));
      key.classList.toggle('down', pressed.has(code));
      key.style.cssText = 'left:' + x + 'em;top:' + y + 'em;width:' + w + 'em;height:' + h + 'em';
      const direct = label.startsWith('<svg') && !label.includes('Shift') && code !== 'Tab';
      key.innerHTML =
        '<div class="cap">' + (direct ? label : '<span class="label">' + label + '</span>') + '</div>';
      nodes.set(code, key);
      frag.append(key);
    }
    if ([87, 104].includes(layouts[index])) {
      const dots = document.createElement('div');
      dots.className = 'lamps';
      dots.style.cssText = 'left:15.5em;top:3.5em;width:3em';
      dots.innerHTML = '<i data-lock="NumLock"></i><i data-lock="CapsLock"></i><i data-lock="ScrollLock"></i>';
      for (const dot of dots.children) dot.classList.toggle('on', !!lamps.get(dot.dataset.lock));
      frag.append(dots);
    }
    keys.replaceChildren(frag);
    sizeBoard();
    if (motion) {
      const positions = Array.from(nodes, ([code, el]) => [el, old.get(code), el.getBoundingClientRect()]);
      const timing = { duration: 240, easing: 'cubic-bezier(.22,.75,.28,1)' };
      // Keep the readouts and toolbar at their native scale while the chassis changes width.
      device.animate([{ width: old.get(frame[0]).width + 'px' }, { width: device.style.width }], timing);
      for (const el of frame) {
        const prev = old.get(el);
        const now = el.getBoundingClientRect();
        const dy = prev.top - now.top + (prev.height - now.height) / 2;
        const start = 'translateY(' + dy + 'px) scaleY(' + prev.height / now.height + ')';
        el.animate([{ transform: start }, { transform: 'none' }], timing);
      }
      for (const [el, prev, now] of positions) {
        const dx = prev ? prev.x - now.x + (prev.width - now.width) / 2 : 0;
        const dy = prev ? prev.y - now.y + (prev.height - now.height) / 2 : 0;
        const start = prev
          ? {
              transform:
                'translate(' +
                dx +
                'px,' +
                dy +
                'px) scale(' +
                prev.width / now.width +
                ',' +
                prev.height / now.height +
                ')',
            }
          : { opacity: 0, transform: 'translateY(6px)' };
        el.animate([start, { transform: 'none', opacity: 1 }], timing);
      }
    }
    updateStats();
    saveSoon();
  }
  function updateStats() {
    const n = [...nodes.keys()].filter((code) => tested.has(code)).length;
    $('#tested').textContent = n;
    $('#total').textContent = nodes.size;
    $('#count').textContent = count.toLocaleString(currentLang);
    $('.track').setAttribute('aria-valuemax', nodes.size);
    $('.track').setAttribute('aria-valuenow', n);
    $('#fill').style.width = (n / nodes.size) * 100 + '%';
    showKeys();
    statusText(n === nodes.size);
  }
  function keyName(code) {
    const name = caps.get(code)?.name || '—';
    return currentLang === 'en' ? name.replace(/^左 /, 'L ').replace(/^右 /, 'R ') : name;
  }
  function showKeys() {
    heading.classList.toggle('pressing', pressed.size > 0);
    const names = Array.from(pressed, keyName);
    $('#keyTitle').textContent =
      names.length || !last ? t('当前按键', '目前按鍵', 'Current key') : t('最近按键', '最近按鍵', 'Last key');
    if (!names.length) names.push(keyName(last));
    const text = names.join(' + ');
    const current = $('#current');
    current.replaceChildren(
      ...names.map((name, i) => {
        const part = document.createElement('span');
        part.textContent = (i ? ' + ' : '') + name;
        return part;
      }),
    );
    current.title = text;
    current.classList.toggle('long', text.length > 10);
  }
  function statusText(complete = Number($('#tested').textContent) === nodes.size) {
    const running = active && !away && !help.open;
    const status = running
      ? t('检测中', '檢測中', 'Listening')
      : active
        ? t('已离开', '已離開', 'Away')
        : count
          ? t('已暂停', '已暫停', 'Paused')
          : t('开始检测', '開始檢測', 'Start');
    const text = !active
      ? t('点击键盘继续测试', '點擊鍵盤繼續測試', 'Click the keyboard to resume')
      : away
        ? t('进度已保留，返回页面继续测试', '進度已保留，返回頁面繼續測試', 'Progress saved. Return to resume.')
        : complete
          ? t('当前配列已全部测完', '目前配列已全部測完', 'All keys tested')
          : count
            ? t('长按 Esc 一秒可暂停检测', '長按 Esc 一秒可暫停檢測', 'Hold Esc for one second to pause')
            : t(
                '按任意键开始，支持多键同时测试',
                '按任意鍵開始，支援多鍵同時測試',
                'Press one or more keys to start',
              );
    if ($('#sub').textContent !== text) $('#sub').textContent = text;
    if (toggle.querySelector('span').textContent !== status) toggle.querySelector('span').textContent = status;
    toggle.classList.toggle('off', !running);
    toggle.title = toggle.ariaLabel = running
      ? t('暂停检测（长按 Esc）', '暫停檢測（長按 Esc）', 'Pause (hold Esc)')
      : t('继续检测', '繼續檢測', 'Resume');
    toggle.querySelector('use').setAttribute('href', running ? '#i-pause' : '#i-play');
  }

  // Keep shortcuts outside the tester and in dialogs under normal browser control.
  function focusBoard() {
    if (active && !help.open && !away && !nav.classList.contains('expanded')) stage.focus({ preventScroll: true });
  }
  function releaseAll() {
    clearTimeout(escTimer);
    pressed.forEach((code) => nodes.get(code)?.classList.remove('down'));
    pressed.clear();
    showKeys();
  }
  function setActive(value) {
    releaseAll();
    active = value;
    if (value) {
      away = false;
      focusBoard();
    } else {
      unlock();
      toggle.focus({ preventScroll: true });
    }
    statusText();
  }
  function onFocusChange(event) {
    away = event.type === 'blur' || document.hidden || !document.hasFocus();
    if (away) {
      releaseAll();
      save();
    } else focusBoard();
    statusText();
  }
  function readLamps(event) {
    for (const lock of ['NumLock', 'CapsLock', 'ScrollLock']) lamps.set(lock, event.getModifierState(lock));
    for (const dot of keys.querySelectorAll('[data-lock]'))
      dot.classList.toggle('on', lamps.get(dot.dataset.lock));
  }
  function capture(e) {
    if (!active || away || help.open || document.activeElement !== stage) return;
    if (e.cancelable) e.preventDefault();
    readLamps(e);
    const code = e.code;
    if (!caps.has(code)) return;
    if (e.type === 'keyup') {
      // Some systems dispatch PrintScreen only on release.
      if (code === 'PrintScreen' && !pressed.has(code)) {
        last = code;
        tested.add(code);
        count++;
        nodes.get(code)?.classList.add('done');
        updateStats();
        saveSoon();
      }
      if (code === 'Escape') clearTimeout(escTimer);
      pressed.delete(code);
      nodes.get(code)?.classList.remove('down');
      showKeys();
      return;
    }
    if (e.repeat || pressed.has(code)) return;
    if (code === 'Escape') escTimer = setTimeout(() => setActive(false), 950);
    last = code;
    pressed.add(code);
    tested.add(code);
    nodes.get(code)?.classList.add('done', 'down');
    if (stage.classList.contains('zoomed') && innerWidth <= 760) {
      const key = nodes.get(code);
      if (key) {
        const k = key.getBoundingClientRect(),
          s = stage.getBoundingClientRect();
        if (k.left < s.left || k.right > s.right) stage.scrollLeft += k.x - s.x + (k.width - s.width) / 2;
      }
    }
    count++;
    updateStats();
    saveSoon();
    if (!nodes.has(code))
      hint(
        keyName(code) +
          t(' 不在当前配列中，可切换配列查看', ' 不在目前配列中，可切換配列查看', ' is outside this layout'),
      );
  }
  stage.addEventListener('keydown', capture, true);
  stage.addEventListener('keyup', capture, true);
  stage.addEventListener('contextmenu', (e) => {
    if (active && (e.button !== 2 || pressed.has('ContextMenu') || e.shiftKey)) e.preventDefault();
  });
  stage.addEventListener(
    'wheel',
    (e) => {
      if (active && e.ctrlKey) e.preventDefault();
    },
    { passive: false },
  );
  window.addEventListener('blur', onFocusChange);
  window.addEventListener('focus', onFocusChange);
  document.addEventListener('visibilitychange', onFocusChange);
  window.addEventListener('pagehide', () => {
    releaseAll();
    save();
    unlock();
  });
  window.addEventListener('pageshow', onFocusChange);
  window.addEventListener('resize', sizeBoard);
  stage.addEventListener('click', () => (active ? focusBoard() : setActive(true)));
  $('#zoom').addEventListener('click', (e) => {
    const zoomed = stage.classList.toggle('zoomed');
    e.currentTarget.setAttribute('aria-pressed', zoomed);
    e.currentTarget.textContent = zoomed ? t('缩小', '縮小', 'Fit') : t('放大', '放大', 'Zoom');
    stage.scrollLeft = 0;
    sizeBoard();
    focusBoard();
  });
  toggle.addEventListener('click', () => setActive(!active));
  $('#reset').addEventListener('click', () => {
    tested.clear();
    last = '';
    count = 0;
    releaseAll();
    nodes.forEach((node) => node.classList.remove('done'));
    hideHint();
    updateStats();
    save();
    focusBoard();
  });
  $('#theme').addEventListener('click', () => {
    dark = !dark;
    setTheme();
    saveSoon();
    focusBoard();
  });
  $('#help').addEventListener('click', () => {
    releaseAll();
    unlock();
    help.showModal();
  });
  for (const b of help.querySelectorAll('button')) b.addEventListener('click', () => help.close());
  help.addEventListener('close', () => {
    focusBoard();
    statusText();
  });
  for (const [i, n] of layouts.entries()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = n;
    b.addEventListener('click', () => {
      if (index !== i) draw(i);
      focusBoard();
    });
    $('.steps').append(b);
    $('.ticks').append(document.createElement('i'));
  }
  slider.addEventListener('input', () => {
    if (+slider.value !== index) draw(+slider.value);
  });
  slider.addEventListener('change', focusBoard);
  slider.addEventListener('keydown', (e) => {
    if (active) {
      focusBoard();
      capture(e);
    }
  });
  slider.addEventListener('pointerup', () => requestAnimationFrame(focusBoard));
  slider.addEventListener('pointercancel', focusBoard);
  // A click on empty page space must not leave a range or a button focused.
  document.addEventListener('click', (e) => {
    if (!help.open && !e.target.closest('button,input,dialog,label,select,a')) focusBoard();
  });
  document.addEventListener('focusout', () => {
    if (pressed.size) releaseAll();
  });
  document.addEventListener('pointerup', () =>
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) focusBoard();
    }),
  );
  const keyboard = navigator.keyboard;
  const canLock = typeof keyboard?.lock === 'function' && window.top === window;
  $('#lockOption').hidden = !canLock || !document.fullscreenEnabled;
  full.hidden = !document.fullscreenEnabled;
  function unlock() {
    if (canLock) keyboard.unlock();
  }
  full.addEventListener('click', async () => {
    focusBoard();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen();
        if (canLock && active && $('#lock').checked) {
          // Leave Escape, OS keys and browser emergency exits to the platform.
          const extra = [...caps.keys()].filter((k) => !['Escape', 'MetaLeft', 'MetaRight'].includes(k));
          try {
            await keyboard.lock(extra);
            if (!active || help.open || !document.fullscreenElement) unlock();
            else
              hint(
                t(
                  '已启用全屏按键捕获，系统快捷键仍可能生效',
                  '已啟用全螢幕按鍵擷取，系統快捷鍵仍可能生效',
                  'Keyboard capture enabled. System shortcuts may still work.',
                ),
              );
          } catch {
            hint(
              t(
                '未获得扩展按键权限，继续使用常规检测',
                '未取得擴充按鍵權限，繼續使用一般檢測',
                'Keyboard capture unavailable. Standard testing is still active.',
              ),
            );
          }
        }
      }
    } catch {
      hint(
        t(
          '当前浏览器或网站未允许全屏，仍可继续测试',
          '目前瀏覽器或網站未允許全螢幕，仍可繼續測試',
          'Full screen unavailable. You can continue testing.',
        ),
      );
    }
    focusBoard();
  });
  function updateFullscreen() {
    const expanded = !!document.fullscreenElement;
    full.innerHTML = icon(expanded ? 'exit' : 'full');
    full.title = full.ariaLabel = expanded
      ? t('退出全屏', '退出全螢幕', 'Exit full screen')
      : t('全屏测试', '全螢幕測試', 'Full screen');
  }
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) unlock();
    updateFullscreen();
    releaseAll();
    focusBoard();
    sizeBoard();
  });
  function setMenu(open) {
    nav.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    if (open) {
      releaseAll();
      menu.focus({ preventScroll: true });
    } else focusBoard();
  }
  $('#langSelect').addEventListener('keyup', (event) => {
    if (event.key === 'Escape' || event.key === 'Enter') focusBoard();
  });
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('expanded')));
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('expanded') && !menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('expanded')) {
      e.preventDefault();
      setMenu(false);
    }
  });
  matchMedia('(max-width: 1023px)').addEventListener('change', () => setMenu(false));
  nav.querySelector('[aria-current]').addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
    if (window.scrollY <= 24) $('#topBar').classList.add('nav-arrival');
    focusBoard();
  });

  function applyLanguage() {
    document.title = 'KOOMZE 科曼者 | ' + t('键盘测试', '鍵盤測試', 'Keyboard Test');
    menu.ariaLabel = t('导航菜单', '導覽選單', 'Navigation menu');
    $('.lang-switch').title = $('#langSelect').ariaLabel = t('切换语言', '切換語言', 'Language');
    $('#help').title = $('#help').ariaLabel = t('使用说明', '使用說明', 'Help');
    $('.close').ariaLabel = t('关闭', '關閉', 'Close');
    $('.intro').ariaLabel = t('测试选项', '測試選項', 'Test settings');
    stage.ariaLabel = t('实体键盘测试区', '實體鍵盤測試區', 'Keyboard test area');
    slider.ariaLabel = t('键盘配列', '鍵盤配列', 'Layout');
    $('.metrics').ariaLabel = t('测试结果', '測試結果', 'Test results');
    $('.track').ariaLabel = t('已检测按键', '已檢測按鍵', 'Keys tested');
    $('#zoom').textContent = stage.classList.contains('zoomed')
      ? t('缩小', '縮小', 'Fit')
      : t('放大', '放大', 'Zoom');
    [...$('.steps').children].forEach((b, i) => (b.ariaLabel = keyCount(layouts[i])));
    setTheme();
    updateFullscreen();
    draw(index, false);
    focusBoard();
  }
  initCommon(applyLanguage);
  initDynamicNav(location.protocol === 'file:' ? [] : null);
  applyLanguage();
})();
