(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;


  const BOUNDS = [0, 100, 200, 300, 400, 500, 10000, 50000, 200000];
  const KYAT_PREFIX = '15';   
  const PAGE_SIZE = 200;     

  const apiUrl = () => (typeof CONFIG !== 'undefined' ? CONFIG.SCRIPT_URL : window.SCRIPT_URL);
  const apiKey = () => (typeof secretKey !== 'undefined' ? secretKey : window.TOKEN);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const f = (n, d = 2) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d });
  const baht = (n) => '฿' + f(n, 0);
  const dash = '<span class="empty-cell">—</span>';

  const LABELS = BOUNDS.map((b, i) => i === 0 ? '0' : `${f(BOUNDS[i - 1] + 1, 0)} – ${f(b, 0)}`).concat(['အခြား']);
  const OTHER = BOUNDS.length;

  function tierOf(u) {
    if (u === 0) return 0;
    for (let i = 1; i < BOUNDS.length; i++) if (u > BOUNDS[i - 1] && u <= BOUNDS[i]) return i;
    return OTHER;
  }


  const css = document.createElement('style');
  css.textContent = `
    #pageTiers .ti-toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}
    #pageTiers .ti-toolbar label,#pageTiers .ti-controls label{font-size:13px;color:var(--text-muted);font-weight:600;display:flex;align-items:center;gap:8px}
    #pageTiers select,#pageTiers .ti-controls input{background:var(--card-bg);border:1.5px solid var(--border);border-radius:10px;padding:9px 12px;
      font-family:'IBM Plex Mono','Noto Sans Myanmar',sans-serif;font-size:14px;color:var(--text);outline:none}
    #pageTiers select:focus,#pageTiers .ti-controls input:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(169,120,31,.12)}
    #pageTiers .ti-act{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:9px;padding:8px 13px;
      font-family:'Noto Sans Myanmar',sans-serif;font-size:12.5px;font-weight:600;cursor:pointer;transition:.15s}
    #pageTiers .ti-act:hover{border-color:var(--gold);color:var(--gold)}
    #pageTiers .ti-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:18px}
    #pageTiers .ti-kpi{background:var(--card-bg);border:1px solid var(--border);border-radius:var(--radius);padding:16px 18px;box-shadow:var(--shadow-card)}
    #pageTiers .ti-kpi .lbl{font-size:13px;color:var(--text-muted)}
    #pageTiers .ti-kpi .val{font-family:'IBM Plex Mono',monospace;font-size:22px;font-weight:700;margin-top:10px;color:var(--accent,var(--text));word-break:break-word}
    #pageTiers .ti-kpi .sub{font-size:12.5px;color:var(--text-faint);margin-top:6px;line-height:1.5}
    #pageTiers .ti-stack{display:flex;flex-direction:column;gap:18px}
    #pageTiers .ti-scroll{max-height:460px;overflow:auto}
    #pageTiers table.ti-table{width:100%;border-collapse:collapse;font-size:12.8px}
    #pageTiers .ti-table th{position:sticky;top:0;z-index:2;background:var(--blue-bg);color:#57534a;font-size:11.5px;font-weight:600;
      padding:10px;border-bottom:1px solid var(--border-soft);white-space:nowrap}
    #pageTiers .ti-table td{padding:8px 10px;text-align:center;font-family:'IBM Plex Mono',monospace;border-bottom:1px solid rgba(38,36,31,.05);white-space:nowrap}
    #pageTiers .ti-table td.l{text-align:left;font-family:'Noto Sans Myanmar',sans-serif;white-space:normal}
    #pageTiers .ti-table td.r{text-align:right}
    #pageTiers .ti-table tbody tr.pick{cursor:pointer}
    #pageTiers .ti-table tbody tr.pick:hover td{background:rgba(169,120,31,.08)}
    #pageTiers .ti-table tbody tr.sel td{background:rgba(92,151,64,.14)}
    #pageTiers .ti-table tbody tr.dim td{color:var(--text-faint)}
    #pageTiers .ti-table tfoot td{background:var(--blue-bg);font-weight:700;border-top:2px solid var(--border);position:sticky;bottom:0}
    #pageTiers .ti-tier{font-weight:700}
    #pageTiers .ti-bar{display:flex;align-items:center;gap:8px;min-width:140px}
    #pageTiers .ti-bar i{display:block;height:9px;border-radius:5px;background:linear-gradient(90deg,#7ba0dc,#3f5f9e);min-width:2px}
    #pageTiers .ti-bar span{font-size:11.5px;color:var(--text-muted);white-space:nowrap}
    #pageTiers .ti-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px}
    #pageTiers .ti-reshead{font-size:13.5px;font-weight:600;color:var(--text);margin:4px 0 10px}
    #pageTiers .ti-reshead b{color:var(--green-text);font-family:'IBM Plex Mono',monospace}
    #pageTiers .ti-more{display:flex;justify-content:center;margin-top:12px}
  `;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabTiers';
  btn.textContent = 'အလွှာစာရင်း';
  nav.style.flexWrap = 'wrap';
  nav.appendChild(btn);

  const page = document.createElement('div');
  page.id = 'pageTiers'; page.style.display = 'none';
  page.innerHTML = `
    <div class="ti-toolbar">
      <label>လ <select id="tiMonth"><option>—</option></select></label>
      <button type="button" class="ti-act" id="tiRefresh">Data ပြန်ယူမည် </button>
    </div>
    <div id="tiBody"></div>`;
  main.appendChild(page);

  const bodyEl = page.querySelector('#tiBody');
  const monthEl = page.querySelector('#tiMonth');

  const state = {
    months: [], month: null, cache: {}, info: null,
    selTier: null, search: '', shown: PAGE_SIZE, loaded: false
  };

  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    if (!state.loaded) load('');
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });


  function fillMonths() {
    monthEl.innerHTML = state.months.map((m) => `<option value="${esc(m)}"${m === state.month ? ' selected' : ''}>${esc(m)}</option>`).join('');
  }

  async function load(month, force) {
    if (!force && month && state.cache[month]) {
      state.month = month; state.shown = PAGE_SIZE;
      renderAll();
      return;
    }
    if (force) { state.cache = {}; state.info = null; }

    bodyEl.innerHTML = '<div class="state-box"><div class="big"></div>အလွှာစာရင်းကို တွက်ချက်နေပါသည်</div>';
    monthEl.disabled = true;
    try {
      const needInfo = !state.info;
      const url = `${apiUrl()}?action=tiers&month=${encodeURIComponent(month || '')}&info=${needInfo ? 1 : 0}&key=${encodeURIComponent(apiKey())}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.error === 'unauthorized') {
        bodyEl.innerHTML = '<div class="state-box error"><div class="big"></div>ပြန်ဝင်ရောက်ပေးပါ</div>';
        setTimeout(() => document.getElementById('logoutBtn').click(), 1200);
        return;
      }
      if (data.error) {
        bodyEl.innerHTML = `<div class="state-box error"><div class="big"> ${esc(data.error)}</div>Data ကို စစ်ပေးပါ</div>`;
        return;
      }

      if (data.info) state.info = new Map(data.info.map((a) => [a[0], { name: a[1], addr: a[2], line: a[3] }]));
      if (!state.info) state.info = new Map();
      state.months = data.months || [];

      if (!data.month) {
        state.month = null; state.loaded = true;
        fillMonths();
        bodyEl.innerHTML = '<div class="state-box"><div class="big">Data မရှိသေးပါ</div></div>';
        return;
      }

      const rows = (data.rows || []).map((a) => {
        const code = String(a[0]), unit = Number(a[1]);
        return { code, unit, cost: a[2] === null ? null : Number(a[2]), kyat: code.startsWith(KYAT_PREFIX), tier: tierOf(unit) };
      });
      state.cache[data.month] = { rows, missing: data.missing || 0 };
      state.month = data.month;
      state.shown = PAGE_SIZE;
      state.loaded = true;
      fillMonths();
      renderAll();
    } catch (err) {
      console.error(err);
      bodyEl.innerHTML = '<div class="state-box error"><div class="big"></div>Network ပြန်စစ်ပေးပါ</div>';
    } finally {
      monthEl.disabled = false;
    }
  }

  monthEl.addEventListener('change', () => load(monthEl.value));
  page.querySelector('#tiRefresh').addEventListener('click', () => load(state.month || '', true));


  function stats(rows) {
    const T = LABELS.map(() => ({ n: 0, unit: 0, baht: 0, kyat: 0 }));
    rows.forEach((r) => {
      const t = T[r.tier];
      t.n++; t.unit += r.unit;
      if (r.kyat) t.kyat += r.cost || 0; else t.baht += r.cost || 0;
    });
    return T;
  }

  function renderAll() {
    const d = state.cache[state.month];
    if (!d || !d.rows.length) {
      bodyEl.innerHTML = '<div class="state-box"><div class="big">ဒီလအတွက် Data မရှိပါ</div></div>';
      return;
    }
    const rows = d.rows;
    const T = stats(rows);
    const total = rows.length;
    const sum = T.reduce((a, t) => ({ unit: a.unit + t.unit, baht: a.baht + t.baht, kyat: a.kyat + t.kyat }), { unit: 0, baht: 0, kyat: 0 });
    const hasKyat = rows.some((r) => r.kyat);
    const maxN = Math.max(...T.map((t) => t.n), 1);
    const visibleTiers = LABELS.map((_, i) => i).filter((i) => i !== OTHER || T[i].n > 0);

    if (state.selTier === null || !visibleTiers.includes(state.selTier)) {
      const first = visibleTiers.find((i) => T[i].n > 0);
      state.selTier = first === undefined ? 0 : first;
    }

    const trs = visibleTiers.map((i) => {
      const t = T[i];
      return `<tr class="pick${t.n === 0 ? ' dim' : ''}${i === state.selTier ? ' sel' : ''}" data-i="${i}">
        <td class="ti-tier">${LABELS[i]}</td>
        <td><b>${f(t.n, 0)}</b></td>
        <td><div class="ti-bar"><i style="width:${(t.n / maxN) * 100}%"></i><span>${(t.n / total * 100).toFixed(1)}%</span></div></td>
        <td class="r">${f(t.unit)}</td>
        <td class="r">${t.n ? baht(t.baht) : '—'}</td>
        ${hasKyat ? `<td class="r">${t.kyat ? f(t.kyat, 0) + ' ကျပ်' : '—'}</td>` : ''}
      </tr>`;
    }).join('');

    const options = visibleTiers.map((i) =>
      `<option value="${i}"${i === state.selTier ? ' selected' : ''}>${LABELS[i]} ယူနစ် — ${f(T[i].n, 0)} လုံး</option>`).join('');

    bodyEl.innerHTML = `
      <div class="ti-kpis">
        <div class="ti-kpi" style="--accent:var(--blue-2)">
          <div class="lbl">လူဦးရေ စုစုပေါင်း</div>
          <div class="val">${f(total, 0)}</div>
          <div class="sub">${esc(state.month)}${d.missing ? ` · data မရှိ ${f(d.missing, 0)} လုံး` : ''}</div>
        </div>
        <div class="ti-kpi" style="--accent:var(--gold)">
          <div class="lbl">ယူနစ် စုစုပေါင်း</div>
          <div class="val">${f(sum.unit)}</div>
          <div class="sub">ပျမ်းမျှ ${f(sum.unit / total)} ယူနစ်/ဦး</div>
        </div>
        <div class="ti-kpi" style="--accent:var(--green-text)">
          <div class="lbl">ငွေ စုစုပေါင်း (ဘတ်)</div>
          <div class="val">${baht(sum.baht)}</div>
          <div class="sub">meter record cost မှ</div>
        </div>
        ${hasKyat ? `<div class="ti-kpi" style="--accent:var(--pink-2)">
          <div class="lbl">ငွေ စုစုပေါင်း (ကျပ်)</div>
          <div class="val">${f(sum.kyat, 0)}</div>
          <div class="sub">${KYAT_PREFIX} နဲ့စတဲ့ code များ</div>
        </div>` : ''}
      </div>

      <div class="ti-stack">
        <div class="panel blue">
          <div class="panel-head">ယူနစ်အလွှာအလိုက် စာရင်း — ${esc(state.month)}</div>
          <div class="ti-scroll">
            <table class="ti-table" id="tiTierTable">
              <thead><tr>
                <th>ယူနစ်အလွှာ</th><th>လူဦးရေ</th><th>ရာခိုင်နှုန်း</th><th>ယူနစ် စုစုပေါင်း</th><th>ငွေ စုစုပေါင်း (ဘတ်)</th>${hasKyat ? '<th>ငွေ စုစုပေါင်း (ကျပ်)</th>' : ''}
              </tr></thead>
              <tbody>${trs}</tbody>
              <tfoot><tr>
                <td>စုစုပေါင်း</td><td>${f(total, 0)}</td><td>100%</td>
                <td class="r">${f(sum.unit)}</td><td class="r">${baht(sum.baht)}</td>${hasKyat ? `<td class="r">${f(sum.kyat, 0)} ကျပ်</td>` : ''}
              </tr></tfoot>
            </table>
          </div>
        </div>

        <div class="panel green" id="tiPick">
          <div class="panel-head">အလွှာတစ်ခုထဲက မီတာများ ကြည့်ရန်</div>
          <div class="panel-body">
            <div class="ti-controls">
              <label>အလွှာ <select id="tiSel">${options}</select></label>
              <input id="tiSearch" type="text" inputmode="numeric" autocomplete="off" placeholder="Code ရှာရန်" value="${esc(state.search)}">
            </div>
            <div class="ti-reshead" id="tiResHead"></div>
            <div class="ti-scroll"><table class="ti-table" id="tiResTable"></table></div>
            <div class="ti-more" id="tiMore"></div>
          </div>
        </div>
      </div>`;

    renderDetail();
  }

  function detailList() {
    const d = state.cache[state.month];
    const q = state.search.trim();
    return d.rows
      .filter((r) => r.tier === state.selTier && (!q || r.code.includes(q)))
      .sort((a, b) => Number(a.code) - Number(b.code));
  }

  function renderDetail() {
    const list = detailList();
    const head = page.querySelector('#tiResHead');
    const table = page.querySelector('#tiResTable');
    const more = page.querySelector('#tiMore');
    head.innerHTML = `ယူနစ် <b>${LABELS[state.selTier]}</b> အလွှာ — မီတာ <b>${f(list.length, 0)}</b> လုံး`;

    if (!list.length) {
      table.innerHTML = '<tbody><tr><td style="padding:24px;color:var(--text-faint)">မီတာ မရှိပါ</td></tr></tbody>';
      more.innerHTML = '';
      return;
    }

    const part = list.slice(0, state.shown);
    table.innerHTML = `
      <thead><tr><th>စဉ်</th><th>Code</th><th>အမည်</th><th>လိပ်စာ</th><th>လိုင်း</th><th>ယူနစ်</th><th>ကျသင့်ငွေ</th></tr></thead>
      <tbody>${part.map((r, i) => {
        const inf = state.info.get(r.code) || {};
        const cost = r.cost === null ? dash : (r.kyat ? f(r.cost, 0) + ' ကျပ်' : baht(r.cost));
        return `<tr>
          <td>${i + 1}</td>
          <td><b>${esc(r.code)}</b></td>
          <td class="l">${esc(inf.name) || dash}</td>
          <td class="l">${esc(inf.addr) || dash}</td>
          <td>${esc(inf.line) || dash}</td>
          <td class="r">${f(r.unit)}</td>
          <td class="r">${cost}</td>
        </tr>`;
      }).join('')}</tbody>`;

    more.innerHTML = list.length > state.shown
      ? `<button type="button" class="ti-act" id="tiMoreBtn">နောက်ထပ် ${PAGE_SIZE} ပြမည် (${f(state.shown, 0)} / ${f(list.length, 0)})</button>`
      : '';
  }

 
  function syncRows() {
    page.querySelectorAll('#tiTierTable tbody tr').forEach((tr) => {
      tr.classList.toggle('sel', Number(tr.dataset.i) === state.selTier);
    });
  }

  page.addEventListener('change', (e) => {
    if (e.target.id === 'tiSel') {
      state.selTier = Number(e.target.value);
      state.shown = PAGE_SIZE;
      syncRows(); renderDetail();
    }
  });
  page.addEventListener('input', (e) => {
    if (e.target.id === 'tiSearch') {
      state.search = e.target.value;
      state.shown = PAGE_SIZE;
      renderDetail();
    }
  });
  page.addEventListener('click', (e) => {
    const tr = e.target.closest('#tiTierTable tr.pick');
    if (tr) {
      state.selTier = Number(tr.dataset.i);
      state.shown = PAGE_SIZE;
      renderAll();
      page.querySelector('#tiPick').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (e.target.closest('#tiMoreBtn')) {
      state.shown += PAGE_SIZE;
      renderDetail();
    }
  });
})();
