/* ==========================================================
   拾光圣诞 · 祝福层 v3
   <script src="/blessing.js"></script>
   ?fx=1|2|3|4 指定效果，&still=1 直接呈现完成态
   点「✎ 编辑祝福」可现场改文案，改动存 localStorage
   ========================================================== */
(function () {
  'use strict';

  /* ---------- 默认文案（也是「恢复默认」的值） ---------- */
  var DEFAULTS = {
    title: 'Merry Christmas',
    to:    'TO：亲爱的你',
    lines: [
      '圣诞节快乐！',
      '但愿这个冬天，爱与好运同在。',
      '在无法预料的未来里，',
      '我们平安就好。',
      '祝眉目舒展，顺问冬安。'
    ],
    sign:  '你的名字 · 2026 平安夜',
    speed: 105,
    fx:    '1'
  };
  var KEY = 'xmas-blessing-v1';

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  var CFG = Object.assign({}, DEFAULTS, saved);

  var q = new URLSearchParams(location.search);
  var urlFx = q.get('fx');
  var FX = urlFx || CFG.fx || '1';
  var STILL = q.get('still') === '1';

  /* ---------- 结构 ---------- */
  var box = document.createElement('div');
  box.id = 'blessing';
  box.className = 'fx-' + FX + (STILL ? ' still' : '');
  box.innerHTML =
    '<span class="bl-halo"></span>' +
    '<h2 class="bl-title" id="blTitle"></h2>' +
    '<p class="bl-to" id="blTo"></p>' +
    '<div class="bl-body" id="blBody"></div>' +
    '<div class="bl-sign" id="blSign"><i></i><b id="blSignText"></b></div>' +
    '<button class="bl-edit" id="blEdit" type="button">✎ 编辑祝福</button>';
  document.body.appendChild(box);

  var titleEl = box.querySelector('#blTitle');
  var toEl    = box.querySelector('#blTo');
  var bodyEl  = box.querySelector('#blBody');
  var signEl  = box.querySelector('#blSign');
  var signText= box.querySelector('#blSignText');

  var order = [];    // 按顺序的单字 span
  var lines = [];    // 段落元素
  var timers = [];

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function splitInto(el, text) {
    Array.from(String(text)).forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      el.appendChild(s);
      if (c !== ' ') order.push(s);
    });
  }

  function rebuild() {
    clearTimers();
    box.querySelectorAll('.bl-caret').forEach(function (n) { n.remove(); });
    order = []; lines = [];

    titleEl.textContent = CFG.title;
    toEl.innerHTML = '';
    splitInto(toEl, CFG.to);

    bodyEl.innerHTML = '';
    CFG.lines.forEach(function (t) {
      if (!t || !t.trim()) return;
      var p = document.createElement('p');
      p.className = 'bl-line';
      splitInto(p, t);
      bodyEl.appendChild(p);
      lines.push(p);
    });

    signText.textContent = CFG.sign;
    signEl.classList.remove('on');
  }

  function restartTitle() {
    titleEl.style.animation = 'none';
    void titleEl.offsetWidth;
    titleEl.style.animation = '';
  }

  /* ---------- 四种入场 ---------- */
  function typewriter() {
    var caret = document.createElement('span');
    caret.className = 'bl-caret';
    var i = 0;
    (function step() {
      if (i >= order.length) { caret.remove(); signEl.classList.add('on'); return; }
      var el = order[i];
      el.classList.add('on');
      el.parentNode.insertBefore(caret, el.nextSibling);
      i++;
      var pause = /[。！？，、；：]/.test(el.textContent) ? 240 : CFG.speed;
      timers.push(setTimeout(step, pause));
    })();
  }

  function stagger() {
    var base = 620;
    order.forEach(function (s, i) {
      s.style.animationDelay = (base + i * CFG.speed) + 'ms';
    });
    showSign(base + order.length * CFG.speed + 180);
  }

  function lineIn() {
    var base = 620, cursor = base;
    lines.forEach(function (p) {
      p.style.animationDelay = cursor + 'ms';
      p.querySelectorAll('.ch').forEach(function (c, i) {
        c.style.animationDelay = (cursor + 90 + i * 42) + 'ms';
      });
      cursor += 340;
    });
    showSign(cursor + 260);
  }

  function showSign(delay) {
    timers.push(setTimeout(function () { signEl.classList.add('on'); }, Math.max(600, delay)));
  }

  function play() {
    rebuild();
    box.className = 'fx-' + FX + (STILL ? ' still' : '');
    restartTitle();
    if (STILL) return;
    if (FX === '1') typewriter();
    else if (FX === '4') lineIn();
    else stagger();
  }

  /* ==========================================================
     编辑面板
     ========================================================== */
  var editor = null;

  function buildEditor() {
    editor = document.createElement('div');
    editor.id = 'blEditor';
    editor.innerHTML =
      '<div class="bl-mask"></div>' +
      '<div class="bl-card" role="dialog" aria-label="编辑祝福">' +
        '<button class="bl-close" type="button" aria-label="关闭">×</button>' +
        '<h3>编辑祝福</h3>' +
        '<p class="bl-sub">改完点「应用并重播」，这里的内容只存在你自己的浏览器里。</p>' +
        '<div class="bl-field"><label for="blFTitle">英文标题</label>' +
          '<input id="blFTitle" type="text" maxlength="40"></div>' +
        '<div class="bl-field"><label for="blFTo">收件人（TO）</label>' +
          '<input id="blFTo" type="text" maxlength="40"></div>' +
        '<div class="bl-field"><label for="blFLines">祝福正文（每行一句，可多行）</label>' +
          '<textarea id="blFLines" spellcheck="false"></textarea></div>' +
        '<div class="bl-field"><label for="blFSign">署名</label>' +
          '<input id="blFSign" type="text" maxlength="40"></div>' +
        '<div class="bl-row">' +
          '<div class="bl-field"><label for="blFFx">入场效果</label>' +
            '<select id="blFFx">' +
              '<option value="1">① 打字机</option>' +
              '<option value="2">② 光晕渐显</option>' +
              '<option value="3">③ 星芒点亮</option>' +
              '<option value="4">④ 逐行落下</option>' +
            '</select></div>' +
          '<div class="bl-field"><label for="blFSpeed">浮现速度</label>' +
            '<div class="bl-speed"><input id="blFSpeed" type="range" min="60" max="240" step="5">' +
            '<output id="blFSpeedOut">105 ms</output></div></div>' +
        '</div>' +
        '<div class="bl-actions">' +
          '<button class="bl-btn" id="blReset" type="button">恢复默认</button>' +
          '<span class="grow"></span>' +
          '<button class="bl-btn" id="blCancel" type="button">取消</button>' +
          '<button class="bl-btn primary" id="blApply" type="button">应用并重播</button>' +
        '</div>' +
        '<p class="bl-tip">提示：署名会跟在一条金色短线的后面；祝福换行越多，整块会越高。</p>' +
      '</div>';
    document.body.appendChild(editor);

    editor.querySelector('.bl-mask').onclick = closeEditor;
    editor.querySelector('.bl-close').onclick = closeEditor;
    editor.querySelector('#blCancel').onclick = closeEditor;
    editor.querySelector('#blReset').onclick = fillEditor;
    editor.querySelector('#blApply').onclick = applyEditor;

    var sp = editor.querySelector('#blFSpeed');
    sp.oninput = function () {
      editor.querySelector('#blFSpeedOut').textContent = this.value + ' ms';
    };

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && editor.classList.contains('open')) closeEditor();
    });
  }

  function fillEditor() {
    var src = (this && this.id === 'blReset') ? DEFAULTS : CFG;
    editor.querySelector('#blFTitle').value = src.title;
    editor.querySelector('#blFTo').value = src.to;
    editor.querySelector('#blFLines').value = src.lines.join('\n');
    editor.querySelector('#blFSign').value = src.sign;
    editor.querySelector('#blFFx').value = src.fx || '1';
    editor.querySelector('#blFSpeed').value = src.speed;
    editor.querySelector('#blFSpeedOut').textContent = src.speed + ' ms';
  }

  function openEditor() {
    if (!editor) buildEditor();
    fillEditor();
    editor.classList.add('open');
  }

  function closeEditor() {
    if (editor) editor.classList.remove('open');
  }

  function applyEditor() {
    var next = {
      title: editor.querySelector('#blFTitle').value.trim() || DEFAULTS.title,
      to:    editor.querySelector('#blFTo').value.trim(),
      lines: editor.querySelector('#blFLines').value.split('\n')
               .map(function (s) { return s.trim(); })
               .filter(function (s) { return s.length; }),
      sign:  editor.querySelector('#blFSign').value.trim(),
      speed: Number(editor.querySelector('#blFSpeed').value) || DEFAULTS.speed,
      fx:    editor.querySelector('#blFFx').value || '1'
    };
    if (!next.lines.length) next.lines = DEFAULTS.lines.slice();

    CFG = next;
    try { localStorage.setItem(KEY, JSON.stringify(CFG)); } catch (e) {}

    var fxChanged = next.fx !== FX;
    FX = next.fx;
    closeEditor();

    if (fxChanged) {
      // 让地址栏与选择保持一致，同时保证 sway 类动画从头播
      var u = new URL(location.href);
      u.searchParams.set('fx', FX);
      u.searchParams.delete('still');
      location.replace(u.toString());
      return;
    }
    play();
  }

  box.querySelector('#blEdit').addEventListener('click', openEditor);

  /* ---- 演示切换器（并入正式版时整段删除） ---- */
  if (!STILL) {
    var bar = document.createElement('div');
    bar.id = 'blSwitch';
    ['① 打字机', '② 光晕渐显', '③ 星芒点亮', '④ 逐行落下'].forEach(function (label, idx) {
      var n = String(idx + 1);
      var b = document.createElement('button');
      b.textContent = label;
      if (n === FX) b.className = 'active';
      b.onclick = function () { location.search = '?fx=' + n; };
      bar.appendChild(b);
    });
    var rp = document.createElement('button');
    rp.textContent = '↻ 重播';
    rp.onclick = play;
    bar.appendChild(rp);
    document.body.appendChild(bar);
  }

  play();

  // 调试用：?edit=1 直接打开编辑面板
  if (q.get('edit') === '1') openEditor();
})();
