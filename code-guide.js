
(function () {
  var MAX_RESULTS = 50;
  var data = [];
  var state = 'idle'; // idle | loading | ready | error
  var errorMsg = '';

  var css = [
    '#cg-btn{font-family:inherit;position:fixed;right:16px;bottom:16px;z-index:9999;background:#a9781f;color:#fff;border:0;border-radius:24px;padding:10px 16px;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,.3);cursor:pointer}',
    '#cg-panel{position:fixed;right:16px;bottom:64px;z-index:9999;width:320px;max-width:calc(100vw - 32px);max-height:70vh;background:#fff;color:#222;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.3);display:none;flex-direction:column;overflow:hidden;font-family:inherit}',
    '#cg-panel.open{display:flex}',
    '#cg-head{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#a9781f;color:#fff;font-size:15px}',
    '#cg-close{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1}',
    '#cg-input{font-family:inherit;margin:10px;padding:9px 10px;border:1px solid #ccc;border-radius:8px;font-size:15px;outline:none}',
    '#cg-input:focus{border-color:#a9781f}',
    '#cg-list{overflow-y:auto;padding:0 10px 10px;flex:1}',
    '.cg-item{padding:8px 10px;border:1px solid #e3e3e3;border-radius:8px;margin-bottom:6px;cursor:pointer}',
    '.cg-item:active{background:#f7ecd6}',
    '.cg-top{display:flex;justify-content:space-between;gap:8px}',
    '.cg-name{font-weight:600;font-size:14px}',
    '.cg-code{font-weight:700;color:#a9781f;font-size:14px;white-space:nowrap}',
    '.cg-sub{font-size:12px;color:#666;margin-top:2px}',
    '.cg-msg{padding:12px;text-align:center;color:#888;font-size:13px}'
  ].join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'cg-btn';
  btn.textContent = '📖 Code လမ်းညွှန်';

  var panel = document.createElement('div');
  panel.id = 'cg-panel';
  panel.innerHTML =
    '<div id="cg-head"><span>Code လမ်းညွှန်</span><button id="cg-close">×</button></div>' +
    '<input id="cg-input" type="search" placeholder="ရှာရန် (ဥပမာ - ဆေးရုံ၊ နာမည်၊ လိပ်စာ)" autocomplete="off">' +
    '<div id="cg-list"></div>';

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var input = panel.querySelector('#cg-input');
  var list = panel.querySelector('#cg-list');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function msg(t) {
    list.innerHTML = '<div class="cg-msg">' + esc(t) + '</div>';
  }

  // Login ဝင်ပြီးရင် codes sheet ကို တစ်ခါတည်း ယူထားမယ်
  function load() {
    if (state === 'loading' || state === 'ready') return;
    if (typeof CONFIG === 'undefined' || typeof secretKey === 'undefined' || !secretKey) return;
    state = 'loading';
    search();
    var url = CONFIG.SCRIPT_URL + '?action=codes&key=' + encodeURIComponent(secretKey);
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && Array.isArray(j.codes)) {
          data = j.codes;
          state = 'ready';
        } else {
          state = 'error';
          errorMsg = (j && j.error === 'unauthorized')
            ? 'Session သက်တမ်းကုန်သွားပါပြီ'
            : 'Apps Script ကို update လုပ်ပြီး Deploy ပြန်လုပ်ပါ';
        }
        search();
      })
      .catch(function () {
        state = 'error';
        errorMsg = 'ချိတ်ဆက်၍ မရပါ';
        search();
      });
  }

  function search() {
    if (state === 'error') { msg(errorMsg); return; }
    if (state === 'loading') { msg('စာရင်း ဖတ်နေသည်...'); return; }
    var q = input.value.trim().toLowerCase();
    if (!q) { msg('ရှာချင်တာကို ရိုက်ထည့်ပါ'); return; }
    var words = q.split(/\s+/);
    var found = data.filter(function (d) {
      var hay = [d.name, d.category, d.address, d.code].join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
    if (!found.length) { msg('မတွေ့ပါ'); return; }
    list.innerHTML = found.slice(0, MAX_RESULTS).map(function (d) {
      return '<div class="cg-item" data-code="' + esc(d.code) + '">' +
        '<div class="cg-top"><span class="cg-name">' + esc(d.name) + '</span>' +
        '<span class="cg-code">' + esc(d.code) + '</span></div>' +
        '<div class="cg-sub">' + esc([d.category, d.address].filter(Boolean).join(' · ')) + '</div>' +
        '</div>';
    }).join('');
  }

  list.addEventListener('click', function (e) {
    var item = e.target.closest('.cg-item');
    if (!item) return;
    var code = item.getAttribute('data-code');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(function () {
        var c = item.querySelector('.cg-code');
        var old = c.textContent;
        c.textContent = 'ကူးပြီး ✓';
        setTimeout(function () { c.textContent = old; }, 900);
      });
    }
  });

  btn.addEventListener('click', function () {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      if (state === 'error') state = 'idle'; 
      load();
      search();
      input.focus();
    }
  });
  panel.querySelector('#cg-close').addEventListener('click', function () {
    panel.classList.remove('open');
  });
  input.addEventListener('input', search);

data ဖျက်မယ်
  var appEl = document.getElementById('app');
  function sync() {
    var on = !appEl || appEl.classList.contains('show');
    btn.style.display = on ? '' : 'none';
    if (on) {
      load();
    } else {
      panel.classList.remove('open');
      data = [];
      state = 'idle';
      input.value = '';
    }
  }
  msg('ရှာချင်တာကို ရိုက်ထည့်ပါ');
  sync();
  if (appEl) new MutationObserver(sync).observe(appEl, { attributes: true, attributeFilter: ['class'] });
})();
