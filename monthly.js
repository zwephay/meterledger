/* monthly.js — adds a "လချုပ်" tab (monthly summary) to the Meter & Ledger page.
 * Uses the page's existing login (secretKey) and CONFIG.SCRIPT_URL.
 * Load it after the main script (and after rate-sim.js if you use it):
 *   <script src="monthly.js"></script>
 */
(function () {
  'use strict';
  var tabSingle = document.getElementById('tabSingle');
  var tabMulti = document.getElementById('tabMulti');
  var nav = document.querySelector('nav.tabs');
  var main = document.querySelector('main');
  if (!tabSingle || !tabMulti || !nav || !main) return;

  var css = [
    'nav.tabs{overflow-x:auto}',
    '.tab-btn{white-space:nowrap}',
    '.mo-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}',
    '.mo-meta{font-size:12.5px;color:var(--text-muted)}',
    '.mo-ghost{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:10px;padding:8px 14px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer}',
    '.mo-ghost:hover{border-color:var(--gold);color:var(--gold)}',
    '.mo-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}',
    '.mo-chip{border:1.5px solid var(--border);background:var(--card-bg);color:var(--text);border-radius:999px;padding:7px 16px;font-family:"IBM Plex Mono",monospace;font-size:13.5px;font-weight:600;cursor:pointer;transition:.15s}',
    '.mo-chip:hover{border-color:var(--gold);color:var(--gold)}',
    '.mo-chip.active{background:linear-gradient(145deg,var(--gold-light),var(--gold));border-color:transparent;color:#fff;box-shadow:0 6px 16px -7px rgba(169,120,31,.55)}',
    '.mo-scroll{overflow-x:auto}',
    'table.mo{min-width:1380px}',
    'table.mo th{white-space:nowrap}',
    'table.mo thead th.g-b{background:var(--orange-bg)}',
    'table.mo thead th.g-c{background:var(--green-bg)}',
    'table.mo thead th.g-o{background:var(--blue-bg)}',
    'table.mo thead th.g-r{background:var(--pink-bg)}',
    'table.mo thead th.g-k{background:var(--card-bg-2)}',
    '.mo-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}',
    '.mo-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;box-shadow:var(--shadow-card)}',
    '.mo-card .l{font-size:12px;color:var(--text-muted);margin-bottom:4px}',
    '.mo-card .v{font-family:"IBM Plex Mono",monospace;font-weight:700;font-size:20px;color:var(--text);word-break:break-all}',
    '.mo-card .v.g{color:var(--green-text)}.mo-card .v.r{color:var(--red)}.mo-card .v.o{color:var(--gold)}',
    '.mo-card .s{font-size:11.5px;color:var(--text-faint);margin-top:3px}',
    'table.mo td.nm{text-align:left;font-family:"Noto Sans Myanmar",sans-serif;font-size:12.6px}',
    'table.mo td.sep,table.mo th.sep{border-left:1px solid var(--border)}',
    'table.mo tfoot td{font-weight:700;background:var(--card-bg-2);border-top:1px solid var(--border);font-family:"IBM Plex Mono",monospace;font-size:12.6px;text-align:center}',
    'table.mo tfoot td.nm{text-align:left;font-family:"Noto Sans Myanmar",sans-serif}',
    '.mo-red{color:var(--red)!important}',
    '.mo-note{padding:11px 16px;font-size:12.3px;color:var(--text-muted);line-height:1.8;border-top:1px solid var(--border-soft)}',
    '.mo-warn{color:var(--red)}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var tabMo = document.createElement('button');
  tabMo.className = 'tab-btn'; tabMo.id = 'tabMo'; tabMo.type = 'button'; tabMo.textContent = 'လချုပ်';
  nav.appendChild(tabMo);

  var page = document.createElement('div');
  page.id = 'pageMonthly'; page.style.display = 'none';
  page.innerHTML =
    '<div class="mo-bar"><div class="mo-meta" id="moMeta">လကို ရွေးပါ</div>' +
    '<button type="button" class="mo-ghost" id="moReload">ဒေတာ ပြန်ယူမည်</button></div>' +
    '<div class="mo-chips" id="moChips"></div>' +
    '<div id="moState" class="state-box" style="display:none"></div>' +
    '<div class="mo-cards" id="moCards" style="display:none"></div>' +
    '<div class="panel orange" id="moPanel" style="display:none">' +
      '<div class="panel-head" id="moHead">လချုပ်</div>' +
      '<div class="mo-scroll"><table class="mo"><thead>' +
        '<tr><th rowspan="2">စဉ်</th><th rowspan="2">အုပ်စုခေါင်းစဉ်</th>' +
          '<th colspan="3" class="g-b sep">တောင်းခံငွေစုစုပေါင်း</th>' +
          '<th colspan="3" class="g-c sep">ကောက်ခံရငွေ</th>' +
          '<th colspan="3" class="g-o sep">ရရန်ကျန် (အကြွေး)</th>' +
          '<th colspan="3" class="g-r sep">အကြွေး ပြန်ကောက်ရပြီး</th>' +
          '<th colspan="3" class="g-k sep">ကောက်ရန် ကျန်သေး</th></tr>' +
        '<tr>' + ['g-b','g-c','g-o','g-r','g-k'].map(function (c) {
          return '<th class="' + c + ' sep">လုံးရေ</th><th class="' + c + '">ယူနစ်</th><th class="' + c + '">ငွေ</th>';
        }).join('') + '</tr>' +
      '</thead><tbody id="moRows"></tbody><tfoot id="moFoot"></tfoot></table></div>' +
      '<div class="mo-note" id="moNote"></div>' +
    '</div>';
  main.appendChild(page);

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var fN = function (n) { return Number(n).toLocaleString('en-US'); };
  var fU = function (n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 3 }); };
  var fA = function (n) { return n ? Math.round(n).toLocaleString('en-US') : '-'; };

  var months = [], current = null, cache = {}, loadedKey = null, loading = false;

  function setState(html, isError) {
    var s = $('moState');
    s.className = 'state-box' + (isError ? ' error' : '');
    s.innerHTML = html; s.style.display = 'block';
    $('moPanel').style.display = 'none'; $('moCards').style.display = 'none';
  }

  /* ---------- tab switching ---------- */
  function openMo() {
    ['pageSingle', 'pageMulti', 'pageSim'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });
    page.style.display = '';
    [tabSingle, tabMulti, $('tabSim')].forEach(function (t) { if (t) t.classList.remove('active'); });
    tabMo.classList.add('active');
    if (typeof secretKey === 'undefined' || !secretKey) return;
    if (loadedKey !== secretKey) init();
  }
  function closeMo() { page.style.display = 'none'; tabMo.classList.remove('active'); }
  tabMo.addEventListener('click', openMo);
  tabSingle.addEventListener('click', closeMo);
  tabMulti.addEventListener('click', closeMo);
  var ts = $('tabSim'); if (ts) ts.addEventListener('click', closeMo);

  $('moReload').addEventListener('click', function () { cache = {}; loadedKey = null; init(); });

  /* ---------- api ---------- */
  async function api(month) {
    var url = CONFIG.SCRIPT_URL + '?action=monthly&key=' + encodeURIComponent(secretKey);
    if (month) url += '&month=' + encodeURIComponent(month);
    var res = await fetch(url);
    if (!res.ok) throw new Error('http ' + res.status);
    var data = await res.json();
    if (data.error === 'unauthorized') {
      setState('<div class="big">Session သက်တမ်းကုန်သွားပါပြီ</div>ပြန်ဝင်ရောက်ပေးပါ', true);
      setTimeout(function () { $('logoutBtn').click(); }, 1200);
      throw new Error('unauthorized');
    }
    if (data.error) throw new Error(data.error);
    if (!Array.isArray(data.months)) throw new Error('OLD_SCRIPT');
    return data;
  }

  function showError(err) {
    if (String(err.message) === 'unauthorized') return;
    console.error(err);
    var msg = String(err.message) === 'OLD_SCRIPT'
      ? 'Apps Script မှာ monthly-endpoint.gs ကို မထည့်ရသေးပါ — ထည့်ပြီး Deploy ပြန်လုပ်ပါ'
      : esc(err.message);
    setState('<div class="big">⚠ ဒေတာ မရပါ</div>' + msg, true);
  }

  async function init() {
    if (loading) return;
    loading = true;
    setState('<div class="big">🔎 လစာရင်း ယူနေသည်...</div>');
    try {
      var data = await api('');
      months = data.months; loadedKey = secretKey;
      renderChips();
      $('moState').style.display = 'none';
      if (!months.length) { setState('<div class="big">လ မတွေ့ပါ</div>meter record unit sheet ၏ ခေါင်းစီးကို စစ်ပါ', true); return; }
      loading = false;
      await select(months[months.length - 1]);
    } catch (err) { showError(err); }
    finally { loading = false; }
  }

  function renderChips() {
    var box = $('moChips'); box.innerHTML = '';
    months.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mo-chip' + (m === current ? ' active' : ''); b.textContent = m;
      b.addEventListener('click', function () { select(m); });
      box.appendChild(b);
    });
  }

  async function select(m) {
    if (loading) return;
    current = m; renderChips();
    $('moMeta').textContent = 'လ ' + m;
    if (cache[m]) { render(cache[m]); return; }
    loading = true;
    setState('<div class="big">🔎 ' + esc(m) + ' ကို တွက်နေသည်...</div>Customer ၈၀၀၀ ကျော်ကို ပေါင်းနေပါသည်');
    try {
      var data = await api(m);
      cache[m] = data;
      if (current === m) render(data);
    } catch (err) { showError(err); }
    finally { loading = false; }
  }

  /* ---------- render ---------- */
  function row3(t, redOut) {
    return '<td class="sep">' + fN(t[0]) + '</td><td>' + fU(t[1]) + '</td><td' + (redOut && t[2] > 0 ? ' class="mo-red"' : '') + '>' + fA(t[2]) + '</td>';
  }
  function render(d) {
    $('moState').style.display = 'none';
    $('moPanel').style.display = 'block';
    $('moHead').textContent = 'လချုပ် — ' + d.month;
    var T = d.total, pct = function (a, b) { return b ? (a / b * 100).toFixed(1) + '%' : '—'; };
    var card = function (l, v, cls, s) { return '<div class="mo-card"><div class="l">' + l + '</div><div class="v ' + cls + '">' + v + '</div><div class="s">' + s + '</div></div>'; };
    $('moCards').innerHTML =
      card('တောင်းခံ ယူနစ် စုစုပေါင်း', fU(T.b[1]), '', 'မီတာ ' + fN(T.b[0]) + ' လုံး') +
      card('တောင်းခံ ငွေ စုစုပေါင်း', '฿' + fN(T.b[2]), 'o', 'ကောက်ခံရ ' + pct(T.c[2], T.b[2])) +
      card('အကြွေးဖြစ်သွားသော ငွေ', '฿' + fN(T.o[2]), '', 'မီတာ ' + fN(T.o[0]) + ' လုံး · တောင်းခံ၏ ' + pct(T.o[2], T.b[2])) +
      card('ကောက်ခံရပြီး အကြွေး', '฿' + fN(T.r[2]), 'g', 'မီတာ ' + fN(T.r[0]) + ' လုံး · အကြွေး၏ ' + pct(T.r[2], T.o[2])) +
      card('ကောက်ဖို့ ကျန်သေးသော ငွေ', '฿' + fN(T.k[2]), 'r', 'မီတာ ' + fN(T.k[0]) + ' လုံး');
    $('moCards').style.display = 'grid';
    $('moRows').innerHTML = d.groups.map(function (g, i) {
      return '<tr><td>' + (i + 1) + '</td><td class="nm">' + esc(g.name) + '</td>' + row3(g.b) + row3(g.c) + row3(g.o) + row3(g.r) + row3(g.k, true) + '</tr>';
    }).join('') || '<tr><td colspan="17" style="padding:18px;color:var(--text-faint)">ဒီလအတွက် ဒေတာ မရှိပါ</td></tr>';
    $('moFoot').innerHTML = '<tr><td></td><td class="nm">ALL (စုစုပေါင်း)</td>' + row3(d.total.b) + row3(d.total.c) + row3(d.total.o) + row3(d.total.r) + row3(d.total.k, true) + '</tr>';

    var warn = (d.missing && d.missing.length)
      ? '<br><span class="mo-warn">⚠ ဒီ sheet များတွင် "' + esc(d.month) + '" ကော်လံ မတွေ့ပါ: ' + esc(d.missing.join(', ')) + '</span>' : '';
    $('moNote').innerHTML =
      'တောင်းခံငွေ = ယူနစ် (meter record unit) နှင့် ကျသင့်ငွေ (meter record cost) ကို ပေါင်းထားသည်။<br>' +
      'ကောက်ခံရငွေ = meter record paid date တွင် ရက်ရှိသော မီတာများ။ ရရန်ကျန် (အကြွေး) = တောင်းခံ − ကောက်ခံ။<br>' +
      'အကြွေး ပြန်ကောက်ရပြီး = ရရန်ကျန်မီတာများအနက် debt paid date တွင် ယခုလအတွက် ရက်ရှိသောအရာ။ ကောက်ရန်ကျန်သေး = အကြွေး − ပြန်ကောက်ရပြီး။<br>' +
      'ယူနစ်၊ ငွေ နှစ်ခုလုံး 0 ဖြစ်သော မီတာကို လုံးရေထဲ မထည့်ပါ။' + warn;
  }
})();
