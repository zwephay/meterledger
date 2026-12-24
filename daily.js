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


  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.type = 'button'; btn.id = 'tabDaily';
  btn.textContent = 'နေ့အလိုက် ကောက်ခံရရှိမှု';
  nav.style.flexWrap = 'wrap';
  nav.appendChild(btn);


  const page = document.createElement('div');
  page.id = 'pageDaily'; page.style.display = 'none';
  page.innerHTML = `
    <div class="search-row">
      <input id="dailyDate" type="text" autocomplete="off" placeholder="" style="font-family:'IBM Plex Mono',monospace;">
      <button id="dailyGo" type="button"><span>ရှာမည်</span></button>
    </div>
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

  const t = new Date();
  dateEl.value = `${t.getDate()}/${t.getMonth() + 1}/${t.getFullYear()}`;

  btn.addEventListener('click', () => {
    [...main.children].forEach((el) => { el.style.display = el === page ? '' : 'none'; });
    nav.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  });
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btn');
    if (b && b !== btn) { page.style.display = 'none'; btn.classList.remove('active'); }
  });

  function showState(html, isError) {
    stateEl.style.display = 'block';
    stateEl.classList.toggle('error', !!isError);
    stateEl.innerHTML = html;
  }

  async function run() {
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
      if (data.error) { showState(`<div class="big">⚠ ${esc(data.error)}</div>`, true); return; }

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
