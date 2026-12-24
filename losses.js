(function () {
  const nav = document.querySelector('nav.tabs');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  const CUR = '฿';        
  const LOSS_WARN = 10;    
  const LOSS_BAD = 17;    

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

  const status = (p) => p === null ? 'na' : p <= LOSS_WARN ? 'ok' : p <= LOSS_BAD ? 'warn' : 'bad';
  const STATUS_COLOR = { ok: '#5c9740', warn: '#d47b39', bad: '#b3423f', na: '#a89f8b' };
  const STATUS_TEXT = { ok: 'ကောင်း', warn: 'သင့်', bad: 'မြင့်', na: '—' };

  const css = document.createElement('style');
  css.textContent = `
    #pageLosses .ls-toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:16px}
    #pageLosses .ls-seg,#pageLosses .ls-acts{display:flex;gap:6px;flex-wrap:wrap}
    #pageLosses .ls-seg button,#pageLosses .ls-act{border:1px solid var(--border);background:var(--card-bg);color:var(--text-muted);
      border-radius:9px;padding:8px 13px;font-family:'Noto Sans Myanmar',sans-serif;font-size:12.5px;font-weight:600;cursor:pointer;transition:.15s}
    #pageLosses .ls-seg button:hover,#pageLosses .ls-act:hover{border-color:var(--gold);color:var(--gold)}
    #pageLosses .ls-seg button.active{background:var(--blue-2);border-color:var(--blue-2);color:#fff}
    #pageLosses .ls-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;margin-bottom:14px}
    #pageLosses .ls-kpi{position:relative;overflow:hidden;background:var(--card-bg);border:1px solid var(--border);border-radius:14px;
      padding:14px 16px 14px 20px;box-shadow:var(--shadow-card)}
    #pageLosses .ls-kpi::before{content:'';position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--accent,var(--gold))}
    #pageLosses .ls-kpi .lbl{font-size:11.5px;color:var(--text-muted);font-weight:600;letter-spacing:.02em}
    #pageLosses .ls-kpi .val{font-family:'IBM Plex Mono',monospace;font-size:21px;font-weight:700;margin-top:6px;color:var(--text);word-break:break-word}
    #pageLosses .ls-kpi .sub{font-size:11.5px;color:var(--text-faint);margin-top:5px;line-height:1.5}
    #pageLosses .ls-kpi.hero .val{font-size:30px;color:var(--accent)}
    @media (min-width:700px){ #pageLosses .ls-kpi.hero{grid-column:span 2} }
    #pageLosses .ls-insight{display:flex;align-items:center;gap:10px;background:var(--card-bg);border:1px solid var(--border);
      border-radius:12px;padding:12px 16px;margin-bottom:18px;font-size:13px;color:var(--text);box-shadow:0 1px 2px rgba(30,25,12,.04)}
    #pageLosses .ls-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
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
    #pageLosses .ls-badge{display:inline-block;min-width:62px;text-align:center;padding:2px 8px;border-radius:999px;font-weight:700;font-size:12px}
    #pageLosses .ls-b-ok{background:#e6f1dc;color:#3f7a2c}
    #pageLosses .ls-b-warn{background:#fdecd9;color:#b3611f}
    #pageLosses .ls-b-bad{background:#f8dcda;color:#b3423f}
    #pageLosses .ls-b-na{background:#eee;color:#888}
    #pageLosses .ls-chg{font-size:10.5px;margin-left:6px}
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
        <button type="button
