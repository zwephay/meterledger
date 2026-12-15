(function () {
  var DATA_URL = 'codes.json';
  var MAX_RESULTS = 50;
  var data = [];
  var loaded = false;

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
    '.cg-item:active{background:#eef4ff}',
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
    '<div id="cg-list"><div class="cg-msg">ရှာချင်တာကို ရိုက်ထည့်ပါ</div></div>';

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var input = panel.querySelector('#cg-input');
  var list = panel.querySelector('#cg-list');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function load() {
    if (loaded) return;
    fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) { data = j; loaded = true; })
      .catch(function () {
        list.innerHTML = '<div class="cg-msg">codes.json ကို ဖတ်မရပါ</div>';
      });
  }

  function search() {
    var q = input.value.trim().toLowerCase();
    if (!q) {
      list.innerHTML = '<div class="cg-msg">ရှာချင်တာကို ရိုက်ထည့်ပါ</div>';
      return;
    }
    var words = q.split(/\s+/);
    var found = data.filter(function (d) {
      var hay = [d.name, d.category, d.address, d.code].join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
    if (!found.length) {
      list.innerHTML = '<div class="cg-msg">မတွေ့ပါ</div>';
      return;
    }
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
    if (panel.classList.contains('open')) { load(); input.focus(); }
  });
  panel.querySelector('#cg-close').addEventListener('click', function () {
    panel.classList.remove('open');
  });
  input.addEventListener('input', search);

  var appEl = document.getElementById('app');
  function sync() {
    var on = !appEl || appEl.classList.contains('show');
    btn.style.display = on ? '' : 'none';
    if (!on) panel.classList.remove('open');
  }
  sync();
  if (appEl) new MutationObserver(sync).observe(appEl, { attributes: true, attributeFilter: ['class'] });
})();
