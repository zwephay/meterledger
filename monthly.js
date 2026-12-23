
(function () {
  'use strict';
  var tabSingle = document.getElementById('tabSingle');
  var tabMulti = document.getElementById('tabMulti');
  var nav = document.querySelector('nav.tabs');
  var main = document.querySelector('main');
  if (!tabSingle || !tabMulti || !nav || !main) return;

  var KYAT_NAME_RE = /ကျပ်/; 

  var css = [
    'nav.tabs{overflow-x:auto}',
    '.tab-btn{white-space:nowrap;flex:0 0 auto;min-width:fit-content;padding-left:16px;padding-right:16px}',
    '.mo-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}',
    '.mo-meta{font-size:12.5px;color:var(--text-muted)}',
    '.mo-ghost{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:10px;padding:8px 14px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer}',
    '.mo-ghost:hover{border-color:var(--gold);color:var(--gold)}',
    '.mo-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}',
    '.mo-chip{border:1.5px solid var(--border);background:var(--card-bg);color:var(--text);border-radius:999px;padding:7px 16px;font-family:"IBM Plex Mono",monospace;font-size:13.5px;font-weight:600;cursor:pointer;transition:.15s}',
    '.mo-chip:hover{border-color:var(--gold);color:var(--gold)}',
    '.mo-chip.active{background:linear-gradient(145deg,var(--gold-light),var(--gold));border-color:transparent;color:#fff;box-shadow:0 6px 16px -7px rgba(169,120,31,.55)}',
    '.mo-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:16px}',
    '.mo-card{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;box-shadow:var(--shadow-card)}',
    '.mo-card .l{font-size:12px;color:var(--text-muted);margin-bottom:4px}',
    '.mo-card .v{font-family:"IBM Plex Mono",monospace;font-weight:700;font-size:20px;color:var(--text);word-break:break-all}',
    '.mo-card .v.g{color:var(--green-text)}.mo-card .v.r{color:var(--red)}.mo-card .v.o{color:var(--gold)}',
    '.mo-card .s{font-size:11.5px;color:var(--text-faint);margin-top:3px;line-height:1.6}',
    '.mo-scroll{overflow-x:auto}',
    'table.mo{min-width:980px}',
    'table.mo.sm{min-width:520px}',
    'table.mo th{white-space:nowrap}',
    'table.mo thead th.g-b{background:var(--orange-bg)}',
    'table.mo thead th.g-c{background:var(--green-bg)}',
    'table.mo thead th.g-o{background:var(--blue-bg)}',
    'table.mo td.nm{text-align:left;font-family:"Noto Sans Myanmar",sans-serif;font-size:12.6px}',
    'table.mo td.sep,table.mo th.sep{border-left:1px solid var(--border)}',
    'table.mo tfoot td{font-weight:700;background:var(--card-bg-2);border-top:1px solid var(--border);font-family:"IBM Plex Mono",monospace;font-size:12.6px;text-align:center}',
    'table.mo tfoot td.nm{text-align:left;font-family:"Noto Sans Myanmar",sans-serif}',
    'table.mo tfoot td.hl{background:rgba(207,154,52,.30);color:var(--text)}',
    '.mo-red{color:var(--red)!important}',
    '.mo-note{padding:11px 16px;font-size:12.3px;color:var(--text-muted);line-height:1.8;border-top:1px solid var(--border-soft)}',
    '.mo-gap{height:18px}',
    '.mo-legend{display:flex;gap:16px;font-size:12px;color:var(--text-muted);padding:12px 16px 0}',
    '.mo-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}',
    '.mo-chart{overflow-x:auto;padding:6px 10px 12px}',
    '.mo-chart text{font-family:"IBM Plex Mono",monospace;font-size:10px;fill:var(--text-faint)}',
    '.mo-bb{fill:var(--orange-2)}.mo-bc{fill:var(--green-2)}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var DEFS = [
    { key: 'mo', tab: 'tabMo', page: 'pageMo', label: 'လချုပ်' },
    { key: 'debt', tab: 'tabDebt', page: 'pageDebt', label: 'အကြွေးလချုပ်' },
    { key: 'main', tab: 'tabMain', page: 'pageMain', label: 'လချုပ် Main' }
  ];
  var head3 = function (c) { return '<th class="' + c + ' sep">လုံးရေ</th><th class="' + c + '">ယူနစ်</th><th class="' + c + '">ငွေ</th>'; };
  var head2 = function (c) { return '<th class="' + c + ' sep">မီတာပေါင်း</th><th class="' + c + '">မီတာရငွေပေါင်း</th>'; };
  var head8 = '<th class="sep">တောင်းခံ ယူနစ်</th><th>တောင်းခံ ငွေ</th><th class="sep">ကောက်ခံ ယူနစ်</th><th>ကောက်ခံ ငွေ</th><th class="sep">ရရန်ကျန် ယူနစ်</th><th>ရရန်ကျန် ငွေ</th><th class="sep">ကောက်ခံရ %</th>';

  var bar = function (p, btn) { return '<div class="mo-bar"><div class="mo-meta" id="' + p + 'Meta"></div><button type="button" class="mo-ghost" id="' + p + 'Reload">' + btn + '</button></div>'; };
  var stateAndContent = function (p, inner) { return '<div id="' + p + 'State" class="state-box" style="display:none"></div><div id="' + p + 'Content" style="display:none">' + inner + '</div>'; };

  var MOHEAD = '<thead>' +
    '<tr><th rowspan="2">စဉ်</th><th rowspan="2">အုပ်စုခေါင်းစဉ်</th><th colspan="3" class="g-b sep">တောင်းခံငွေစုစုပေါင်း</th><th colspan="3" class="g-c sep">ကောက်ခံရငွေ</th><th colspan="3" class="g-o sep">ရရန်ကျန်</th></tr>' +
    '<tr>' + ['g-b', 'g-c', 'g-o'].map(head3).join('') + '</tr></thead>';
  var KYAT_MO = '<div id="moKyatWrap" style="display:none"><div class="mo-gap"></div>' +
    '<div class="mo-cards" id="moKyatCards"></div>' +
    '<div class="panel pink"><div class="panel-head"></div>' +
    '<div class="mo-scroll"><table class="mo">' + MOHEAD + '<tbody id="moKyatRows"></tbody><tfoot id="moKyatFoot"></tfoot></table></div></div></div>';
  var KYAT_MAIN = '<div id="mainKyatWrap" style="display:none"><div class="mo-gap"></div>' +
    '<div class="mo-cards" id="mainKyatCards"></div>' +
    '<div class="panel pink"><div class="panel-head">ကျပ်ငွေ — လအလိုက် </div>' +
    '<div class="mo-legend"><span><i style="background:var(--orange-2)"></i>တောင်းခံငွေ</span><span><i style="background:var(--green-2)"></i>ကောက်ခံရငွေ</span></div>' +
    '<div class="mo-chart" id="mainKyatChart"></div>' +
    '<div class="mo-scroll"><table class="mo sm" style="min-width:820px"><thead><tr><th>လ</th>' + head8 + '</tr></thead><tbody id="mainKyatMonths"></tbody><tfoot id="mainKyatFoot"></tfoot></table></div></div></div>';

  var HTML = {
    mo: bar('mo', 'Data ပြန်ယူမည်') + '<div class="mo-chips" id="moChips"></div>' +
      stateAndContent('mo',
        '<div class="mo-cards" id="moCards"></div>' +
        '<div class="panel orange"><div class="panel-head" id="moHead">လချုပ်</div>' +
        '<div class="mo-scroll"><table class="mo">' + MOHEAD + '<tbody id="moRows"></tbody><tfoot id="moFoot"></tfoot></table></div>' +
        '<div class="mo-note"> </div></div>' + KYAT_MO),
    debt: bar('debt', 'Data ပြန်ယူမည်') +
      stateAndContent('debt',
        '<div class="mo-cards" id="debtCards"></div>' +
        '<div class="panel orange"><div class="panel-head">လအလိုက် ကြွေးကျန်မီတာများအား ကောက်ခံရရှိမှုနှင့် ပတ်သက်သော စာရင်းချုပ်</div>' +
        '<div class="mo-scroll"><table class="mo sm"><thead>' +
        '<tr><th rowspan="2">လ-စဉ်</th><th rowspan="2">တောင်းခံလ</th><th colspan="2" class="g-b sep">ကြွေးကျန် (Debt - Demand)</th><th colspan="2" class="g-c sep">ကောက်ခံရရှိ (Debt - Collections)</th><th colspan="2" class="g-o sep">ကြွေးကျန် (Debt)</th></tr>' +
        '<tr>' + ['g-b', 'g-c', 'g-o'].map(head2).join('') + '</tr></thead><tbody id="debtRows"></tbody><tfoot id="debtFoot"></tfoot></table></div>' +
        '<div class="mo-note">ကြွေးကျန် (Debt) = Demand − Collections။ စုစုပေါင်း row ကို page က တွက်ပေးသည်။</div></div>'),
    main: bar('main', 'Data ပြန်ယူမည်') +
      stateAndContent('main',
        '<div class="mo-cards" id="mainCards"></div>' +
        '<div class="panel orange"><div class="panel-head">လအလိုက် တောင်းခံ / ကောက်ခံ နှိုင်းယှဉ်ချက်</div>' +
        '<div class="mo-legend"><span><i style="background:var(--orange-2)"></i>တောင်းခံငွေ</span><span><i style="background:var(--green-2)"></i>ကောက်ခံရငွေ</span></div>' +
        '<div class="mo-chart" id="mainChart"></div>' +
        '<div class="mo-scroll"><table class="mo sm" style="min-width:820px"><thead><tr><th>လ</th>' + head8 + '</tr></thead><tbody id="mainMonths"></tbody><tfoot id="mainMonthsFoot"></tfoot></table></div></div>' +
        '<div class="mo-gap"></div>' +
        '<div class="panel blue"><div class="panel-head">အုပ်စုအလိုက် (လအားလုံး ပေါင်း)</div>' +
        '<div class="mo-scroll"><table class="mo sm" style="min-width:820px"><thead><tr><th>အုပ်စု</th>' + head8 + '</tr></thead><tbody id="mainGroups"></tbody><tfoot id="mainGroupsFoot"></tfoot></table></div>' +
        '<div class="mo-note" id="mainNote"></div></div>' + KYAT_MAIN)
  };

  DEFS.forEach(function (d) {
    var t = document.createElement('button');
    t.className = 'tab-btn'; t.id = d.tab; t.type = 'button'; t.textContent = d.label;
    nav.appendChild(t);
    var p = document.createElement('div');
    p.id = d.page; p.style.display = 'none'; p.innerHTML = HTML[d.key];
    main.appendChild(p);
  });

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var fN = function (n) { return Number(n).toLocaleString('en-US'); };
  var fU = function (n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 3 }); };
  var fA = function (n) { return n ? Math.round(n).toLocaleString('en-US') : '-'; };
  var baht = function (n) { return '฿' + fN(Math.round(n)); };
  var kyat = function (n) { return fN(Math.round(n)) + ' ကျပ်'; };
  var pct = function (a, b) { return b ? (a / b * 100).toFixed(1) + '%' : '—'; };
  var sum3 = function (rows, k) { var t = [0, 0, 0]; rows.forEach(function (r) { t[0] += r[k][0]; t[1] += r[k][1]; t[2] += r[k][2]; }); return t; };
  var minus3 = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  var card = function (l, v, cls, s) { return '<div class="mo-card"><div class="l">' + l + '</div><div class="v ' + cls + '">' + v + '</div><div class="s">' + s + '</div></div>'; };
  var row3 = function (t, red) { return '<td class="sep">' + fN(t[0]) + '</td><td>' + fU(t[1]) + '</td><td' + (red && t[2] > 0 ? ' class="mo-red"' : '') + '>' + fA(t[2]) + '</td>'; };

  var others = [tabSingle, tabMulti, $('tabSim')];
  function hideMine() {
    DEFS.forEach(function (d) { $(d.page).style.display = 'none'; $(d.tab).classList.remove('active'); });
  }
  others.forEach(function (t) { if (t) t.addEventListener('click', hideMine); });

  var loaded = { mo: null, debt: null, main: null }, busy = {};
  var openers = { mo: initMo, debt: initDebt, main: initMain };
  DEFS.forEach(function (d) {
    $(d.tab).addEventListener('click', function () {
      ['pageSingle', 'pageMulti', 'pageSim'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });
      others.forEach(function (t) { if (t) t.classList.remove('active'); });
      hideMine();
      $(d.page).style.display = ''; $(d.tab).classList.add('active');
      if (typeof secretKey === 'undefined' || !secretKey) return;
      if (loaded[d.key] !== secretKey) openers[d.key]();
    });
  });

  async function api(action, extra) {
    var url = CONFIG.SCRIPT_URL + '?action=' + action + '&key=' + encodeURIComponent(secretKey);
    Object.keys(extra || {}).forEach(function (k) { url += '&' + k + '=' + encodeURIComponent(extra[k]); });
    var res = await fetch(url);
    if (!res.ok) throw new Error('http ' + res.status);
    var data = await res.json();
    if (data.error === 'unauthorized') {
      setTimeout(function () { $('logoutBtn').click(); }, 800);
      throw new Error('unauthorized');
    }
    if (data.error) throw new Error(data.error);
    return data;
  }
  function setState(p, html, isError) {
    var s = $(p + 'State');
    s.className = 'state-box' + (isError ? ' error' : '');
    s.innerHTML = html; s.style.display = 'block';
    $(p + 'Content').style.display = 'none';
  }
  function showContent(p) { $(p + 'State').style.display = 'none'; $(p + 'Content').style.display = 'block'; }
  function fail(p, err, needs) {
    if (String(err.message) === 'unauthorized') { setState(p, '<div class="big"></div>ပြန်ဝင်ရောက်ပေးပါ', true); return; }
    console.error(err);
    var msg = String(err.message) === 'OLD_SCRIPT'
      ? ''
      : esc(err.message);
    setState(p, '<div class="big">Data မရပါ</div>' + msg, true);
  }
  var loadingHtml = '<div class="big">Data ယူနေသည်...</div>';


  var mo = { months: [], current: null, cache: {} };
  $('moReload').addEventListener('click', function () { mo.cache = {}; loaded.mo = null; initMo(); });

  async function initMo() {
    if (busy.mo) return; busy.mo = true;
    setState('mo', loadingHtml);
    try {
      var d = await api('monthly');
      if (!Array.isArray(d.months)) throw new Error('OLD_SCRIPT');
      mo.months = d.months; loaded.mo = secretKey;
      if (!mo.months.length) { setState('mo', '<div class="big">လ မတွေ့ပါ</div>', true); renderChips(); return; }
      busy.mo = false;
      await selectMonth(mo.months[mo.months.length - 1]);
    } catch (e) { fail('mo', e); } finally { busy.mo = false; }
  }
  function renderChips() {
    var box = $('moChips'); box.innerHTML = '';
    mo.months.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mo-chip' + (m === mo.current ? ' active' : ''); b.textContent = m;
      b.addEventListener('click', function () { selectMonth(m); });
      box.appendChild(b);
    });
  }
  async function selectMonth(m) {
    if (busy.mo) return;
    mo.current = m; renderChips();
    $('moMeta').textContent = 'လ ' + m;
    if (mo.cache[m]) { renderMo(mo.cache[m]); return; }
    busy.mo = true; setState('mo', loadingHtml);
    try {
      var d = await api('monthly', { month: m });
      if (!Array.isArray(d.groups)) throw new Error('OLD_SCRIPT');
      mo.cache[m] = d;
      if (mo.current === m) renderMo(d);
    } catch (e) { fail('mo', e); } finally { busy.mo = false; }
  }
  function renderMo(d) {
    var all = d.groups.map(function (g, i) { return { no: i + 1, name: g.name, b: g.b, c: g.c, o: minus3(g.b, g.c), k: KYAT_NAME_RE.test(g.name) }; });
    var rows = all.filter(function (r) { return !r.k; }), krows = all.filter(function (r) { return r.k; });
    var B = sum3(rows, 'b'), C = sum3(rows, 'c'), O = minus3(B, C);
    var KB = sum3(krows, 'b'), KC = sum3(krows, 'c'), KO = minus3(KB, KC);
    var line = function (r) { return '<tr><td>' + r.no + '</td><td class="nm">' + esc(r.name) + '</td>' + row3(r.b) + row3(r.c) + row3(r.o, true) + '</tr>'; };
    $('moHead').textContent = 'လချုပ် — ' + d.month;
    $('moCards').innerHTML =
      card('တောင်းခံငွေ စုစုပေါင်း (ဘတ်)', baht(B[2]), 'o', 'ယူနစ် ' + fU(B[1]) + ' · မီတာ ' + fN(B[0]) + ' လုံး') +
      card('ကောက်ခံရငွေ စုစုပေါင်း (ဘတ်)', baht(C[2]), 'g', 'ယူနစ် ' + fU(C[1]) + ' · တောင်းခံ၏ ' + pct(C[2], B[2])) +
      card('ရရန်ကျန် စုစုပေါင်း (ဘတ်)', baht(O[2]), 'r', 'ယူနစ် ' + fU(O[1]) + ' · မီတာ ' + fN(O[0]) + ' လုံး · ' + pct(O[2], B[2]));
    $('moRows').innerHTML = rows.map(line).join('') || '<tr><td colspan="11" style="padding:18px;color:var(--text-faint)">ဒီလအတွက် Data မရှိပါ</td></tr>';
    $('moFoot').innerHTML = '<tr><td></td><td class="nm">ALL (စုစုပေါင်း — ဘတ်ငွေ)</td>' + row3(B) + row3(C) + row3(O, true) + '</tr>';

    $('moKyatWrap').style.display = krows.length ? 'block' : 'none';
    $('moKyatCards').innerHTML = !krows.length ? '' :
      card('တောင်းခံငွေ စုစုပေါင်း (ကျပ်)', kyat(KB[2]), 'o', 'ယူနစ် ' + fU(KB[1]) + ' · မီတာ ' + fN(KB[0]) + ' လုံး') +
      card('ကောက်ခံရငွေ စုစုပေါင်း (ကျပ်)', kyat(KC[2]), 'g', 'ယူနစ် ' + fU(KC[1]) + ' · တောင်းခံ၏ ' + pct(KC[2], KB[2])) +
      card('ရရန်ကျန် စုစုပေါင်း (ကျပ်)', kyat(KO[2]), 'r', 'ယူနစ် ' + fU(KO[1]) + ' · မီတာ ' + fN(KO[0]) + ' လုံး · ' + pct(KO[2], KB[2]));
    $('moKyatRows').innerHTML = krows.map(line).join('');
    $('moKyatFoot').innerHTML = krows.length > 1 ? '<tr><td></td><td class="nm">စုစုပေါင်း (ကျပ်)</td>' + row3(KB) + row3(KC) + row3(KO, true) + '</tr>' : '';
    showContent('mo');
  }

  $('debtReload').addEventListener('click', function () { loaded.debt = null; initDebt(); });
  async function initDebt() {
    if (busy.debt) return; busy.debt = true;
    setState('debt', loadingHtml);
    try {
      var d = await api('debtSummary');
      if (!Array.isArray(d.rows)) throw new Error('OLD_SCRIPT');
      loaded.debt = secretKey; renderDebt(d.rows);
    } catch (e) { fail('debt', e); } finally { busy.debt = false; }
  }
  function renderDebt(rows) {
    var T = { dn: 0, da: 0, cn: 0, ca: 0 };
    rows.forEach(function (r) { T.dn += r.dn; T.da += r.da; T.cn += r.cn; T.ca += r.ca; });
    var rn = T.dn - T.cn, ra = T.da - T.ca;
    $('debtMeta').textContent = 'လ ' + rows.length + ' ခု';
    $('debtCards').innerHTML =
      card('ကြွေးတောင်းခံ စုစုပေါင်း', baht(T.da), 'o', 'မီတာ ' + fN(T.dn) + ' လုံး') +
      card('ကောက်ခံရရှိ စုစုပေါင်း', baht(T.ca), 'g', 'မီတာ ' + fN(T.cn) + ' လုံး · တောင်းခံ၏ ' + pct(T.ca, T.da)) +
      card('ကြွေးကျန် စုစုပေါင်း', baht(ra), 'r', 'မီတာ ' + fN(rn) + ' လုံး · ' + pct(ra, T.da));
    $('debtRows').innerHTML = rows.map(function (r) {
      return '<tr><td>' + esc(r.seq) + '</td><td class="nm">' + esc(r.label) + '</td>' +
        '<td class="sep">' + fN(r.dn) + '</td><td>' + fA(r.da) + '</td>' +
        '<td class="sep">' + fN(r.cn) + '</td><td>' + fA(r.ca) + '</td>' +
        '<td class="sep">' + fN(r.dn - r.cn) + '</td><td>' + fA(r.da - r.ca) + '</td></tr>';
    }).join('') || '<tr><td colspan="8" style="padding:18px;color:var(--text-faint)">Data မရှိသေးပါ</td></tr>';
    $('debtFoot').innerHTML = '<tr><td></td><td class="nm">စုစုပေါင်း</td>' +
      '<td class="sep">' + fN(T.dn) + '</td><td>' + fA(T.da) + '</td><td class="sep">' + fN(T.cn) + '</td><td>' + fA(T.ca) + '</td>' +
      '<td class="sep hl">' + fN(rn) + '</td><td class="hl">' + fA(ra) + '</td></tr>';
    showContent('debt');
  }


  $('mainReload').addEventListener('click', function () { loaded.main = null; initMain(); });
  async function initMain() {
    if (busy.main) return; busy.main = true;
    setState('main', '<div class="big">လအားလုံးကို ပေါင်းနေသည်...</div>');
    try {
      var d = await api('monthly', { month: '__all__' });
      if (!Array.isArray(d.all)) throw new Error('OLD_SCRIPT');
      loaded.main = secretKey; renderMain(d.all);
    } catch (e) { fail('main', e); } finally { busy.main = false; }
  }
  function analysisRow(label, b, c, nm) {
    var o = minus3(b, c);
    return '<tr><td class="nm">' + esc(label) + '</td>' +
      '<td class="sep">' + fU(b[1]) + '</td><td>' + fA(b[2]) + '</td>' +
      '<td class="sep">' + fU(c[1]) + '</td><td>' + fA(c[2]) + '</td>' +
      '<td class="sep">' + fU(o[1]) + '</td><td' + (o[2] > 0 ? ' class="mo-red"' : '') + '>' + fA(o[2]) + '</td>' +
      '<td class="sep">' + pct(c[2], b[2]) + '</td></tr>';
  }
  function analysisFoot(label, b, c) {
    var o = minus3(b, c);
    return '<tr><td class="nm">' + label + '</td><td class="sep">' + fU(b[1]) + '</td><td>' + fA(b[2]) + '</td><td class="sep">' + fU(c[1]) + '</td><td>' + fA(c[2]) +
      '</td><td class="sep">' + fU(o[1]) + '</td><td>' + fA(o[2]) + '</td><td class="sep">' + pct(c[2], b[2]) + '</td></tr>';
  }
  function chartSvg(items) {
    var n = items.length, gw = 58, bw = 18, H = 180, top = 12, bottom = 24, W = Math.max(n * gw + 20, 280);
    var max = 1; items.forEach(function (m) { max = Math.max(max, m.b[2], m.c[2]); });
    var area = H - top - bottom, out = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="လအလိုက် တောင်းခံ ကောက်ခံ">';
    out += '<line x1="6" x2="' + (W - 6) + '" y1="' + (H - bottom) + '" y2="' + (H - bottom) + '" stroke="var(--border)"/>';
    items.forEach(function (m, i) {
      var x = 14 + i * gw, hb = Math.max(0, m.b[2] / max * area), hc = Math.max(0, m.c[2] / max * area), base = H - bottom;
      out += '<rect class="mo-bb" x="' + x + '" y="' + (base - hb) + '" width="' + bw + '" height="' + hb + '" rx="3"><title>' + esc(m.label) + ' တောင်းခံ ' + fN(Math.round(m.b[2])) + '</title></rect>';
      out += '<rect class="mo-bc" x="' + (x + bw + 3) + '" y="' + (base - hc) + '" width="' + bw + '" height="' + hc + '" rx="3"><title>' + esc(m.label) + ' ကောက်ခံ ' + fN(Math.round(m.c[2])) + '</title></rect>';
      out += '<text x="' + (x + bw + 1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(m.label) + '</text>';
    });
    return out + '</svg>';
  }
  function renderMain(all) {
    var isK = function (g) { return KYAT_NAME_RE.test(g.name); };
    var notK = function (g) { return !isK(g); };
    var perMonth = all.map(function (m) { var gs = m.groups.filter(notK); return { label: m.month, b: sum3(gs, 'b'), c: sum3(gs, 'c') }; });
    var perMonthK = all.map(function (m) { var gs = m.groups.filter(isK); return { label: m.month, b: sum3(gs, 'b'), c: sum3(gs, 'c') }; });
    var hasK = all.some(function (m) { return m.groups.some(isK); });
    var gmap = {}, gorder = [];
    all.forEach(function (m) {
      m.groups.filter(notK).forEach(function (g) {
        var x = gmap[g.name];
        if (!x) { x = gmap[g.name] = { label: g.name, b: [0, 0, 0], c: [0, 0, 0] }; gorder.push(g.name); }
        for (var k = 0; k < 3; k++) { x.b[k] += g.b[k]; x.c[k] += g.c[k]; }
      });
    });
    var B = sum3(perMonth, 'b'), C = sum3(perMonth, 'c'), O = minus3(B, C);
    var KB = sum3(perMonthK, 'b'), KC = sum3(perMonthK, 'c'), KO = minus3(KB, KC);
    $('mainMeta').textContent = 'လ ' + perMonth.length + ' လ ပေါင်း' + (perMonth.length ? ' (' + perMonth[0].label + ' – ' + perMonth[perMonth.length - 1].label + ')' : '');
    $('mainCards').innerHTML =
      card('တောင်းခံ စုစုပေါင်း (ဘတ်)', baht(B[2]), 'o', 'ယူနစ် ' + fU(B[1]) + ' · ဘီလ် ' + fN(B[0]) + ' ခု') +
      card('ကောက်ခံရ စုစုပေါင်း (ဘတ်)', baht(C[2]), 'g', 'ယူနစ် ' + fU(C[1]) + ' · တောင်းခံ၏ ' + pct(C[2], B[2])) +
      card('ရရန်ကျန် စုစုပေါင်း (ဘတ်)', baht(O[2]), 'r', 'ယူနစ် ' + fU(O[1]) + ' · တောင်းခံ၏ ' + pct(O[2], B[2]));
    $('mainChart').innerHTML = perMonth.length ? chartSvg(perMonth) : '<div style="padding:18px;color:var(--text-faint)">ဒေတာ မရှိသေးပါ</div>';
    $('mainMonths').innerHTML = perMonth.map(function (m) { return analysisRow(m.label, m.b, m.c); }).join('');
    $('mainMonthsFoot').innerHTML = analysisFoot('စုစုပေါင်း (ဘတ်)', B, C);
    $('mainGroups').innerHTML = gorder.map(function (n) { return analysisRow(gmap[n].label, gmap[n].b, gmap[n].c); }).join('');
    $('mainGroupsFoot').innerHTML = analysisFoot('စုစုပေါင်း (ဘတ်)', B, C);
    $('mainKyatWrap').style.display = hasK ? 'block' : 'none';
    $('mainKyatCards').innerHTML = !hasK ? '' :
      card('တောင်းခံ စုစုပေါင်း (ကျပ်)', kyat(KB[2]), 'o', 'ယူနစ် ' + fU(KB[1]) + ' · ဘီလ် ' + fN(KB[0]) + ' ခု') +
      card('ကောက်ခံရ စုစုပေါင်း (ကျပ်)', kyat(KC[2]), 'g', 'ယူနစ် ' + fU(KC[1]) + ' · တောင်းခံ၏ ' + pct(KC[2], KB[2])) +
      card('ရရန်ကျန် စုစုပေါင်း (ကျပ်)', kyat(KO[2]), 'r', 'ယူနစ် ' + fU(KO[1]) + ' · တောင်းခံ၏ ' + pct(KO[2], KB[2]));
    $('mainKyatChart').innerHTML = hasK && perMonthK.length ? chartSvg(perMonthK) : '';
    $('mainKyatMonths').innerHTML = hasK ? perMonthK.map(function (m) { return analysisRow(m.label, m.b, m.c); }).join('') : '';
    $('mainKyatFoot').innerHTML = hasK ? analysisFoot('စုစုပေါင်း (ကျပ်)', KB, KC) : '';
    $('mainNote').textContent = '';
    showContent('main');
  }
})();
