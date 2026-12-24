(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;


  const CUR = '฿';       


  const apiUrl = () => (typeof CONFIG !== 'undefined' ? CONFIG.SCRIPT_URL : window.SCRIPT_URL);
  const apiKey = () => (typeof secretKey !== 'undefined' ? secretKey : window.TOKEN);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toNum = (v) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(String(v).replace(/[,%\s]/g, ''));
    return isNaN(n) ? null : n;
  };
  const f = (n, d = 2) => (n === null || n === undefined) ? '—'
    : n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
  const money = (n) => (n === null || n === undefined) ? '—' : (n < 0 ? '−' : '') + CUR + f(Math.abs(n), 0);
  const pct = (n) => (n === null || n === undefined) ? '—' : n.toFixed(2) + '%';


  const css = document.createElement('style');
  css.textContent = `
    #pageLosses .ls-toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:16px}
    #pageLosses .ls-seg,#pageLosses .ls-acts{display:flex;gap:6px;flex-wrap:wrap}
    #pageLosses .ls-seg button,#pageLosses .ls-act{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);
      border-radius:9px;padding:8px 13px;font-family:'Noto Sans Myanmar',sans-serif;font-size:12.5px;font-weight:600;cursor:pointer;transition:.15s}
    #pageLosses .ls-seg button:hover,#pageLosses .ls-act:hover{border-color:var(--gold);color:var(--gold)}
    #pageLosses .ls-seg button.active{background:var(--blue-2);border-color:var(--blue-2);color:#fff}
    #pageLosses .ls-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:18px}
    #pageLosses .ls-kpi{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:16px 18px;box-shadow:var(--shadow-card)}
    #pageLosses .ls-kpi .lbl{font-size:13px;color:var(--text-muted)}
    #pageLosses .ls-kpi .val{font-family:'IBM Plex Mono',monospace;font-size:22px;font-weight:700;margin-top:10px;color:var(--accent,var(--text));word-break:break-word}
    #pageLosses .ls-kpi .sub{font-size:12.5px;color:var(--text-faint);margin-top:6px;line-height:1.5}
    #pageLosses .ls-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:18px}
    #pageLosses .ls-full{grid-column:1/-1}
    @media (max-width:860px){ #pageLosses .ls-grid{grid-template-columns:1fr} }
    #pageLosses .ls-legend{display:flex;flex-wrap:wrap;gap:14px;margin-bottom:8px;font-size:12px;color:var(--text-muted)}
    #pageLosses .ls-legend i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
    #pageLosses svg.ls-svg{width:100%;height:auto;display:block;overflow:visible}
    #pageLosses .ls-ax{font-family:'IBM Plex Mono',monospace;font-size:10px;fill:#a89f8b}
    #pageLosses .ls-ref{font-family:'IBM Plex Mono',monospace;font-size:10px;fill:#736c5c}
    #pageLosses .ls-empty{padding:30px 0;text-align:center;color:var(--text-faint);font-size:12.5px}
    #pageLosses .ls-scroll{max-height:520px;overflow:auto}
    #pageLosses table.ls-table{width:100%;min-width:820px;border-collapse:collapse;font-size:12.6px}
    #pageLosses .ls-table th{position:sticky;top:0;z-index:2;background:var(--blue-bg);color:#57534a;font-size:11.5px;font-weight:600;
      padding:10px 10px;border-bottom:1px solid var(--border-soft);white-space:nowrap}
    #pageLosses .ls-table td{padding:8px 10px;text-align:right;font-family:'IBM Plex Mono',monospace;border-bottom:1px solid rgba(38,36,31,.05);white-space:nowrap}
    #pageLosses .ls-table td:first-child,#pageLosses .ls-table th:first-child{text-align:left;position:sticky;left:0;background:var(--card-bg);
      font-weight:600;box-shadow:1px 0 0 var(--border-soft);z-index:1}
    #pageLosses .ls-table th:first-child{background:var(--blue-bg);z-index:3}
    #pageLosses .ls-table th{text-align:right}
    #pageLosses .ls-table tbody tr:hover td{background:rgba(169,120,31,.07)}
    #pageLosses .ls-table tfoot td{background:var(--blue-bg);font-weight:700;border-top:2px solid var(--border);position:sticky;bottom:0}
    #pageLosses .pos{color:#3f7a2c} #pageLosses .neg{color:#b3423f}
    .ls-tip{position:fixed;z-index:999;pointer-events:none;background:#26241f;color:#fdf8ee;font-family:'IBM Plex Mono',monospace;
      font-size:11.5px;line-height:1.55;padding:7px 10px;border-radius:8px;white-space:pre;opacity:0;transition:opacity .08s;
      box-shadow:0 6px 16px rgba(0,0,0,.25)}
    .ls-tip.show{opacity:1}
  `;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabLosses';
  btn.textContent = 'Losses စာရင်း';
  nav.style.flexWrap = 'wrap';
  nav.appendChild(btn);

  const page = document.createElement('div');
  page.id = 'pageLosses'; page.style.display = 'none';
  page.innerHTML = `
    <div class="ls-toolbar">
      <div class="ls-seg" id="lsRange">
        <button type="button" data-r="0" class="active">အားလုံး</button>
        <button type="button" data-r="12">နောက်ဆုံး ၁၂ လ</button>
        <button type="button" data-r="6">နောက်ဆုံး ၆ လ</button>
      </div>
      <div class="ls-acts">
        <button type="button" class="ls-act" id="lsRefresh">↻ Refresh</button>
        <button type="button" class="ls-act" id="lsCsv">⬇ CSV</button>
      </div>
    </div>
    <div id="lsBody"></div>`;
  main.appendChild(page);

  const tip = document.createElement('div');
  tip.className = 'ls-tip';
  document.body.appendChild(tip);

  const bodyEl = page.querySelector('#lsBody');
  const state = { all: [], range: 0, loaded: false };

  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    load(false);
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });

  page.querySelector('#lsRange').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-r]');
    if (!b) return;
    state.range = Number(b.dataset.r);
    page.querySelectorAll('#lsRange button').forEach((x) => x.classList.toggle('active', x === b));
    if (state.loaded) render();
  });
  page.querySelector('#lsRefresh').addEventListener('click', () => load(true));
  page.querySelector('#lsCsv').addEventListener('click', () => { if (state.loaded) exportCsv(visible()); });

  /* tooltip (event delegation) */
  page.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-tip]');
    if (!t) return;
    tip.textContent = t.dataset.tip;
    tip.classList.add('show');
  });
  page.addEventListener('mousemove', (e) => {
    if (!tip.classList.contains('show')) return;
    tip.style.left = Math.min(e.clientX + 14, window.innerWidth - tip.offsetWidth - 8) + 'px';
    tip.style.top = Math.max(e.clientY - tip.offsetHeight - 10, 6) + 'px';
  });
  page.addEventListener('mouseout', (e) => {
    if (e.target.closest('[data-tip]')) tip.classList.remove('show');
  });

  function normalize(raw) {
    return raw.map((r) => {
      const bought = toNum(r.bought), sold = toNum(r.sold);
      let loss = toNum(r.losses);
      if (loss === null && bought !== null && sold !== null) loss = bought - sold;
      const p = (bought && loss !== null) ? (loss / bought) * 100 : null;
      const paid = toNum(r.paid), coll = toNum(r.collected);
      const bal = (paid !== null && coll !== null) ? coll - paid : null;
      return { month: String(r.month), bought, sold, loss, pct: p, paid, coll, bal };
    });
  }
  const visible = () => (state.range ? state.all.slice(-state.range) : state.all);

  async function load(force) {
    if (state.loaded && !force) return;
    bodyEl.innerHTML = '<div class="state-box"><div class="big"></div>Losses Data ဖတ်နေပါသည်</div>';
    try {
      const res = await fetch(`${apiUrl()}?action=losses&key=${encodeURIComponent(apiKey())}`);
      const data = await res.json();
      if (data.error === 'unauthorized') {
        bodyEl.innerHTML = '<div class="state-box error"><div class="big"></div>ပြန်ဝင်ရောက်ပေးပါ</div>';
        setTimeout(() => document.getElementById('logoutBtn').click(), 1200);
        return;
      }
      if (data.error) {
        bodyEl.innerHTML = `<div class="state-box error"><div class="big"> ${esc(data.error)}</div>"losses" sheet ကို စစ်ပေးပါ</div>`;
        return;
      }
      state.all = normalize(data.rows || []);
      state.loaded = true;
      render();
    } catch (err) {
      console.error(err);
      bodyEl.innerHTML = '<div class="state-box error"><div class="big">ချိတ်ဆက်၍ မရပါ</div>Networkကို ပြန်စစ်ပေးပါ</div>';
    }
  }


  let gid = 0;
  function niceStep(raw) {
    if (raw <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  function chart(o) {
    const W = 640, H = 240, pl = 56, pr = 12, pt = 14, pb = 30;
    const iw = W - pl - pr, ih = H - pt - pb, n = o.labels.length;
    const vals = o.series.flatMap((s) => s.values).filter((v) => v !== null);
    if (!vals.length) return '<div class="ls-empty">Data မရှိပါ</div>';

    const refs = o.refs || [];
    let max = Math.max(...vals, ...refs.map((r) => r.value));
    let min = Math.min(0, ...vals);
    if (max === min) max = min + 1;
    const step = niceStep((max - min) / 4);
    const top = Math.ceil(max / step) * step;
    const bot = Math.floor(min / step) * step;
    const Y = (v) => pt + ih - ((v - bot) / (top - bot)) * ih;
    const bar = o.type === 'bar';
    const band = iw / n;
    const X = (i) => bar ? pl + band * (i + 0.5) : pl + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    const id = 'lsg' + (++gid);

    let s = `<svg viewBox="0 0 ${W} ${H}" class="ls-svg" role="img">`;
    s += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${o.series[0].color}" stop-opacity=".28"/>
      <stop offset="100%" stop-color="${o.series[0].color}" stop-opacity="0"/></linearGradient></defs>`;

    const ticks = Math.round((top - bot) / step);
    for (let k = 0; k <= ticks; k++) {
      const v = bot + k * step, y = Y(v);
      s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="#e2dccb" stroke-width="1" ${Math.abs(v) < 1e-9 ? '' : 'stroke-dasharray="3 4"'}/>`;
      s += `<text x="${pl - 8}" y="${y + 3.5}" text-anchor="end" class="ls-ax">${esc(o.yFmt(v))}</text>`;
    }

    const skip = Math.ceil(n / 9);
    o.labels.forEach((l, i) => {
      if (i % skip === 0 || i === n - 1) {
        s += `<text x="${X(i)}" y="${H - 10}" text-anchor="middle" class="ls-ax">${esc(l)}</text>`;
      }
    });

    if (bar) {
      const gw = Math.min(band * 0.74, 48), bw = gw / o.series.length, y0 = Y(0);
      o.series.forEach((se, si) => {
        se.values.forEach((v, i) => {
          if (v === null) return;
          const yv = Y(v);
          const color = (v < 0 && se.negColor) ? se.negColor : se.color;
          s += `<rect x="${X(i) - gw / 2 + si * bw + 1}" y="${Math.min(y0, yv)}" width="${Math.max(bw - 2, 2)}" height="${Math.max(Math.abs(y0 - yv), 1)}" rx="3" fill="${color}"/>`;
        });
      });
    } else {
      o.series.forEach((se, si) => {
        const pts = se.values.map((v, i) => v === null ? null : { x: X(i), y: Y(v) }).filter(Boolean);
        if (!pts.length) return;
        const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
        if (si === 0 && o.series.length === 1 && pts.length > 1) {
          s += `<path d="${d} L${pts[pts.length - 1].x} ${Y(Math.max(bot, 0))} L${pts[0].x} ${Y(Math.max(bot, 0))} Z" fill="url(#${id})"/>`;
        }
        s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
        pts.forEach((p) => { s += `<circle cx="${p.x}" cy="${p.y}" r="3.6" fill="#fff" stroke="${se.color}" stroke-width="2"/>`; });
      });
    }

    refs.forEach((r) => {
      const y = Y(r.value);
      s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="${r.color}" stroke-width="1.4" stroke-dasharray="6 4"/>`;
      s += `<text x="${W - pr}" y="${y - 5}" text-anchor="end" class="ls-ref">${esc(r.label)}</text>`;
    });

    o.labels.forEach((l, i) => {
      const txt = [l].concat(o.series.map((se) => `${se.name}: ${se.values[i] === null ? '—' : o.tipFmt(se.values[i])}`)).join('\n');
      s += `<rect x="${X(i) - band / 2}" y="${pt}" width="${band}" height="${ih}" fill="transparent" data-tip="${esc(txt)}"/>`;
    });

    s += '</svg>';
    const legend = o.series.length > 1 || o.legend
      ? `<div class="ls-legend">${o.series.map((se) => `<span><i style="background:${se.color}"></i>${esc(se.name)}</span>`).join('')}</div>` : '';
    return legend + s;
  }

  function render() {
    const rows = visible();
    if (!rows.length) {
      bodyEl.innerHTML = '<div class="state-box"><div class="big">Data မရှိသေးပါ</div>"losses" sheet မှာ Data ထည့်ပါ</div>';
      return;
    }

    const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
    const valid = rows.filter((r) => r.bought !== null && r.loss !== null);
    const tBought = valid.reduce((a, r) => a + r.bought, 0);
    const tLoss = valid.reduce((a, r) => a + r.loss, 0);
    const overall = tBought ? (tLoss / tBought) * 100 : null;
    const totals = { bought: sum('bought'), sold: sum('sold'), loss: sum('loss'), paid: sum('paid'), coll: sum('coll'), bal: sum('bal') };
    const soldPct = tBought ? ((tBought - tLoss) / tBought) * 100 : null;
    const ratio = totals.paid ? (totals.coll / totals.paid) * 100 : null;
    const cur = CUR === '฿' ? 'ဘတ်' : 'ကျပ်';

    const kpis = `
      <div class="ls-kpis">
        <div class="ls-kpi" style="--accent:var(--red)">
          <div class="lbl">Losses % စုစုပေါင်း</div>
          <div class="val">${pct(overall)}</div>
          <div class="sub">ဝယ်ယူနစ် ${f(tBought)} ထဲက Losses ${f(tLoss)}</div>
        </div>
        <div class="ls-kpi" style="--accent:var(--blue-2)">
          <div class="lbl">ဝယ်ယူနစ် စုစုပေါင်း</div>
          <div class="val">${f(totals.bought)}</div>
          <div class="sub">${rows.length} လ</div>
        </div>
        <div class="ls-kpi" style="--accent:var(--green-text)">
          <div class="lbl">ရောင်းယူနစ် စုစုပေါင်း</div>
          <div class="val">${f(totals.sold)}</div>
          <div class="sub">ဝယ်ယူနစ်၏ ${soldPct === null ? '—' : soldPct.toFixed(1) + '%'}</div>
        </div>
        <div class="ls-kpi" style="--accent:var(--orange-2)">
          <div class="lbl">Losses စုစုပေါင်း (ယူနစ်)</div>
          <div class="val">${f(totals.loss)}</div>
          <div class="sub">လတစ်လ ပျမ်းမျှ ${f(totals.loss / rows.length, 0)}</div>
        </div>
        <div class="ls-kpi" style="--accent:var(--pink-2)">
          <div class="lbl">ပေးချေငွေ စုစုပေါင်း (${cur})</div>
          <div class="val">${money(totals.paid)}</div>
          <div class="sub">ဝယ်ယူနစ်အတွက် ပေးချေ</div>
        </div>
        <div class="ls-kpi" style="--accent:var(--green-text)">
          <div class="lbl">ကောက်ခံရငွေ စုစုပေါင်း (${cur})</div>
          <div class="val">${money(totals.coll)}</div>
          <div class="sub">ရောင်းယူနစ်မှ ကောက်ခံ</div>
        </div>
        <div class="ls-kpi" style="--accent:${totals.bal >= 0 ? 'var(--green-text)' : 'var(--red)'}">
          <div class="lbl">ခြားနားချက် (ကောက်ခံ − ပေးချေ)</div>
          <div class="val">${money(totals.bal)}</div>
          <div class="sub">ကောက်ခံငွေသည် ပေးချေငွေ၏ ${ratio === null ? '—' : ratio.toFixed(1) + '%'}</div>
        </div>
      </div>`;

    /* charts */
    const labels = rows.map((r) => r.month);
    const avgRef = overall !== null ? [{ value: overall, label: 'ပျမ်းမျှ ' + overall.toFixed(2) + '%', color: '#736c5c' }] : [];
    const c1 = chart({ type: 'line', labels, yFmt: (v) => v.toFixed(1) + '%', tipFmt: (v) => v.toFixed(2) + '%', refs: avgRef,
      series: [{ name: 'Losses %', color: '#b3423f', values: rows.map((r) => r.pct) }] });
    const c2 = chart({ type: 'bar', labels, yFmt: (v) => f(v, 0), tipFmt: (v) => f(v),
      series: [{ name: 'ဝယ်ယူနစ်', color: '#3f5f9e', values: rows.map((r) => r.bought) },
               { name: 'ရောင်းယူနစ်', color: '#8fc169', values: rows.map((r) => r.sold) }] });
    const c3 = chart({ type: 'bar', labels, yFmt: (v) => f(v, 0), tipFmt: (v) => money(v),
      series: [{ name: 'ပေးချေငွေ', color: '#a24d9c', values: rows.map((r) => r.paid) },
               { name: 'ကောက်ခံရငွေ', color: '#5c9740', values: rows.map((r) => r.coll) }] });
    const c4 = chart({ type: 'bar', labels, yFmt: (v) => f(v, 0), tipFmt: (v) => f(v), legend: true,
      series: [{ name: 'Losses (ယူနစ်)', color: '#d47b39', values: rows.map((r) => r.loss) }] });

    /* table */
    const trs = rows.map((r) => `<tr>
        <td>${esc(r.month)}</td>
        <td>${f(r.bought)}</td><td>${f(r.sold)}</td><td>${f(r.loss)}</td>
        <td>${pct(r.pct)}</td>
        <td>${money(r.paid)}</td><td>${money(r.coll)}</td>
        <td class="${r.bal === null ? '' : r.bal >= 0 ? 'pos' : 'neg'}">${money(r.bal)}</td>
      </tr>`).join('');

    const table = `
      <table class="ls-table">
        <thead><tr><th>လ</th><th>ဝယ်ယူနစ်</th><th>ရောင်းယူနစ်</th><th>Losses</th><th>Losses %</th><th>ပေးချေငွေ</th><th>ကောက်ခံရငွေ</th><th>ခြားနားချက်</th></tr></thead>
        <tbody>${trs}</tbody>
        <tfoot><tr>
          <td>စုစုပေါင်း</td>
          <td>${f(totals.bought)}</td><td>${f(totals.sold)}</td><td>${f(totals.loss)}</td>
          <td>${pct(overall)}</td>
          <td>${money(totals.paid)}</td><td>${money(totals.coll)}</td>
          <td class="${totals.bal >= 0 ? 'pos' : 'neg'}">${money(totals.bal)}</td>
        </tr></tfoot>
      </table>`;

    bodyEl.innerHTML = `
      ${kpis}
      <div class="ls-grid">
        <div class="panel orange ls-full"><div class="panel-head">Losses % — လအလိုက် ပြောင်းလဲမှု</div><div class="panel-body">${c1}</div></div>
        <div class="panel green"><div class="panel-head">ဝယ်ယူနစ် နှင့် ရောင်းယူနစ်</div><div class="panel-body">${c2}</div></div>
        <div class="panel blue"><div class="panel-head">ပေးချေငွေ နှင့် ကောက်ခံရငွေ</div><div class="panel-body">${c3}</div></div>
        <div class="panel pink ls-full"><div class="panel-head">Losses ယူနစ် (လအလိုက်)</div><div class="panel-body">${c4}</div></div>
      </div>
      <div class="panel blue">
        <div class="panel-head">Losses စာရင်းချုပ်</div>
        <div class="ls-scroll">${table}</div>
      </div>`;
  }

  function exportCsv(rows) {
    const head = ['လ', 'ဝယ်ယူနစ်', 'ရောင်းယူနစ်', 'Losses', 'Losses %', 'ပေးချေငွေ', 'ကောက်ခံရငွေ', 'ခြားနားချက်'];
    const lines = [head].concat(rows.map((r) => [r.month, r.bought, r.sold, r.loss, r.pct === null ? '' : r.pct.toFixed(2), r.paid, r.coll, r.bal]));
    const csv = '\ufeff' + lines.map((l) => l.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'losses.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }
})();
