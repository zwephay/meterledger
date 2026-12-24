(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  const apiUrl = () => (typeof CONFIG !== 'undefined' ? CONFIG.SCRIPT_URL : window.SCRIPT_URL);
  const apiKey = () => (typeof secretKey !== 'undefined' ? secretKey : window.TOKEN);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const f = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 1 });
  const dash = '<span class="empty-cell">—</span>';

  const css = document.createElement('style');
  css.textContent = `
    #pageZero .zr-toolbar{display:flex;justify-content:flex-end;margin-bottom:14px}
    #pageZero .zr-act,#pageZero .zr-seg button{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);
      border-radius:9px;padding:8px 13px;font-family:'Noto Sans Myanmar',sans-serif;font-size:12.5px;font-weight:600;cursor:pointer;transition:.15s}
    #pageZero .zr-act:hover,#pageZero .zr-seg button:hover{border-color:var(--gold);color:var(--gold)}
    #pageZero .zr-seg{display:flex;gap:6px;flex-wrap:wrap}
    #pageZero .zr-seg button.active{background:var(--green-2);border-color:var(--green-2);color:#fff}
    #pageZero .zr-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:18px}
    #pageZero .zr-kpi{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:16px 18px;box-shadow:var(--shadow-card)}
    #pageZero .zr-kpi .lbl{font-size:13px;color:var(--text-muted)}
    #pageZero .zr-kpi .val{font-family:'IBM Plex Mono',monospace;font-size:22px;font-weight:700;margin-top:10px;color:var(--accent,var(--text));word-break:break-word}
    #pageZero .zr-kpi .sub{font-size:12.5px;color:var(--text-faint);margin-top:6px;line-height:1.5}
    #pageZero .zr-stack{display:flex;flex-direction:column;gap:18px}
    #pageZero .zr-scroll{max-height:420px;overflow:auto}
    #pageZero table.zr-table{width:100%;border-collapse:collapse;font-size:12.8px}
    #pageZero .zr-table th{position:sticky;top:0;z-index:2;background:var(--blue-bg);color:#57534a;font-size:11.5px;font-weight:600;
      padding:10px;border-bottom:1px solid var(--border-soft);white-space:nowrap}
    #pageZero .zr-table td{padding:8px 10px;text-align:center;font-family:'IBM Plex Mono',monospace;border-bottom:1px solid rgba(38,36,31,.05)}
    #pageZero .zr-table td.l{text-align:left;font-family:'Noto Sans Myanmar',sans-serif}
    #pageZero .zr-table tbody tr.pick{cursor:pointer}
    #pageZero .zr-table tbody tr.pick:hover td{background:rgba(169,120,31,.08)}
    #pageZero .zr-table tbody tr.sel td{background:rgba(92,151,64,.14)}
    #pageZero .zr-table tbody tr.dim td{color:var(--text-faint)}
    #pageZero .zr-table tfoot td{background:var(--blue-bg);font-weight:700;border-top:2px solid var(--border);position:sticky;bottom:0}
    #pageZero .zr-bar{display:flex;align-items:center;gap:8px;min-width:130px}
    #pageZero .zr-bar i{display:block;height:9px;border-radius:5px;background:linear-gradient(90deg,#8fc169,#5c9740);min-width:2px}
    #pageZero .zr-bar span{font-size:11.5px;color:var(--text-muted);white-space:nowrap}
    #pageZero .zr-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px}
    #pageZero .zr-controls label{font-size:13px;color:var(--text-muted);font-weight:600;display:flex;align-items:center;gap:8px}
    #pageZero .zr-controls select{background:var(--card-bg);border:1.5px solid var(--border);border-radius:10px;padding:9px 12px;
      font-family:'IBM Plex Mono','Noto Sans Myanmar',sans-serif;font-size:14px;color:var(--text);outline:none}
    #pageZero .zr-controls select:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(169,120,31,.12)}
    #pageZero .zr-reshead{font-size:13.5px;font-weight:600;color:var(--text);margin:4px 0 10px}
    #pageZero .zr-reshead b{color:var(--green-text);font-family:'IBM Plex Mono',monospace}
    #pageZero .zr-chip{display:inline-block;background:var(--card-bg);border:1px solid var(--border);border-radius:999px;
      padding:1px 8px;margin:2px 3px 2px 0;font-size:11px;font-family:'IBM Plex Mono',monospace;color:var(--text-muted)}
    #pageZero .zr-num{display:inline-block;min-width:34px;padding:2px 8px;border-radius:999px;background:var(--green-bg);color:var(--green-text);font-weight:700}
  `;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabZero';
  btn.textContent = 'Zero Unit';
  nav.style.flexWrap = 'wrap';
  nav.appendChild(btn);

  const page = document.createElement('div');
  page.id = 'pageZero'; page.style.display = 'none';
  page.innerHTML = `
    <div class="zr-toolbar"><button type="button" class="zr-act" id="zrRefresh">Data ပြန်ယူမည်</button></div>
    <div id="zrBody"></div>`;
  main.appendChild(page);
  const bodyEl = page.querySelector('#zrBody');

  const state = { rows: [], months: [], sel: null, mode: 'exact', loaded: false };

  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    load(false);
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });
  page.querySelector('#zrRefresh').addEventListener('click', () => load(true));


  async function load(force) {
    if (state.loaded && !force) return;
    bodyEl.innerHTML = '<div class="state-box"><div class="big">.</div>Data ဖတ်နေပါသည်</div>';
    try {
      const res = await fetch(`${apiUrl()}?action=zero&key=${encodeURIComponent(apiKey())}`);
      const data = await res.json();
      if (data.error === 'unauthorized') {
        bodyEl.innerHTML = '<div class="state-box error"><div class="big"></div>ပြန်ဝင်ရောက်ပေးပါ</div>';
        setTimeout(() => document.getElementById('logoutBtn').click(), 1200);
        return;
      }
      if (data.error) {
        bodyEl.innerHTML = `<div class="state-box error"><div class="big"> ${esc(data.error)}</div>"zero" sheet  စစ်ပေးပါ</div>`;
        return;
      }
      state.months = data.months || [];
      state.rows = (data.rows || []).map((r) => ({ ...r, count: (r.months || []).length }))
        .filter((r) => r.count > 0);
      state.loaded = true;
      if (state.sel === null || !state.rows.some((r) => r.count === state.sel)) {
        state.sel = state.rows.length ? Math.max(...state.rows.map((r) => r.count)) : null;
      }
      render();
    } catch (err) {
      console.error(err);
      bodyEl.innerHTML = '<div class="state-box error"><div class="big"></div>Network  ပြန်စစ်ပေးပါ</div>';
    }
  }

  function render() {
    const rows = state.rows;
    if (!rows.length) {
      bodyEl.innerHTML = '<div class="state-box"><div class="big">Data မရှိသေးပါ</div>"zero" sheet ထဲမှာ Data ထည့်ထားပါ</div>';
      return;
    }

    const total = rows.length;
    const maxN = Math.max(...rows.map((r) => r.count));
    const buckets = {};
    rows.forEach((r) => { buckets[r.count] = (buckets[r.count] || 0) + 1; });
    const maxK = Math.max(...Object.values(buckets));
    const avg = rows.reduce((a, r) => a + r.count, 0) / total;

    let trs = '';
    for (let n = 1; n <= maxN; n++) {
      const k = buckets[n] || 0;
      const pct = (k / total) * 100;
      trs += `<tr class="pick${k === 0 ? ' dim' : ''}${n === state.sel && state.mode === 'exact' ? ' sel' : ''}" data-n="${n}">
        <td>${n} ကြိမ်</td>
        <td><b>${k.toLocaleString('en-US')}</b> လုံး</td>
        <td><div class="zr-bar"><i style="width:${(k / maxK) * 100}%"></i><span>${pct.toFixed(1)}%</span></div></td>
      </tr>`;
    }

    const options = Array.from({ length: maxN }, (_, i) => i + 1)
      .map((n) => `<option value="${n}"${n === state.sel ? ' selected' : ''}>${n} ကြိမ် — ${(buckets[n] || 0).toLocaleString('en-US')} လုံး</option>`).join('');

    bodyEl.innerHTML = `
      <div class="zr-kpis">
        <div class="zr-kpi" style="--accent:var(--green-text)">
          <div class="lbl">Zero ဖြစ်ဖူးသော မီတာ စုစုပေါင်း</div>
          <div class="val">${total.toLocaleString('en-US')}</div>
          <div class="sub">လုံး · အနည်းဆုံး ၁ ကြိမ်</div>
        </div>
        <div class="zr-kpi" style="--accent:var(--red)">
          <div class="lbl">အများဆုံး ကြိမ်ရေ</div>
          <div class="val">${maxN} ကြိမ်</div>
          <div class="sub">${(buckets[maxN] || 0).toLocaleString('en-US')} လုံး</div>
        </div>
        <div class="zr-kpi" style="--accent:var(--orange-2)">
          <div class="lbl">ပျမ်းမျှ ကြိမ်ရေ</div>
          <div class="val">${avg.toFixed(2)}</div>
          <div class="sub">မီတာတစ်လုံးလျှင်</div>
        </div>
        <div class="zr-kpi" style="--accent:var(--blue-2)">
          <div class="lbl">စစ်ထားသော လ</div>
          <div class="val">${state.months.length}</div>
          <div class="sub">zero sheet ထဲက လများ</div>
        </div>
      </div>

      <div class="zr-stack">
        <div class="panel blue">
          <div class="panel-head">Zero ဖြစ်သည့် ကြိမ်ရေအလိုက် မီတာအလုံးရေ</div>
          <div class="zr-scroll">
            <table class="zr-table" id="zrCountTable">
              <thead><tr><th>ကြိမ်ရေ</th><th>မီတာအလုံးရေ</th><th>ရာခိုင်နှုန်း</th></tr></thead>
              <tbody>${trs}</tbody>
              <tfoot><tr><td>စုစုပေါင်း</td><td>${total.toLocaleString('en-US')} လုံး</td><td>100%</td></tr></tfoot>
            </table>
          </div>
        </div>

        <div class="panel green" id="zrPick">
          <div class="panel-head">ကြိမ်ရေ ရွေးချယ်ကြည့်ရန်</div>
          <div class="panel-body">
            <div class="zr-controls">
              <label>ကြိမ်ရေ <select id="zrSel">${options}</select></label>
              <div class="zr-seg" id="zrMode">
                <button type="button" data-m="exact" class="${state.mode === 'exact' ? 'active' : ''}">အတိအကျ</button>
                <button type="button" data-m="atleast" class="${state.mode === 'atleast' ? 'active' : ''}">အနည်းဆုံး (နှင့်အထက်)</button>
              </div>
              <button type="button" class="zr-act" id="zrCsv">Data Download ယူရန်</button>
            </div>
            <div class="zr-reshead" id="zrResHead"></div>
            <div class="zr-scroll"><table class="zr-table" id="zrResTable"></table></div>
          </div>
        </div>
      </div>`;

    renderResult();
  }

  function current() {
    const n = state.sel;
    const list = state.rows.filter((r) => state.mode === 'exact' ? r.count === n : r.count >= n);
    return list.sort((a, b) => (b.count - a.count) || (Number(a.code) - Number(b.code)));
  }

  function renderResult() {
    const list = current();
    const n = state.sel;
    const head = page.querySelector('#zrResHead');
    const table = page.querySelector('#zrResTable');
    head.innerHTML = state.mode === 'exact'
      ? `Zero <b>${n}</b> ကြိမ်တိတိ ဖြစ်သော မီတာ <b>${list.length.toLocaleString('en-US')}</b> လုံး`
      : `Zero <b>${n}</b> ကြိမ်နှင့်အထက် ဖြစ်သော မီတာ <b>${list.length.toLocaleString('en-US')}</b> လုံး`;

    if (!list.length) {
      table.innerHTML = '<tbody><tr><td style="padding:24px;color:var(--text-faint)">မီတာ မရှိပါ</td></tr></tbody>';
      return;
    }
    table.innerHTML = `
      <thead><tr><th>စဉ်</th><th>Code</th><th>အမည်</th><th>လိပ်စာ</th><th>လိုင်း</th><th>ကြိမ်ရေ</th><th>Zero ဖြစ်ခဲ့သော လများ</th></tr></thead>
      <tbody>${list.map((r, i) => `<tr>
        <td>${i + 1}</td>
        <td><b>${esc(r.code)}</b></td>
        <td class="l">${esc(r.name) || dash}</td>
        <td class="l">${esc(r.addr) || dash}</td>
        <td>${esc(r.line) || dash}</td>
        <td><span class="zr-num">${r.count}</span></td>
        <td class="l">${r.months.map((m) => `<span class="zr-chip">${esc(m)}</span>`).join('')}</td>
      </tr>`).join('')}</tbody>`;
  }


  page.addEventListener('change', (e) => {
    if (e.target.id === 'zrSel') {
      state.sel = Number(e.target.value);
      syncRows(); renderResult();
    }
  });
  page.addEventListener('click', (e) => {
    const m = e.target.closest('#zrMode button[data-m]');
    if (m) {
      state.mode = m.dataset.m;
      page.querySelectorAll('#zrMode button').forEach((b) => b.classList.toggle('active', b === m));
      syncRows(); renderResult();
      return;
    }
    const tr = e.target.closest('#zrCountTable tr.pick');
    if (tr) {
      state.sel = Number(tr.dataset.n);
      state.mode = 'exact';
      render();
      page.querySelector('#zrPick').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (e.target.closest('#zrCsv')) exportCsv();
  });

  function syncRows() {
    page.querySelectorAll('#zrCountTable tbody tr').forEach((tr) => {
      tr.classList.toggle('sel', state.mode === 'exact' && Number(tr.dataset.n) === state.sel);
    });
  }

  function exportCsv() {
    const list = current();
    const head = ['Code', 'အမည်', 'လိပ်စာ', 'လိုင်း', 'ကြိမ်ရေ', 'လများ'];
    const lines = [head].concat(list.map((r) => [r.code, r.name, r.addr, r.line, r.count, r.months.join(' | ')]));
    const csv = '\ufeff' + lines.map((l) => l.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `zero-${state.mode === 'exact' ? '' : 'min-'}${state.sel}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  }
})();
