(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  const apiUrl = () => (typeof CONFIG !== 'undefined' ? CONFIG.SCRIPT_URL : window.SCRIPT_URL);
  const apiKey = () => (typeof secretKey !== 'undefined' ? secretKey : window.TOKEN);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(v))) ? null : Number(v);
  const fmt = (n) => n === null ? '<span class="empty-cell">—</span>' : n.toLocaleString('en-US', { maximumFractionDigits: 3 });

  const isKyat = (code) => String(code).startsWith('15');
  const money = (n, kyat) => n === null ? fmt(n) : (kyat ? fmt(n) + ' ကျပ်' : '฿' + fmt(n));


  function parseDMY(s) {
    const m = String(s).trim().match(/^(\d{1,2})[\/\-.\s](\d{1,2})[\/\-.\s](\d{2}|\d{4})$/);
    if (!m) return null;
    let d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]);
    if (y < 100) y += 2000;
    const dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return { d, mo, y };
  }


  const css = document.createElement('style');
  css.textContent = `
    #pageDaily{position:relative}
    #pageDaily .dd-wrap{position:relative;flex:1;min-width:0;display:flex}
    #pageDaily .dd-wrap input{width:100%;padding-right:48px}
    #pageDaily .dd-icon{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:9px;
      display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;user-select:none;transition:.15s}
    #pageDaily .dd-icon:hover{background:rgba(169,120,31,.12)}
    #pageDaily .dd-cal{position:absolute;left:0;z-index:60;width:300px;max-width:100%;background:var(--card-bg);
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
    <div class="search-row">
      <div class="dd-wrap">
        <input id="dailyDate" type="text" autocomplete="off" placeholder="" style="font-family:'IBM Plex Mono',monospace;">
        <span class="dd-icon" id="dailyCalIcon" role="button" tabindex="0" aria-label="Calender"></span>
      </div>
      <button id="dailyGo" type="button"><span>ရှာမည်</span></button>
    </div>
    <div class="dd-cal" id="dailyCal" style="display:none"></div>
    <div class="hint"></div>
    <div id="dailyState" class="state-box" style="display:none"></div>
    <div class="panel orange" id="dailyPanel" style="display:none">
      <div class="panel-head" id="dailyHead">နေ့အလိုက် ကောက်ခံရရှိမှု</div>
      <div class="multi-scroll"><table class="mt" id="dailyTable"></table></div>
    </div>`;
  main.appendChild(page);

  const dateEl = page.querySelector('#dailyDate');
  const goBtn = page.querySelector('#dailyGo');
  const stateEl = page.querySelector('#dailyState');
  const panel = page.querySelector('#dailyPanel');
  const table = page.querySelector('#dailyTable');
  const head = page.querySelector('#dailyHead');
  const calEl = page.querySelector('#dailyCal');
  const calIcon = page.querySelector('#dailyCalIcon');
  const searchRow = page.querySelector('.search-row');

  const t = new Date();
  dateEl.value = `${t.getDate()}/${t.getMonth() + 1}/${t.getFullYear()}`;


  const MONTHS = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'];
  const WDAYS = ['လာ', 'ဂါ', 'ဟူး', 'ကြာ', 'သော', 'နေ', 'နွေ'];   
  const view = { y: t.getFullYear(), m: t.getMonth() };

  function renderCal() {
    const sel = parseDMY(dateEl.value);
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

  function openCal() {
    const p = parseDMY(dateEl.value);
    const base = p ? new Date(p.y, p.mo - 1, 1) : new Date();
    view.y = base.getFullYear(); view.m = base.getMonth();
    renderCal();
    calEl.style.top = (searchRow.offsetTop + searchRow.offsetHeight + 6) + 'px';
    calEl.style.display = 'block';
  }
  function closeCal() { calEl.style.display = 'none'; }
  const calOpen = () => calEl.style.display !== 'none';

  function pickDate(d, mo, y) {
    dateEl.value = `${d}/${mo}/${y}`;
    closeCal();
    run();
  }

  calIcon.addEventListener('click', () => { calOpen() ? closeCal() : openCal(); });
  calIcon.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); calOpen() ? closeCal() : openCal(); } });
  dateEl.addEventListener('click', () => { if (!calOpen()) openCal(); });
  dateEl.addEventListener('input', () => {
    const p = parseDMY(dateEl.value);
    if (p && calOpen()) { view.y = p.y; view.m = p.mo - 1; renderCal(); }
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
    if (calOpen() && !calEl.contains(e.target) && !calIcon.contains(e.target) && e.target !== dateEl) closeCal();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCal(); });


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
    const p = parseDMY(dateEl.value);
    if (!p) {
      panel.style.display = 'none';
      showState('<div class="big"></div>', true);
      return;
    }
    const ds = `${p.d}/${p.mo}/${p.y}`;
    dateEl.value = ds;

    goBtn.disabled = true;
    panel.style.display = 'none';
    showState(`<div class="big">ရှာဖွေနေသည်...</div>${ds}`);

    try {
      const res = await fetch(`${apiUrl()}?action=daily&date=${encodeURIComponent(ds)}&key=${encodeURIComponent(apiKey())}`);
      const data = await res.json();

      if (data.error === 'unauthorized') {
        showState('<div class="big"></div>ပြန်ဝင်ရောက်ပေးပါ', true);
        setTimeout(() => document.getElementById('logoutBtn').click(), 1200);
        return;
      }
      if (data.error) { showState(`<div class="big"> ${esc(data.error)}</div>`, true); return; }

      const rows = data.rows || [];
      if (!rows.length) {
        showState(`<div class="big">${ds} မှာ ကောက်ခံရရှိမှု မရှိပါ</div>`);
        return;
      }

      const tot = {
        baht: { codes: new Set(), unit: 0, cost: 0, n: 0 },
        kyat: { codes: new Set(), unit: 0, cost: 0, n: 0 }
      };

      const body = rows.map((r, i) => {
        const kyat = isKyat(r.code);
        const u = num(r.unit), c = num(r.cost);
        const T = kyat ? tot.kyat : tot.baht;
        T.unit += u || 0; T.cost += c || 0; T.codes.add(r.code); T.n++;
        return `<tr${kyat ? ' style="background:rgba(63,95,158,0.06)"' : ''}>
          <td>${i + 1}</td>
          <td class="label-cell" style="position:static;box-shadow:none">${esc(r.code)}</td>
          <td style="text-align:left">${esc(r.name) || '<span class="empty-cell">—</span>'}</td>
          <td style="text-align:left">${esc(r.addr) || '<span class="empty-cell">—</span>'}</td>
          <td>${esc(r.line) || '<span class="empty-cell">—</span>'}</td>
          <td>${esc(r.month)}</td>
          <td>${fmt(u)}</td>
          <td>${money(c, kyat)}</td>
        </tr>`;
      }).join('');

      const footRow = (label, T, kyat) => T.n === 0 ? '' : `
        <tr style="background:var(--orange-bg);font-weight:700;font-family:'IBM Plex Mono',monospace;">
          <td colspan="5" style="padding:10px 12px;text-align:right;">${label} (မီတာ ${T.codes.size} လုံး )</td>
          <td></td>
          <td>${fmt(T.unit)}</td>
          <td>${money(T.cost, kyat)}</td>
        </tr>`;

      head.textContent = `နေ့အလိုက် ကောက်ခံရရှိမှု — ${ds}`;
      table.style.minWidth = '760px';
      table.innerHTML = `
        <thead><tr>
          <th>စဉ်</th><th>Code</th><th>အမည်</th><th>လိပ်စာ</th><th>လိုင်း</th><th>လ</th><th>ယူနစ်</th><th>ကျသင့်ငွေ</th>
        </tr></thead>
        <tbody>${body}</tbody>
        <tfoot>
          ${footRow('ဘတ်ငွေ စုစုပေါင်း', tot.baht, false)}
          ${footRow('ကျပ်ငွေ စုစုပေါင်း', tot.kyat, true)}
        </tfoot>`;

      stateEl.style.display = 'none';
      panel.style.display = 'block';
    } catch (err) {
      console.error(err);
      showState('<div class="big"> ချိတ်ဆက်၍ မရပါ</div>Network  ပြန်စစ်ပေးပါ', true);
    } finally {
      goBtn.disabled = false;
    }
  }

  goBtn.addEventListener('click', run);
  dateEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
})();
