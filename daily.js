(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  const apiUrl = () => (typeof CONFIG !== 'undefined' ? CONFIG.SCRIPT_URL : window.SCRIPT_URL);
  const apiKey = () => (typeof secretKey !== 'undefined' ? secretKey : window.TOKEN);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(v))) ? null : Number(v);
  const fmt = (n) => n === null ? '<span class="empty-cell">—</span>' : n.toLocaleString('en-US', { maximumFractionDigits: 3 });
  const dash = '<span class="empty-cell">—</span>';

  const isKyat = (code) => String(code).startsWith('15');
  const money = (n, kyat) => n === null ? fmt(n) : (kyat ? fmt(n) + ' ကျပ်' : '฿' + fmt(n));

  const MS_DAY = 86400000;
  const MAX_DAYS = 366;

  function parseDMY(s) {
    const m = String(s).trim().match(/^(\d{1,2})[\/\-.\s](\d{1,2})[\/\-.\s](\d{2}|\d{4})$/);
    if (!m) return null;
    let d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]);
    if (y < 100) y += 2000;
    const dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return { d, mo, y };
  }
  const toDate = (p) => new Date(p.y, p.mo - 1, p.d);

  const css = document.createElement('style');
  css.textContent = `
    #pageDaily{position:relative}
    #pageDaily .dd-mode{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
    #pageDaily .dd-mode button{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);border-radius:9px;
      padding:8px 14px;font-family:'Noto Sans Myanmar',sans-serif;font-size:12.5px;font-weight:600;cursor:pointer;transition:.15s}
    #pageDaily .dd-mode button:hover{border-color:var(--gold);color:var(--gold)}
    #pageDaily .dd-mode button.active{background:var(--orange-2);border-color:var(--orange-2);color:#fff}
    #pageDaily .search-row{flex-wrap:wrap}
    #pageDaily .dd-wrap{position:relative;flex:1 1 150px;min-width:0;display:flex}
    #pageDaily .dd-wrap input{width:100%;padding-right:48px}
    #pageDaily .dd-sep{align-self:center;font-size:13px;color:var(--text-muted);font-weight:600}
    #pageDaily .dd-icon{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:9px;
      display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;user-select:none;transition:.15s}
    #pageDaily .dd-icon:hover{background:rgba(169,120,31,.12)}
    #pageDaily .dd-cal{position:absolute;z-index:60;width:300px;max-width:100%;background:var(--card-bg);
      border:1px solid var(--border);border-radius:14px;padding:12px;box-shadow:var(--shadow-card-hover);animation:fadeIn .15s ease}
    #pageDaily .dd-head{display:flex;align-items:center;gap:6px;margin-bottom:10px}
    #pageDaily .dd-head select{flex:1;min-width:0;background:var(--card-bg-2);border:1px solid var(--border);border-radius:8px;
      padding:7px 6px;font-family:'Noto Sans Myanmar',sans-serif;font-size:13px;color:var(--text);outline:none}
    #pageDaily .dd-head select:focus{border-color:var(--gold)}
    #pageDaily .dd-nav{flex-shrink:0;width:32px;height:32px;border:1px solid var(--border);background:var(--card-bg);border-radius:8px;
      font-size:17px;line-height:1;color:var(--text-muted);cursor:pointer;padding:0}
    #pageDaily .dd-nav:hover{border-color:var(--gold);color:var(--gold)}
    #pageDaily .dd-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
    #pageDaily .dd-wd{text-align:center;font-size:11.5px;font-weight:600;color:var(--text-faint);padding:4px 0}
    #pageDaily .dd-day{height:34px;border:1px solid transparent;background:transparent;border-radius:8px;
      font-family:'IBM Plex Mono',monospace;font-size:13px;color:var(--text);cursor:pointer;padding:0}
    #pageDaily .dd-day:hover{background:rgba(169,120,31,.12)}
    #pageDaily .dd-day.today{border-color:var(--gold);color:var(--gold);font-weight:700}
    #pageDaily .dd-day.sel{background:linear-gradient(145deg,var(--gold-light),var(--gold));border-color:transparent;color:#fff;font-weight:700}
    #pageDaily .dd-foot{display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid var(--border-soft)}
    #pageDaily .dd-link{border:none;background:transparent;color:var(--gold);font-family:'Noto Sans Myanmar',sans-serif;
      font-size:12.5px;font-weight:600;cursor:pointer;padding:4px 6px;border-radius:6px}
    #pageDaily .dd-link:hover{background:rgba(169,120,31,.1)}
    #pageDaily .dd-note{padding:10px 14px;font-size:12px;color:var(--text-faint);line-height:1.6}
    #pageDaily .dd-note:empty{display:none}
  `;
  document.head.appendChild(css);

  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabDaily';
  btn.textContent = 'နေ့အလိုက် ကောက်ခံရရှိမှု';
  nav.style.flexWrap = 'wrap';
  nav.appendChild(btn);

  const page = document.createElement('div');
  page.id = 'pageDaily'; page.style.display = 'none';
  page.innerHTML = `
    <div class="dd-mode" id="dailyMode">
      <button type="button" data-m="single" class="active">တစ်ရက်</button>
      <button type="button" data-m="range">ရက်အပိုင်းအခြား</button>
    </div>
    <div class="search-row">
      <div class="dd-wrap" id="ddWrapFrom">
        <input id="dailyDate" type="text" autocomplete="off" placeholder="" style="font-family:'IBM Plex Mono',monospace;">
        <span class="dd-icon" id="dailyCalIcon" role="button" tabindex="0" aria-label="Calender"></span>
      </div>
      <span class="dd-sep" id="ddSepFrom" style="display:none">မှ</span>
      <div class="dd-wrap" id="ddWrapTo" style="display:none">
        <input id="dailyDateTo" type="text" autocomplete="off" placeholder="" style="font-family:'IBM Plex Mono',monospace;">
        <span class="dd-icon" id="dailyCalIconTo" role="button" tabindex="0" aria-label="Calender"></span>
      </div>
      <span class="dd-sep" id="ddSepTo" style="display:none">အထိ</span>
      <button id="dailyGo" type="button"><span>ရှာမည်</span></button>
    </div>
    <div class="dd-cal" id="dailyCal" style="display:none"></div>
    <div class="hint"></div>
    <div id="dailyState" class="state-box" style="display:none"></div>
    <div class="panel orange" id="dailySumPanel" style="display:none;margin-bottom:18px">
      <div class="panel-head">နေ့အလိုက်</div>
      <div class="multi-scroll"><table class="mt" id="dailySumTable"></table></div>
      <div class="dd-note" id="dailySumNote"></div>
    </div>
    <div class="panel orange" id="dailyPanel" style="display:none">
      <div class="panel-head" id="dailyHead">နေ့အလိုက် ကောက်ခံရရှိမှု</div>
      <div class="multi-scroll"><table class="mt" id="dailyTable"></table></div>
    </div>`;
  main.appendChild(page);

  const modeEl = page.querySelector('#dailyMode');
  const dateEl = page.querySelector('#dailyDate');
  const dateToEl = page.querySelector('#dailyDateTo');
  const wrapFrom = page.querySelector('#ddWrapFrom');
  const wrapTo = page.querySelector('#ddWrapTo');
  const sepFrom = page.querySelector('#ddSepFrom');
  const sepTo = page.querySelector('#ddSepTo');
  const iconFrom = page.querySelector('#dailyCalIcon');
  const iconTo = page.querySelector('#dailyCalIconTo');
  const goBtn = page.querySelector('#dailyGo');
  const stateEl = page.querySelector('#dailyState');
  const panel = page.querySelector('#dailyPanel');
  const table = page.querySelector('#dailyTable');
  const head = page.querySelector('#dailyHead');
  const sumPanel = page.querySelector('#dailySumPanel');
  const sumTable = page.querySelector('#dailySumTable');
  const sumNote = page.querySelector('#dailySumNote');
  const calEl = page.querySelector('#dailyCal');

  let mode = 'single';

  const t = new Date();
  dateEl.value = `${t.getDate()}/${t.getMonth() + 1}/${t.getFullYear()}`;

  const MONTHS = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'];
  const WDAYS = ['လာ', 'ဂါ', 'ဟူး', 'ကြာ', 'သော', 'နေ', 'နွေ'];   
  const view = { y: t.getFullYear(), m: t.getMonth() };
  let calTarget = null;  

  function renderCal() {
    const sel = calTarget ? parseDMY(calTarget.input.value) : null;
    const now = new Date();
    const offset = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
    const dim = new Date(view.y, view.m + 1, 0).getDate();

    const y0 = Math.min(view.y, now.getFullYear() - 8);
    const y1 = Math.max(view.y, now.getFullYear() + 1);
    let years = '';
    for (let y = y1; y >= y0; y--) years += `<option value="${y}"${y === view.y ? ' selected' : ''}>${y}</option>`;
    const months = MONTHS.map((n, i) => `<option value="${i}"${i === view.m ? ' selected' : ''}>${n}</option>`).join('');

    let cells = WDAYS.map((w) => `<div class="dd-wd">${w}</div>`).join('');
    for (let i = 0; i < offset; i++) cells += '<span></span>';
    for (let d = 1; d <= dim; d++) {
      const isSel = sel && sel.y === view.y && sel.mo === view.m + 1 && sel.d === d;
      const isToday = now.getFullYear() === view.y && now.getMonth() === view.m && now.getDate() === d;
      cells += `<button type="button" class="dd-day${isSel ? ' sel' : ''}${isToday ? ' today' : ''}" data-d="${d}">${d}</button>`;
    }

    calEl.innerHTML = `
      <div class="dd-head">
        <button type="button" class="dd-nav" data-nav="-1" aria-label="ယခင်လ">‹</button>
        <select id="ddMonth">${months}</select>
        <select id="ddYear">${years}</select>
        <button type="button" class="dd-nav" data-nav="1" aria-label="နောက်လ">›</button>
      </div>
      <div class="dd-grid">${cells}</div>
      <div class="dd-foot">
        <button type="button" class="dd-link" data-today="1">ယနေ့</button>
        <button type="button" class="dd-link" data-close="1">ပိတ်မည်</button>
      </div>`;
  }

  function openCal(input, wrap) {
    calTarget = { input, wrap };
    const p = parseDMY(input.value);
    const base = p ? new Date(p.y, p.mo - 1, 1) : new Date();
    view.y = base.getFullYear(); view.m = base.getMonth();
    renderCal();
    const left = Math.max(0, Math.min(wrap.offsetLeft, page.clientWidth - 300));
    calEl.style.left = left + 'px';
    calEl.style.top = (wrap.offsetTop + wrap.offsetHeight + 6) + 'px';
    calEl.style.display = 'block';
  }
  function closeCal() { calEl.style.display = 'none'; }
  const calOpen = () => calEl.style.display !== 'none';
  const toggleCal = (input, wrap) => {
    if (calOpen() && calTarget && calTarget.input === input) closeCal(); else openCal(input, wrap);
  };

  function pickDate(d, mo, y) {
    const txt = `${d}/${mo}/${y}`;
    const input = calTarget.input;
    input.value = txt;
    closeCal();
    if (mode === 'single') { run(); return; }

    if (input === dateEl) {
      const pf = parseDMY(txt), pt = parseDMY(dateToEl.value);
      if (!pt || toDate(pt) < toDate(pf)) dateToEl.value = txt;
    }
  }

  iconFrom.addEventListener('click', () => toggleCal(dateEl, wrapFrom));
  iconTo.addEventListener('click', () => toggleCal(dateToEl, wrapTo));
  [[iconFrom, dateEl, wrapFrom], [iconTo, dateToEl, wrapTo]].forEach(([icon, input, wrap]) => {
    icon.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCal(input, wrap); } });
    input.addEventListener('click', () => { if (!calOpen() || calTarget.input !== input) openCal(input, wrap); });
    input.addEventListener('input', () => {
      const p = parseDMY(input.value);
      if (p && calOpen() && calTarget.input === input) { view.y = p.y; view.m = p.mo - 1; renderCal(); }
    });
  });

  calEl.addEventListener('click', (e) => {
    const nv = e.target.closest('[data-nav]');
    if (nv) {
      view.m += Number(nv.dataset.nav);
      if (view.m < 0) { view.m = 11; view.y--; }
      if (view.m > 11) { view.m = 0; view.y++; }
      renderCal();
      return;
    }
    const day = e.target.closest('.dd-day');
    if (day) { pickDate(Number(day.dataset.d), view.m + 1, view.y); return; }
    if (e.target.closest('[data-today]')) {
      const n = new Date();
      pickDate(n.getDate(), n.getMonth() + 1, n.getFullYear());
      return;
    }
    if (e.target.closest('[data-close]')) closeCal();
  });
  calEl.addEventListener('change', (e) => {
    if (e.target.id === 'ddMonth') { view.m = Number(e.target.value); renderCal(); }
    if (e.target.id === 'ddYear') { view.y = Number(e.target.value); renderCal(); }
  });
  document.addEventListener('mousedown', (e) => {
    if (!calOpen()) return;
    const inside = calEl.contains(e.target) || iconFrom.contains(e.target) || iconTo.contains(e.target)
      || e.target === dateEl || e.target === dateToEl;
    if (!inside) closeCal();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCal(); });


  modeEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-m]');
    if (!b || b.dataset.m === mode) return;
    mode = b.dataset.m;
    modeEl.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    const range = mode === 'range';
    wrapTo.style.display = range ? '' : 'none';
    sepFrom.style.display = range ? '' : 'none';
    sepTo.style.display = range ? '' : 'none';
    if (range && !parseDMY(dateToEl.value)) dateToEl.value = dateEl.value;
    closeCal();
    panel.style.display = 'none';
    sumPanel.style.display = 'none';
    stateEl.style.display = 'none';
  });


  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); closeCal(); }
  });

  function showState(html, isError) {
    stateEl.style.display = 'block';
    stateEl.classList.toggle('error', !!isError);
    stateEl.innerHTML = html;
  }

  async function run() {
    closeCal();
    const range = mode === 'range';
    const pf = parseDMY(dateEl.value);
    const pt = range ? parseDMY(dateToEl.value) : pf;
    if (!pf || !pt) {
      panel.style.display = 'none';
      sumPanel.style.display = 'none';
      showState('<div class="big"></div>', true);
      return;
    }

    let a = pf, b = pt;
    if (toDate(a) > toDate(b)) { const tmp = a; a = b; b = tmp; }
    const dsA = `${a.d}/${a.mo}/${a.y}`, dsB = `${b.d}/${b.mo}/${b.y}`;
    dateEl.value = dsA;
    if (range) dateToEl.value = dsB;

    const spanDays = Math.round((toDate(b) - toDate(a)) / MS_DAY) + 1;
    if (spanDays > MAX_DAYS) {
      panel.style.display = 'none';
      sumPanel.style.display = 'none';
      showState(`<div class="big">ရက်အပိုင်းအခြား များလွန်းနေပါသည်</div>အများဆုံး ${MAX_DAYS} ရက်အထိသာ ရွေးနိုင်ပါသည်`, true);
      return;
    }
    const label = range ? `${dsA} မှ ${dsB} အထိ` : dsA;

    goBtn.disabled = true;
    panel.style.display = 'none';
    sumPanel.style.display = 'none';
    showState(`<div class="big">ရှာဖွေနေသည်...</div>${label}`);

    try {
      const url = `${apiUrl()}?action=daily&from=${encodeURIComponent(dsA)}&to=${encodeURIComponent(dsB)}&key=${encodeURIComponent(apiKey())}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.error === 'unauthorized') {
        showState('<div class="big"></div>ပြန်ဝင်ရောက်ပေးပါ', true);
        setTimeout(() => document.getElementById('logoutBtn').click(), 1200);
        return;
      }
      if (data.error) { showState(`<div class="big"> ${esc(data.error)}</div>`, true); return; }

      const rows = data.rows || [];
      if (!rows.length) {
        showState(`<div class="big">${label} မှာ ကောက်ခံရရှိမှု မရှိပါ</div>`);
        return;
      }

      const tot = {
        baht: { codes: new Set(), unit: 0, cost: 0, n: 0 },
        kyat: { codes: new Set(), unit: 0, cost: 0, n: 0 }
      };
      const dayMap = new Map();   
      const body = rows.map((r, i) => {
        const kyat = isKyat(r.code);
        const u = num(r.unit), c = num(r.cost);
        const T = kyat ? tot.kyat : tot.baht;
        T.unit += u || 0; T.cost += c || 0; T.codes.add(r.code); T.n++;

        let D = dayMap.get(r.date);
        if (!D) { D = { codes: new Set(), unit: 0, baht: 0, kyat: 0 }; dayMap.set(r.date, D); }
        D.codes.add(r.code); D.unit += u || 0;
        if (kyat) D.kyat += c || 0; else D.baht += c || 0;

        return `<tr${kyat ? ' style="background:rgba(63,95,158,0.06)"' : ''}>
          <td>${i + 1}</td>
          ${range ? `<td>${esc(r.date)}</td>` : ''}
          <td class="label-cell" style="position:static;box-shadow:none">${esc(r.code)}</td>
          <td style="text-align:left">${esc(r.name) || dash}</td>
          <td style="text-align:left">${esc(r.addr) || dash}</td>
          <td>${esc(r.line) || dash}</td>
          <td>${esc(r.month)}</td>
          <td>${fmt(u)}</td>
          <td>${money(c, kyat)}</td>
        </tr>`;
      }).join('');

      const labelCols = range ? 6 : 5;
      const footRow = (text, T, kyat) => T.n === 0 ? '' : `
        <tr style="background:var(--orange-bg);font-weight:700;font-family:'IBM Plex Mono',monospace;">
          <td colspan="${labelCols}" style="padding:10px 12px;text-align:right;">${text} (မီတာ ${T.codes.size} လုံး )</td>
          <td></td>
          <td>${fmt(T.unit)}</td>
          <td>${money(T.cost, kyat)}</td>
        </tr>`;

      head.textContent = `နေ့အလိုက် ကောက်ခံရရှိမှု — ${label}`;
      table.style.minWidth = range ? '840px' : '760px';
      table.innerHTML = `
        <thead><tr>
          <th>စဉ်</th>${range ? '<th>ရက်စွဲ</th>' : ''}<th>Code</th><th>အမည်</th><th>လိပ်စာ</th><th>လိုင်း</th><th>လ</th><th>ယူနစ်</th><th>ကျသင့်ငွေ</th>
        </tr></thead>
        <tbody>${body}</tbody>
        <tfoot>
          ${footRow('ဘတ်ငွေ စုစုပေါင်း', tot.baht, false)}
          ${footRow('ကျပ်ငွေ စုစုပေါင်း', tot.kyat, true)}
        </tfoot>`;

      if (range) {
        const hasKyat = tot.kyat.n > 0;
        const allCodes = new Set([...tot.baht.codes, ...tot.kyat.codes]);
        let sumDaily = 0, sumUnit = 0, sumBaht = 0, sumKyat = 0;

        const sumRows = [...dayMap.entries()].map(([dt, x]) => {
          sumDaily += x.codes.size; sumUnit += x.unit; sumBaht += x.baht; sumKyat += x.kyat;
          return `<tr>
            <td class="label-cell" style="position:static;box-shadow:none">${esc(dt)}</td>
            <td>${x.codes.size}</td>
            <td>${fmt(x.unit)}</td>
            <td>${x.baht ? '฿' + fmt(x.baht) : dash}</td>
            ${hasKyat ? `<td>${x.kyat ? fmt(x.kyat) + ' ကျပ်' : dash}</td>` : ''}
          </tr>`;
        }).join('');

        sumTable.style.minWidth = '520px';
        sumTable.innerHTML = `
          <thead><tr><th>ရက်စွဲ</th><th>မီတာ (လုံး)</th><th>ယူနစ်</th><th>ငွေ (ဘတ်)</th>${hasKyat ? '<th>ငွေ (ကျပ်)</th>' : ''}</tr></thead>
          <tbody>${sumRows}</tbody>
          <tfoot>
            <tr style="background:var(--orange-bg);font-weight:700;font-family:'IBM Plex Mono',monospace;">
              <td style="padding:10px 12px;text-align:left;">စုစုပေါင်း (${dayMap.size} ရက်)</td>
              <td>${allCodes.size}</td>
              <td>${fmt(sumUnit)}</td>
              <td>${sumBaht ? '฿' + fmt(sumBaht) : dash}</td>
              ${hasKyat ? `<td>${sumKyat ? fmt(sumKyat) + ' ကျပ်' : dash}</td>` : ''}
            </tr>
          </tfoot>`;
        sumNote.textContent = allCodes.size !== sumDaily
          ? ''
          : '';
        sumPanel.style.display = 'block';
      }

      stateEl.style.display = 'none';
      panel.style.display = 'block';
    } catch (err) {
      console.error(err);
      showState('<div class="big"> Network ချိတ်ဆက်၍ မရပါ</div>Network  ပြန်စစ်ပေးပါ', true);
    } finally {
      goBtn.disabled = false;
    }
  }

  goBtn.addEventListener('click', run);
  dateEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
  dateToEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
})();
