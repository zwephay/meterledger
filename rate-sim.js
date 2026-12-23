(function () {
  'use strict';
  var tabSingle = document.getElementById('tabSingle');
  var tabMulti = document.getElementById('tabMulti');
  var nav = document.querySelector('nav.tabs');
  var main = document.querySelector('main');
  if (!tabSingle || !tabMulti || !nav || !main) return;

  var KYAT_RATE = 100; 
  var THEAD = '<thead><tr>' +
    '<th>လက်ရှိ rate</th><th>Customer</th><th>ယူနစ်</th><th>လက်ရှိ ယူနစ်ဖိုး</th>' +
    '<th>Rate အသစ်</th><th>ယယူနစ်ဖိုး (အသစ်)</th><th>ကွာခြားချက်</th>' +
    '</tr></thead>';

  var css = [
    '.rs-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}',
    '.rs-meta{font-size:12.5px;color:var(--text-muted)}',
    '.rs-ghost{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:10px;padding:8px 14px;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer}',
    '.rs-ghost:hover{border-color:var(--gold);color:var(--gold)}',
    '.rs-hero{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:20px 20px 18px;box-shadow:var(--shadow-card);margin-bottom:18px}',
    '.rs-hero .lbl{font-size:12.5px;color:var(--text-muted)}',
    '.rs-big{font-family:"IBM Plex Mono",monospace;font-weight:700;font-size:clamp(30px,7vw,46px);line-height:1.15;margin:2px 0}',
    '.rs-big.down{color:var(--red)}.rs-big.up{color:var(--green-text)}.rs-big.zero{color:var(--text)}',
    '.rs-sub{font-size:13px;color:var(--text-muted)}',
    '.rs-bars{margin-top:16px;display:grid;gap:8px}',
    '.rs-brow{display:grid;grid-template-columns:44px 1fr 120px;gap:10px;align-items:center;font-size:12.5px;color:var(--text-muted)}',
    '.rs-track{height:11px;background:var(--border-soft);border-radius:6px;overflow:hidden}',
    '.rs-fill{height:100%;border-radius:6px;transition:width .3s ease}',
    '.rs-fill.b{background:var(--text-faint)}.rs-fill.a{background:linear-gradient(90deg,var(--orange-1),var(--orange-2))}',
    '.rs-v{text-align:right;font-family:"IBM Plex Mono",monospace;color:var(--text)}',
    '.rs-controls{display:flex;flex-wrap:wrap;gap:14px;align-items:center;padding:12px 16px;background:linear-gradient(180deg,var(--orange-bg),var(--card-bg));border-bottom:1px solid var(--border-soft);font-size:13px}',
    '.rs-controls input[type=range]{width:170px;vertical-align:middle;accent-color:var(--orange-2)}',
    '.rs-scroll{overflow-x:auto}',
    '.rs-scroll table{min-width:660px}',
    '.rs-in{width:84px;padding:6px 8px;border:1.5px solid var(--border);border-radius:8px;background:var(--card-bg-2);text-align:right;font-family:"IBM Plex Mono",monospace;font-size:13px;color:var(--text)}',
    '.rs-in:focus{outline:none;border-color:var(--gold);box-shadow:0 0 0 3px rgba(169,120,31,.13)}',
    '.rs-in.ch{border-color:var(--orange-2);background:var(--orange-bg)}',
    '.rs-neg{color:var(--red)!important}.rs-pos{color:var(--green-text)!important}',
    '.rs-foot td{font-weight:700;background:var(--card-bg-2);border-top:1px solid var(--border)}',
    '.rs-note{padding:11px 16px;font-size:12.3px;color:var(--text-muted);line-height:1.8;border-top:1px solid var(--border-soft)}',
    '.rs-note strong{color:var(--text);font-family:"IBM Plex Mono",monospace}',
    '.rs-gap{height:18px}',
    '.rs-issues td.l{text-align:left;font-family:"Noto Sans Myanmar",sans-serif}',
    '.rs-ok{padding:18px;text-align:center;color:var(--green-text);font-size:13px}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var tabSim = document.createElement('button');
  tabSim.className = 'tab-btn'; tabSim.id = 'tabSim'; tabSim.type = 'button'; tabSim.textContent = 'Rate တွက်ရန်';
  nav.appendChild(tabSim);

  var page = document.createElement('div');
  page.id = 'pageSim'; page.style.display = 'none';
  page.innerHTML =
    '<div class="rs-bar"><div class="rs-meta" id="rsMeta"></div>' +
    '<button type="button" class="rs-ghost" id="rsReload">Data ပြန်ယူမည်</button></div>' +
    '<div id="rsState" class="state-box" style="display:none"></div>' +
    '<div id="rsContent" style="display:none">' +
      '<div class="rs-hero" aria-live="polite">' +
        '<div class="lbl">ယူနစ်ဖိုး စုစုပေါင်း ကွာခြားချက် (ဘတ်ငွေ)</div>' +
        '<div class="rs-big zero" id="rsDiff">0</div>' +
        '<div class="rs-sub" id="rsDiffSub"></div>' +
        '<div class="rs-bars">' +
          '<div class="rs-brow"><span>အရင်</span><div class="rs-track"><div class="rs-fill b" id="rsBarB"></div></div><span class="rs-v" id="rsVB"></span></div>' +
          '<div class="rs-brow"><span>အခု</span><div class="rs-track"><div class="rs-fill a" id="rsBarA"></div></div><span class="rs-v" id="rsVA"></span></div>' +
        '</div>' +
      '</div>' +
      '<div class="panel orange">' +
        '<div class="panel-head">Rate အလိုက် တွက်ချက်မှု</div>' +
        '<div class="rs-controls">' +
          '<button type="button" class="rs-ghost" id="rsReset">Rate များ မူလအတိုင်း ပြန်ထားမည်</button>' +
        '</div>' +
        '<div class="rs-scroll"><table>' + THEAD + '<tbody id="rsRows"></tbody><tfoot id="rsFoot"></tfoot></table></div>' +
        '<div class="rs-note" id="rsNote"></div>' +
      '</div>' +
      '<div id="rsKyatWrap" style="display:none"><div class="rs-gap"></div>' +
        '<div class="panel pink">' +
          '<div class="panel-head">မြန်မာကျပ် (Rate ' + KYAT_RATE + ') </div>' +
          '<div class="rs-scroll"><table>' + THEAD + '<tbody id="rsKyatRows"></tbody></table></div>' +
          '<div class="rs-note" id="rsKyatNote"></div>' +
        '</div></div>' +
      '<div class="rs-gap"></div>' +
      '<div class="panel blue">' +
        '<div class="panel-head">ဒေတာ စစ်ဆေးရန် (<span id="rsIssueCount">0</span>)</div>' +
        '<div class="rs-scroll"><table class="rs-issues" style="min-width:520px"><thead><tr><th>Code</th><th>အမည်</th><th>ပြဿနာ</th></tr></thead><tbody id="rsIssues"></tbody></table></div>' +
        '<div class="rs-ok" id="rsIssuesOk" style="display:none">Error မတွေ့ပါ</div>' +
      '</div>' +
    '</div>';
  main.appendChild(page);

  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  var baht = function (n) { return '฿' + fmt(n); };
  var sgn = function (n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + '฿' + fmt(Math.abs(n)); };
  var kyat = function (n) { return fmt(n) + ' ကျပ်'; };
  var sgnK = function (n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n)) + ' ကျပ်'; };
  var rnd = function (x) { return Math.round(Math.round(x * 1e6) / 1e6); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var customers = [], groups = [], issues = [], feeTotal = 0, feeKyat = 0, newRates = {};
  var loadedKey = null, loading = false;

  function setState(html, isError) {
    var s = $('rsState');
    s.className = 'state-box' + (isError ? ' error' : '');
    s.innerHTML = html; s.style.display = 'block';
    $('rsContent').style.display = 'none';
  }

  function openSim() {
    $('pageSingle').style.display = 'none';
    $('pageMulti').style.display = 'none';
    page.style.display = '';
    tabSingle.classList.remove('active'); tabMulti.classList.remove('active'); tabSim.classList.add('active');
    if (typeof secretKey === 'undefined' || !secretKey) return;
    if (loadedKey !== secretKey) load();
  }
  function closeSim() { page.style.display = 'none'; tabSim.classList.remove('active'); }
  tabSim.addEventListener('click', openSim);
  tabSingle.addEventListener('click', closeSim);
  tabMulti.addEventListener('click', closeSim);
  $('rsReload').addEventListener('click', function () { load(); });

  async function load() {
    if (loading) return;
    loading = true;
    setState('<div class="big">Data ယူနေသည်...</div>');
    try {
      var res = await fetch(CONFIG.SCRIPT_URL + '?action=simData&key=' + encodeURIComponent(secretKey));
      if (!res.ok) throw new Error('http ' + res.status);
      var data = await res.json();
      if (data.error === 'unauthorized') {
        setState('<div class="big"></div>ပြန်ဝင်ရောက်ပေးပါ', true);
        setTimeout(function () { $('logoutBtn').click(); }, 1200);
        return;
      }
      if (data.error) throw new Error(data.error);
      if (!Array.isArray(data.rows)) throw new Error('OLD_SCRIPT');
      customers = data.rows;
      loadedKey = secretKey;
      prepare(); buildTable(); update();
      $('rsState').style.display = 'none';
      $('rsContent').style.display = 'block';
    } catch (err) {
      console.error(err);
      var msg = String(err.message) === 'OLD_SCRIPT'
        ? ''
        : esc(err.message);
      setState('<div class="big">Data မရပါ</div>' + msg, true);
    } finally { loading = false; }
  }

  function prepare() {
    var byCode = {}, childSum = {}, byRate = {};
    issues = []; feeTotal = 0; feeKyat = 0; newRates = {};
    customers.forEach(function (c) { byCode[c.code] = c; c.eff = c.units * c.mult; });
    customers.forEach(function (c) {
      if (!c.main) return;
      if (c.main === c.code) issues.push({ c: c, msg: 'ကိုယ်တိုင် main meter အဖြစ် ထည့်ထားသည်' });
      else if (!byCode[c.main]) issues.push({ c: c, msg: 'Main meter ' + c.main + ' သည် စာရင်းထဲ မရှိပါ' });
      else childSum[c.main] = (childSum[c.main] || 0) + c.eff;
    });
    customers.forEach(function (c) {
      var net = c.eff - (childSum[c.code] || 0);
      if (net < 0) issues.push({ c: c, msg: 'အသားတင်ယူနစ် အနုတ်ဖြစ်နေသည် (' + fmt(net) + ') — အခွဲမီတာယူနစ် ' + fmt(childSum[c.code]) + ' သည် main ' + fmt(c.eff) + ' ထက် များနေသည်' });
      if (!c.rate) issues.push({ c: c, msg: 'Rate မရှိ / 0 ဖြစ်နေသည်' });
      c.net = net;
      var g = byRate[c.rate] || (byRate[c.rate] = { rate: c.rate, count: 0, units: 0, oldAmt: 0, items: [] });
      g.items.push(c); g.count++; g.units += net;
      g.oldAmt += rnd(net * c.rate * (1 + c.ratio));
      if (c.rate === KYAT_RATE) feeKyat += c.fee; else feeTotal += c.fee;
    });
    groups = Object.keys(byRate).map(function (k) { return byRate[k]; }).sort(function (a, b) { return a.rate - b.rate; });
    groups.forEach(function (g) { newRates[g.rate] = g.rate; });
  }


  function buildTable() {
    $('rsRows').innerHTML = ''; $('rsKyatRows').innerHTML = '';
    groups.forEach(function (g) {
      var isK = g.rate === KYAT_RATE, money = isK ? kyat : baht, tb = isK ? $('rsKyatRows') : $('rsRows');
      g.isK = isK; g.money = money; g.sg = isK ? sgnK : sgn;
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + fmt(g.rate) + '</td><td>' + fmt(g.count) + '</td><td>' + fmt(g.units) + '</td><td>' + money(g.oldAmt) + '</td>' +
        '<td><input class="rs-in" type="number" step="0.01" min="0" inputmode="decimal" value="' + g.rate + '" aria-label="Rate အသစ် (လက်ရှိ ' + g.rate + ')"></td>' +
        '<td></td><td></td>';
      var inp = tr.querySelector('input'), cells = tr.querySelectorAll('td');
      g.inp = inp; g.cNA = cells[5]; g.cD = cells[6];
      inp.addEventListener('input', function () {
        var v = parseFloat(inp.value);
        newRates[g.rate] = isNaN(v) ? g.rate : v;
        update();
      });
      tb.appendChild(tr);
    });
    var issB = $('rsIssues'); issB.innerHTML = '';
    issues.slice(0, 300).forEach(function (i) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + esc(i.c.code) + '</td><td class="l">' + esc(i.c.name) + '</td><td class="l">' + esc(i.msg) + '</td>';
      issB.appendChild(tr);
    });
    $('rsIssueCount').textContent = issues.length;
    $('rsIssuesOk').style.display = issues.length ? 'none' : 'block';
  }

  function update() {
    var tU = 0, tC = 0, tOld = 0, tNew = 0, kOld = 0, kNew = 0, hasK = false;
    groups.forEach(function (g) {
      var nr = newRates[g.rate], changed = nr !== g.rate, newAmt = 0;
      for (var k = 0; k < g.items.length; k++) {
        var it = g.items[k];
        newAmt += rnd(it.net * nr * (1 + it.ratio));
      }
      var d = newAmt - g.oldAmt;
      if (g.isK) { hasK = true; kOld += g.oldAmt; kNew += newAmt; }
      else { tU += g.units; tC += g.count; tOld += g.oldAmt; tNew += newAmt; }
      g.inp.classList.toggle('ch', changed);
      g.cNA.textContent = g.money(newAmt);
      g.cD.textContent = changed ? g.sg(d) : '—';
      g.cD.className = d < 0 ? 'rs-neg' : d > 0 ? 'rs-pos' : '';
    });
    var kC = 0; groups.forEach(function (g) { if (g.isK) kC += g.count; });
    $('rsMeta').textContent = 'Customer ' + fmt(tC) + ' ဦး (ဘတ်)' + (hasK ? ' + ' + fmt(kC) + ' ဦး (ကျပ်)' : '') + ' · Rate ' + groups.length + ' မျိုး';

    var diff = tNew - tOld, pct = tOld ? diff / tOld * 100 : 0, zero = Math.abs(diff) < 0.5, kDiff = kNew - kOld;
    $('rsFoot').innerHTML = '<tr class="rs-foot"><td>စုစုပေါင်း (ဘတ်)</td><td>' + fmt(tC) + '</td><td>' + fmt(tU) + '</td><td>' + baht(tOld) +
      '</td><td></td><td>' + baht(tNew) + '</td><td class="' + (diff < 0 ? 'rs-neg' : diff > 0 ? 'rs-pos' : '') + '">' + (zero ? '—' : sgn(diff)) + '</td></tr>';

    var big = $('rsDiff');
    big.textContent = zero ? '0' : sgn(diff);
    big.className = 'rs-big ' + (zero ? 'zero' : diff < 0 ? 'down' : 'up');
    $('rsDiffSub').textContent = zero
      ? (Math.abs(kDiff) >= 0.5 ? 'ဘတ်ငွေ ပြောင်းလဲမှု မရှိပါ — ကျပ် ကွာခြားချက်ကို အောက်ဇယားတွင် ကြည့်ပါ။' : 'Rate အသစ်ကို အောက်ဇယားမှာ ရိုက်ထည့်ပါ။')
      : (diff < 0 ? 'ဝင်ငွေ လျော့မည် ' : 'ဝင်ငွေ တိုးမည် ') + '(' + (pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct).toFixed(2) + '%)';
    var max = Math.max(tOld, tNew, 1);
    $('rsBarB').style.width = (tOld / max * 100) + '%'; $('rsBarA').style.width = (tNew / max * 100) + '%';
    $('rsVB').textContent = baht(tOld); $('rsVA').textContent = baht(tNew);

    $('rsNote').innerHTML =
      'ယူနစ် = (ကွာခြားယူနစ် × မြှောက်ဖော်ကိန်း) − အခွဲမီတာယူနစ်။<br>' +
      'ယူနစ်ကြေး = (ယူနစ် × rate) + ratio<br>' +
      'ဝန်ဆောင်ခ စုစုပေါင်း (ဘတ်) <strong>' + baht(feeTotal) + '</strong> ။ စုစုပေါင်း ကျသင့်ငွေ (ဘတ်) — အရင် <strong>' + baht(tOld + feeTotal) + '</strong> · အခု <strong>' + baht(tNew + feeTotal) + '</strong>' +
      (hasK ? '<br>Rate ' + KYAT_RATE + ' (မြန်မာကျပ်)' : '');

    $('rsKyatWrap').style.display = hasK ? 'block' : 'none';
    $('rsKyatNote').innerHTML = 'ဝန်ဆောင်ခ (ကျပ်) <strong>' + kyat(feeKyat) + '</strong>။ စုစုပေါင်း ကျသင့်ငွေ (ကျပ်) — အရင် <strong>' + kyat(kOld + feeKyat) + '</strong> · အခု <strong>' + kyat(kNew + feeKyat) + '</strong>';
  }

  $('rsReset').addEventListener('click', function () {
    groups.forEach(function (g) { newRates[g.rate] = g.rate; g.inp.value = g.rate; });
    update();
  });
})();
