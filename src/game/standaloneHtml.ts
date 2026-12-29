export function buildStandaloneHtml(): string {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no" />
<title>Они наступают! — 2D-стрелялка</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='25' fill='%232563EB' stroke='%23182230' stroke-width='7'/%3E%3C/svg%3E" />
<style>
  :root{--bg:#F2F4F7;--card:rgba(255,255,255,.94);--muted:#E6EAF0;--hover:#F8FAFC;--ink:#182230;--soft:#4A596D;--border:#182230;--shadow:#182230;--dim:rgba(24,34,48,.32);--btn-bg:#fff}
  :root[data-theme="dark"]{--bg:#0F172A;--card:rgba(21,31,49,.94);--muted:#1E293B;--hover:#1E293B;--ink:#F1F5F9;--soft:#94A3B8;--border:#475569;--shadow:#020617;--dim:rgba(2,6,23,.62);--btn-bg:#151F31}
  :root[data-visual-theme="newyear"]{--bg:#ECF5FF;--card:rgba(248,252,255,.94);--border:#0369A1;--shadow:#0C4A6E;--btn-bg:#F8FCFF}
  :root[data-theme="dark"][data-visual-theme="newyear"]{--bg:#0B192C;--card:rgba(14,34,61,.94);--border:#38BDF8;--shadow:#020617;--btn-bg:#0E223D}
  :root[data-visual-theme="halloween"]{--bg:#F6EEF9;--card:rgba(252,248,255,.94);--border:#7E22CE;--shadow:#581C87;--btn-bg:#FCF8FF}
  :root[data-theme="dark"][data-visual-theme="halloween"]{--bg:#160C24;--card:rgba(36,17,56,.94);--border:#EA580C;--shadow:#090212;--btn-bg:#241138}
  :root[data-visual-theme="meme"]{--bg:#F4F1FA;--card:rgba(255,255,255,.96);--muted:#EAE4F5;--hover:#FAF8FE;--border:#2E2340;--shadow:#2E2340;--btn-bg:#FFFFFF}
  :root[data-theme="dark"][data-visual-theme="meme"]{--bg:#171321;--card:rgba(30,24,43,.96);--muted:#241C35;--hover:#2E2443;--border:#6D5C8A;--shadow:#09060F;--btn-bg:#1E182B}
  .vtheme-btn{cursor:pointer;border:0;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:700;font-family:inherit;background:transparent;color:var(--soft);white-space:nowrap}
  .vtheme-btn:hover{background:var(--hover);color:var(--ink)}
  .vtheme-btn.active{color:#fff}
  .vtheme-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  @media(max-width:520px){.vtheme-grid{grid-template-columns:1fr}}
  .vtheme-card{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:10px;border:2px solid var(--border);background:var(--muted);color:var(--ink);cursor:pointer;text-align:left;font-family:inherit;transition:background 100ms ease}
  .vtheme-card:hover{background:var(--hover)}
  .vtheme-card.active{background:var(--card);box-shadow:0 2px 0 var(--shadow)}
  .vtheme-pill{display:inline-block;padding:2px 8px;border-radius:6px;font-size:11px;font-weight:700;border:1px solid var(--border);background:var(--card);color:var(--soft)}
  .vtheme-card.active .vtheme-pill{color:#fff;border-color:transparent}
  *{box-sizing:border-box;user-select:none;-webkit-user-select:none}
  html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;touch-action:none}
  canvas{display:block;width:100%;height:100%;cursor:crosshair}
  .hud{position:fixed;inset:0;pointer-events:none;padding:18px;display:flex;flex-direction:column;justify-content:space-between}
  .row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
  .card{background:var(--card);border:2px solid var(--border);border-radius:10px;padding:8px 14px;box-shadow:0 3px 0 var(--shadow);color:var(--ink)}
  .lbl{font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--soft)}
  .mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;font-weight:700}
  .bar{height:11px;width:160px;background:var(--muted);border:2px solid var(--border);border-radius:4px;overflow:hidden;margin-top:5px}
  .bar>div{height:100%;background:#2563EB;transition:width 80ms linear}
  .stroke-txt{text-shadow:-2px -2px 0 var(--bg),2px -2px 0 var(--bg),-2px 2px 0 var(--bg),2px 2px 0 var(--bg)}
  .score{font-size:42px;line-height:1;font-weight:800;text-align:center;color:var(--ink);text-shadow:-2px -2px 0 var(--bg),2px -2px 0 var(--bg),-2px 2px 0 var(--bg),2px 2px 0 var(--bg)}
  .sub{font-size:12px;color:var(--soft);font-weight:600;text-align:center;margin-top:4px}
  .pips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;max-width:210px}
  .pip{width:8px;height:14px;border:1.5px solid var(--border);border-radius:2px;background:#FACC15}
  .pip.off{background:var(--muted)}.pip.low{background:#E14D43}
  .overlay{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center}
  .dim{background:var(--dim)}
  .btn{pointer-events:auto;cursor:pointer;border:2px solid var(--border);border-radius:10px;padding:12px 32px;font-size:17px;font-weight:700;background:#2563EB;color:#fff;box-shadow:0 4px 0 var(--shadow);margin-top:18px}
  .btn:hover{transform:translateY(-1px);box-shadow:0 5px 0 var(--shadow)}
  .btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--shadow)}
  .btn-sm{pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:2px solid var(--border);border-radius:10px;padding:10px 18px;font-size:14px;font-weight:700;font-family:inherit;background:var(--muted);color:var(--ink);box-shadow:0 3px 0 var(--shadow);transition:transform 90ms ease,box-shadow 90ms ease,background 120ms ease}
  .btn-sm:hover{transform:translateY(-1px);box-shadow:0 4px 0 var(--shadow);background:var(--hover)}
  .btn-sm:active{transform:translateY(2px);box-shadow:0 1px 0 var(--shadow)}
  .btn-sm:focus-visible{outline:2px solid #2563EB;outline-offset:3px}
  .icon-btn{pointer-events:auto;cursor:pointer;width:38px;height:38px;display:flex;align-items:center;justify-content:center;padding:0;font-weight:700;font-size:15px;color:var(--ink)}
  .icon-btn:hover{background:var(--hover)}
  .corner-right{position:fixed;top:18px;right:18px;z-index:5;display:flex;align-items:center;gap:8px}
  .theme-corner{position:relative;flex-shrink:0}
  .mp-corner{width:auto;min-width:max-content;flex-shrink:0;font-size:13px;font-weight:700;padding:0 13px;gap:6px;white-space:nowrap}
  .mp-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;border:1px solid var(--border);border-radius:10px;background:var(--muted);margin-bottom:10px}
  .mp-tab{cursor:pointer;border:0;border-radius:7px;padding:7px 10px;font-size:12px;font-weight:800;font-family:inherit;background:transparent;color:var(--soft)}
  .mp-tab.active{background:#2563EB;color:#fff}
  .mp-ta{width:100%;box-sizing:border-box;resize:none;border:2px solid var(--border);border-radius:8px;padding:6px 8px;font-size:10px;font-family:monospace;background:var(--btn-bg);color:var(--ink)}
  .mp-p2p-invite{border:2px solid rgba(37,99,235,.45);border-radius:10px;padding:10px;margin-bottom:10px;background:rgba(37,99,235,.06);display:flex;flex-direction:column;gap:8px}
  .hint{position:fixed;bottom:18px;left:0;right:0;text-align:center;font-size:12px;color:var(--soft);font-weight:500;pointer-events:none}
  .upg-grid{display:grid;grid-template-columns:repeat(3,minmax(160px,210px));gap:14px;margin-top:20px}
  .upg-card{pointer-events:auto;cursor:pointer;text-align:center;padding:18px 14px;transition:transform 90ms ease}
  .upg-card:hover{transform:translateY(-2px);background:var(--hover)}
  @media(max-width:600px){.upg-grid{grid-template-columns:1fr}}
  .diff-group{pointer-events:auto;display:inline-flex;flex-wrap:wrap;justify-content:center;border:2px solid var(--border);border-radius:10px;background:var(--btn-bg);box-shadow:0 3px 0 var(--shadow);overflow:hidden;margin-top:16px}
  .diff-btn{cursor:pointer;border:0;border-right:2px solid var(--border);background:var(--btn-bg);color:var(--soft);padding:8px 14px;font-size:13px;font-weight:700;font-family:inherit;transition:background 90ms ease,color 90ms ease}
  .diff-btn:last-child{border-right:0}
  .diff-btn:hover{background:var(--hover);color:var(--ink)}
  .diff-btn.active{background:#2563EB;color:#fff}
  .diff-btn.mode-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px}
  .diff-btn svg .ico-bg{fill:var(--btn-bg)}
  .diff-btn.active svg .ico-bg{fill:#fff}
  .diff-btn svg .ico-dot{fill:currentColor}
  .diff-btn.active svg .ico-dot{fill:#2563EB}
  .diff-btn.impossible{color:#E11D48}
  .diff-btn.impossible:hover{background:var(--hover);color:#E11D48}
  .diff-btn.impossible.active{background:#BE123C;color:#fff}
  .diff-btn.custom{color:#8B5CF6}
  .diff-btn.custom:hover{background:var(--hover);color:#8B5CF6}
  .diff-btn.custom.active{background:#7C3AED;color:#fff}
  .custom-panel{pointer-events:auto;width:100%;max-width:520px;margin-top:12px;text-align:left;padding:12px 16px}
  .custom-hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--muted);padding-bottom:8px;margin-bottom:10px;font-size:12px;font-weight:800}
  .custom-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px}
  @media(max-width:540px){.custom-grid{grid-template-columns:1fr}}
  .custom-row{display:flex;flex-direction:column;gap:2px;font-size:11px;font-weight:600;color:var(--soft)}
  .custom-row>span{display:flex;justify-content:space-between}
  .custom-row input[type=range]{width:100%;accent-color:#7C3AED;cursor:pointer;margin:2px 0}
  .custom-checks{display:flex;flex-wrap:wrap;gap:18px;border-top:1px solid var(--muted);margin-top:10px;padding-top:8px;font-size:12px;font-weight:700}
  .custom-checks label{display:flex;align-items:center;gap:6px;cursor:pointer}
  .debuffs{margin-top:6px;display:flex;flex-direction:column;gap:2px;font-size:11px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;text-shadow:-1px -1px 0 var(--bg),1px -1px 0 var(--bg),-1px 1px 0 var(--bg),1px 1px 0 var(--bg)}
  .corner-left{position:fixed;top:18px;left:18px;z-index:5;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .rating-corner,.guide-corner,.style-corner,.ach-corner{width:auto!important;min-width:118px;padding:0 12px!important;gap:6px;font-size:13px;justify-content:center}
  .g-list{display:flex;flex-direction:column;gap:7px;max-height:54vh;overflow-y:auto;padding-right:3px}
  .g-item{display:flex;align-items:flex-start;gap:10px;padding:8px 10px;border-radius:8px;background:var(--muted);border:1px solid var(--border);text-align:left}
  .g-item b{font-size:13px}
  .g-item p{margin:2px 0 0;font-size:11px;color:var(--soft);line-height:1.3}
  .g-hdr{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
  .g-badge{font-size:10px;font-weight:700;color:var(--soft);font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
  .g-note{font-size:11px;color:var(--soft);background:var(--muted);border-radius:6px;padding:6px 9px;margin:0 0 8px}
  .rtbl{width:100%;border-collapse:collapse;text-align:left;font-size:12px}
  .rtbl th{font-size:9px;font-weight:700;color:var(--soft);letter-spacing:.05em;padding:5px 6px;border-bottom:1px solid var(--muted)}
  .rtbl td{padding:5px 6px;border-bottom:1px solid var(--muted);font-variant-numeric:tabular-nums}
  .rtbl tr:last-child td{border-bottom:0}
  .rtbl tr.cur{background:rgba(37,99,235,0.14)}
  .tab-dot{display:inline-block;width:11px;height:11px;border-radius:50%;border:1.5px solid currentColor;vertical-align:middle}
  .style-panel{pointer-events:auto;width:100%;margin-top:0;text-align:left;padding:0;background:transparent;border:0;box-shadow:none}
  .style-hdr{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--muted);padding-bottom:10px;margin-bottom:10px}
  .style-swatches{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px}
  .swatch{width:30px;height:30px;border-radius:8px;border:2px solid var(--border);cursor:pointer;padding:0;transition:transform 90ms ease}
  .swatch:hover{transform:scale(1.07)}
  .swatch.active{outline:2.5px solid var(--ink);outline-offset:2px;transform:scale(1.07)}
  .eye-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:6px}
  @media(max-width:560px){.eye-grid{grid-template-columns:repeat(4,1fr)}}
  .eye-btn{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 3px;border-radius:8px;border:2px solid var(--muted);background:var(--muted);color:var(--soft);cursor:pointer;font-family:inherit;font-size:10px;font-weight:700}
  .eye-btn:hover{border-color:var(--border);color:var(--ink)}
  .eye-btn.active{border-color:#2563EB;background:rgba(37,99,235,0.12);color:var(--ink)}
  .char-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--muted);padding-bottom:9px;margin-bottom:10px}
  .char-tabs{display:inline-flex;gap:3px;padding:2px;border-radius:8px;border:2px solid var(--border);background:var(--muted)}
  .char-tab{cursor:pointer;border:0;background:transparent;color:var(--soft);font-family:inherit;font-size:12px;font-weight:700;padding:4px 10px;border-radius:5px}
  .char-tab.active{background:var(--card);color:var(--ink);box-shadow:0 1px 0 var(--shadow)}
  .ci-wallet{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:6px;border:1.5px solid #D97706;background:#FEF3C7;color:#92400E;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums}
  .wpn-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;max-height:66vh;overflow-y:auto;padding-right:2px}
  @media(max-width:640px){.wpn-grid{grid-template-columns:repeat(2,1fr)}}
  @media(max-width:440px){.wpn-grid{grid-template-columns:1fr}}
  .wpn-card{display:flex;flex-direction:column;justify-content:space-between;gap:5px;padding:7px;border-radius:9px;border:2px solid var(--border);background:var(--muted)}
  .wpn-card.owned{background:var(--card)}
  .wpn-card.equipped{border-color:#2563EB;background:rgba(37,99,235,0.09)}
  .wpn-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;background:var(--card);border:1px solid var(--border);border-radius:6px;padding:3px 4px;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums}
  .wpn-stats small{display:block;font-family:inherit;font-size:8px;font-weight:700;color:var(--soft);text-transform:uppercase}
  .wpn-btn{width:100%;padding:5px 8px;border-radius:6px;border:2px solid var(--border);background:var(--card);color:var(--ink);font-family:inherit;font-size:11px;font-weight:800;cursor:pointer}
  .wpn-btn.eq{background:#2563EB;border-color:#2563EB;color:#fff;cursor:default}
  .wpn-btn.buy{background:#F59E0B;border-color:#B45309;color:#182230;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
  .wpn-btn.lock{opacity:.65;cursor:not-allowed;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--soft)}
  .ach-panel{pointer-events:auto;width:100%;max-height:70vh;margin-top:0;text-align:left;padding:0;background:transparent;border:0;box-shadow:none;display:flex;flex-direction:column}
  .ach-list{display:flex;flex-direction:column;gap:8px;overflow-y:auto;margin-top:10px;padding-right:3px;min-height:0}
  .ach-card{background:var(--muted);border:1.5px solid var(--border);border-radius:9px;padding:8px 10px}
  .ach-bar{height:7px;background:var(--card);border:1.5px solid var(--border);border-radius:99px;overflow:hidden;flex:1}
  .ach-bar>div{height:100%}
  .ach-pips{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:6px}
  @media(max-width:520px){.ach-pips{grid-template-columns:repeat(2,1fr)}}
  .ach-pip{font-size:10px;font-weight:700;text-align:center;border-radius:5px;padding:2px 4px;border:1px solid var(--border);background:var(--card);color:var(--soft);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
  .ach-pip.on{background:#FEF3C7;color:#92400E;border-color:#D97706}
  .ach-ci{display:inline-block;padding:1px 6px;border-radius:5px;border:1px solid var(--border);background:var(--card);color:var(--ink);font-size:10px;font-weight:800;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap}
  .ach-ci.on{background:#DBEAFE;color:#1D4ED8;border-color:#2563EB}
  .ach-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}
  @media(max-width:560px){.ach-grid{grid-template-columns:1fr}}
  .ach-one{background:var(--muted);border:1.5px solid var(--border);border-radius:9px;padding:8px 10px;opacity:.76}
  .ach-one.on{background:var(--card);opacity:1}
  .ach-toasts{position:fixed;right:18px;bottom:68px;z-index:40;display:flex;flex-direction:column;gap:8px;pointer-events:none;align-items:flex-end}
  .ach-toast{background:var(--card);border:2px solid var(--border);border-radius:10px;padding:8px 12px;box-shadow:0 4px 0 var(--shadow);width:min(280px,84vw);text-align:left}
  .hidden{display:none!important}
  .mp-modal-card{width:min(780px,94vw);max-height:92vh;overflow-y:auto;text-align:left;padding:18px 20px}
  .mp-hdr{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid var(--border);padding-bottom:10px;margin-bottom:12px}
  .mp-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  @media(max-width:680px){.mp-grid{grid-template-columns:1fr}}
  .mp-box{border:2px solid var(--border);border-radius:10px;padding:12px;background:var(--muted)}
  .mp-inp{width:100%;box-sizing:border-box;border:1.5px solid var(--border);border-radius:7px;padding:6px 10px;background:var(--card);color:var(--ink);font-weight:700;font-size:13px;outline:none}
  .mp-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
  .mp-chip{border:1.5px solid var(--border);border-radius:6px;padding:4px 8px;background:var(--card);color:var(--soft);font-size:11px;font-weight:700;cursor:pointer}
  .mp-chip.active{background:#2563EB;border-color:#2563EB;color:#fff}
  .mp-chip.atk.active{background:#DC2626;border-color:#DC2626;color:#fff}
  .mp-chip.imp.active{background:#BE123C;border-color:#BE123C;color:#fff}
  .mp-chip.cst.active{background:#7C3AED;border-color:#7C3AED;color:#fff}
  .mp-room-row,.mp-player-row{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1.5px solid var(--border);border-radius:8px;padding:7px 10px;background:var(--card)}
  .mp-badge{display:inline-flex;align-items:center;gap:5px;border:1.5px solid var(--border);border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700}
  .mp-dot{width:8px;height:8px;border-radius:999px;display:inline-block}
  .mp-err{border:2px solid #DC2626;background:rgba(220,38,38,.1);color:#DC2626;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:700;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px}
  #mpScreen{position:fixed;inset:0;z-index:35;background:var(--paper)}
  #mpCanvas{display:block;width:100%;height:100%;cursor:crosshair}
</style>
</head>
<body>
<canvas id="c"></canvas>
<div id="hud" class="hud hidden">
  <div class="row">
    <div>
      <div class="card">
        <div class="row" style="gap:16px"><span class="lbl">HP</span><span id="hpTxt" class="mono" style="font-size:13px">100 / 100</span></div>
        <div class="bar"><div id="hpBar"></div></div>
      </div>
      <div id="debuffsEl" class="debuffs"></div>
    </div>
    <div>
      <div id="score" class="score">0</div>
      <div id="meta" class="sub">Волна 1 · Обычная · Рекорд 0</div>
      <div id="houseCard" class="card hidden" style="margin:8px auto 0;min-width:178px;padding:6px 12px">
        <div class="row" style="gap:12px;align-items:center"><span class="lbl" style="display:flex;align-items:center;gap:5px"><svg width="15" height="11" viewBox="0 0 18 14"><rect x="1" y="1" width="16" height="12" rx="2" fill="var(--card)" stroke="var(--border)" stroke-width="1.8"/><circle id="houseDot" cx="9" cy="7" r="3.4" fill="#2563EB"/></svg>ДОМ</span><span id="houseHpTxt" class="mono" style="font-size:12px">1000 / 1000</span></div>
        <div class="bar" style="width:100%;height:9px;margin-top:4px"><div id="houseBar"></div></div>
      </div>
      <div id="ebaseCard" class="card hidden" style="margin:8px auto 0;min-width:202px;padding:6px 12px">
        <div class="row" style="gap:12px;align-items:center"><span id="ebaseLbl" class="lbl" style="display:flex;align-items:center;gap:5px;color:#DC2626"><svg width="16" height="13" viewBox="0 0 18 16"><rect x="1" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" stroke-width="1.5"/><circle cx="4.1" cy="5.2" r="1.4" fill="#DC2626"/><circle cx="4.1" cy="10.8" r="1.4" fill="#DC2626"/><rect x="10.8" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" stroke-width="1.5"/><circle cx="13.9" cy="5.2" r="1.4" fill="#DC2626"/><circle cx="13.9" cy="10.8" r="1.4" fill="#DC2626"/></svg>БАЗЫ ВРАГА</span><span id="ebaseHpTxt" class="mono" style="font-size:12px">1500 / 1500</span></div>
        <div class="bar" style="width:100%;height:9px;margin-top:4px"><div id="ebaseBar" style="background:#DC2626"></div></div>
      </div>
    </div>
    <div style="display:flex;gap:8px">
      <button id="themeBtnHud" class="card icon-btn" title="Тёмная тема" aria-label="Тёмная тема">☾</button>
      <button id="muteBtn" class="card icon-btn" title="Звук (M)">🔊</button>
      <button id="pauseBtn" class="card icon-btn" title="Пауза (Esc)">❚❚</button>
    </div>
  </div>
  <div class="row" style="align-items:flex-end">
    <div class="card">
      <div class="row" style="gap:14px"><span id="ammoLbl" class="lbl">ПАТРОНЫ</span><span id="ammoTxt" class="mono" style="font-size:13px">12 / 12</span></div>
      <div id="pips" class="pips"></div>
      <div id="statsLine" class="sub" style="text-align:left;font-size:11px;margin-top:5px"></div>
    </div>
    <div class="card" style="text-align:right">
      <div class="lbl">РЫВОК</div>
      <div id="dashTxt" class="mono" style="font-size:12px">Пробел</div>
    </div>
  </div>
</div>

<div id="title" class="overlay" style="padding-bottom:140px">
  <div class="corner-left" data-testid="corner-menu-grid">
    <button id="ratingBtnTitle" class="card icon-btn rating-corner" title="Рейтинг последних 5 игр" aria-label="Рейтинг">🏆 Рейтинг</button>
    <button id="guideBtnTitle" class="card icon-btn guide-corner" title="Справка по врагам, баффам и дебаффам" aria-label="Справка">? Справка</button>
    <button id="styleBtnTitle" class="card icon-btn style-corner" data-title-tab="style" title="Персонаж и оружие" aria-label="Персонаж"><span id="styleTabDot" class="tab-dot" style="background:#2563EB"></span>Персонаж</button>
    <button id="achBtnTitle" class="card icon-btn ach-corner" data-title-tab="achievements" title="Достижения и очки Ci" aria-label="Достижения">Достижения</button>
  </div>
  <div class="corner-right">
    <button id="mpBtnTitle" class="card icon-btn mp-corner" type="button" title="Сетевая игра с другом" aria-label="Игра с другом"><svg style="flex-shrink:0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><span>Игра с другом</span></button>
    <button id="themeBtnTitle" class="card icon-btn theme-corner" title="Тёмная тема" aria-label="Тёмная тема">☾</button>
  </div>
  <h1 id="titleH1" class="stroke-txt" style="font-size:48px;margin:0;line-height:1.05">Они наступают!</h1>
  <p id="bestLine" class="sub" style="margin-top:10px"></p>
  <div id="gameTabWrap" style="display:flex;flex-direction:column;align-items:center;width:100%">
  <div id="modeGroup" class="diff-group" role="group" aria-label="Режим игры" style="margin-top:12px">
    <button class="diff-btn mode-btn active" data-game-mode="survival" aria-pressed="true"><svg width="15" height="15" viewBox="0 0 18 18" aria-hidden="true"><circle class="ico-bg" cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.8"/><circle class="ico-dot" cx="9" cy="9" r="2.2"/><path d="M9 1.2v2.2M9 14.6v2.2M1.2 9h2.2M14.6 9h2.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Выживание</button>
    <button class="diff-btn mode-btn" data-game-mode="defense" aria-pressed="false"><svg width="16" height="13" viewBox="0 0 18 14" aria-hidden="true"><rect class="ico-bg" x="1" y="1" width="16" height="12" rx="2" stroke="currentColor" stroke-width="1.8"/><circle class="ico-dot" cx="9" cy="7" r="3.4"/></svg>Защита базы</button>
    <button class="diff-btn mode-btn" data-game-mode="attack" aria-pressed="false"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect class="ico-bg" x="5" y="1.5" width="9.5" height="13" rx="2" stroke="currentColor" stroke-width="1.7"/><circle cx="9.75" cy="5.2" r="2" fill="#DC2626"/><circle cx="9.75" cy="10.8" r="2" fill="#DC2626"/><path d="M1.5 5.2h5.2M1.5 10.8h5.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Атака базы</button>
  </div>
  <div id="diffGroup" class="diff-group" role="group" aria-label="Уровень сложности" style="margin-top:10px">
    <button class="diff-btn" data-difficulty="easy" aria-pressed="false">Лёгкая</button>
    <button class="diff-btn active" data-difficulty="normal" aria-pressed="true">Обычная</button>
    <button class="diff-btn" data-difficulty="hard" aria-pressed="false">Сложная</button>
    <button class="diff-btn impossible" data-difficulty="impossible" aria-pressed="false">Невозможно</button>
    <button class="diff-btn custom" data-difficulty="custom" aria-pressed="false">Кастомная</button>
  </div>
  <div id="customPanel" class="card custom-panel hidden">
    <div class="custom-hdr">
      <span>Настройка сложности · <span id="cScoreTxt" class="mono" style="color:#8B5CF6">Очки ×1.0</span></span>
      <button id="cResetBtn" type="button" style="cursor:pointer;background:none;border:0;color:var(--soft);font-size:11px;font-weight:700;text-decoration:underline;font-family:inherit">Сброс</button>
    </div>
    <div class="custom-grid">
      <label class="custom-row"><span><span>Скорость врагов</span><b id="vSpd" class="mono" style="color:var(--ink)">1.00×</b></span><input id="cSpd" type="range" min="0.4" max="2.2" step="0.05" value="1" /></label>
      <label class="custom-row"><span><span>HP врагов</span><b id="vHp" class="mono" style="color:var(--ink)">1.0×</b></span><input id="cHp" type="range" min="0.4" max="3.0" step="0.1" value="1" /></label>
      <label class="custom-row"><span><span>Урон врагов</span><b id="vDmg" class="mono" style="color:var(--ink)">1.0×</b></span><input id="cDmg" type="range" min="0.3" max="3.0" step="0.1" value="1" /></label>
      <label class="custom-row"><span><span>Интервал спавна</span><b id="vSpawn" class="mono" style="color:var(--ink)">1.00×</b></span><input id="cSpawn" type="range" min="0.3" max="2.0" step="0.05" value="1" /></label>
      <label class="custom-row"><span><span>Макс. ловушек</span><b id="vMaxTraps" class="mono" style="color:var(--ink)">3</b></span><input id="cMaxTraps" type="range" min="0" max="12" step="1" value="3" /></label>
      <label class="custom-row"><span><span>Частота ловушек</span><b id="vTrapInt" class="mono" style="color:var(--ink)">7.0с</b></span><input id="cTrapInt" type="range" min="1.5" max="15.0" step="0.5" value="7" /></label>
      <label class="custom-row"><span><span>Стартовое HP</span><b id="vPlayerHp" class="mono" style="color:var(--ink)">100</b></span><input id="cPlayerHp" type="range" min="50" max="500" step="25" value="100" /></label>
      <label class="custom-row"><span><span>Скорость игрока</span><b id="vPlayerSpd" class="mono" style="color:var(--ink)">1.0×</b></span><input id="cPlayerSpd" type="range" min="0.6" max="2.0" step="0.1" value="1" /></label>
    </div>
    <div style="border-top:1px solid var(--muted);margin-top:10px;padding-top:8px">
      <div class="custom-grid">
        <label id="bombChanceWrap" class="custom-row"><span><span>Взрыв бомбы от пули</span><b id="vBombChance" class="mono" style="color:#F97316">25%</b></span><input id="cBombChance" type="range" min="0" max="100" step="5" value="25" style="accent-color:#F97316" /></label>
        <label id="cHouseHpWrap" class="custom-row"><span><span>HP базы</span><b id="vHouseHp" class="mono" style="color:#2563EB">1000</b></span><input id="cHouseHp" type="range" min="50" max="2000" step="25" value="1000" style="accent-color:#2563EB" /></label>
        <label id="cEbaseHpWrap" class="custom-row" style="display:none"><span><span>HP базы врага</span><b id="vEbaseHp" class="mono" style="color:#DC2626">1500</b></span><input id="cEbaseHp" type="range" min="500" max="5000" step="250" value="1500" style="accent-color:#DC2626" /></label>
      </div>
      <div class="custom-checks" style="border-top:0;margin-top:6px;padding-top:0">
        <label><input id="cBombs" type="checkbox" checked style="accent-color:#F97316" /> Кубики-бомбы</label>
        <label><input id="cBuffs" type="checkbox" checked style="accent-color:#10B981" /> Баффы на поле</label>
        <label id="cHouseTurretWrap" style="display:none"><input id="cHouseTurret" type="checkbox" checked style="accent-color:#2563EB" /> Башня на базе</label>
      </div>
    </div>
  </div>
  </div>
  <button id="playBtn" class="btn">Играть</button>
  <div class="hint">WASD / Стрелки — движение · Мышь — прицел · ЛКМ — выстрел · R — перезарядка · Пробел — рывок · Esc — пауза</div>
</div>
<div id="achToasts" class="ach-toasts" aria-live="polite"></div>

<div id="upg" class="overlay dim hidden">
  <h2 id="upgTitle" class="stroke-txt" style="margin:0;font-size:32px">Улучши пушку</h2>
  <p class="sub" style="color:var(--ink);text-shadow:-1px -1px 0 var(--bg),1px -1px 0 var(--bg),-1px 1px 0 var(--bg),1px 1px 0 var(--bg)">Выбери одно улучшение (клик или клавиши 1–3)</p>
  <div id="upgGrid" class="upg-grid"></div>
</div>

<div id="ratingModal" class="overlay dim hidden" style="z-index:20">
  <div class="card" style="padding:20px 22px;width:min(420px,92vw);text-align:left">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h2 style="margin:0;font-size:19px">Рейтинг последних 5 игр</h2>
      <button id="ratingCloseBtn" class="card icon-btn" style="width:30px;height:30px;font-size:13px" aria-label="Закрыть рейтинг">✕</button>
    </div>
    <div id="titleRecentWrap"></div>
  </div>
</div>

<div id="guideModal" class="overlay dim hidden" style="z-index:21">
  <div class="card" style="padding:20px 22px;width:min(560px,94vw);max-height:88vh;display:flex;flex-direction:column;text-align:left">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h2 id="guideTitleText" style="margin:0;font-size:19px">Справка по игре</h2>
      <div style="display:flex;gap:6px;align-items:center">
        <button id="guideBackBtn" class="card hidden" style="padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer">← Справка</button>
        <button id="guideCloseBtn" class="card icon-btn" style="width:30px;height:30px;font-size:13px" aria-label="Закрыть справку">✕</button>
      </div>
    </div>
    <div id="guideTabs" class="diff-group" style="margin:0 0 10px;padding:3px;display:flex;width:100%">
      <button class="diff-btn active" data-gtab="enemies" style="flex:1;padding:6px 10px;font-size:12px">Враги</button>
      <button class="diff-btn" data-gtab="buffs" style="flex:1;padding:6px 10px;font-size:12px">Баффы</button>
      <button class="diff-btn" data-gtab="debuffs" style="flex:1;padding:6px 10px;font-size:12px">Дебаффы</button>
    </div>
    <div id="guideContent" class="g-list" style="flex:1;overflow-y:auto"></div>
    <div id="adminConsoleWrap" class="hidden" style="flex:1;overflow-y:auto;text-align:left">
      <form id="adminLoginForm" style="display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:8px;border:1px solid rgba(24,34,48,.22);background:var(--muted)">
        <p style="margin:0;font-size:12px;color:var(--soft)">Введите учётные данные для доступа к параметрам без ограничений, спавну и логам. Обязательная повторная проверка каждые 3 входа.</p>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700">Логин
          <input id="adminLoginInput" type="text" autocomplete="off" style="padding:6px 8px;border-radius:6px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:var(--ink);font-family:ui-monospace,monospace;font-size:12px">
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700">Пароль
          <input id="adminPassInput" type="password" autocomplete="off" style="padding:6px 8px;border-radius:6px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:var(--ink);font-family:ui-monospace,monospace;font-size:12px">
        </label>
        <div id="adminAuthErr" class="hidden" style="font-size:12px;font-weight:700;color:#DC2626">Неверный логин или пароль.</div>
        <button type="submit" style="padding:7px;border-radius:6px;border:2px solid var(--border);background:#2563EB;color:#fff;font-weight:700;font-size:12px;cursor:pointer">Войти</button>
      </form>
      <div id="adminPanel" class="hidden" style="display:flex;flex-direction:column;gap:8px">
        <div class="diff-group" style="margin:0;padding:3px;display:flex;width:100%;align-items:center">
          <button type="button" class="diff-btn active" data-atab="params" style="flex:1;padding:5px 8px;font-size:12px">Параметры</button>
          <button type="button" class="diff-btn" data-atab="logs" id="adminLogsTabBtn" style="flex:1;padding:5px 8px;font-size:12px">Логи (0)</button>
          <span id="adminEntryCounter" style="padding:0 6px;font-family:ui-monospace,monospace;font-size:10px;font-weight:700;color:var(--soft);white-space:nowrap">Вход 1/3</span>
          <button type="button" id="adminLogoutBtn" style="padding:5px 8px;font-size:11px;font-weight:700;background:none;border:none;color:var(--soft);cursor:pointer">Выйти</button>
        </div>
        <div id="adminParamsTab" style="display:flex;flex-direction:column;gap:8px">
          <div id="adminTaintBox" class="hidden" style="padding:7px 10px;border-radius:8px;border:1px solid #D97706;background:#FEF3C7;color:#92400E;font-size:11px;font-weight:600">Консольный режим активен: рекорд, рейтинг, достижения и очки Ci для этого раунда отключены. Оружие открывается только за честно заработанные Ci.</div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;border:1px solid rgba(24,34,48,.22);background:var(--muted)">
            <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;cursor:pointer">
              <input type="checkbox" id="adminEnableChk"> Включить обход ограничений (0..Infinity)
            </label>
            <button type="button" id="adminResetBtn" style="padding:4px 8px;font-size:11px;font-weight:700;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:var(--ink);cursor:pointer">Сброс</button>
          </div>
          <div id="adminWarnBox" class="hidden" style="padding:8px 10px;border-radius:8px;border:2px solid #D97706;background:#FEF3C7;color:#92400E;font-size:11px;font-weight:600"></div>
          <div style="display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:8px;border:1px solid rgba(24,34,48,.22);background:var(--muted)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-size:11px;font-weight:800">Спавн объектов</span><span id="adminSpawnNotice" style="font-size:10px;font-weight:700;color:#059669"></span></div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
              <span style="width:48px;font-size:11px;font-weight:700;color:#059669">Бафф</span>
              <select id="adminBuffSel" style="flex:1;min-width:120px;padding:4px 6px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:var(--ink);font-size:11px;font-weight:600"></select>
              <button type="button" id="adminBuffSpawnBtn" style="padding:4px 8px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:#10B981;color:#fff;font-size:11px;font-weight:700;cursor:pointer">На поле</button>
              <button type="button" id="adminBuffApplyBtn" style="padding:4px 8px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:#047857;color:#fff;font-size:11px;font-weight:700;cursor:pointer">Себе</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
              <span style="width:48px;font-size:11px;font-weight:700;color:#DC2626">Дебафф</span>
              <select id="adminDebuffSel" style="flex:1;min-width:120px;padding:4px 6px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:var(--ink);font-size:11px;font-weight:600"></select>
              <button type="button" id="adminTrapSpawnBtn" style="padding:4px 8px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:#EF4444;color:#fff;font-size:11px;font-weight:700;cursor:pointer">На поле</button>
              <button type="button" id="adminDebuffApplyBtn" style="padding:4px 8px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:#991B1B;color:#fff;font-size:11px;font-weight:700;cursor:pointer">Себе</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
              <span style="width:48px;font-size:11px;font-weight:700;color:#2563EB">Куб</span>
              <select id="adminCubeSel" style="flex:1;min-width:120px;padding:4px 6px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:var(--ink);font-size:11px;font-weight:600"></select>
              <button type="button" id="adminCubeSpawnBtn" style="padding:4px 10px;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:#2563EB;color:#fff;font-size:11px;font-weight:700;cursor:pointer">Спавн</button>
            </div>
          </div>
          <div id="adminFieldsGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px"></div>
        </div>
        <div id="adminLogsTab" class="hidden" style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <span style="font-size:11px;color:var(--soft);font-weight:600">Журнал последней игры</span>
            <div style="display:flex;gap:6px">
              <button type="button" id="adminCopyLogsBtn" style="padding:4px 8px;font-size:11px;font-weight:700;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:var(--ink);cursor:pointer">Копировать</button>
              <button type="button" id="adminClearLogsBtn" style="padding:4px 8px;font-size:11px;font-weight:700;border-radius:5px;border:1px solid rgba(24,34,48,.35);background:var(--card);color:#DC2626;cursor:pointer">Очистить</button>
            </div>
          </div>
          <pre id="adminLogsPre" style="margin:0;max-height:240px;overflow-y:auto;padding:8px 10px;border-radius:8px;border:1px solid rgba(24,34,48,.35);background:#0F172A;color:#E2E8F0;font-family:ui-monospace,monospace;font-size:11px;line-height:1.45;white-space:pre-wrap"></pre>
        </div>
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:8px">
      <button type="button" id="guideConsoleToggle" title="Консоль" aria-label="Открыть консоль" style="border:none;background:transparent;color:var(--soft);opacity:0.35;font-family:ui-monospace,monospace;font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px;cursor:pointer">&gt;_</button>
    </div>
  </div>
</div>

<div id="styleModal" class="overlay dim hidden" style="z-index:50">
  <div class="card" style="padding:20px 22px;width:min(740px,95vw);text-align:left">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h2 style="margin:0;font-size:19px">Персонаж</h2>
      <button id="styleCloseBtn" class="card icon-btn" style="width:30px;height:30px;font-size:13px" aria-label="Закрыть персонаж">✕</button>
    </div>
    <div id="stylePanel" class="style-panel">
      <div class="char-bar">
        <div class="char-tabs" role="tablist" aria-label="Разделы персонажа">
          <button id="charTabApp" type="button" class="char-tab active" role="tab" aria-selected="true">Внешность</button>
          <button id="charTabWpn" type="button" class="char-tab" role="tab" aria-selected="false">Оружие · <span id="wpnCountLbl">1/9</span></button>
          <button id="charTabTheme" type="button" class="char-tab" role="tab" aria-selected="false">Стиль</button>
        </div>
        <div id="charCiWallet" class="ci-wallet"><span style="font-family:inherit;font-size:10px;opacity:.8">БАЛАНС</span><span id="charCiVal">0 Ci</span></div>
      </div>
      <div id="charAppPane">
        <div class="style-hdr">
          <div style="display:flex;align-items:center;gap:12px">
            <canvas id="stylePreview" width="120" height="96" style="width:120px;height:96px;border:2px solid var(--border);border-radius:8px;background:var(--muted)"></canvas>
            <div>
              <div style="font-size:14px;font-weight:800">Внешний вид шарика</div>
              <div class="sub" style="text-align:left;font-size:11px;margin-top:2px" id="styleWpnName">Оружие: Пистолет</div>
              <div style="font-size:11px;font-weight:700;margin-top:6px" id="styleSummary">#2563EB · Обычные</div>
            </div>
          </div>
          <button id="styleResetBtn" type="button" style="cursor:pointer;background:none;border:1px solid var(--border);border-radius:6px;padding:4px 10px;color:var(--soft);font-size:11px;font-weight:700;font-family:inherit;align-self:flex-start">Сброс</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="lbl">ЦВЕТ</span>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;cursor:pointer">Свой цвет <input id="styleColorPicker" type="color" value="#2563EB" style="width:32px;height:24px;border:1px solid var(--border);border-radius:4px;cursor:pointer;background:none;padding:0" /></label>
        </div>
        <div id="styleSwatches" class="style-swatches"></div>
        <div style="margin-top:12px">
          <span class="lbl">ФОРМА ГЛАЗ · 7 ВАРИАНТОВ</span>
          <div id="styleEyeGrid" class="eye-grid"></div>
        </div>
      </div>
      <div id="charWpnPane" class="hidden">
        <p style="font-size:11px;color:var(--soft);margin:0 0 8px;font-weight:600">Все орудия сбалансированы по среднему урону в секунду (У/С). Открытие стоит по <b>100 Ci</b>.</p>
        <div id="wpnGrid" class="wpn-grid"></div>
      </div>
      <div id="charThemePane" class="hidden">
        <p style="font-size:11px;color:var(--soft);margin:0 0 10px;font-weight:600">Оформление арены, врагов, головных уборов и эффекта видимости — работает и в светлой, и в тёмной теме.</p>
        <div class="vtheme-grid" role="group" aria-label="Стиль игры">
          <button type="button" class="vtheme-card" data-vt="classic">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div><b style="font-size:13px">Обычный</b><div style="font-size:10px;color:var(--soft);font-weight:700">Эффект: Тьма</div></div>
              <span style="display:inline-flex;gap:3px"><span style="width:11px;height:11px;border-radius:2px;background:#F2F4F7;border:1px solid #182230"></span><span style="width:11px;height:11px;border-radius:2px;background:#2563EB;border:1px solid #182230"></span></span>
            </div>
            <div style="font-size:11px;color:var(--soft);line-height:1.3">Чертёжная сетка, строгие кубы и классическая «Тьма».</div>
            <div><span class="vtheme-pill">Выбрать</span></div>
          </button>
          <button type="button" class="vtheme-card" data-vt="newyear">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div><b style="font-size:13px">Новый год</b><div style="font-size:10px;color:var(--soft);font-weight:700">Эффект: Метель</div></div>
              <span style="display:inline-flex;gap:3px"><span style="width:11px;height:11px;border-radius:2px;background:#ECF5FF;border:1px solid #0C4A6E"></span><span style="width:11px;height:11px;border-radius:2px;background:#0284C7;border:1px solid #0C4A6E"></span></span>
            </div>
            <div style="font-size:11px;color:var(--soft);line-height:1.3">Подарки вместо кубов, шапка Санты и сильная метель со снегом.</div>
            <div><span class="vtheme-pill">Выбрать</span></div>
          </button>
          <button type="button" class="vtheme-card" data-vt="halloween">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div><b style="font-size:13px">Хэллоуин</b><div style="font-size:10px;color:var(--soft);font-weight:700">Эффект: Туман</div></div>
              <span style="display:inline-flex;gap:3px"><span style="width:11px;height:11px;border-radius:2px;background:#F6EEF9;border:1px solid #581C87"></span><span style="width:11px;height:11px;border-radius:2px;background:#EA580C;border:1px solid #581C87"></span></span>
            </div>
            <div style="font-size:11px;color:var(--soft);line-height:1.3">Тыквы, мумии, ведьмина шляпа и ночной туман.</div>
            <div><span class="vtheme-pill">Выбрать</span></div>
          </button>
          <button type="button" class="vtheme-card" data-vt="meme">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div><b style="font-size:13px">Мемы</b><div style="font-size:10px;color:var(--soft);font-weight:700">Эффект: Лагает!</div></div>
              <span style="display:inline-flex;gap:3px"><span style="width:11px;height:11px;border-radius:2px;background:#F4F1FA;border:1px solid #2E2340"></span><span style="width:11px;height:11px;border-radius:2px;background:#7C3AED;border:1px solid #2E2340"></span></span>
            </div>
            <div style="font-size:11px;color:var(--soft);line-height:1.3">Мемные лица, пиксельные очки, сиреневый лист и эффект «Лагает!».</div>
            <div><span class="vtheme-pill">Выбрать</span></div>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

<div id="achModal" class="overlay dim hidden" style="z-index:23">
  <div class="card" style="padding:20px 22px;width:min(620px,94vw);text-align:left">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h2 style="margin:0;font-size:19px">Достижения</h2>
        <span id="achCiBadge" class="ach-ci on" style="font-size:12px;padding:2px 8px">0 / 800 Ci</span>
      </div>
      <button id="achCloseBtn" class="card icon-btn" style="width:30px;height:30px;font-size:13px" aria-label="Закрыть достижения">✕</button>
    </div>
    <div id="achPanel" class="ach-panel">
      <div id="achSummary" class="sub" style="text-align:left;font-size:11px;margin-top:1px">Открыто 0 из 30 (0%)</div>
      <div class="ach-bar" style="margin-top:8px;flex:none;flex-shrink:0"><div id="achTotalBar" style="background:#2563EB;width:0%"></div></div>
      <div id="achList" class="ach-list"></div>
    </div>
  </div>
</div>

<div id="modal" class="overlay dim hidden">
  <div id="modalCard" class="card" style="padding:24px 26px;min-width:300px;max-width:480px;width:92vw;max-height:92vh;overflow-y:auto">
    <div style="display:flex;justify-content:center;align-items:center;gap:10px">
      <h2 id="modalTitle" style="margin:0;font-size:28px">Пауза</h2>
      <button type="button" id="pauseBackBtn" class="card hidden" style="padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer">← Пауза</button>
    </div>
    <p id="modalStats" class="sub" style="margin:10px 0 0"></p>
    <div id="pauseConsoleSlot" class="hidden" style="margin-top:12px"></div>
    <div id="goTaintedNotice" class="hidden" style="margin-top:10px;padding:6px 10px;border-radius:6px;border:1px solid #D97706;background:#FEF3C7;color:#92400E;font-size:11px;font-weight:700">Консольный раунд — рекорд, рейтинг и достижения не засчитаны.</div>
    <div id="goStatsWrap" class="hidden" style="margin-top:14px">
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        <div style="background:var(--muted);border:2px solid var(--border);border-radius:8px;padding:8px 6px"><div style="font-size:10px;font-weight:700;color:var(--soft)">СЧЁТ</div><div id="goScore" class="mono" style="font-size:20px;font-weight:700">0</div></div>
        <div style="background:var(--muted);border:2px solid var(--border);border-radius:8px;padding:8px 6px"><div style="font-size:10px;font-weight:700;color:var(--soft)">РЕКОРД</div><div id="goBest" class="mono" style="font-size:20px;font-weight:700;color:#3B82F6">0</div></div>
        <div style="background:var(--muted);border:2px solid var(--border);border-radius:8px;padding:8px 6px"><div style="font-size:10px;font-weight:700;color:var(--soft)">ВОЛНА</div><div id="goWave" class="mono" style="font-size:20px;font-weight:700">1</div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px;padding:10px;border-radius:8px;background:var(--muted);text-align:left;font-size:12px">
        <div><div style="font-size:9px;font-weight:700;color:var(--soft)">КУБИКОВ</div><b id="goKills" class="mono">0</b></div>
        <div><div style="font-size:9px;font-weight:700;color:var(--soft)">ВРЕМЯ</div><b id="goTime" class="mono">0:00</b></div>
        <div><div style="font-size:9px;font-weight:700;color:var(--soft)">МЕТКОСТЬ</div><b id="goAcc" class="mono">0%</b></div>
        <div><div style="font-size:9px;font-weight:700;color:var(--soft)">МАКС. КОМБО</div><b id="goCombo" class="mono">×0</b></div>
        <div><div style="font-size:9px;font-weight:700;color:var(--soft)">УРОН</div><b id="goDmg" class="mono" style="color:#E14D43">0</b></div>
        <div><div style="font-size:9px;font-weight:700;color:var(--soft)">РЕЖИМ</div><b id="goMode">Обычная</b></div>
      </div>
      <div id="goRecentBox" class="hidden" style="margin-top:12px;text-align:left">
        <div style="font-size:11px;font-weight:700;color:var(--soft);text-align:center;margin-bottom:6px">Рейтинг последних 5 игр</div>
        <div id="goRecentWrap" style="background:var(--muted);border:1px solid var(--border);border-radius:8px;overflow:hidden"></div>
      </div>
      <div style="margin-top:12px;font-size:11px;font-weight:700;color:var(--soft)">Режим для следующей игры</div>
      <div id="goModeGroup" class="diff-group" style="margin:6px 0 0;padding:3px;display:flex;width:100%">
        <button class="diff-btn mode-btn active" data-game-mode="survival" aria-pressed="true" style="flex:1;padding:5px 10px;font-size:12px"><svg width="13" height="13" viewBox="0 0 18 18" aria-hidden="true"><circle class="ico-bg" cx="9" cy="9" r="5.5" stroke="currentColor" stroke-width="1.8"/><circle class="ico-dot" cx="9" cy="9" r="2.2"/><path d="M9 1.2v2.2M9 14.6v2.2M1.2 9h2.2M14.6 9h2.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Выживание</button>
        <button class="diff-btn mode-btn" data-game-mode="defense" aria-pressed="false" style="flex:1;padding:5px 10px;font-size:12px"><svg width="14" height="11" viewBox="0 0 18 14" aria-hidden="true"><rect class="ico-bg" x="1" y="1" width="16" height="12" rx="2" stroke="currentColor" stroke-width="1.8"/><circle class="ico-dot" cx="9" cy="7" r="3.4"/></svg>Защита базы</button>
        <button class="diff-btn mode-btn" data-game-mode="attack" aria-pressed="false" style="flex:1;padding:5px 10px;font-size:12px"><svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><rect class="ico-bg" x="5" y="1.5" width="9.5" height="13" rx="2" stroke="currentColor" stroke-width="1.7"/><circle cx="9.75" cy="5.2" r="2" fill="#DC2626"/><circle cx="9.75" cy="10.8" r="2" fill="#DC2626"/></svg>Атака базы</button>
      </div>
      <div id="goDiffGroup" class="diff-group" style="margin:6px 0 0;padding:3px">
        <button class="diff-btn" data-difficulty="easy" aria-pressed="false" style="padding:5px 9px;font-size:12px">Лёгкая</button>
        <button class="diff-btn active" data-difficulty="normal" aria-pressed="true" style="padding:5px 9px;font-size:12px">Обычная</button>
        <button class="diff-btn" data-difficulty="hard" aria-pressed="false" style="padding:5px 9px;font-size:12px">Сложная</button>
        <button class="diff-btn impossible" data-difficulty="impossible" aria-pressed="false" style="padding:5px 9px;font-size:12px">Невозможно</button>
        <button class="diff-btn custom" data-difficulty="custom" aria-pressed="false" style="padding:5px 9px;font-size:12px">Кастомная</button>
      </div>
    </div>
    <div id="pauseVthemeBar" class="hidden" style="margin-top:12px;display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:4px;border:2px solid var(--border);border-radius:8px;background:var(--muted)">
      <button type="button" class="vtheme-btn" data-vt="classic" style="padding:4px 8px;font-size:11px">Обычный</button>
      <button type="button" class="vtheme-btn" data-vt="newyear" style="padding:4px 8px;font-size:11px">Новый год</button>
      <button type="button" class="vtheme-btn" data-vt="halloween" style="padding:4px 8px;font-size:11px">Хэллоуин</button>
      <button type="button" class="vtheme-btn" data-vt="meme" style="padding:4px 8px;font-size:11px">Мемы</button>
    </div>
    <button id="modalBtn" class="btn" style="width:100%;margin-top:14px">Продолжить</button>
    <button id="modalMenuBtn" class="btn-sm hidden" style="width:100%;margin-top:10px"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/></svg>В меню</button>
    <div id="pauseConsoleFooter" class="hidden" style="display:flex;justify-content:flex-end;margin-top:8px">
      <button type="button" id="pauseConsoleToggle" title="Консоль" aria-label="Открыть консоль" style="border:none;background:transparent;color:var(--soft);opacity:0.35;font-family:ui-monospace,monospace;font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px;cursor:pointer">&gt;_</button>
    </div>
  </div>
</div>

<div id="mpModal" class="overlay dim hidden" style="z-index:30">
  <div class="card modal-card mp-modal-card">
    <div class="mp-hdr">
      <div>
        <div style="font-size:18px;font-weight:800">Игра с другом</div>
        <div id="mpHdrSub" class="sub" style="font-size:11px;text-align:left">Без сервера · Web Bluetooth (клиент BLE Nordic UART) · консоль отключена</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px">
        <span class="mp-badge"><span id="mpStatusDot" class="mp-dot" style="background:#64748B"></span><span id="mpStatusTxt">BLE</span></span>
        <button id="mpCloseBtn" class="card icon-btn" type="button" style="width:32px;height:32px;font-size:14px">✕</button>
      </div>
    </div>

    <div id="mpTabs" class="mp-tabs">
      <button id="mpTabBle" type="button" class="mp-tab active">Bluetooth (BLE)</button>
      <button id="mpTabP2p" type="button" class="mp-tab">Прямая сеть (без сервера)</button>
    </div>

    <div id="mpErrBox" class="mp-err hidden"><span id="mpErrTxt"></span><button id="mpErrClose" type="button" style="border:none;background:none;color:#DC2626;font-weight:800;cursor:pointer">✕</button></div>

    <div id="mpNickBar" style="margin-bottom:10px">
      <label style="display:inline-flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;color:var(--soft);width:240px;max-width:100%">Ваш никнейм<input id="mpNickInp" class="mp-inp" type="text" maxlength="16" placeholder="Игрок" /></label>
    </div>

    <div id="mpBleView" style="display:flex;flex-direction:column;gap:10px">
      <div style="border:1px solid rgba(245,158,11,.5);background:rgba(245,158,11,.1);border-radius:8px;padding:8px 10px;font-size:11px;line-height:1.45;font-weight:600;text-align:left">
        <div style="font-weight:800;color:#B45309;margin-bottom:2px">Важное ограничение браузеров по Bluetooth</div>
        Web Bluetooth работает в браузере <b>только как клиент</b> — он умеет подключаться к внешнему BLE-хосту (например, приложению-мосту или ESP32 с сервисом Nordic UART), но <b>не умеет создавать Bluetooth-сервер</b> для второго браузера.
        Для игры между двумя браузерами без сервера используйте вкладку <b>«Прямая сеть (без сервера)»</b>.
      </div>
      <div id="mpBleWarn" class="hidden" style="border:1px solid rgba(220,38,38,.45);background:rgba(220,38,38,.09);color:#DC2626;border-radius:8px;padding:8px 10px;font-size:11px;font-weight:700;text-align:left"></div>
      <div class="mp-box" style="display:flex;flex-direction:column;gap:10px;text-align:left">
        <div class="row" style="align-items:flex-start;flex-wrap:wrap;gap:6px">
          <div>
            <div style="font-size:14px;font-weight:800">Подключение к BLE-хосту (Nordic UART)</div>
            <div class="sub mono" style="font-size:10px;text-align:left;margin-top:2px">UUID: 6e400001-b5a3-f393-e0a9-e50e24dcca9e</div>
          </div>
          <span id="mpBleStatus" class="sub" style="font-size:11px;font-weight:700">Не подключено</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button id="mpBleConnectBtn" type="button" class="btn primary" style="padding:8px 14px;font-size:12px;margin-top:0">Найти BLE-хост (Nordic UART)</button>
          <button id="mpBleConnectAllBtn" type="button" class="btn" style="padding:8px 14px;font-size:12px;margin-top:0;background:var(--btn-bg);color:var(--ink)">Показать все BLE-устройства</button>
          <button id="mpBleDisconnectBtn" type="button" class="btn hidden" style="padding:8px 14px;font-size:12px;margin-top:0;background:#DC2626">Отключиться</button>
        </div>
        <div class="sub" style="font-size:11px;text-align:left;margin-top:0">Обмен: JSON-строки с разделителем <span class="mono">\\n</span>, пакеты по 20 байт (BLE ATT). Консоль отключена.</div>
      </div>
    </div>

    <div id="mpP2pLobbyView" class="mp-grid hidden">
      <div class="mp-box" style="display:flex;flex-direction:column;gap:8px">
        <div>
          <div style="font-size:14px;font-weight:800">Создать игру (я хост)</div>
          <div class="sub" style="font-size:11px;text-align:left;margin-top:2px">Игра работает прямо на вашем устройстве без отдельного сервера.</div>
        </div>
        <label style="font-size:11px;font-weight:700;color:var(--soft)">Название<input id="mpP2pRoomName" class="mp-inp" type="text" maxlength="26" placeholder="Моя игра" /></label>
        <div>
          <div style="font-size:11px;font-weight:700;color:var(--soft);margin-bottom:3px">Режим</div>
          <div id="mpP2pModes" class="mp-chips">
            <button type="button" class="mp-chip active" data-mp-p2p-mode="survival">Выживание</button>
            <button type="button" class="mp-chip" data-mp-p2p-mode="defense">Защита базы</button>
            <button type="button" class="mp-chip atk" data-mp-p2p-mode="attack">Атака базы</button>
          </div>
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;color:var(--soft);margin-bottom:3px">Сложность</div>
          <div id="mpP2pDiffs" class="mp-chips">
            <button type="button" class="mp-chip" data-mp-p2p-diff="easy">Лёгкая</button>
            <button type="button" class="mp-chip active" data-mp-p2p-diff="normal">Обычная</button>
            <button type="button" class="mp-chip" data-mp-p2p-diff="hard">Сложная</button>
            <button type="button" class="mp-chip imp" data-mp-p2p-diff="impossible">Невозможно</button>
            <button type="button" class="mp-chip cst" data-mp-p2p-diff="custom">Кастомная</button>
          </div>
        </div>
        <button id="mpP2pHostBtn" type="button" class="btn primary" style="width:100%;margin-top:auto;padding:9px;font-size:13px">Создать комнату</button>
      </div>

      <div class="mp-box" style="display:flex;flex-direction:column;gap:8px">
        <div>
          <div style="font-size:14px;font-weight:800">Подключиться к хосту</div>
          <div class="sub" style="font-size:11px;text-align:left;margin-top:2px">Вставьте код приглашения от друга — сервер не требуется.</div>
        </div>
        <label style="font-size:11px;font-weight:700;color:var(--soft)">1. Код приглашения от хоста<textarea id="mpP2pInviteInp" class="mp-ta" rows="3" placeholder="Вставьте сюда код от хоста..."></textarea></label>
        <button id="mpP2pMakeAnswerBtn" type="button" class="btn" style="padding:7px 14px;font-size:12px;margin-top:0">Создать код ответа</button>
        <div id="mpP2pAnswerBox" class="hidden" style="display:flex;flex-direction:column;gap:4px;border:1px solid rgba(16,185,129,.55);background:rgba(16,185,129,.09);border-radius:8px;padding:7px">
          <div class="row" style="align-items:center">
            <span style="font-size:11px;font-weight:800;color:#047857">2. Передайте код ответа хосту:</span>
            <button id="mpP2pCopyAnswerBtn" type="button" class="mp-chip" style="padding:3px 8px;font-size:10px">Копировать</button>
          </div>
          <textarea id="mpP2pAnswerOut" class="mp-ta" rows="3" readonly></textarea>
        </div>
        <div id="mpP2pStatus" class="sub" style="font-size:11px;text-align:left;margin-top:auto">Статус: Не запущено</div>
      </div>
    </div>

    <div id="mpRoomView" class="hidden">
      <div class="mp-room-row" style="margin-bottom:10px;background:var(--muted)">
        <div>
          <div id="mpCurRoomName" style="font-size:12px;font-weight:700;color:var(--soft)"></div>
          <div id="mpCurRoomCode" class="mono" style="font-size:24px;font-weight:900;letter-spacing:.2em;color:#2563EB"></div>
        </div>
        <div id="mpCurRoomMeta" style="text-align:right;font-size:12px;font-weight:700"></div>
      </div>

      <div id="mpP2pInvitePanel" class="mp-p2p-invite hidden">
        <div class="row" style="align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <div style="font-size:12px;font-weight:800">Пригласить игрока по локальной сети</div>
            <div id="mpP2pHostStatus" class="sub" style="font-size:11px;text-align:left">Нажмите, чтобы создать код приглашения</div>
          </div>
          <button id="mpP2pCreateInviteBtn" type="button" class="mp-chip active" style="padding:6px 10px;font-size:11px">Создать код приглашения</button>
        </div>
        <div id="mpP2pInviteCols" class="hidden mp-grid" style="gap:8px">
          <div style="display:flex;flex-direction:column;gap:4px">
            <div class="row" style="align-items:center">
              <span style="font-size:10px;font-weight:700;color:var(--soft)">1. Отправьте другу:</span>
              <button id="mpP2pCopyInviteBtn" type="button" class="mp-chip" style="padding:2px 7px;font-size:10px">Копировать</button>
            </div>
            <textarea id="mpP2pInviteOut" class="mp-ta" rows="3" readonly></textarea>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px">
            <span style="font-size:10px;font-weight:700;color:var(--soft)">2. Вставьте ответ от друга:</span>
            <div style="display:flex;gap:5px">
              <textarea id="mpP2pAnswerInp" class="mp-ta" rows="3" placeholder="Код ответа..."></textarea>
              <button id="mpP2pConnectAnswerBtn" type="button" class="btn primary" style="padding:6px 10px;font-size:11px;margin-top:0;background:#10B981">Подкл.</button>
            </div>
          </div>
        </div>
      </div>

      <div id="mpPlayersList" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px"></div>
      <div class="row" style="gap:8px">
        <button id="mpLeaveBtn" type="button" class="btn" style="padding:8px 16px;margin-top:0">Выйти</button>
        <div style="display:flex;gap:8px">
          <button id="mpReadyBtn" type="button" class="btn hidden" style="padding:8px 16px;margin-top:0">Я готов</button>
          <button id="mpStartBtn" type="button" class="btn primary hidden" style="padding:8px 20px;margin-top:0">Начать игру</button>
        </div>
      </div>
    </div>
  </div>
</div>

<div id="mpScreen" class="hidden">
  <canvas id="mpCanvas" style="cursor:none"></canvas>
  <div id="mpLowHpVig" class="hidden" style="position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle at center,rgba(220,38,38,0) 56%,rgba(220,38,38,0.28) 100%)"></div>
  <div class="hud" style="pointer-events:none">
    <div class="row" style="align-items:flex-start">
      <div style="min-width:190px">
        <div class="card">
          <div class="row" style="gap:16px"><span class="lbl">HP</span><span id="mpMeHp" class="mono" style="font-size:13px">100 / 100</span></div>
          <div class="bar" style="position:relative;overflow:hidden">
            <div id="mpHpGhost" style="position:absolute;inset:0 auto 0 0;width:100%;background:rgba(245,158,11,0.55);transition:width .25s ease"></div>
            <div id="mpHpBar" style="position:relative;height:100%;width:100%;background:#2563EB"></div>
          </div>
        </div>
        <div id="mpEffectsBar" class="debuffs"></div>
      </div>
      <div style="text-align:center">
        <div id="mpScore" class="score">0</div>
        <div id="mpMeta" class="sub">Волна 1 · Обычная</div>
        <div id="mpComboWrap" class="hidden" style="margin-top:4px;font-size:12px;font-weight:900;color:#D97706"><span id="mpCombo">КОМБО ×2</span></div>
        <div id="mpHouseCard" class="card hidden" style="margin:8px auto 0;min-width:178px;padding:6px 12px">
          <div class="row" style="gap:12px;align-items:center"><span class="lbl" style="display:flex;align-items:center;gap:5px"><svg width="15" height="11" viewBox="0 0 18 14"><rect x="1" y="1" width="16" height="12" rx="2" fill="var(--card)" stroke="var(--border)" stroke-width="1.8"/><circle id="mpHouseDot" cx="9" cy="7" r="3.4" fill="#2563EB"/></svg>ДОМ</span><span id="mpHouseHpTxt" class="mono" style="font-size:12px">1000 / 1000</span></div>
          <div class="bar" style="width:100%;height:9px;margin-top:4px"><div id="mpHouseBar" style="height:100%;background:#2563EB"></div></div>
        </div>
        <div id="mpEbaseCard" class="card hidden" style="margin:8px auto 0;min-width:202px;padding:6px 12px">
          <div class="row" style="gap:12px;align-items:center"><span id="mpEbaseLbl" class="lbl" style="display:flex;align-items:center;gap:5px;color:#DC2626"><svg width="16" height="13" viewBox="0 0 18 16"><rect x="1" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" stroke-width="1.5"/><circle cx="4.1" cy="5.2" r="1.4" fill="#DC2626"/><circle cx="4.1" cy="10.8" r="1.4" fill="#DC2626"/><rect x="10.8" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" stroke-width="1.5"/><circle cx="13.9" cy="5.2" r="1.4" fill="#DC2626"/><circle cx="13.9" cy="10.8" r="1.4" fill="#DC2626"/></svg>БАЗЫ ВРАГА</span><span id="mpEbaseHpTxt" class="mono" style="font-size:12px">1500 / 1500</span></div>
          <div class="bar" style="width:100%;height:9px;margin-top:4px"><div id="mpEbaseBar" style="height:100%;background:#DC2626"></div></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:flex-start">
        <div id="mpTeamMini" class="card" style="display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;padding:6px 9px"></div>
        <button id="mpThemeBtn" type="button" class="card icon-btn" title="Сменить тему" style="font-size:14px;pointer-events:auto">☾</button>
        <button id="mpSoundBtn" type="button" class="card icon-btn" title="Звук" style="font-size:14px;pointer-events:auto">🔊</button>
        <button id="mpMenuBtn" type="button" class="card icon-btn" style="padding:0 12px;font-size:13px;font-weight:700;pointer-events:auto">Меню</button>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <div id="mpUpgradesBar" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;pointer-events:auto"></div>
      <div class="row" style="align-items:flex-end">
        <div class="card">
          <div class="row" style="gap:14px"><span id="mpAmmoLbl" class="lbl">ПАТРОНЫ</span><span id="mpAmmoTxt" class="mono" style="font-size:13px">12 / 12</span></div>
          <div id="mpPips" class="pips"></div>
          <div id="mpStatsLine" class="sub" style="text-align:left;font-size:11px;margin-top:5px"></div>
          <div id="mpAmmoHint" class="hidden" style="font-size:10px;font-weight:800;color:#DC2626;margin-top:3px">Нажмите R для перезарядки</div>
        </div>
        <div class="card" style="display:flex;align-items:center;gap:10px">
          <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="14" fill="none" stroke="var(--muted)" stroke-width="4"/>
            <circle id="mpDashRing" cx="18" cy="18" r="14" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round" stroke-dasharray="87.96" stroke-dashoffset="0" transform="rotate(-90 18 18)"/>
          </svg>
          <div style="text-align:right">
            <div class="lbl">РЫВОК</div>
            <div id="mpMeDash" class="mono" style="font-size:12px">Пробел</div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div id="mpPauseModal" class="overlay dim hidden" style="z-index:40">
    <div class="card modal-card" style="max-width:340px">
      <h2 style="margin:0 0 6px">Меню сетевой игры</h2>
      <p class="sub" style="font-size:12px;margin:0 0 14px">Игра идёт в реальном времени. Консоль отключена.</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button id="mpResumeBtn" type="button" class="btn primary">Продолжить</button>
        <button id="mpReturnBtn" type="button" class="btn hidden">Вернуть в комнату</button>
        <button id="mpExitBtn" type="button" class="btn" style="color:#DC2626">Покинуть комнату</button>
      </div>
    </div>
  </div>
  <div id="mpOverModal" class="overlay dim hidden" style="z-index:40">
    <div class="card modal-card" style="max-width:420px">
      <h2 id="mpOverTitle" style="margin:0 0 4px">Игра окончена</h2>
      <p id="mpOverMeta" class="sub" style="font-size:12px;margin:0 0 12px"></p>
      <div id="mpOverList" style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px"></div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button id="mpRematchBtn" type="button" class="btn primary hidden">Реванш</button>
        <button id="mpOverLobbyBtn" type="button" class="btn hidden">В комнату</button>
        <button id="mpOverExitBtn" type="button" class="btn">Выйти</button>
      </div>
    </div>
  </div>
</div>

<script>
(() => {
  const c = document.getElementById('c'), ctx = c.getContext('2d');
  const hud = document.getElementById('hud'), titleEl = document.getElementById('title');
  const upgEl = document.getElementById('upg'), upgTitle = document.getElementById('upgTitle'), upgGrid = document.getElementById('upgGrid');
  const modal = document.getElementById('modal'), modalTitle = document.getElementById('modalTitle');
  const modalStats = document.getElementById('modalStats'), modalBtn = document.getElementById('modalBtn');
  const modalMenuBtn = document.getElementById('modalMenuBtn'), goStatsWrap = document.getElementById('goStatsWrap'), goDiffGroup = document.getElementById('goDiffGroup');
  const modeGroup = document.getElementById('modeGroup'), goModeGroup = document.getElementById('goModeGroup');
  const houseCard = document.getElementById('houseCard'), houseHpTxt = document.getElementById('houseHpTxt'), houseBar = document.getElementById('houseBar'), houseDot = document.getElementById('houseDot');
  const ebaseCard = document.getElementById('ebaseCard'), ebaseLbl = document.getElementById('ebaseLbl'), ebaseHpTxt = document.getElementById('ebaseHpTxt'), ebaseBar = document.getElementById('ebaseBar');
  const hpTxt = document.getElementById('hpTxt'), hpBar = document.getElementById('hpBar'), debuffsEl = document.getElementById('debuffsEl');
  const scoreEl = document.getElementById('score'), metaEl = document.getElementById('meta');
  const ammoLbl = document.getElementById('ammoLbl'), ammoTxt = document.getElementById('ammoTxt');
  const pipsEl = document.getElementById('pips'), statsLine = document.getElementById('statsLine'), dashTxt = document.getElementById('dashTxt');
  const bestLine = document.getElementById('bestLine'), diffGroup = document.getElementById('diffGroup');
  const themeBtnTitle = document.getElementById('themeBtnTitle'), themeBtnHud = document.getElementById('themeBtnHud');
  const titleH1 = document.getElementById('titleH1'), customPanel = document.getElementById('customPanel');
  const BEST_KEY = 'circle_vs_cubes_best_v1';
  const THEME_KEY = 'circle_vs_cubes_theme_v1';
  const VTHEME_KEY = 'circle_vs_cubes_visual_theme_v1';
  const CUSTOM_KEY = 'circle_vs_cubes_custom_diff_v1';
  const RECENT_KEY = 'circle_vs_cubes_recent_v1';
  const STYLE_KEY = 'circle_vs_cubes_player_style_v1';
  const COLOR_PRESETS = ['#2563EB','#059669','#DC2626','#7C3AED','#D97706','#0891B2','#DB2777','#334155'];
  const EYE_STYLES = [
    ['classic','Обычные'], ['focused','Прищур'], ['happy','Весёлые'],
    ['sleepy','Сонные'], ['star','Звёзды'], ['cross','Крестики'], ['visor','Визор'],
  ];
  const HEX_RE = /^#[0-9a-fA-F]{6}$/;
  const VALID_EYE_SET = new Set(EYE_STYLES.map(x => x[0]));
  let playerStyle = { color: '#2563EB', eyeStyle: 'classic' };
  try {
    const ss = JSON.parse(localStorage.getItem(STYLE_KEY) || 'null');
    if (ss && typeof ss === 'object') {
      if (typeof ss.color === 'string' && HEX_RE.test(ss.color)) playerStyle.color = ss.color.toUpperCase();
      if (typeof ss.eyeStyle === 'string' && VALID_EYE_SET.has(ss.eyeStyle)) playerStyle.eyeStyle = ss.eyeStyle;
    }
  } catch {}
  const drawPlayerEyes = (c, style, sc) => {
    c.save(); if (sc !== 1) c.scale(sc, sc);
    if (style === 'focused') {
      for (const dir of [-1, 1]) {
        const ey = dir * 4.9;
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(8.2, ey, 3.6, 2.5, dir * 0.28, 0, Math.PI*2); c.fill();
        c.strokeStyle = '#182230'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(5.6, ey+dir*2.5); c.lineTo(11.1, ey-dir*1.4); c.stroke();
        c.fillStyle = '#182230'; c.beginPath(); c.arc(9.4, ey, 1.35, 0, Math.PI*2); c.fill();
      }
    } else if (style === 'happy') {
      c.lineCap = 'round';
      for (const dir of [-1, 1]) {
        c.strokeStyle = '#fff'; c.lineWidth = 3.2; c.beginPath(); c.arc(7.6, dir*4.8, 3.0, -Math.PI*0.55, Math.PI*0.55); c.stroke();
        c.strokeStyle = '#182230'; c.lineWidth = 1.5; c.beginPath(); c.arc(8.0, dir*4.8, 2.4, -Math.PI*0.45, Math.PI*0.45); c.stroke();
      }
    } else if (style === 'sleepy') {
      for (const dir of [-1, 1]) {
        const ey = dir * 4.8;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(8.1, ey, 3.2, -Math.PI*0.5, Math.PI*0.5); c.closePath(); c.fill();
        c.strokeStyle = '#182230'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(7.7, ey-3.6); c.lineTo(7.7, ey+3.6); c.stroke();
        c.fillStyle = '#182230'; c.beginPath(); c.arc(9.6, ey, 1.25, 0, Math.PI*2); c.fill();
      }
    } else if (style === 'star') {
      for (const dir of [-1, 1]) {
        const ey = dir * 5.0;
        c.fillStyle = '#fff'; c.beginPath();
        for (let k=0;k<8;k++) { const rr = k%2===0?4.4:1.65, aa = k*Math.PI/4; if (k===0) c.moveTo(8.2+Math.cos(aa)*rr, ey+Math.sin(aa)*rr); else c.lineTo(8.2+Math.cos(aa)*rr, ey+Math.sin(aa)*rr); }
        c.closePath(); c.fill(); c.strokeStyle='#182230'; c.lineWidth=1.1; c.stroke();
        c.fillStyle='#FACC15'; c.beginPath(); c.arc(8.2, ey, 1.35, 0, Math.PI*2); c.fill();
      }
    } else if (style === 'cross') {
      c.lineCap = 'round';
      for (const dir of [-1, 1]) {
        const ey = dir * 5.0;
        c.fillStyle='#fff'; c.beginPath(); c.arc(8.2, ey, 3.6, 0, Math.PI*2); c.fill();
        c.strokeStyle='#182230'; c.lineWidth=1.9; c.beginPath(); c.moveTo(6.5,ey-1.7); c.lineTo(9.9,ey+1.7); c.moveTo(6.5,ey+1.7); c.lineTo(9.9,ey-1.7); c.stroke();
      }
    } else if (style === 'visor') {
      c.fillStyle='#0F172A'; c.beginPath(); c.roundRect ? c.roundRect(5.2,-8.4,6.2,16.8,3.2) : c.rect(5.2,-8.4,6.2,16.8); c.fill();
      c.strokeStyle='#fff'; c.lineWidth=1.2; c.stroke();
      c.fillStyle='#38BDF8'; c.beginPath(); c.roundRect ? c.roundRect(7.4,-5.8,2.3,11.6,1.2) : c.rect(7.4,-5.8,2.3,11.6); c.fill();
      c.fillStyle='#fff'; c.beginPath(); c.arc(8.6,-2.5,1.0,0,Math.PI*2); c.fill();
    } else {
      c.fillStyle='#fff'; c.beginPath(); c.arc(8,-4.5,3.3,0,Math.PI*2); c.arc(8,4.5,3.3,0,Math.PI*2); c.fill();
      c.fillStyle='#182230'; c.beginPath(); c.arc(9,-4.5,1.5,0,Math.PI*2); c.arc(9,4.5,1.5,0,Math.PI*2); c.fill();
    }
    c.restore();
  };
  const MAX_RECENT = 5;
  const DARKNESS_R = 140;
  const MAX_HP_CAP = 500;
  const BOMB_BLAST_R = 135;
  const HOUSE_W = 68, HOUSE_H = 52, HOUSE_MAX_HP = 1000, HOUSE_HP_MIN = 50, HOUSE_HP_MAX = 2000, HOUSE_HIT_CD = 0.75, RESPAWN_TIME = 2.5;
  const HOUSE_HEAL_KILL = 5, HOUSE_HEAL_DASH_KILL = 20;
  const EB_W = 84, EB_H = 172, EB_MARGIN = 26, EB_RANGE = 440, EB_PLAYER_BULLET_RANGE = 340, EB_HP_MIN = 500, EB_HP_MAX = 5000, EB_BONUS = 500;
  const EB_HP = { easy: 500, normal: 1500, hard: 3000, impossible: 5000, custom: 1500 };
  const EB_SPAWN = { easy: 5.0, normal: 3.5, hard: 2.0, impossible: 1.0, custom: 3.0 };
  const getEbSpawnInt = (diff, mult) => diff === 'custom' ? Math.round(Math.max(1.0, Math.min(5.0, 3.0 * mult)) * 10) / 10 : EB_SPAWN[diff];

  const DEFAULT_CUSTOM = { spd: 1.0, hp: 1.0, dmg: 1.0, spawn: 1.0, maxTraps: 3, trapInt: 7.0, playerHp: 100, houseHp: 1000, houseTurret: true, ebaseHp: 1500, playerSpd: 1.0, bombs: true, bombShot: 0.25, buffs: true };
  let custom = { ...DEFAULT_CUSTOM };
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOM_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      custom = { ...DEFAULT_CUSTOM, ...saved };
      if (typeof custom.bombShot !== 'number' || !Number.isFinite(custom.bombShot)) custom.bombShot = 0.25;
      custom.bombShot = Math.max(0, Math.min(1, custom.bombShot));
      if (typeof custom.houseHp !== 'number' || !Number.isFinite(custom.houseHp)) custom.houseHp = HOUSE_MAX_HP;
      custom.houseHp = Math.round(Math.max(HOUSE_HP_MIN, Math.min(HOUSE_HP_MAX, custom.houseHp)));
      if (typeof custom.houseTurret !== 'boolean') custom.houseTurret = true;
      if (typeof custom.ebaseHp !== 'number' || !Number.isFinite(custom.ebaseHp)) custom.ebaseHp = 1500;
      custom.ebaseHp = Math.round(Math.max(EB_HP_MIN, Math.min(EB_HP_MAX, custom.ebaseHp)));
    }
  } catch {}

  const computeCustomScore = (s) => {
    const raw = ((s.spd + s.hp + s.dmg) / 3) * Math.pow(1 / Math.max(0.35, s.spawn), 0.45) * Math.pow(100 / Math.max(50, s.playerHp), 0.25) * Math.pow(1 / Math.max(0.6, s.playerSpd), 0.2) * Math.max(0.75, 1 + (s.maxTraps - 3) * 0.04) * (s.bombs ? 1 : 0.92) * (s.buffs ? 1 : 1.08);
    return Math.round(Math.max(0.5, Math.min(3.0, raw)) * 10) / 10;
  };

  const DIFF_SPECS = {
    easy:       { label: 'Лёгкая',     spd: 0.82, hp: 0.85, dmg: 0.72, spawn: 1.28, score: 0.8, maxTraps: 2, trapInt: 9.5, playerHp: 100, playerSpd: 1.0, bombs: true, bombShot: 0.25, buffs: true },
    normal:     { label: 'Обычная',    spd: 1.00, hp: 1.00, dmg: 1.00, spawn: 1.00, score: 1.0, maxTraps: 3, trapInt: 7.0, playerHp: 100, playerSpd: 1.0, bombs: true, bombShot: 0.25, buffs: true },
    hard:       { label: 'Сложная',    spd: 1.20, hp: 1.25, dmg: 1.30, spawn: 0.78, score: 1.4, maxTraps: 5, trapInt: 4.8, playerHp: 100, playerSpd: 1.0, bombs: true, bombShot: 0.25, buffs: true },
    impossible: { label: 'Невозможно', spd: 1.52, hp: 1.75, dmg: 1.85, spawn: 0.52, score: 2.2, maxTraps: 8, trapInt: 2.9, playerHp: 100, playerSpd: 1.0, bombs: true, bombShot: 0.25, buffs: true },
    custom:     { label: 'Кастомная',  ...DEFAULT_CUSTOM, score: 1.0 },
  };
  const LOGS_KEY = 'circle_vs_cubes_logs_v1';
  const MAX_LOGS = 250;
  let gameLogs = [];
  try {
    const rawLogs = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
    if (Array.isArray(rawLogs)) gameLogs = rawLogs.slice(-MAX_LOGS);
  } catch {}
  const saveLogs = () => { try { localStorage.setItem(LOGS_KEY, JSON.stringify(gameLogs.slice(-MAX_LOGS))); } catch {} };
  const fmtTs = (sec) => {
    const s = Math.max(0, Number.isFinite(sec) ? sec : 0);
    return String(Math.floor(s/60)).padStart(2,'0') + ':' + String(Math.floor(s%60)).padStart(2,'0') + '.' + Math.floor((s%1)*10);
  };
  const logGame = (level, msg) => {
    gameLogs.push({ ts: fmtTs(typeof runTime === 'number' ? runTime : 0), level, msg: String(msg) });
    if (gameLogs.length > MAX_LOGS) gameLogs.splice(0, gameLogs.length - MAX_LOGS);
    const btn = document.getElementById('adminLogsTabBtn');
    if (btn) btn.textContent = 'Логи (' + gameLogs.length + ')';
  };
  const adminOv = { enabled: false };
  const ADMIN_AUTH_KEY = 'circle_vs_cubes_admin_auth_v1';
  const ADMIN_REAUTH_EVERY = 3;
  let adminAuth = { verified: false, usesSinceAuth: ADMIN_REAUTH_EVERY };
  try {
    const rawAuth = JSON.parse(localStorage.getItem(ADMIN_AUTH_KEY) || 'null');
    if (rawAuth && typeof rawAuth === 'object') {
      adminAuth = { verified: Boolean(rawAuth.verified), usesSinceAuth: typeof rawAuth.usesSinceAuth === 'number' && isFinite(rawAuth.usesSinceAuth) ? Math.max(0, Math.floor(rawAuth.usesSinceAuth)) : ADMIN_REAUTH_EVERY };
    }
  } catch {}
  const saveAdminAuth = () => { try { localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(adminAuth)); } catch {} };
  const consumeAdminEntry = () => {
    if (!adminAuth.verified || adminAuth.usesSinceAuth >= ADMIN_REAUTH_EVERY) {
      adminAuth = { verified: false, usesSinceAuth: ADMIN_REAUTH_EVERY };
      saveAdminAuth();
      return false;
    }
    adminAuth = { verified: true, usesSinceAuth: adminAuth.usesSinceAuth + 1 };
    saveAdminAuth();
    return true;
  };
  const completeAdminAuth = () => { adminAuth = { verified: true, usesSinceAuth: 1 }; saveAdminAuth(); };
  const clearAdminAuth = () => { adminAuth = { verified: false, usesSinceAuth: ADMIN_REAUTH_EVERY }; saveAdminAuth(); };
  const hasActiveAdminOverrides = () => Boolean(adminOv.enabled && Object.keys(adminOv).some(k => k !== 'enabled' && adminOv[k] !== undefined));
  let adminTainted = false;
  const recordBest = () => { if (!adminTainted && score > best) { best = score; localStorage.setItem(BEST_KEY, String(best)); } };
  const markTainted = () => {
    adminTainted = true;
    const tb = document.getElementById('adminTaintBox');
    if (tb) tb.classList.remove('hidden');
  };
  const ADMIN_FIELDS = [
    ['playerMaxHp', 'Макс. HP игрока', '100'],
    ['playerSpeed', 'Скорость игрока', '330'],
    ['playerDamage', 'Базовый урон', '1'],
    ['fireInterval', 'Интервал стрельбы (с)', '0.135'],
    ['multishot', 'Пуль в залпе', '1'],
    ['maxAmmo', 'Магазин', '12'],
    ['reloadDuration', 'Перезарядка (с)', '1.15'],
    ['critChancePct', 'Шанс крита (%)', '2'],
    ['enemyHpMult', 'Множ. HP врагов', '1'],
    ['enemySpeedMult', 'Множ. скорости врагов', '1'],
    ['enemyDamageMult', 'Множ. урона врагов', '1'],
    ['spawnInterval', 'Интервал спавна (с)', '1.2'],
    ['buffSpawnInterval', 'Интервал баффов (с)', '10.5'],
    ['trapSpawnInterval', 'Интервал ловушек (с)', '7'],
    ['maxTraps', 'Макс. ловушек', '3'],
    ['houseMaxHp', 'HP базы (Защита)', '1000'],
    ['enemyBaseMaxHp', 'HP базы врага (Атака)', '1500'],
    ['scoreMult', 'Множитель очков', '1'],
  ];
  const parseAdminNum = (raw) => {
    const s = String(raw || '').trim().replace(',', '.').toLowerCase();
    if (!s) return undefined;
    if (s === 'inf' || s === 'infinity' || s === '∞' || s === '+inf' || s === '+infinity') return Infinity;
    const n = Number(s);
    if (Number.isNaN(n)) return undefined;
    return n < 0 ? 0 : n;
  };
  const evalAdminWarns = () => {
    if (!adminOv.enabled) return [];
    const w = [];
    if (adminOv.playerMaxHp !== undefined && (adminOv.playerMaxHp === 0 || !Number.isFinite(adminOv.playerMaxHp))) w.push('Макс. HP игрока = 0 или ∞ — возможна мгновенная смерть или NaN.');
    if (adminOv.playerSpeed !== undefined && (adminOv.playerSpeed === 0 || !Number.isFinite(adminOv.playerSpeed) || adminOv.playerSpeed > 2500)) w.push('Скорость игрока экстремальная.');
    if (adminOv.playerDamage !== undefined && !Number.isFinite(adminOv.playerDamage)) w.push('Урон пули = ∞.');
    if (adminOv.fireInterval !== undefined && adminOv.fireInterval <= 0.015) w.push('Интервал стрельбы слишком мал — возможны лаги.');
    if (adminOv.multishot !== undefined && (adminOv.multishot >= 20 || !Number.isFinite(adminOv.multishot))) w.push('Пуль в залпе ≥ 20 или ∞ — ограничено до 200/кадр.');
    if (adminOv.maxAmmo !== undefined && (adminOv.maxAmmo === 0 || !Number.isFinite(adminOv.maxAmmo))) w.push('Магазин = 0 или ∞.');
    if (adminOv.reloadDuration !== undefined && (adminOv.reloadDuration === 0 || !Number.isFinite(adminOv.reloadDuration))) w.push('Перезарядка = 0 или ∞.');
    if (adminOv.enemyHpMult !== undefined && (adminOv.enemyHpMult === 0 || !Number.isFinite(adminOv.enemyHpMult))) w.push('Множитель HP врагов = 0 или ∞.');
    if (adminOv.spawnInterval !== undefined && adminOv.spawnInterval <= 0.05) w.push('Интервал спавна врагов ≤ 0.05с — перегрузка сеанса.');
    if (adminOv.maxTraps !== undefined && (adminOv.maxTraps >= 30 || !Number.isFinite(adminOv.maxTraps))) w.push('Макс. ловушек ≥ 30 или ∞.');
    if (adminOv.houseMaxHp !== undefined && (adminOv.houseMaxHp === 0 || !Number.isFinite(adminOv.houseMaxHp))) w.push('HP базы = 0 или ∞.');
    if (adminOv.enemyBaseMaxHp !== undefined && (adminOv.enemyBaseMaxHp === 0 || !Number.isFinite(adminOv.enemyBaseMaxHp))) w.push('HP базы врага = 0 или ∞.');
    if (adminOv.scoreMult !== undefined && (adminOv.scoreMult === 0 || !Number.isFinite(adminOv.scoreMult))) w.push('Множитель очков = 0 или ∞.');
    return w;
  };
  const getDs = () => {
    const base = difficulty === 'custom'
      ? { label: 'Кастомная', ...custom, score: computeCustomScore(custom) }
      : { ...DIFF_SPECS[difficulty] };
    if (adminOv.enabled) {
      if (adminOv.enemySpeedMult !== undefined) base.spd = adminOv.enemySpeedMult;
      if (adminOv.enemyHpMult !== undefined) base.hp = adminOv.enemyHpMult;
      if (adminOv.enemyDamageMult !== undefined) base.dmg = adminOv.enemyDamageMult;
      if (adminOv.scoreMult !== undefined) base.score = adminOv.scoreMult;
      if (adminOv.maxTraps !== undefined) base.maxTraps = adminOv.maxTraps;
      if (adminOv.trapSpawnInterval !== undefined) base.trapInt = adminOv.trapSpawnInterval;
      if (adminOv.playerMaxHp !== undefined) base.playerHp = adminOv.playerMaxHp;
      if (adminOv.houseMaxHp !== undefined) base.houseHp = adminOv.houseMaxHp;
      if (adminOv.enemyBaseMaxHp !== undefined) base.ebaseHp = adminOv.enemyBaseMaxHp;
    }
    return base;
  };

  const TRAP_SPECS = {
    slowFire:   { short: 'Стрельба −40%', pop: 'Темп стрельбы −40%!', dur: 6.0, col: '#D97706', fill: 'rgba(217,119,6,0.16)', r: 28 },
    vulnerable: { short: 'Урон врагов +50%', pop: 'Урон врагов +50%!', dur: 6.0, col: '#BE123C', fill: 'rgba(190,18,60,0.15)', r: 28 },
    sluggish:   { short: 'Скорость −30%', pop: 'Скорость −30%!', dur: 5.0, col: '#0F766E', fill: 'rgba(15,118,110,0.16)', r: 30 },
    inverted:   { short: 'Инверсия', pop: 'Обратное управление!', dur: 5.0, col: '#9333EA', fill: 'rgba(147,51,234,0.16)', r: 28 },
    darkness:   { short: 'Тьма', pop: 'Тьма!', dur: 6.0, col: '#475569', fill: 'rgba(15,23,42,0.24)', r: 28 },
    burn:       { short: 'Огонь', pop: 'Горение!', dur: 10.0, col: '#DC2626', fill: 'rgba(239,68,68,0.18)', r: 28 },
    doubleVision: { short: 'Раздвоение', pop: 'Раздвоение!', dur: 7.5, col: '#0891B2', fill: 'rgba(8,145,178,0.16)', r: 28 },
    jammed:     { short: 'Перезарядка +60%', pop: 'Осечка!', dur: 5.0, col: '#92400E', fill: 'rgba(146,64,14,0.16)', r: 28 },
    slippery:   { short: 'Гололёд', pop: 'Гололёд!', dur: 6.0, col: '#0369A1', fill: 'rgba(3,105,161,0.16)', r: 30 },
  };
  const TRAP_KINDS = ['slowFire', 'vulnerable', 'sluggish', 'inverted', 'darkness', 'burn', 'doubleVision', 'jammed', 'slippery'];
  const TRAP_WEIGHTS = [
    ['slowFire', 2], ['vulnerable', 2], ['sluggish', 2],
    ['inverted', 2], ['darkness', 2], ['burn', 2], ['doubleVision', 0.7],
    ['jammed', 2], ['slippery', 2],
  ];
  const BURN_TICK_INT = 0.5;
  const BURN_TICK_DMG = 1;
  const ENEMY_BURN_DUR = 3.0;
  const CRIT_BASE = 0.02, CRIT_STEP = 0.01, CRIT_MAX = 0.07, CRIT_MULT = 1.5;
  const LIGHTNING_RANGE = 32 * 3, LIGHTNING_DMG = 10, LIGHTNING_COUNT = 3;

  const BUFF_SPECS = {
    bonusDamage:    { short: 'Урон +2',       pop: 'Урон +2!',            dur: 8.0, col: '#2563EB', fill: 'rgba(37,99,235,0.15)',  r: 24 },
    giantBullet:    { short: 'Большие пули',  pop: 'Большие пули!',       dur: 8.0, col: '#059669', fill: 'rgba(5,150,105,0.16)',  r: 24 },
    slowEnemies:    { short: 'Враги −40%',    pop: 'Враги −40%!',         dur: 7.0, col: '#0EA5E9', fill: 'rgba(14,165,233,0.16)', r: 24 },
    damageShield:   { short: 'Защита −45%',   pop: 'Урон врагов −45%!',   dur: 8.0, col: '#6366F1', fill: 'rgba(99,102,241,0.16)', r: 24 },
    rapidFire:      { short: 'Стрельба +55%', pop: 'Быстрая стрельба!',   dur: 7.0, col: '#F59E0B', fill: 'rgba(245,158,11,0.16)', r: 24 },
    explosiveShots: { short: 'Взрыв-снаряд',  pop: 'Взрывчатый снаряд!',  dur: 7.0, col: '#EA580C', fill: 'rgba(234,88,12,0.18)',  r: 25 },
    fireShots:      { short: 'Огненные пули', pop: 'Огненные снаряды!',   dur: 8.0, col: '#EF4444', fill: 'rgba(239,68,68,0.16)',  r: 24 },
    lightning:      { short: 'Молния 10×3',   pop: 'Молния!',             dur: 5.0, col: '#CA8A04', fill: 'rgba(250,204,21,0.22)', r: 24 },
    tank:           { short: 'Танк ×1,5 / −35%', pop: 'Режим танка!',     dur: 8.0, col: '#4D7C0F', fill: 'rgba(77,124,15,0.18)',  r: 25 },
    vampirism:      { short: 'Вампиризм +4 HP', pop: 'Вампиризм!',        dur: 7.0, col: '#DB2777', fill: 'rgba(219,39,119,0.16)', r: 24 },
  };
  const BUFF_WEIGHTS = [
    ['bonusDamage', 2], ['giantBullet', 2], ['slowEnemies', 2],
    ['damageShield', 2], ['rapidFire', 2], ['fireShots', 2],
    ['lightning', 2], ['tank', 2], ['vampirism', 2.6], ['explosiveShots', 0.8],
  ];
  const EXPLOSIVE_BLAST_R = 32; // diameter = 2 standard cubes (64px)

  const UPG_SPECS = {
    damage: { t: 'Калибр', d: '+1 урон пули', m: 6, col: '#E14D43' },
    fireRate: { t: 'Скорострельность', d: 'Быстрее на 18%', m: 5, col: '#D97706' },
    multishot: { t: 'Мультивыстрел', d: '+1 пуля в залпе', m: 4, col: '#2563EB' },
    magazine: { t: 'Магазин', d: '+4 патрона', m: 5, col: '#CA8A04' },
    reload: { t: 'Перезарядка', d: 'Быстрее на 20%', m: 4, col: '#0D9488' },
    pierce: { t: 'Бронебойные', d: '+1 пробитие цели', m: 3, col: '#7C3AED' },
    vitality: { t: 'Корпус', d: '+25 макс. HP (до 500) и лечение', m: 16, col: '#10B981' },
    crit: { t: 'Крит. удар', d: '+1% шанс крита (×1,5 урон, макс. 7%)', m: 5, col: '#D97706' },
  };

  let W = innerWidth, H = innerHeight, best = Number(localStorage.getItem(BEST_KEY) || 0);
  let recentGames = [];
  try {
    const rawRec = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    if (Array.isArray(rawRec)) {
      recentGames = rawRec.filter(g => g && typeof g === 'object').sort((a,b) => (b.playedAt||0) - (a.playedAt||0)).slice(0, MAX_RECENT);
    }
  } catch {}
  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  };
  const renderRecentTable = (target, highlightId) => {
    const ranked = [...recentGames].sort((a,b) => (b.score - a.score) || (b.wave - a.wave) || ((b.playedAt||0) - (a.playedAt||0)));
    if (!ranked.length) {
      target.innerHTML = '<div class="sub" style="padding:12px">Пока нет завершённых игр</div>';
      return;
    }
    const rows = ranked.map((g, i) => {
      const dsObj = DIFF_SPECS[g.difficulty] || DIFF_SPECS.normal;
      const col = g.difficulty === 'impossible' ? '#E11D48' : (g.difficulty === 'custom' ? '#8B5CF6' : 'var(--soft)');
      const rCol = i === 0 ? '#D97706' : (i === 1 ? '#64748B' : (i === 2 ? '#B45309' : 'var(--soft)'));
      return '<tr class="'+(highlightId && g.id === highlightId ? 'cur' : '')+'">'
        + '<td class="mono" style="color:'+rCol+'">'+(i+1)+'</td>'
        + '<td class="mono" style="color:var(--ink)">'+Math.round(g.score||0)+'</td>'
        + '<td class="mono" style="color:var(--soft)">'+(g.wave||1)+'</td>'
        + '<td style="font-weight:700;color:'+col+';white-space:nowrap">'+dsObj.label+(g.mode==='defense'?' · Дом':'')+'</td>'
        + '<td class="mono" style="text-align:right;color:var(--soft)">'+fmtTime(g.elapsedTime)+'</td>'
        + '</tr>';
    }).join('');
    target.innerHTML = '<table class="rtbl"><thead><tr><th>#</th><th>СЧЁТ</th><th>ВОЛНА</th><th>РЕЖИМ</th><th style="text-align:right">ВРЕМЯ</th></tr></thead><tbody>'+rows+'</tbody></table>';
  };
  let house = null, enemyBases = [], respawnT = 0;
  const ebPos = (side) => ({ x: side === 'left' ? Math.max(40, 36 + EB_W/2 + EB_MARGIN) : Math.max(120, W - 36 - EB_W/2 - EB_MARGIN), y: H/2 });
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (house) { house.x = W/2; house.y = H/2; }
    enemyBases.forEach(eb => { const p0 = ebPos(eb.side); eb.x = p0.x; eb.y = p0.y; });
  };
  resize(); addEventListener('resize', resize);

  let phase = 'title', gameMode = 'survival', difficulty = 'normal', muted = false, actx = null;
  let theme = 'light';
  try { theme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch {}
  const applyTheme = (next) => {
    theme = next === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
    const icon = theme === 'dark' ? '☀' : '☾';
    const lbl = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    [themeBtnTitle, themeBtnHud].forEach(b => {
      b.textContent = icon;
      b.title = lbl;
      b.setAttribute('aria-label', lbl);
    });
  };
  applyTheme(theme);
  const toggleTheme = () => applyTheme(theme === 'dark' ? 'light' : 'dark');
  themeBtnTitle.onclick = toggleTheme;
  themeBtnHud.onclick = toggleTheme;
  const VT_META = {
    classic: { acc:'#2563EB', darkLbl:'Тьма', dCol:'#475569', dColD:'#CBD5E1', wavePre:'' },
    newyear: { acc:'#0284C7', darkLbl:'Метель', dCol:'#0369A1', dColD:'#7DD3FC', wavePre:'Зима · ' },
    halloween: { acc:'#EA580C', darkLbl:'Туман', dCol:'#7E22CE', dColD:'#D8B4FE', wavePre:'Ночь · ' },
    meme: { acc:'#7C3AED', darkLbl:'Лагает!', dCol:'#6D28D9', dColD:'#C4B5FD', wavePre:'Мем · ' },
  };
  const VALID_VT = new Set(['classic','newyear','halloween','meme']);
  let visualTheme = 'classic';
  try { visualTheme = localStorage.getItem(VTHEME_KEY); } catch {}
  if (!VALID_VT.has(visualTheme)) visualTheme = 'classic';
  const applyVisualTheme = (next) => {
    visualTheme = VALID_VT.has(next) ? next : 'classic';
    document.documentElement.dataset.visualTheme = visualTheme;
    try { localStorage.setItem(VTHEME_KEY, visualTheme); } catch {}
    document.querySelectorAll('.vtheme-btn').forEach(btn => {
      const id = btn.dataset.vt;
      const act = id === visualTheme;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', act ? 'true' : 'false');
      btn.style.backgroundColor = act ? VT_META[id].acc : '';
    });
    document.querySelectorAll('.vtheme-card').forEach(card => {
      const id = card.dataset.vt;
      const act = id === visualTheme;
      card.classList.toggle('active', act);
      card.setAttribute('aria-pressed', act ? 'true' : 'false');
      card.style.borderColor = act ? VT_META[id].acc : '';
      const pill = card.querySelector('.vtheme-pill');
      if (pill) {
        pill.textContent = act ? 'Выбрано' : 'Выбрать';
        pill.style.backgroundColor = act ? VT_META[id].acc : '';
      }
    });
  };
  applyVisualTheme(visualTheme);
  document.querySelectorAll('.vtheme-btn, .vtheme-card').forEach(el => {
    el.addEventListener('click', () => applyVisualTheme(el.dataset.vt));
  });
  const getVtPal = (isDark) => {
    if (visualTheme === 'newyear') return isDark
      ? { bg:'#0B192C', gl:'rgba(186,230,253,0.1)', dot:'#38BDF8', brd:'#38BDF8', eb:'#38BDF8' }
      : { bg:'#ECF5FF', gl:'rgba(14,116,144,0.08)', dot:'#93C5FD', brd:'#0284C7', eb:'#0C4A6E' };
    if (visualTheme === 'halloween') return isDark
      ? { bg:'#160C24', gl:'rgba(192,132,252,0.1)', dot:'#7E22CE', brd:'#EA580C', eb:'#FB923C' }
      : { bg:'#F6EEF9', gl:'rgba(126,34,206,0.08)', dot:'#D8B4FE', brd:'#C2410C', eb:'#581C87' };
    if (visualTheme === 'meme') return isDark
      ? { bg:'#171321', gl:'rgba(196,181,253,0.09)', dot:'#4C3E66', brd:'#6D5C8A', eb:'#A78BFA' }
      : { bg:'#F4F1FA', gl:'rgba(76,53,117,0.08)', dot:'#C4B5FD', brd:'#5B4B7A', eb:'#2E2340' };
    return isDark
      ? { bg:'#0F172A', gl:'rgba(148,163,184,0.085)', dot:'#334155', brd:'#334155', eb:'#475569' }
      : { bg:'#F2F4F7', gl:'rgba(24,34,48,0.055)', dot:'#CFD7E3', brd:'#B9C4D4', eb:'#182230' };
  };
  const getVtEnemyStroke = (kind, fallback, isDark) => {
    if (visualTheme === 'newyear') {
      if (kind === 'juggernaut') return '#38BDF8';
      if (kind === 'bomb') return '#FACC15';
      if (kind === 'turret') return '#BAE6FD';
      return isDark ? '#7DD3FC' : '#0C4A6E';
    }
    if (visualTheme === 'halloween') {
      if (kind === 'juggernaut') return '#EA580C';
      if (kind === 'bomb') return '#FACC15';
      if (kind === 'turret') return '#C084FC';
      return isDark ? '#FB923C' : '#581C87';
    }
    if (visualTheme === 'meme') {
      if (kind === 'juggernaut') return '#EAB308';
      if (kind === 'bomb') return '#EA580C';
      if (kind === 'turret') return '#0D9488';
      return isDark ? '#A78BFA' : '#2E2340';
    }
    return fallback;
  };
  const getVtEnemyCol = (kind, fallback) => {
    if (visualTheme === 'newyear') {
      const m = { chaser:'#DC2626', dasher:'#0F766E', heavy:'#15803D', ranged:'#2563EB', turret:'#9F1239', bomb:'#1E3A8A', juggernaut:'#1E293B', matryoshka:'#166534', matryoshkaMini:'#4ADE80' };
      return m[kind] || fallback;
    }
    if (visualTheme === 'halloween') {
      const m = { chaser:'#EA580C', dasher:'#E2E8F0', heavy:'#D6D3D1', ranged:'#6D28D9', turret:'#3B0764', bomb:'#9A3412', juggernaut:'#1C1917', matryoshka:'#4D7C0F', matryoshkaMini:'#A3E635' };
      return m[kind] || fallback;
    }
    if (visualTheme === 'meme') {
      const m = { chaser:'#EF4444', dasher:'#06B6D4', heavy:'#F59E0B', ranged:'#A855F7', turret:'#EC4899', bomb:'#FACC15', juggernaut:'#1E293B', matryoshka:'#22C55E', matryoshkaMini:'#86EFAC' };
      return m[kind] || fallback;
    }
    return fallback;
  };
  const drawVtFace = (e, hs, targetCtx) => {
    const _c = targetCtx || ctx;
    if (visualTheme === 'classic') return false;
    if (visualTheme === 'newyear') {
      if (e.kind === 'chaser' || e.kind === 'heavy' || e.kind === 'matryoshka') {
        if (e.kind === 'matryoshka') {
          const isz = e.s * 0.58, ih = isz / 2;
          _c.fillStyle = '#4ADE80'; _c.strokeStyle = '#0C4A6E'; _c.lineWidth = 1.6;
          _c.fillRect(-ih,-ih,isz,isz); _c.strokeRect(-ih,-ih,isz,isz);
        }
        _c.fillStyle = e.kind === 'chaser' ? '#FACC15' : (e.kind === 'heavy' ? '#EF4444' : '#FDE047');
        _c.fillRect(-3.2, -hs+1, 6.4, e.s-2); _c.fillRect(-hs+1, -3.2, e.s-2, 6.4);
        _c.strokeStyle='#0C4A6E'; _c.lineWidth=1.5;
        _c.beginPath(); _c.ellipse(-5,-2.5,5,3,-0.45,0,Math.PI*2); _c.ellipse(5,-2.5,5,3,0.45,0,Math.PI*2); _c.fill(); _c.stroke();
        _c.beginPath(); _c.arc(0,0,3.2,0,Math.PI*2); _c.fill(); _c.stroke();
        return true;
      }
      if (e.kind === 'dasher') {
        _c.strokeStyle='#78350F'; _c.lineWidth=2.4;
        _c.beginPath(); _c.moveTo(-6,-hs); _c.lineTo(-9,-hs-7); _c.moveTo(-7.5,-hs-3.5); _c.lineTo(-11,-hs-3.5); _c.moveTo(6,-hs); _c.lineTo(9,-hs-7); _c.moveTo(7.5,-hs-3.5); _c.lineTo(11,-hs-3.5); _c.stroke();
        _c.fillStyle='#fff'; _c.fillRect(-hs+1.5,-5.5,e.s-3,4.5);
        _c.fillStyle='#EF4444'; _c.strokeStyle='#0C4A6E'; _c.lineWidth=1.4; _c.beginPath(); _c.arc(0,3.8,4.6,0,Math.PI*2); _c.fill(); _c.stroke();
        _c.fillStyle='#FECACA'; _c.beginPath(); _c.arc(-1.4,2.4,1.4,0,Math.PI*2); _c.fill(); return true;
      }
      if (e.kind === 'ranged') {
        _c.strokeStyle='#BAE6FD'; _c.lineWidth=2;
        for (let k=0;k<3;k++) { const a=k*Math.PI/3; _c.beginPath(); _c.moveTo(-Math.cos(a)*6.8,-Math.sin(a)*6.8); _c.lineTo(Math.cos(a)*6.8,Math.sin(a)*6.8); _c.stroke(); }
        _c.fillStyle='#E0F2FE'; _c.strokeStyle='#0C4A6E'; _c.lineWidth=1.6; _c.beginPath(); _c.arc(0,0,3.4,0,Math.PI*2); _c.fill(); _c.stroke();
        _c.fillStyle='#fff'; _c.fillRect(hs-3,-3.6,8,7.2); _c.fillStyle='#DC2626'; _c.fillRect(hs,-3.6,2.5,7.2); _c.strokeStyle='#0C4A6E'; _c.strokeRect(hs-3,-3.6,8,7.2); return true;
      }
      if (e.kind === 'turret') {
        const pl = e.st === 'windup' || e.st === 'recover';
        _c.fillStyle='#fff'; _c.fillRect(hs-4,-5.5,13,11); _c.fillStyle='#DC2626'; _c.fillRect(hs-1,-5.5,3,11); _c.fillRect(hs+5,-5.5,3,11);
        _c.strokeStyle='#0C4A6E'; _c.lineWidth=1.8; _c.strokeRect(hs-4,-5.5,13,11);
        _c.strokeStyle=pl?'#FEF08A':'#BAE6FD'; _c.lineWidth=2.2; _c.strokeRect(-hs+6,-hs+6,e.s-12,e.s-12);
        _c.fillStyle=pl?'#FEF08A':'#FACC15'; _c.beginPath(); _c.arc(0,0,pl?6.8:5.4,0,Math.PI*2); _c.fill();
        _c.fillStyle='#fff'; _c.beginPath(); _c.arc(0,0,2.3,0,Math.PI*2); _c.fill(); return true;
      }
      if (e.kind === 'bomb') {
        const pl = 0.55 + Math.sin(performance.now()*0.016 + e.id)*0.45;
        _c.fillStyle='#38BDF8'; _c.beginPath(); _c.arc(0,0,8+pl*2,0,Math.PI*2); _c.fill();
        _c.fillStyle='#FACC15'; _c.fillRect(-hs+3,-2,e.s-6,4);
        _c.strokeStyle='#E2E8F0'; _c.lineWidth=2.2; _c.beginPath(); _c.moveTo(0,-hs); _c.lineTo(4,-hs-7); _c.stroke();
        _c.fillStyle=pl>0.5?'#FEF08A':'#38BDF8'; _c.beginPath(); _c.arc(4.5,-hs-8,3.4,0,Math.PI*2); _c.fill(); return true;
      }
      if (e.kind === 'matryoshkaMini') {
        _c.fillStyle='#DC2626'; _c.fillRect(-2,-hs+1,4,e.s-2); _c.fillRect(-hs+1,-2,e.s-2,4);
        _c.fillStyle='#FACC15'; _c.strokeStyle='#0C4A6E'; _c.lineWidth=1.2; _c.beginPath(); _c.arc(0,0,2.8,0,Math.PI*2); _c.fill(); _c.stroke(); return true;
      }
      if (e.kind === 'juggernaut') {
        _c.strokeStyle='#BAE6FD'; _c.lineWidth=3; _c.strokeRect(-hs+7,-hs+7,e.s-14,e.s-14);
        _c.fillStyle='#DC2626'; _c.fillRect(-5,-hs+2,10,e.s-4); _c.fillRect(-hs+2,-5,e.s-4,10);
        _c.fillStyle='#38BDF8'; _c.beginPath(); _c.arc(0,0,10,0,Math.PI*2); _c.fill();
        _c.fillStyle='#E0F2FE'; _c.beginPath(); _c.arc(0,0,4.5,0,Math.PI*2); _c.fill(); return true;
      }
      return false;
    }
    if (visualTheme === 'halloween') {
      if (e.kind === 'chaser' || e.kind === 'bomb') {
        _c.fillStyle='#15803D'; _c.fillRect(-3,-hs-5,6,6);
        _c.fillStyle=e.kind==='bomb'?'#FDE047':'#FEF08A';
        _c.beginPath(); _c.moveTo(-7.5,-1); _c.lineTo(-4.5,-6); _c.lineTo(-1.5,-1); _c.closePath(); _c.moveTo(1.5,-1); _c.lineTo(4.5,-6); _c.lineTo(7.5,-1); _c.closePath(); _c.fill();
        _c.beginPath(); _c.moveTo(-8,4.5); _c.lineTo(-4.5,7.5); _c.lineTo(-1.5,4.5); _c.lineTo(1.5,7.5); _c.lineTo(4.5,4.5); _c.lineTo(8,7.5); _c.lineTo(6.5,9.5); _c.lineTo(-6.5,9.5); _c.closePath(); _c.fill();
        return true;
      }
      if (e.kind === 'dasher') {
        _c.fillStyle='#0F172A'; _c.beginPath(); _c.ellipse(-4.5,-2.5,2.6,3.8,0,0,Math.PI*2); _c.ellipse(4.5,-2.5,2.6,3.8,0,0,Math.PI*2); _c.fill();
        _c.beginPath(); _c.ellipse(0,5,2.4,3,0,0,Math.PI*2); _c.fill(); return true;
      }
      if (e.kind === 'heavy') {
        _c.strokeStyle='#78716C'; _c.lineWidth=2.2; _c.beginPath(); _c.moveTo(-hs+2,-6); _c.lineTo(hs-2,-9); _c.moveTo(-hs+2,3); _c.lineTo(hs-2,6); _c.stroke();
        _c.fillStyle='#1C1917'; _c.fillRect(-hs+5,-5,e.s-10,7); _c.fillStyle='#F59E0B'; _c.fillRect(-6,-3,4,3); _c.fillRect(2,-3,4,3); return true;
      }
      if (e.kind === 'ranged') {
        _c.fillStyle='#C084FC'; _c.strokeStyle='#1C1917'; _c.lineWidth=1.8; _c.beginPath(); _c.arc(0,0,6.2,0,Math.PI*2); _c.fill(); _c.stroke();
        _c.fillStyle='#A3E635'; _c.beginPath(); _c.arc(0,0,2.8,0,Math.PI*2); _c.fill();
        _c.fillStyle='#EA580C'; _c.fillRect(hs-3,-3.5,8,7); _c.strokeStyle='#1C1917'; _c.lineWidth=1.6; _c.strokeRect(hs-3,-3.5,8,7); return true;
      }
      if (e.kind === 'turret') {
        const pl = e.st === 'windup' || e.st === 'recover';
        _c.fillStyle='#581C87'; _c.fillRect(hs-4,-5.5,13,11); _c.strokeStyle='#EA580C'; _c.lineWidth=1.8; _c.strokeRect(hs-4,-5.5,13,11);
        _c.strokeStyle=pl?'#FEF08A':'#EA580C'; _c.lineWidth=2.2; _c.strokeRect(-hs+6,-hs+6,e.s-12,e.s-12);
        _c.fillStyle=pl?'#FEF08A':'#FB923C'; _c.beginPath(); _c.arc(0,0,pl?6.8:5.2,0,Math.PI*2); _c.fill();
        _c.fillStyle='#1C1917'; _c.beginPath(); _c.arc(1,0,2.4,0,Math.PI*2); _c.fill(); return true;
      }
      if (e.kind === 'matryoshka' || e.kind === 'matryoshkaMini') {
        _c.fillStyle='#1C1917'; _c.fillRect(-hs+2,-hs+2,e.s-4,5); _c.fillRect(-5,-2,3.4,3.4); _c.fillRect(1.6,-2,3.4,3.4);
        _c.strokeStyle='#1C1917'; _c.lineWidth=1.6; _c.beginPath(); _c.moveTo(-5,5); _c.lineTo(5,5); _c.stroke(); return true;
      }
      if (e.kind === 'juggernaut') {
        _c.fillStyle='#F5F5F4'; _c.fillRect(-13,-12,26,20); _c.fillRect(-8,6,16,8);
        _c.fillStyle='#EA580C'; _c.beginPath(); _c.arc(-5.5,-2,4.2,0,Math.PI*2); _c.arc(5.5,-2,4.2,0,Math.PI*2); _c.fill(); return true;
      }
      return false;
    }
    if (visualTheme === 'meme') {
      if (e.kind === 'dasher') {
        _c.fillStyle='#38BDF8'; _c.strokeStyle='#0F172A'; _c.lineWidth=2; _c.fillRect(-2,-6.5,hs+1,10); _c.strokeRect(-2,-6.5,hs+1,10);
        _c.fillStyle='#E0F2FE'; _c.fillRect(1,-4.5,6,2.8); return true;
      }
      if (e.kind === 'chaser') {
        _c.fillStyle='#fff'; _c.beginPath(); _c.arc(-5,-3.5,3.6,0,Math.PI*2); _c.arc(5,-3.5,3.6,0,Math.PI*2); _c.fill();
        _c.fillStyle='#09090B'; _c.fillRect(-6,-4.5,2,2); _c.fillRect(4,-4.5,2,2);
        _c.strokeStyle='#09090B'; _c.lineWidth=2.2; _c.beginPath(); _c.moveTo(-9,-8); _c.lineTo(-2,-5.5); _c.moveTo(9,-8); _c.lineTo(2,-5.5); _c.stroke();
        _c.fillStyle='#fff'; _c.fillRect(-7,2.5,14,6.5); _c.strokeRect(-7,2.5,14,6.5); return true;
      }
      if (e.kind === 'heavy') {
        _c.strokeStyle='#182230'; _c.lineWidth=2.4; _c.beginPath(); _c.moveTo(-9,-4); _c.lineTo(-2,-3); _c.moveTo(2,-3); _c.lineTo(9,-4); _c.stroke();
        _c.beginPath(); _c.arc(0,3,7,0.1*Math.PI,0.85*Math.PI); _c.stroke(); return true;
      }
      if (e.kind === 'ranged') {
        _c.fillStyle='#FACC15'; _c.strokeStyle='#09090B'; _c.lineWidth=1.8; _c.fillRect(-hs+5,-5.5,e.s-10,6); _c.strokeRect(-hs+5,-5.5,e.s-10,6);
        _c.fillStyle='#EF4444'; _c.beginPath(); _c.arc(2,-2.5,3,0,Math.PI*2); _c.fill();
        _c.fillStyle='#09090B'; _c.fillRect(hs-3,-3.5,8,7); _c.fillStyle='#22D3EE'; _c.fillRect(hs+2,-2,3,4); return true;
      }
      if (e.kind === 'turret') {
        const pl = e.st === 'windup' || e.st === 'recover';
        _c.fillStyle='#09090B'; _c.fillRect(hs-4,-5.5,13,11); _c.fillStyle=pl?'#FACC15':'#22D3EE'; _c.fillRect(hs+4,-3,3,6);
        _c.strokeStyle='#FACC15'; _c.lineWidth=2.2; _c.strokeRect(-hs+6,-hs+6,e.s-12,e.s-12);
        _c.fillStyle=pl?'#FACC15':'#A3E635'; _c.beginPath(); _c.arc(0,0,pl?6.5:5,0,Math.PI*2); _c.fill();
        _c.fillStyle='#09090B'; _c.fillRect(-7,-1,14,2); _c.fillRect(-1,-7,2,14); return true;
      }
      if (e.kind === 'bomb') {
        _c.fillStyle='#fff'; _c.strokeStyle='#182230'; _c.lineWidth=1.6; _c.beginPath(); _c.arc(-5,-3.5,4.2,0,Math.PI*2); _c.arc(5,-3.5,4.2,0,Math.PI*2); _c.fill(); _c.stroke();
        _c.fillStyle='#182230'; _c.beginPath(); _c.ellipse(0,5.5,4.8,3.8,0,0,Math.PI*2); _c.fill(); return true;
      }
      if (e.kind === 'matryoshka' || e.kind === 'matryoshkaMini') {
        _c.fillStyle='#fff'; _c.strokeStyle='#182230'; _c.lineWidth=1.6; _c.beginPath(); _c.ellipse(-5,-3,4.2,3.2,0,0,Math.PI*2); _c.ellipse(5,-3,4.2,3.2,0,0,Math.PI*2); _c.fill(); _c.stroke();
        _c.fillStyle='#182230'; _c.fillRect(-6,-3.5,2.5,2.5); _c.fillRect(4,-3.5,2.5,2.5);
        _c.strokeStyle='#7F1D1D'; _c.lineWidth=2; _c.beginPath(); _c.moveTo(-6,5.5); _c.lineTo(6,5.5); _c.stroke(); return true;
      }
      if (e.kind === 'juggernaut') {
        _c.fillStyle='#FACC15'; _c.strokeStyle='#09090B'; _c.lineWidth=2;
        _c.beginPath(); _c.moveTo(-14,-hs+2); _c.lineTo(-14,-hs-10); _c.lineTo(-6,-hs-4); _c.lineTo(0,-hs-13); _c.lineTo(6,-hs-4); _c.lineTo(14,-hs-10); _c.lineTo(14,-hs+2); _c.closePath(); _c.fill(); _c.stroke();
        _c.fillStyle='#09090B'; _c.fillRect(-17,-9,34,6); _c.fillRect(-15,-3,12,7); _c.fillRect(3,-3,12,7);
        _c.fillStyle='#fff'; _c.fillRect(-12,-5,4,2); _c.fillRect(6,-5,4,2); _c.fillRect(-10,9,20,6); _c.strokeRect(-10,9,20,6); return true;
      }
    }
    return false;
  };
  const drawVtPlayerHat = (r, ang, targetCtx) => {
    const _c = targetCtx || ctx;
    const up = Math.max(0, -Math.sin(ang));
    if (visualTheme === 'newyear') {
      _c.save(); _c.rotate(-ang); _c.translate(0, -r * (0.86 + up * 0.22));
      _c.fillStyle='#DC2626'; _c.strokeStyle='#0C4A6E'; _c.lineWidth=2;
      _c.beginPath(); _c.moveTo(-13,1); _c.quadraticCurveTo(-3,-21,16,-13); _c.quadraticCurveTo(8,-5,12,1); _c.closePath(); _c.fill(); _c.stroke();
      _c.fillStyle='#fff'; _c.fillRect(-14.5,-2.5,28,6.2); _c.strokeRect(-14.5,-2.5,28,6.2);
      _c.beginPath(); _c.arc(17,-12,4.6,0,Math.PI*2); _c.fill(); _c.stroke(); _c.restore();
    } else if (visualTheme === 'halloween') {
      _c.save(); _c.rotate(-ang); _c.translate(0, -r * (0.88 + up * 0.22));
      _c.fillStyle='#3B0764'; _c.strokeStyle='#EA580C'; _c.lineWidth=1.9;
      _c.beginPath(); _c.ellipse(0,1.5,20,4.8,-0.04,0,Math.PI*2); _c.fill(); _c.stroke();
      _c.beginPath(); _c.moveTo(-11,0.5); _c.lineTo(-2,-22); _c.lineTo(10,0); _c.closePath(); _c.fill(); _c.stroke();
      _c.fillStyle='#EA580C'; _c.fillRect(-9.5,-4,18,3.6); _c.fillStyle='#FACC15'; _c.fillRect(-2.4,-4.8,4.8,5); _c.restore();
    }
  };
  const drawVtPlayerAcc = (r, targetCtx) => {
    const _c = targetCtx || ctx;
    if (visualTheme === 'meme') {
      _c.save(); _c.translate(r * 0.28, 0); _c.fillStyle='#09090B';
      _c.fillRect(-3.5,-13,4.5,26); _c.fillRect(0.5,-12,5.5,10); _c.fillRect(0.5,2,5.5,10); _c.fillRect(5.5,-11,2,8); _c.fillRect(5.5,3,2,8);
      _c.fillStyle='#fff'; _c.fillRect(1.5,-10.5,1.8,3); _c.fillRect(3.2,-7.5,1.8,2); _c.fillRect(1.5,3.5,1.8,3); _c.fillRect(3.2,6.5,1.8,2); _c.restore();
    }
  };
  const drawVtBaseTop = (hw, hh, kind, targetCtx, tSec) => {
    const _c = targetCtx || ctx;
    const _t = tSec !== undefined ? tSec : runTime;
    if (visualTheme === 'newyear') {
      _c.save(); _c.fillStyle='#fff'; _c.strokeStyle='#93C5FD'; _c.lineWidth=1.6;
      _c.beginPath(); _c.moveTo(-hw-3,-hh+6); _c.quadraticCurveTo(-hw*0.4,-hh-9,0,-hh-1); _c.quadraticCurveTo(hw*0.45,-hh-10,hw+3,-hh+6); _c.closePath(); _c.fill(); _c.stroke();
      const bCols=['#EF4444','#FACC15','#22C55E','#38BDF8']; const n = kind==='house'?5:4;
      for (let i=0;i<n;i++) {
        _c.globalAlpha = Math.sin(_t*5+i*1.6)>-0.2?1:0.4;
        _c.fillStyle=bCols[i%4]; _c.beginPath(); _c.arc(-hw+12+i*(hw*2-24)/Math.max(1,n-1),-hh+4,3.2,0,Math.PI*2); _c.fill();
      }
      _c.restore();
    } else if (visualTheme === 'halloween') {
      _c.save(); _c.fillStyle='#3B0764'; _c.strokeStyle='#EA580C'; _c.lineWidth=1.4;
      const sp = kind==='house'?4:3, span = hw*1.8;
      _c.beginPath(); _c.moveTo(-span/2,-hh);
      for (let i=0;i<sp;i++){ const x1=-span/2+i*span/sp; _c.lineTo(x1+span/(sp*2),-hh-10); _c.lineTo(x1+span/sp,-hh); }
      _c.closePath(); _c.fill(); _c.stroke(); _c.restore();
    } else if (visualTheme === 'meme') {
      _c.save(); const ey=-hh-5;
      for (const ex of [-11,11]) {
        _c.fillStyle='#fff'; _c.strokeStyle='#182230'; _c.lineWidth=1.8; _c.beginPath(); _c.arc(ex,ey,6.2,0,Math.PI*2); _c.fill(); _c.stroke();
        _c.fillStyle='#09090B'; _c.beginPath(); _c.arc(ex+Math.cos(_t*2+ex)*2,ey+Math.sin(_t*1.7)*1.8,2.8,0,Math.PI*2); _c.fill();
      }
      _c.font='800 9px ui-monospace,monospace'; _c.textAlign='center'; _c.fillStyle=kind==='enemyBase'?'#991B1B':'#1D4ED8';
      _c.fillText(kind==='enemyBase'?'КРИНЖ':'НЕ ТРОЖЬ',0,hh-7); _c.restore();
    }
  };
  const drawVtWeather = (isDark, targetCtx, tSec, vw, vh) => {
    const _c = targetCtx || ctx;
    const _t = tSec !== undefined ? tSec : runTime;
    const _w = vw !== undefined ? vw : W;
    const _h = vh !== undefined ? vh : H;
    if (visualTheme === 'newyear') {
      _c.save(); _c.fillStyle = isDark ? 'rgba(240,249,255,0.72)' : 'rgba(255,255,255,0.92)';
      for (let i=0;i<40;i++) {
        const fx = (((i*93.7)+_t*(14+(i%5)*5)+Math.sin(_t+i)*16)%_w+_w)%_w;
        const fy = ((i*73.3)+_t*(26+(i%6)*9))%_h;
        _c.beginPath(); _c.arc(fx,fy,1.8+(i%4)*0.8,0,Math.PI*2); _c.fill();
      }
      _c.restore();
    } else if (visualTheme === 'halloween') {
      _c.save();
      for (let i=0;i<14;i++) {
        const px = (((i*197.1)%_w)+_t*(18+(i%4)*7))%(_w+60)-30;
        const py = (((i*113.7)%_h)+Math.sin(_t*2+i)*16+_h)%_h;
        if (i%3===0) {
          const fl=Math.sin(_t*7+i*2)*3;
          _c.strokeStyle=isDark?'rgba(216,180,254,0.38)':'rgba(88,28,135,0.28)'; _c.lineWidth=2;
          _c.beginPath(); _c.moveTo(px-9,py-fl); _c.quadraticCurveTo(px-4,py-5,px,py); _c.quadraticCurveTo(px+4,py-5,px+9,py-fl); _c.stroke();
        } else {
          _c.fillStyle='rgba(249,115,22,0.36)'; _c.beginPath(); _c.arc(px,py,2.4,0,Math.PI*2); _c.fill();
        }
      }
      _c.restore();
    } else if (visualTheme === 'meme') {
      const ws=['LOL','GG','???','SUS','BRUH','XD','BONK'];
      _c.save(); _c.font='800 13px ui-monospace,monospace'; _c.textAlign='center';
      for (let i=0;i<10;i++) {
        const px = ((i*211.3)+_t*(8+(i%3)*4))%(_w+100)-50;
        const py = ((i*127.9)+Math.sin(_t*1.4+i)*14)%_h;
        _c.globalAlpha = isDark ? 0.16 : 0.14;
        _c.fillStyle = i%3===0?'#7C3AED':(i%3===1?'#0D9488':'#D97706');
        _c.fillText(ws[i%ws.length], px, py);
      }
      _c.restore();
    }
  };
  const drawVtDarkness = (rad, fade, targetCtx, px, py, tSec, vw, vh) => {
    const _c = targetCtx || ctx;
    const _px = px !== undefined ? px : p.x;
    const _py = py !== undefined ? py : p.y;
    const _t = tSec !== undefined ? tSec : runTime;
    const _w = vw !== undefined ? vw : W;
    const _h = vh !== undefined ? vh : H;
    const ir = rad * 0.62, or = rad * 1.48;
    if (visualTheme === 'newyear') {
      const gr = _c.createRadialGradient(_px, _py, ir*0.85, _px, _py, or*1.05);
      gr.addColorStop(0, 'rgba(224,242,254,' + (0.14 * fade).toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(219,234,254,' + (0.64 * fade).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(241,245,249,' + (0.95 * fade).toFixed(3) + ')');
      _c.fillStyle = gr; _c.fillRect(-24,-24,_w+48,_h+48);
      _c.save(); _c.globalAlpha = fade * 0.88; _c.strokeStyle = 'rgba(255,255,255,0.92)'; _c.lineCap='round';
      for (let i=0;i<84;i++) {
        const spd=540+(i%6)*115;
        const sx=(((i*97.3)-_t*spd)%(_w+200)+_w+200)%(_w+200)-100;
        const sy=(((i*61.9)+_t*spd*0.38)%(_h+160)+_h+160)%(_h+160)-80;
        const len=22+(i%5)*12; _c.lineWidth=1.6+(i%3)*0.85;
        _c.beginPath(); _c.moveTo(sx,sy); _c.lineTo(sx-len,sy+len*0.38); _c.stroke();
      }
      const cSpan = or * 1.9;
      _c.save();
      _c.beginPath(); _c.arc(_px, _py, or * 0.94, 0, Math.PI * 2); _c.clip();
      for (let i=0;i<42;i++) {
        const spd=610+(i%5)*120;
        const ox=(((i*67.3)-_t*spd)%cSpan+cSpan)%cSpan-or*0.95;
        const oy=(((i*53.7)+_t*spd*0.38)%cSpan+cSpan)%cSpan-or*0.95;
        const len=32+(i%4)*18;
        _c.globalAlpha = fade * (0.48 + (i%3)*0.16);
        _c.strokeStyle = i%3===0 ? '#BAE6FD' : '#FFFFFF';
        _c.lineWidth = 2 + (i%3)*1.1;
        _c.beginPath(); _c.moveTo(_px+ox, _py+oy); _c.lineTo(_px+ox-len, _py+oy+len*0.38); _c.stroke();
      }
      _c.restore();
      _c.font='800 13px ui-monospace,monospace'; _c.textAlign='center'; _c.fillStyle='#0369A1';
      _c.fillText('СИЛЬНАЯ МЕТЕЛЬ', _w*0.5, 92); _c.restore();
      return;
    }
    if (visualTheme === 'halloween') {
      const gr = _c.createRadialGradient(_px, _py, ir*0.85, _px, _py, or);
      gr.addColorStop(0, 'rgba(251,146,60,0.08)');
      gr.addColorStop(0.45, 'rgba(59,7,100,' + (0.56 * fade).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(17,5,31,' + (0.96 * fade).toFixed(3) + ')');
      _c.fillStyle = gr; _c.fillRect(-24,-24,_w+48,_h+48);
      const sp = [[0.14,0.24],[0.82,0.2],[0.18,0.78],[0.85,0.74],[0.5,0.14]];
      _c.save();
      for (let i=0;i<sp.length;i++) {
        const ex=sp[i][0]*_w, ey=sp[i][1]*_h;
        if (Math.hypot(ex-_px,ey-_py)<or*0.78) continue;
        const bl=Math.max(0,Math.sin(_t*1.9+i*2.1)); if (bl<0.15) continue;
        _c.globalAlpha=fade*bl*0.82; _c.fillStyle=i%2===0?'#FB923C':'#A3E635';
        _c.beginPath(); _c.ellipse(ex-7,ey,4.5,3.2*bl,-0.2,0,Math.PI*2); _c.ellipse(ex+7,ey,4.5,3.2*bl,0.2,0,Math.PI*2); _c.fill();
      }
      _c.restore();
      return;
    }
    if (visualTheme === 'meme') {
      const gr = _c.createRadialGradient(_px, _py, ir, _px, _py, or);
      gr.addColorStop(0, 'rgba(24,24,27,0)');
      gr.addColorStop(0.58, 'rgba(46,16,101,' + (0.58 * fade).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(15,23,42,' + (0.95 * fade).toFixed(3) + ')');
      _c.fillStyle = gr; _c.fillRect(-24,-24,_w+48,_h+48);
      _c.save(); _c.globalAlpha=fade*0.18; _c.fillStyle='#EC4899';
      for (let y=(Math.floor(_t*40)%16);y<_h;y+=16) _c.fillRect(0,y,_w,2);
      const st=[['???',0.16,0.28,'#FACC15'],['ЛАГАЕТ!',0.83,0.25,'#F472B6'],['ШТОШ...',0.18,0.78,'#38BDF8'],['ЗАГРУЗКА 99%',0.8,0.78,'#A3E635']];
      _c.font='800 22px ui-monospace,monospace'; _c.textAlign='center'; _c.textBaseline='middle';
      for (let i=0;i<st.length;i++) {
        const sx=st[i][1]*_w, sy=st[i][2]*_h; if (Math.hypot(sx-_px,sy-_py)<ir+30) continue;
        _c.globalAlpha=fade*0.78; _c.fillStyle=st[i][3]; _c.fillText(st[i][0],sx,sy);
      }
      _c.restore();
      return;
    }
    const gr = _c.createRadialGradient(_px, _py, ir, _px, _py, or);
    gr.addColorStop(0, 'rgba(2,6,23,0)');
    gr.addColorStop(0.58, 'rgba(2,6,23,' + (0.52 * fade).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(2,6,23,' + (0.96 * fade).toFixed(3) + ')');
    _c.fillStyle = gr; _c.fillRect(-24, -24, _w + 48, _h + 48);
  };
  const beep = (f1, f2, d, v=0.1, type='triangle') => {
    if (muted || !actx || actx.state !== 'running') return;
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.02);
  };
  const unlockAudio = () => {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === 'suspended') actx.resume().catch(()=>{});
  };

  const keys = new Set();
  let mouseX = W * 0.65, mouseY = H * 0.45, mouseDown = false;
  let score = 0, kills = 0, wave = 1, combo = 0, maxCombo = 0, comboT = 0, spawnT = 0.8, juggT = 15, trapT = 3.5, buffT = 6.8, shake = 0, nextId = 1;
  let runTime = 0, shotsFired = 0, shotsHit = 0, dmgTaken = 0, darkKillStreak = 0;
  let upgChoices = [], p = null;
  let bullets = [], enemies = [], traps = [], buffPickups = [], debuffs = [], buffs = [], parts = [], rings = [], pickups = [], texts = [], lightningArcs = [];
  const ambient = Array.from({length:12}, (_,i)=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*35,vy:(Math.random()-.5)*35,s:20+Math.random()*22,a:Math.random()*6,sp:(Math.random()-.5),col:['#E14D43','#0D9488','#D97706','#7C3AED'][i%4]}));

  const WPN_KEY = 'circle_vs_cubes_weapons_v1';
  const WEAPONS = [
    { id:'pistol', n:'Пистолет', f:'Стандартный баланс для любого режима', cost:0, dmg:1.0, pel:1, ammo:12, fi:0.135, rel:1.15, spd:760, rad:5.5, spr:0, pierce:0, rng:0, rec:7.5, kb:135, sr:0, sm:0, acc:'#2563EB' },
    { id:'smg', n:'Автомат', f:'Высокий темп и вместительный магазин', cost:100, dmg:0.65, pel:1, ammo:24, fi:0.08, rel:1.6, spd:790, rad:4.5, spr:0.07, pierce:0, rng:0, rec:5.0, kb:135, sr:0, sm:0, acc:'#0891B2' },
    { id:'shotgun', n:'Дробовик', f:'Веер из 5 дробин · малая дальность', cost:100, dmg:0.52, pel:5, ammo:6, fi:0.36, rel:1.35, spd:700, rad:4.2, spr:0.26, pierce:0, rng:340, rec:11.5, kb:135, sr:0, sm:0, msMax:2, magMax:3, magBonus:2, acc:'#D97706' },
    { id:'sniper', n:'Винтовка', f:'Пробивает 1 цель насквозь · быстрая пуля', cost:100, dmg:2.8, pel:1, ammo:5, fi:0.42, rel:1.3, spd:1080, rad:5.8, spr:0, pierce:1, rng:0, rec:12.0, kb:135, sr:0, sm:0, acc:'#7C3AED' },
    { id:'revolver', n:'Револьвер', f:'Мощные выстрелы и быстрая перезарядка', cost:100, dmg:1.85, pel:1, ammo:6, fi:0.25, rel:1.05, spd:880, rad:6.3, spr:0, pierce:0, rng:0, rec:10.0, kb:135, sr:0, sm:0, acc:'#B45309' },
    { id:'twin', n:'Парные пушки', f:'Двойной залп с широкой полосой огня', cost:100, dmg:0.56, pel:2, ammo:14, fi:0.17, rel:1.25, spd:770, rad:4.8, spr:0.055, pierce:0, rng:0, rec:6.8, kb:135, sr:0, sm:0, msMax:2, magMax:4, magBonus:3, acc:'#059669' },
    { id:'minigun', n:'Пулемёт', f:'Огромный магазин, разброс, долгая перезарядка', cost:100, dmg:0.5, pel:1, ammo:36, fi:0.068, rel:1.85, spd:730, rad:4.3, spr:0.12, pierce:0, rng:0, rec:4.2, kb:135, sr:0, sm:0, acc:'#475569' },
    { id:'flamethrower', n:'Огнемёт', f:'Поток огня: поджигает врагов · малая дальность', cost:100, dmg:0.42, pel:1, ammo:30, fi:0.06, rel:1.35, spd:430, rad:8.5, spr:0.24, pierce:1, rng:270, rec:2.2, kb:135, sr:0, sm:0, isFlame:true, msMax:1, magMax:3, magBonus:5, acc:'#F97316' },
    { id:'grenade', n:'Гранатомёт', f:'Небольшой взрыв по площади вокруг цели', cost:100, dmg:2.9, pel:1, ammo:5, fi:0.44, rel:1.45, spd:580, rad:8.2, spr:0, pierce:0, rng:0, rec:12.0, kb:135, sr:52, sm:0.45, msMax:1, magMax:2, magBonus:1, acc:'#EA580C' }
  ];
  const getWpn = (id) => WEAPONS.find(w => w.id === id) || WEAPONS[0];
  const getWpnDps = (w) => (w.dmg * w.pel * w.ammo) / Math.max(0.01, w.ammo * w.fi + 0.16 + w.rel);
  const getWpnUpgMax = (w, id) => (id === 'multishot' && w.msMax !== undefined) ? w.msMax : ((id === 'magazine' && w.magMax !== undefined) ? w.magMax : UPG_SPECS[id].m);
  const getWpnMagBonus = (w) => w.magBonus !== undefined ? w.magBonus : Math.max(2, Math.round(w.ammo / 3));
  const getWpnQuotaLbl = (w) => {
    if (w.msMax === undefined && w.magMax === undefined) return '';
    const pts = [];
    if (w.msMax !== undefined) pts.push('залп ≤' + w.msMax);
    if (w.magMax !== undefined) pts.push('маг. ≤' + w.magMax);
    return 'Квота: ' + pts.join(', ');
  };
  const fmtNum = (v) => Number.isInteger(v) ? String(v) : String(Number(v.toFixed(2)));
  const normWpnId = (id) => id === 'cannon' ? 'flamethrower' : id;
  const wpnState = { unlocked: ['pistol'], equipped: 'pistol' };
  try {
    const rw = JSON.parse(localStorage.getItem(WPN_KEY) || '{}');
    if (rw && Array.isArray(rw.unlocked)) {
      rw.unlocked.forEach(rawId => { const id = normWpnId(rawId); if (WEAPONS.some(w => w.id === id) && !wpnState.unlocked.includes(id)) wpnState.unlocked.push(id); });
    }
    if (rw && typeof rw.equipped === 'string') { const eq = normWpnId(rw.equipped); if (wpnState.unlocked.includes(eq)) wpnState.equipped = eq; }
  } catch {}
  const saveWpn = () => { try { localStorage.setItem(WPN_KEY, JSON.stringify(wpnState)); } catch {} };
  const getSpentCi = () => wpnState.unlocked.reduce((sum, id) => sum + (id === 'pistol' ? 0 : getWpn(id).cost), 0);
  const drawWpnBarrel = (c, wId, r, recoil, scale, dmgUp, hasPierce, extraSide) => {
    const s = scale || 1;
    const dg = Math.min(6, (dmgUp || 0) * 1.1);
    const body = theme === 'dark' ? '#334155' : '#182230';
    const trim = hasPierce ? '#A78BFA' : (theme === 'dark' ? '#94A3B8' : '#4A596D');
    const acc = getWpn(wId).acc;
    c.save();
    if (s !== 1) c.scale(s, s);
    const rr = r / s, bx = rr - 7 - recoil / s;
    if (extraSide && wId !== 'twin') {
      for (const d of [-1,1]) { c.save(); c.rotate(d*0.24); c.fillStyle=theme==='dark'?'#64748B':'#4A596D'; c.fillRect(rr-6-(recoil/s)*0.7,-3.5,14,7); c.restore(); }
    }
    if (wId === 'smg') {
      const w = 21 + dg*0.7;
      c.fillStyle=trim; c.fillRect(bx+6,4,5.5,9);
      c.fillStyle=body; c.fillRect(bx,-5.5,w,11); c.fillRect(bx+w-2,-2.8,6.5,5.6);
      c.fillStyle=acc; c.fillRect(bx+3,-3.5,w-7,2.5);
    } else if (wId === 'shotgun') {
      const w = 20 + dg*0.8;
      c.fillStyle=body; c.fillRect(bx,-8.2,w,16.4);
      c.fillStyle=acc; c.fillRect(bx+w-5,-9.2,6,18.4);
      c.fillStyle='#94A3B8'; c.fillRect(bx+3,-5,w-10,2.6); c.fillRect(bx+3,2.4,w-10,2.6);
    } else if (wId === 'sniper') {
      const w = 31 + dg;
      c.fillStyle=body; c.fillRect(bx,-4,w,8);
      c.fillStyle=acc; c.fillRect(bx+2,-7.8,12,4.2);
      c.fillStyle=body; c.fillRect(bx+w-4,-5.5,6,11);
      c.fillStyle=trim; c.fillRect(bx+4,-1.6,w-11,2.2);
    } else if (wId === 'revolver') {
      const w = 22 + dg*0.7;
      c.fillStyle=trim; c.beginPath(); c.arc(bx+5,0,7.2,0,Math.PI*2); c.fill();
      c.strokeStyle='#182230'; c.lineWidth=1.6; c.stroke();
      c.fillStyle=body; c.fillRect(bx+6,-4.6,w-5,9.2);
      c.fillStyle=acc; c.fillRect(bx+8,-2.5,w-11,2.2);
    } else if (wId === 'twin') {
      const w = 21 + dg*0.7;
      for (const yo of [-6.5,6.5]) { c.fillStyle=body; c.fillRect(bx,yo-3.6,w,7.2); c.fillStyle=acc; c.fillRect(bx+3,yo-1.6,w-7,2.2); }
    } else if (wId === 'minigun') {
      const w = 25 + dg*0.6;
      c.fillStyle=body; c.fillRect(bx-1,-8.5,9,17);
      for (const yo of [-5.8,0,5.8]) c.fillRect(bx+5,yo-2.2,w-4,4.4);
      c.fillStyle=trim; c.fillRect(bx+12,-7.8,3.2,15.6); c.fillRect(bx+w-4,-7.8,3.2,15.6);
    } else if (wId === 'flamethrower') {
      const w = 24 + dg*0.6;
      c.fillStyle=acc; c.fillRect(bx+1,-9.2,11,5.2); c.fillRect(bx+1,4.0,11,5.2);
      c.fillStyle=body; c.fillRect(bx,-4.6,w,9.2);
      c.fillStyle=trim; c.fillRect(bx+w-6,-6.5,6.2,13);
      c.fillStyle='#FACC15'; c.beginPath(); c.arc(bx+w+2.2,0,2.8,0,Math.PI*2); c.fill();
    } else if (wId === 'grenade') {
      const w = 22 + dg*0.7;
      c.fillStyle=body; c.fillRect(bx-1,-8.5,w,17);
      c.fillStyle=acc; c.fillRect(bx+w-10,-8.5,5.5,17);
      c.fillStyle=body; c.fillRect(bx+w-4,-9.5,5,19);
    } else {
      const w = 20 + dg, h = 12 + Math.min(4,(dmgUp||0)*1.1);
      c.fillStyle=body; c.fillRect(bx,-h/2,w,h);
      c.fillStyle=trim; c.fillRect(bx+3,-h/2+2,w-8,3);
    }
    c.restore();
  };

  const freshPlayer = () => {
    const startHp = getDs().playerHp !== undefined ? getDs().playerHp : 100;
    const w = getWpn(wpnState.equipped);
    const dmg = adminOv.enabled && adminOv.playerDamage !== undefined ? adminOv.playerDamage : w.dmg;
    const fi = adminOv.enabled && adminOv.fireInterval !== undefined ? adminOv.fireInterval : w.fi;
    const multi = adminOv.enabled && adminOv.multishot !== undefined ? adminOv.multishot : w.pel;
    const ammo = adminOv.enabled && adminOv.maxAmmo !== undefined ? adminOv.maxAmmo : w.ammo;
    const relDur = adminOv.enabled && adminOv.reloadDuration !== undefined ? adminOv.reloadDuration : w.rel;
    const crit = adminOv.enabled && adminOv.critChancePct !== undefined ? adminOv.critChancePct / 100 : CRIT_BASE;
    return {
      x: W/2, y: H/2, vx: 0, vy: 0, r: 19, ang: 0,
      hp: startHp, maxHp: startHp, ammo, maxAmmo: ammo,
      rel: false, relT: 0, relDur, cd: 0, fireInt: fi,
      dmg, multi, pierce: w.pierce, crit,
      dashT: 0, dashCd: 0, dashDirX: 1, dashDirY: 0, dashHitIds: [], dashDamageHits: 0, inv: 0, recoil: 0,
      up: { damage:0, fireRate:0, multishot:0, magazine:0, reload:0, pierce:0, vitality:0, crit:0 }
    };
  };
  p = freshPlayer();

  const hasDebuff = (kind) => debuffs.some(d => d.kind === kind && d.rem > 0);
  const applyDebuff = (kind) => {
    const spec = TRAP_SPECS[kind];
    const ex = debuffs.find(d => d.kind === kind);
    if (ex) {
      ex.rem = spec.dur; ex.dur = spec.dur;
      if (kind === 'burn' && (ex.tick === undefined || ex.tick > BURN_TICK_INT)) ex.tick = BURN_TICK_INT;
    } else debuffs.push({ kind, rem: spec.dur, dur: spec.dur, ...(kind === 'burn' ? { tick: BURN_TICK_INT } : {}) });
  };
  const hasBuff = (kind) => buffs.some(b => b.kind === kind && b.rem > 0);
  const applyBuff = (kind) => {
    const spec = BUFF_SPECS[kind];
    const ex = buffs.find(b => b.kind === kind);
    if (ex) { ex.rem = spec.dur; ex.dur = spec.dur; }
    else buffs.push({ kind, rem: spec.dur, dur: spec.dur });
  };

  const renderPips = () => {
    if (p.rel) {
      ammoLbl.textContent = 'ПЕРЕЗАРЯДКА...';
      ammoTxt.textContent = Math.round((1 - p.relT / p.relDur) * 100) + '%';
      pipsEl.innerHTML = '<div style="height:14px;width:152px;border:2px solid var(--border);background:var(--muted);border-radius:3px;overflow:hidden"><div style="height:100%;background:#2563EB;width:' + Math.round((1-p.relT/p.relDur)*100) + '%"></div></div>';
      return;
    }
    ammoLbl.textContent = 'ПАТРОНЫ';
    ammoTxt.textContent = p.ammo + ' / ' + p.maxAmmo;
    const total = Math.min(18, p.maxAmmo);
    const filled = p.maxAmmo <= 18 ? p.ammo : (p.ammo === 0 ? 0 : Math.max(1, Math.round(p.ammo / p.maxAmmo * total)));
    pipsEl.innerHTML = Array.from({length:total}, (_,i)=>'<span class="pip '+(i>=filled?'off':(p.ammo<=3?'low':''))+'"></span>').join('');
    const w = getWpn(wpnState.equipped);
    const totalDmg = (p.dmg + (hasBuff('bonusDamage') ? 2 * w.dmg : 0)) * (hasBuff('tank') ? 1.5 : 1);
    const partsTxt = [w.n, 'Урон ' + fmtNum(totalDmg)];
    if (p.multi > 1) partsTxt.push('Залп ×' + p.multi);
    if (p.pierce > 0) partsTxt.push('Проб. ' + p.pierce);
    partsTxt.push('Крит ' + Math.round((p.crit || CRIT_BASE) * 100) + '%');
    statsLine.textContent = partsTxt.join(' · ');
  };

  const syncHud = () => {
    const ds = getDs();
    hpTxt.textContent = respawnT > 0 ? ('Возр. ' + respawnT.toFixed(1) + 'с') : (Math.max(0, Math.round(p.hp)) + ' / ' + p.maxHp);
    hpBar.style.width = Math.max(0, p.hp / p.maxHp * 100) + '%';
    hpBar.style.background = (p.hp <= 30 && respawnT <= 0) ? '#E14D43' : '#2563EB';
    if (house && gameMode === 'defense') {
      const hr = Math.max(0, house.hp / house.maxHp);
      const hCol = hr > 0.6 ? '#2563EB' : (hr > 0.3 ? '#F59E0B' : '#EF4444');
      houseCard.classList.remove('hidden');
      houseHpTxt.textContent = Math.max(0, Math.round(house.hp)) + ' / ' + house.maxHp;
      houseHpTxt.style.color = hr <= 0.3 ? '#E14D43' : 'var(--ink)';
      houseBar.style.width = (hr * 100) + '%';
      houseBar.style.background = hCol;
      if (houseDot) houseDot.setAttribute('fill', hCol);
    } else {
      houseCard.classList.add('hidden');
    }
    if (enemyBases.length > 0 && gameMode === 'attack') {
      const totalHp = enemyBases.reduce((s, b) => s + Math.max(0, Math.round(b.hp)), 0);
      const totalMax = enemyBases.reduce((s, b) => s + b.maxHp, 0);
      const aliveCnt = enemyBases.filter(b => b.hp > 0).length;
      const er = totalMax > 0 ? Math.max(0, totalHp / totalMax) : 0;
      ebaseCard.classList.remove('hidden');
      if (ebaseLbl && ebaseLbl.lastChild) ebaseLbl.lastChild.textContent = 'БАЗЫ ВРАГА · ' + aliveCnt + '/' + enemyBases.length;
      ebaseHpTxt.textContent = totalHp + ' / ' + totalMax;
      ebaseBar.style.width = (er * 100) + '%';
    } else {
      ebaseCard.classList.add('hidden');
    }
    const bHtml = buffs.map(b => {
      const sp = BUFF_SPECS[b.kind];
      return '<div style="color:'+sp.col+'">+ '+sp.short+' · '+b.rem.toFixed(1)+'с</div>';
    }).join('');
    const vm = VT_META[visualTheme];
    const dHtml = debuffs.map(d => {
      const sp = TRAP_SPECS[d.kind];
      const isDk = d.kind === 'darkness';
      const lbl = isDk ? vm.darkLbl : sp.short;
      const col = isDk ? (theme === 'dark' ? vm.dColD : vm.dCol) : sp.col;
      return '<div style="color:'+col+'">− '+lbl+' · '+d.rem.toFixed(1)+'с</div>';
    }).join('');
    debuffsEl.innerHTML = bHtml + dHtml;
    scoreEl.textContent = score;
    const diffHtml = difficulty === 'impossible'
      ? '<span style="color:#E11D48;font-weight:800">' + ds.label + '</span>'
      : (difficulty === 'custom' ? '<span style="color:#8B5CF6;font-weight:800">' + ds.label + '</span>' : ds.label);
    const modeHtml = gameMode === 'defense'
      ? '<span style="color:#2563EB;font-weight:800">Защита базы</span> · '
      : (gameMode === 'attack' ? '<span style="color:#DC2626;font-weight:800">Атака базы</span> · ' : '');
    metaEl.innerHTML = modeHtml + vm.wavePre + 'Волна ' + wave + ' · ' + diffHtml + ' · Рекорд ' + best + (combo >= 2 ? ' · Комбо ×' + Math.min(5,1+Math.floor((combo-1)/3)) : '');
    dashTxt.textContent = p.dashCd <= 0 ? 'Готов' : p.dashCd.toFixed(1) + 'с';
    renderPips();
  };

  const syncCustomUi = () => {
    document.getElementById('cSpd').value = custom.spd;
    document.getElementById('vSpd').textContent = custom.spd.toFixed(2) + '×';
    document.getElementById('cHp').value = custom.hp;
    document.getElementById('vHp').textContent = custom.hp.toFixed(1) + '×';
    document.getElementById('cDmg').value = custom.dmg;
    document.getElementById('vDmg').textContent = custom.dmg.toFixed(1) + '×';
    document.getElementById('cSpawn').value = custom.spawn;
    document.getElementById('vSpawn').textContent = gameMode === 'attack' ? getEbSpawnInt('custom', custom.spawn).toFixed(1) + 'с' : custom.spawn.toFixed(2) + '×';
    document.getElementById('cMaxTraps').value = custom.maxTraps;
    document.getElementById('vMaxTraps').textContent = String(custom.maxTraps);
    document.getElementById('cTrapInt').value = custom.trapInt;
    document.getElementById('vTrapInt').textContent = custom.trapInt.toFixed(1) + 'с';
    document.getElementById('cPlayerHp').value = custom.playerHp;
    document.getElementById('vPlayerHp').textContent = String(custom.playerHp);
    document.getElementById('cHouseHp').value = custom.houseHp;
    document.getElementById('vHouseHp').textContent = String(custom.houseHp);
    document.getElementById('cPlayerSpd').value = custom.playerSpd;
    document.getElementById('vPlayerSpd').textContent = custom.playerSpd.toFixed(1) + '×';
    document.getElementById('cBombs').checked = !!custom.bombs;
    document.getElementById('cBombChance').value = Math.round(custom.bombShot * 100);
    document.getElementById('cBombChance').disabled = !custom.bombs;
    document.getElementById('vBombChance').textContent = Math.round(custom.bombShot * 100) + '%';
    document.getElementById('bombChanceWrap').style.opacity = custom.bombs ? '1' : '0.45';
    document.getElementById('cBuffs').checked = !!custom.buffs;
    document.getElementById('cHouseTurret').checked = custom.houseTurret !== false;
    document.getElementById('cHouseTurretWrap').style.display = gameMode === 'defense' ? 'flex' : 'none';
    document.getElementById('cEbaseHp').value = custom.ebaseHp;
    document.getElementById('vEbaseHp').textContent = String(custom.ebaseHp);
    document.getElementById('cHouseHpWrap').style.display = gameMode === 'defense' ? 'flex' : 'none';
    document.getElementById('cEbaseHpWrap').style.display = gameMode === 'attack' ? 'flex' : 'none';
    document.getElementById('cScoreTxt').textContent = 'Очки ×' + computeCustomScore(custom).toFixed(1);
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom));
  };
  [['cSpd','spd',false],['cHp','hp',false],['cDmg','dmg',false],['cSpawn','spawn',false],['cMaxTraps','maxTraps',true],['cTrapInt','trapInt',false],['cPlayerHp','playerHp',true],['cHouseHp','houseHp',true],['cEbaseHp','ebaseHp',true],['cPlayerSpd','playerSpd',false]].forEach(([elId,k,isInt]) => {
    document.getElementById(elId).oninput = (e) => { custom[k] = isInt ? Math.round(Number(e.target.value)) : Number(e.target.value); syncCustomUi(); };
  });
  document.getElementById('cBombChance').oninput = (e) => { custom.bombShot = Math.max(0, Math.min(1, Number(e.target.value) / 100)); syncCustomUi(); };
  document.getElementById('cBombs').onchange = (e) => { custom.bombs = !!e.target.checked; syncCustomUi(); };
  document.getElementById('cBuffs').onchange = (e) => { custom.buffs = !!e.target.checked; syncCustomUi(); };
  document.getElementById('cHouseTurret').onchange = (e) => { custom.houseTurret = !!e.target.checked; syncCustomUi(); };
  document.getElementById('cResetBtn').onclick = () => { custom = { ...DEFAULT_CUSTOM }; syncCustomUi(); };
  syncCustomUi();

  const setGameMode = (m) => {
    gameMode = m === 'defense' ? 'defense' : (m === 'attack' ? 'attack' : 'survival');
    [modeGroup, goModeGroup].forEach(grp => {
      grp.querySelectorAll('.diff-btn').forEach(btn => {
        const active = btn.dataset.gameMode === gameMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (btn.dataset.gameMode === 'attack') {
          btn.style.background = active ? '#DC2626' : '';
          btn.style.color = active ? '#fff' : '';
        }
      });
    });
    document.getElementById('cHouseTurretWrap').style.display = gameMode === 'defense' ? 'flex' : 'none';
    document.getElementById('cHouseHpWrap').style.display = gameMode === 'defense' ? 'flex' : 'none';
    document.getElementById('cEbaseHpWrap').style.display = gameMode === 'attack' ? 'flex' : 'none';
    syncCustomUi();
    if (phase === 'gameover') {
      modalBtn.textContent = 'Сыграть снова · ' + (gameMode === 'defense' ? 'База · ' : (gameMode === 'attack' ? 'Атака · ' : '')) + DIFF_SPECS[difficulty].label;
    }
  };
  modeGroup.querySelectorAll('.diff-btn').forEach(btn => { btn.onclick = () => setGameMode(btn.dataset.gameMode); });
  goModeGroup.querySelectorAll('.diff-btn').forEach(btn => { btn.onclick = () => setGameMode(btn.dataset.gameMode); });

  const styleModal = document.getElementById('styleModal'), achModal = document.getElementById('achModal');
  const styleTabDot = document.getElementById('styleTabDot'), styleSummary = document.getElementById('styleSummary');
  const styleColorPicker = document.getElementById('styleColorPicker'), styleSwatches = document.getElementById('styleSwatches');
  const styleEyeGrid = document.getElementById('styleEyeGrid'), stylePreview = document.getElementById('stylePreview');
  const renderStylePreview = () => {
    const sp = stylePreview.getContext('2d');
    const sw = stylePreview.width, sh = stylePreview.height;
    sp.clearRect(0, 0, sw, sh);
    sp.save(); sp.translate(sw * 0.43, sh * 0.5);
    drawWpnBarrel(sp, wpnState.equipped, 24, 0, 24 / 19, 0, false, false);
    sp.beginPath(); sp.arc(0, 0, 24, 0, Math.PI*2); sp.fillStyle = playerStyle.color; sp.fill();
    sp.beginPath(); sp.arc(-5, -6, 13, 0, Math.PI*2); sp.fillStyle = 'rgba(255,255,255,0.24)'; sp.fill();
    sp.beginPath(); sp.arc(0, 0, 24, 0, Math.PI*2); sp.strokeStyle = theme === 'dark' ? '#020617' : '#182230'; sp.lineWidth = 3.2; sp.stroke();
    drawPlayerEyes(sp, playerStyle.eyeStyle, 24 / 19);
    sp.restore();
  };
  const charTabApp = document.getElementById('charTabApp'), charTabWpn = document.getElementById('charTabWpn'), charTabTheme = document.getElementById('charTabTheme');
  const charAppPane = document.getElementById('charAppPane'), charWpnPane = document.getElementById('charWpnPane'), charThemePane = document.getElementById('charThemePane');
  const wpnGridEl = document.getElementById('wpnGrid'), wpnCountLbl = document.getElementById('wpnCountLbl');
  const charCiVal = document.getElementById('charCiVal'), styleWpnName = document.getElementById('styleWpnName');
  const getAvailCi = () => Math.max(0, getAchSummary().earnedCi - getSpentCi());
  const renderWpnUi = () => {
    const avail = getAvailCi();
    if (charCiVal) charCiVal.textContent = avail + ' Ci';
    if (wpnCountLbl) wpnCountLbl.textContent = wpnState.unlocked.length + '/' + WEAPONS.length;
    if (styleWpnName) styleWpnName.textContent = 'Оружие: ' + getWpn(wpnState.equipped).n;
    if (!wpnGridEl) return;
    wpnGridEl.innerHTML = '';
    WEAPONS.forEach(w => {
      const owned = wpnState.unlocked.includes(w.id), eq = wpnState.equipped === w.id;
      const can = avail >= w.cost;
      const card = document.createElement('div');
      card.className = 'wpn-card' + (eq ? ' equipped' : (owned ? ' owned' : ''));
      const top = document.createElement('div'); top.style.cssText = 'display:flex;gap:8px;align-items:flex-start';
      const mc = document.createElement('canvas'); mc.width = 64; mc.height = 42;
      mc.style.cssText = 'width:64px;height:42px;flex-shrink:0;border:1px solid var(--border);border-radius:6px;background:var(--card)';
      const mctx = mc.getContext('2d');
      mctx.save(); mctx.translate(21, 21);
      drawWpnBarrel(mctx, w.id, 12.5, 0, 0.72, 0, false, false);
      mctx.beginPath(); mctx.arc(0,0,12.5,0,Math.PI*2); mctx.fillStyle=playerStyle.color; mctx.fill();
      mctx.strokeStyle='#182230'; mctx.lineWidth=2; mctx.stroke();
      drawPlayerEyes(mctx, playerStyle.eyeStyle, 12.5 / 19);
      mctx.restore();
      const info = document.createElement('div'); info.style.cssText = 'min-width:0;flex:1';
      const qLbl = getWpnQuotaLbl(w);
      info.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="font-size:12px">'+w.n+'</b><span style="width:9px;height:9px;border-radius:2px;background:'+w.acc+';display:inline-block;flex-shrink:0"></span></div><div style="font-size:10px;color:var(--soft);margin-top:2px;line-height:1.2">'+w.f+'</div>'+(qLbl ? '<div style="color:#B45309;font-family:ui-monospace,monospace;font-size:9px;font-weight:700;margin-top:2px;line-height:1.2">'+qLbl+'</div>' : '');
      top.appendChild(mc); top.appendChild(info);
      const dmgTxt = w.pel > 1 ? (fmtNum(w.dmg)+'×'+w.pel) : fmtNum(w.dmg);
      const stats = document.createElement('div'); stats.className = 'wpn-stats';
      stats.innerHTML = '<div><small>Урон</small>'+dmgTxt+'</div><div><small>Маг.</small>'+w.ammo+'</div><div><small>Перез.</small>'+fmtNum(w.rel)+'с</div><div><small>У/С</small>'+getWpnDps(w).toFixed(1)+'</div>';
      const btn = document.createElement('button'); btn.type = 'button';
      if (eq) { btn.className = 'wpn-btn eq'; btn.textContent = 'Выбрано'; btn.disabled = true; }
      else if (owned) {
        btn.className = 'wpn-btn'; btn.textContent = 'Выбрать';
        btn.onclick = () => { wpnState.equipped = w.id; saveWpn(); p = freshPlayer(); syncStyleUi(); renderWpnUi(); syncBestLine(); };
      } else {
        btn.className = 'wpn-btn ' + (can ? 'buy' : 'lock');
        btn.textContent = (can ? 'Купить · ' : 'Нужно ') + w.cost + ' Ci';
        btn.disabled = !can;
        if (can) btn.onclick = () => {
          if (getAvailCi() < w.cost) return;
          wpnState.unlocked.push(w.id); wpnState.equipped = w.id;
          saveWpn(); p = freshPlayer(); syncStyleUi(); renderWpnUi(); syncBestLine();
        };
      }
      card.appendChild(top); card.appendChild(stats); card.appendChild(btn);
      wpnGridEl.appendChild(card);
    });
  };
  const setCharTab = (tab) => {
    const isApp = tab === 'app', isWpn = tab === 'wpn', isThm = tab === 'theme';
    charTabApp.classList.toggle('active', isApp); charTabApp.setAttribute('aria-selected', isApp?'true':'false');
    charTabWpn.classList.toggle('active', isWpn); charTabWpn.setAttribute('aria-selected', isWpn?'true':'false');
    charTabTheme.classList.toggle('active', isThm); charTabTheme.setAttribute('aria-selected', isThm?'true':'false');
    charAppPane.classList.toggle('hidden', !isApp);
    charWpnPane.classList.toggle('hidden', !isWpn);
    charThemePane.classList.toggle('hidden', !isThm);
    if (isApp) syncStyleUi();
    if (isWpn) renderWpnUi();
  };
  charTabApp.onclick = () => setCharTab('app');
  charTabWpn.onclick = () => setCharTab('wpn');
  charTabTheme.onclick = () => setCharTab('theme');
  const syncStyleUi = () => {
    try { localStorage.setItem(STYLE_KEY, JSON.stringify(playerStyle)); } catch {}
    styleTabDot.style.background = playerStyle.color;
    styleColorPicker.value = playerStyle.color;
    const eyeMeta = EYE_STYLES.find(x => x[0] === playerStyle.eyeStyle) || EYE_STYLES[0];
    styleSummary.textContent = playerStyle.color.toUpperCase() + ' · ' + eyeMeta[1];
    styleSwatches.querySelectorAll('.swatch').forEach(b => b.classList.toggle('active', b.dataset.color === playerStyle.color.toUpperCase()));
    styleEyeGrid.querySelectorAll('.eye-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.eye === playerStyle.eyeStyle);
      const ec = b.querySelector('canvas');
      if (ec) {
        const ectx = ec.getContext('2d');
        ectx.clearRect(0, 0, 40, 40);
        ectx.save(); ectx.translate(18, 20);
        ectx.fillStyle = theme === 'dark' ? '#334155' : '#182230'; ectx.fillRect(8, -3.5, 10, 7);
        ectx.beginPath(); ectx.arc(0, 0, 12.5, 0, Math.PI*2); ectx.fillStyle = playerStyle.color; ectx.fill();
        ectx.strokeStyle = '#182230'; ectx.lineWidth = 2; ectx.stroke();
        drawPlayerEyes(ectx, b.dataset.eye, 12.5 / 19);
        ectx.restore();
      }
    });
    renderStylePreview();
    renderWpnUi();
  };
  COLOR_PRESETS.forEach(hex => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'swatch'; b.dataset.color = hex; b.style.background = hex; b.setAttribute('aria-label', hex);
    b.onclick = () => { playerStyle.color = hex; syncStyleUi(); };
    styleSwatches.appendChild(b);
  });
  EYE_STYLES.forEach(([id, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'eye-btn'; b.dataset.eye = id;
    const ec = document.createElement('canvas'); ec.width = 40; ec.height = 40; ec.style.width = '36px'; ec.style.height = '36px';
    const spn = document.createElement('span'); spn.textContent = lbl;
    b.appendChild(ec); b.appendChild(spn);
    b.onclick = () => { playerStyle.eyeStyle = id; syncStyleUi(); };
    styleEyeGrid.appendChild(b);
  });
  styleColorPicker.oninput = (e) => { if (HEX_RE.test(e.target.value)) { playerStyle.color = e.target.value.toUpperCase(); syncStyleUi(); } };
  document.getElementById('styleResetBtn').onclick = () => { playerStyle = { color: '#2563EB', eyeStyle: 'classic' }; syncStyleUi(); };
  const ACH_KEY = 'circle_vs_cubes_achievements_v1';
  const ACH_TIER_LBL = ['Не начато','Бронза','Серебро','Золото','Платина'];
  const ACH_TIER_COL = ['#64748B','#B45309','#64748B','#D97706','#2563EB'];
  const ACH_TIERED = [
    { id:'kills', t:'Истребитель кубов', d:'Уничтожено врагов за все игры', u:'врагов', th:[25,100,350,1000], ci:[10,20,35,50], col:'#E14D43' },
    { id:'medkitHeal', t:'Полевой санитар', d:'Восстановлено HP аптечками за все игры', u:'HP', th:[100,350,1000,2500], ci:[10,20,30,45], col:'#10B981' },
    { id:'buffsCollected', t:'Охотник за плюшками', d:'Собрано баффов за все игры', u:'баффов', th:[10,30,80,200], ci:[10,15,25,40], col:'#2563EB' },
    { id:'debuffsCollected', t:'Магнит для проблем', d:'Собрано дебаффов за все игры', u:'дебаффов', th:[10,25,60,150], ci:[10,15,25,40], col:'#9333EA' },
    { id:'dashKills', t:'Тараном по геометрии', d:'Убийств рывком за все игры', u:'убийств', th:[5,20,50,150], ci:[15,25,35,50], col:'#0D9488' }
  ];
  const ACH_ONE = [
    { id:'destroyBase', t:'Штурмовик', d:'Уничтожить базу врага в режиме «Атака базы»', ci:30, col:'#DC2626' },
    { id:'absurdDeath', t:'Да как так то!', d:'Собрать 3+ дебаффа разом и погибнуть от огня', ci:45, col:'#EA580C' },
    { id:'bigDaddy', t:'Большой папочка', d:'Добить огромный куб рывком', ci:50, col:'#E11D48' },
    { id:'matryoshkaDash', t:'Сюрприз внутри!', d:'Добить матрёшку рывком прямо в лоб', ci:20, col:'#16A34A' },
    { id:'bombDeath', t:'Сапёр-любитель', d:'Погибнуть от взрыва бомбы', ci:10, col:'#F97316' },
    { id:'fastDeath', t:'Спидран по ошибкам', d:'Проиграть быстрее чем за 12 секунд', ci:10, col:'#BE123C' },
    { id:'combo15', t:'Свинцовый бухгалтер', d:'Набить комбо ×15 за один забег', ci:25, col:'#D97706' },
    { id:'untouchedHouse', t:'Не царапнули!', d:'Дойти до 3-й волны в «Защите базы» с целым домом', ci:40, col:'#2563EB' },
    { id:'clutchKill', t:'Ну почти не больно', d:'Уничтожить врага, имея 10 HP или меньше', ci:15, col:'#DB2777' },
    { id:'moleMode', t:'Режим крота', d:'Уничтожить 3 врагов за время одной «Тьмы»', ci:30, col:'#475569' }
  ];
  const achState = { stats: { kills:0, medkitHeal:0, buffsCollected:0, debuffsCollected:0, dashKills:0 }, unlocked: {} };
  try {
    const rawAch = JSON.parse(localStorage.getItem(ACH_KEY) || '{}');
    if (rawAch && rawAch.stats) ACH_TIERED.forEach(a => { if (Number.isFinite(rawAch.stats[a.id]) && rawAch.stats[a.id] > 0) achState.stats[a.id] = Math.floor(rawAch.stats[a.id]); });
    if (rawAch && rawAch.unlocked) ACH_ONE.forEach(a => { if (Number.isFinite(rawAch.unlocked[a.id]) && rawAch.unlocked[a.id] > 0) achState.unlocked[a.id] = rawAch.unlocked[a.id]; });
  } catch {}
  const getAchTier = (v, th) => { let lvl = 0; for (let i=0;i<th.length;i++) if (v >= th[i]) lvl = i+1; else break; return lvl; };
  const getAchSummary = () => {
    let done = 0, total = ACH_ONE.length, earnedCi = 0, totalCi = 0;
    ACH_TIERED.forEach(a => {
      total += a.th.length;
      const lvl = getAchTier(achState.stats[a.id]||0, a.th);
      done += lvl;
      for (let i=0;i<a.ci.length;i++) { totalCi += a.ci[i]; if (i < lvl) earnedCi += a.ci[i]; }
    });
    ACH_ONE.forEach(a => { totalCi += a.ci; if (achState.unlocked[a.id]) { done++; earnedCi += a.ci; } });
    return { done, total, earnedCi, totalCi };
  };
  const syncBestLine = () => {
    const avail = getAvailCi();
    bestLine.textContent = (best > 0 ? 'Лучший счёт: ' + best + ' · ' : '') + avail + ' Ci';
    if (charCiVal) charCiVal.textContent = avail + ' Ci';
  };
  const saveAch = () => { try { localStorage.setItem(ACH_KEY, JSON.stringify(achState)); } catch {} };
  const achToastsEl = document.getElementById('achToasts');
  const showAchToast = (tag, title, sub, col, pointsCi) => {
    const d = document.createElement('div'); d.className = 'ach-toast'; d.style.borderColor = col;
    const hdr = document.createElement('div'); hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px';
    const t1 = document.createElement('div'); t1.style.cssText = 'font-size:10px;font-weight:800;text-transform:uppercase;color:'+col; t1.textContent = tag;
    hdr.appendChild(t1);
    if (typeof pointsCi === 'number' && pointsCi > 0) {
      const ci = document.createElement('span'); ci.className = 'ach-ci on'; ci.textContent = '+' + pointsCi + ' Ci';
      hdr.appendChild(ci);
    }
    const t2 = document.createElement('div'); t2.style.cssText = 'font-size:13px;font-weight:800;color:var(--ink)'; t2.textContent = title;
    const t3 = document.createElement('div'); t3.style.cssText = 'font-size:11px;font-weight:600;color:var(--soft)'; t3.textContent = sub;
    d.appendChild(hdr); d.appendChild(t2); d.appendChild(t3); achToastsEl.appendChild(d);
    while (achToastsEl.children.length > 3) achToastsEl.removeChild(achToastsEl.firstChild);
    setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 3800);
  };
  const achSummaryEl = document.getElementById('achSummary'), achTotalBar = document.getElementById('achTotalBar');
  const achCiBadge = document.getElementById('achCiBadge'), achListEl = document.getElementById('achList');
  const renderAchUi = () => {
    const { done, total, earnedCi, totalCi } = getAchSummary();
    const pct = Math.round((done / Math.max(1, total)) * 100);
    if (achCiBadge) achCiBadge.textContent = earnedCi + ' / ' + totalCi + ' Ci';
    if (achSummaryEl) achSummaryEl.textContent = 'Открыто ' + done + ' из ' + total + ' (' + pct + '%)';
    if (achTotalBar) achTotalBar.style.width = pct + '%';
    syncBestLine();
    if (!achListEl) return;
    let html = '<div class="lbl">НАКОПИТЕЛЬНЫЕ (С ГРАДАЦИЯМИ)</div>';
    ACH_TIERED.forEach(a => {
      const v = achState.stats[a.id] || 0, lvl = getAchTier(v, a.th), prev = lvl > 0 ? a.th[lvl-1] : 0;
      const next = lvl >= a.th.length ? null : a.th[lvl];
      const barPct = next === null ? 100 : Math.max(0, Math.min(100, Math.round(((v-prev)/Math.max(1,next-prev))*100)));
      const pips = a.th.map((t, i) => '<span class="ach-pip'+(i<lvl?' on':'')+'">'+t+' · '+a.ci[i]+' Ci</span>').join('');
      html += '<div class="ach-card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:13px">'+a.t+'</b><span class="mono" style="font-size:11px;color:'+ACH_TIER_COL[lvl]+'">'+ACH_TIER_LBL[lvl]+'</span></div><div style="font-size:11px;color:var(--soft);margin:2px 0 6px">'+a.d+'</div><div style="display:flex;align-items:center;gap:8px"><div class="ach-bar"><div style="width:'+barPct+'%;background:'+(lvl>0?a.col:'#64748B')+'"></div></div><span class="mono" style="font-size:11px">'+v+' / '+(next===null?a.th[3]:next)+'</span></div><div class="ach-pips">'+pips+'</div></div>';
    });
    html += '<div class="lbl" style="margin-top:6px">ОСОБЫЕ (ЕДИНОРАЗОВЫЕ)</div><div class="ach-grid">';
    ACH_ONE.forEach(a => {
      const on = Boolean(achState.unlocked[a.id]);
      html += '<div class="ach-one'+(on?' on':'')+'"><div style="display:flex;justify-content:space-between;gap:6px;align-items:center"><b style="font-size:12px">'+a.t+'</b><span class="ach-ci'+(on?' on':'')+'">'+a.ci+' Ci</span></div><div style="font-size:11px;color:var(--soft);margin-top:2px">'+a.d+'</div></div>';
    });
    html += '</div>';
    achListEl.innerHTML = html;
  };
  const addAchStat = (id, amt) => {
    if (adminTainted) return;
    const def = ACH_TIERED.find(a => a.id === id); if (!def || amt <= 0) return;
    const before = achState.stats[id] || 0, after = before + Math.floor(amt);
    achState.stats[id] = after; saveAch();
    const bl = getAchTier(before, def.th), al = getAchTier(after, def.th);
    if (al > bl) {
      let gainedCi = 0; for (let i=bl;i<al;i++) gainedCi += def.ci[i];
      showAchToast(ACH_TIER_LBL[al], def.t, def.th[al-1] + ' ' + def.u, ACH_TIER_COL[al], gainedCi);
    }
    renderAchUi();
  };
  const unlockAch = (id) => {
    if (adminTainted) return;
    const def = ACH_ONE.find(a => a.id === id); if (!def || achState.unlocked[id]) return;
    achState.unlocked[id] = Date.now(); saveAch();
    showAchToast('Достижение', def.t, def.d, def.col, def.ci);
    renderAchUi();
  };
  const recordKillAch = (enemy, fromDash) => {
    addAchStat('kills', 1);
    if (fromDash) {
      addAchStat('dashKills', 1);
      if (enemy.kind === 'juggernaut') unlockAch('bigDaddy');
      else if (enemy.kind === 'matryoshka') unlockAch('matryoshkaDash');
    }
    if (p.hp > 0 && p.hp <= 10) unlockAch('clutchKill');
    if (hasDebuff('darkness')) { darkKillStreak++; if (darkKillStreak >= 3) unlockAch('moleMode'); }
    if (combo >= 15) unlockAch('combo15');
    if (hasBuff('vampirism') && p.hp > 0 && p.hp < p.maxHp) {
      const healed = Math.min(4, p.maxHp - p.hp);
      p.hp += healed;
      texts.push({x:p.x,y:p.y-28,t:'+'+healed+' HP',l:0.6,col:'#DB2777'});
      burst(p.x,p.y,'#DB2777',4,90);
    }
  };
  const triggerLightningChain = () => {
    if (!hasBuff('lightning')) return;
    p.hp = Math.max(0, p.hp - LIGHTNING_DMG); dmgTaken += LIGHTNING_DMG;
    texts.push({x:p.x,y:p.y-42,t:'⚡ −'+LIGHTNING_DMG,l:0.75,col:'#CA8A04'});
    burst(p.x,p.y,'#38BDF8',10,210);
    const struck = new Set();
    let cx = p.x, cy = p.y;
    for (let st = 0; st < LIGHTNING_COUNT; st++) {
      let hitTarget = null, bestD = LIGHTNING_RANGE;
      for (let idx = 0; idx < enemies.length; idx++) {
        const cand = enemies[idx];
        if (!cand || struck.has(cand.id)) continue;
        const dd = Math.hypot(cand.x - cx, cand.y - cy);
        if (dd <= bestD) { bestD = dd; hitTarget = cand; }
      }
      if (!hitTarget) break;
      struck.add(hitTarget.id);
      lightningArcs.push({ x1: cx, y1: cy, x2: hitTarget.x, y2: hitTarget.y, l: 0.28, ml: 0.28, seed: Math.random() * 1000 });
      hitTarget.hp -= LIGHTNING_DMG; hitTarget.hit = 0.14;
      burst(hitTarget.x, hitTarget.y, '#FACC15', 6, 170);
      texts.push({x:hitTarget.x,y:hitTarget.y-hitTarget.s/2-8,t:'⚡ −'+LIGHTNING_DMG,l:0.65,col:'#CA8A04'});
      const jdx = hitTarget.x - cx, jdy = hitTarget.y - cy;
      cx = hitTarget.x; cy = hitTarget.y;
      if (hitTarget.hp <= 0) {
        const bi = enemies.indexOf(hitTarget);
        if (bi !== -1) {
          kills++; combo++; if (combo > maxCombo) maxCombo = combo; comboT = 2.6;
          recordKillAch(hitTarget, false);
          healHouse(false);
          const dsL = getDs();
          const mult = Math.min(5,1+Math.floor((combo-1)/3)), pts = Math.max(1, Math.round(hitTarget.pts * mult * dsL.score));
          score += pts; recordBest();
          burst(hitTarget.x,hitTarget.y,hitTarget.col,10,220);
          texts.push({x:hitTarget.x,y:hitTarget.y-12,t:'+'+pts,l:0.7,col:mult>1?'#2563EB':'DEFAULT'});
          enemies.splice(bi, 1);
          splitMatryoshka(hitTarget, jdx, jdy);
          const nw = Math.floor(kills/10)+1;
          if (nw > wave) { wave = nw; openUpgrades(); }
        }
      }
    }
    logGame('info', 'Молния: −' + LIGHTNING_DMG + ' себе, цепочка по ' + struck.size + ' враг(ам)');
  };
  document.getElementById('styleBtnTitle').onclick = () => { syncStyleUi(); styleModal.classList.remove('hidden'); };
  document.getElementById('styleCloseBtn').onclick = () => styleModal.classList.add('hidden');
  styleModal.onclick = (e) => { if (e.target === styleModal) styleModal.classList.add('hidden'); };
  document.getElementById('achBtnTitle').onclick = () => { renderAchUi(); achModal.classList.remove('hidden'); };
  document.getElementById('achCloseBtn').onclick = () => achModal.classList.add('hidden');
  achModal.onclick = (e) => { if (e.target === achModal) achModal.classList.add('hidden'); };
  syncStyleUi();
  renderAchUi();

  const setDifficulty = (id) => {
    if (!DIFF_SPECS[id]) return;
    difficulty = id;
    diffGroup.querySelectorAll('.diff-btn').forEach(btn => {
      const active = btn.dataset.difficulty === id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    goDiffGroup.querySelectorAll('.diff-btn').forEach(btn => {
      const active = btn.dataset.difficulty === id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (phase === 'gameover') {
      modalBtn.textContent = 'Сыграть снова · ' + (gameMode === 'defense' ? 'Дом · ' : '') + DIFF_SPECS[id].label;
    }
    const isC = id === 'custom';
    customPanel.classList.toggle('hidden', !isC);
    titleEl.style.paddingBottom = isC ? '42px' : '140px';
    titleH1.style.fontSize = isC ? '34px' : '48px';
  };
  diffGroup.querySelectorAll('.diff-btn').forEach(btn => {
    btn.onclick = () => setDifficulty(btn.dataset.difficulty);
  });

  const openUpgrades = () => {
    if (p.hp <= 0) return;
    const w = getWpn(wpnState.equipped);
    const pool = Object.keys(UPG_SPECS).filter(k => {
      if (p.up[k] >= getWpnUpgMax(w, k)) return false;
      if (k === 'vitality' && p.maxHp >= MAX_HP_CAP) return false;
      return true;
    });
    if (!pool.length) return;
    upgChoices = [];
    for (let i=0;i<Math.min(3,pool.length);i++) {
      upgChoices.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    }
    upgTitle.textContent = 'Волна ' + wave + ' · Улучши пушку';
    upgGrid.innerHTML = upgChoices.map((id, idx) => {
      const s = UPG_SPECS[id];
      let desc = s.d;
      if (id === 'magazine') {
        const mb = getWpnMagBonus(w);
        if (w.isFlame) desc = '+' + mb + ' заряда топлива';
        else if (w.id === 'grenade') desc = '+' + mb + ' граната в барабане';
        else if (mb !== 4 && w.id !== 'pistol') desc = '+' + mb + ' патронов';
      } else if (id === 'multishot' && w.msMax !== undefined) {
        desc = w.isFlame ? '+1 поток огня' : '+1 снаряд в залпе';
      }
      return '<button class="card upg-card" data-id="'+id+'">'
        + '<div class="mono" style="font-size:11px;color:var(--soft)">['+(idx+1)+'] · Ур. '+p.up[id]+' → '+(p.up[id]+1)+'</div>'
        + '<div style="font-size:19px;font-weight:800;margin-top:10px">'+s.t+'</div>'
        + '<div style="font-size:14px;font-weight:700;margin-top:6px;color:'+s.col+'">'+desc+'</div>'
        + '</button>';
    }).join('');
    upgGrid.querySelectorAll('button').forEach(btn => { btn.onclick = () => pickUpgrade(btn.dataset.id); });
    keys.clear(); mouseDown = false;
    phase = 'upgrade';
    upgEl.classList.remove('hidden');
  };

  const pickUpgrade = (id) => {
    if (phase !== 'upgrade') return;
    unlockAudio();
    const w = getWpn(wpnState.equipped);
    const maxLvl = getWpnUpgMax(w, id);
    if (p.up[id] >= maxLvl) return;
    p.up[id]++;
    if (id==='damage') p.dmg += w.dmg;
    else if (id==='fireRate') p.fireInt = Math.max(0.045, p.fireInt * 0.82);
    else if (id==='multishot') p.multi++;
    else if (id==='magazine') { p.maxAmmo += getWpnMagBonus(w); p.ammo = p.maxAmmo; p.rel = false; }
    else if (id==='reload') p.relDur = Math.max(0.38, p.relDur * 0.8);
    else if (id==='pierce') p.pierce++;
    else if (id==='vitality') { p.maxHp = Math.min(MAX_HP_CAP, p.maxHp + 25); p.hp = p.maxHp; }
    else if (id==='crit') { p.crit = Math.min(CRIT_MAX, Number((CRIT_BASE + p.up.crit * CRIT_STEP).toFixed(4))); }
    p.inv = Math.max(p.inv, 0.5);
    texts.push({x:p.x,y:p.y-28,t:UPG_SPECS[id].t+'!',l:0.9,col:UPG_SPECS[id].col});
    beep(523, 987, 0.18, 0.12, 'sine');
    upgEl.classList.add('hidden');
    phase = 'playing';
    syncHud();
  };

  const start = () => {
    unlockAudio();
    phase = 'playing';
    const ds = getDs();
    score = 0; kills = 0; wave = 1; combo = 0; maxCombo = 0; comboT = 0;
    runTime = 0; shotsFired = 0; shotsHit = 0; dmgTaken = 0; respawnT = 0;
    spawnT = 0.7 * ds.spawn; juggT = 15; trapT = Math.min(4, ds.trapInt * 0.7); buffT = 6.8; shake = 0;
    const startHouseHp = Math.round(ds.houseHp || HOUSE_MAX_HP);
    house = gameMode === 'defense' ? { x: W/2, y: H/2, w: HOUSE_W, h: HOUSE_H, hp: startHouseHp, maxHp: startHouseHp, hit: 0, ang: -Math.PI/2, cd: 0.45, recoil: 0, flash: 0, hasTurret: ds.houseTurret !== false, attackerOrder: [] } : null;
    if (gameMode === 'attack') {
      const eHp = difficulty === 'custom' ? Math.round(custom.ebaseHp || 1500) : EB_HP[difficulty];
      const eSpawnInt = getEbSpawnInt(difficulty, custom.spawn);
      const leftHp = Math.floor(eHp / 2), rightHp = eHp - leftHp;
      const makeEb = (side, hp) => {
        const ep = ebPos(side);
        const ang0 = side === 'left' ? 0 : Math.PI;
        return {
          side, x: ep.x, y: ep.y, w: EB_W, h: EB_H, hp, maxHp: hp, hit: 0, spawnT: eSpawnInt, spawnInt: eSpawnInt, spawnIdx: 0, range: EB_RANGE,
          turrets: [
            { oy: -EB_H*0.3, ang: ang0, cd: 0.45, recoil: 0, flash: 0, inR: false },
            { oy: EB_H*0.3, ang: ang0, cd: 0.75, recoil: 0, flash: 0, inR: false },
          ]
        };
      };
      enemyBases = [makeEb('left', leftHp), makeEb('right', rightHp)];
    } else {
      enemyBases = [];
    }
    p = freshPlayer();
    if (house) { p.y = Math.min(H - 56, house.y + HOUSE_H/2 + p.r + 26); }
    else if (enemyBases.length > 0) { p.x = W / 2; p.y = H / 2; }
    darkKillStreak = 0;
    bullets = []; enemies = []; traps = []; buffPickups = []; debuffs = []; buffs = []; parts = []; rings = []; pickups = []; texts = []; lightningArcs = [];
    gameLogs = [];
    adminTainted = hasActiveAdminOverrides();
    logGame(adminTainted ? 'warn' : 'info', 'Старт: режим=' + gameMode + ', сложность=' + difficulty + ', HP=' + p.maxHp + (adminTainted ? ' [ADMIN ON — очки/достижения отключены]' : ''));
    saveLogs();
    titleEl.classList.add('hidden'); modal.classList.add('hidden'); upgEl.classList.add('hidden'); hud.classList.remove('hidden');
    syncHud();
  };

  const openGameOver = (victory = false) => {
    phase = 'gameover';
    const ds = getDs();
    const acc = shotsFired > 0 ? Math.min(100, Math.round((shotsHit / shotsFired) * 100)) : 0;
    const mins = Math.floor(Math.max(0, runTime) / 60);
    const secs = String(Math.floor(Math.max(0, runTime) % 60)).padStart(2, '0');
    modalTitle.textContent = victory ? 'Победа!' : (gameMode === 'defense' ? 'Дом разрушен' : 'Конец игры');
    modalTitle.style.color = victory ? '#10B981' : 'var(--ink)';
    modalStats.classList.add('hidden');
    goStatsWrap.classList.remove('hidden');
    document.getElementById('pauseVthemeBar').classList.add('hidden');
    document.getElementById('pauseConsoleFooter').classList.add('hidden');
    document.getElementById('pauseConsoleSlot').classList.add('hidden');
    document.getElementById('pauseBackBtn').classList.add('hidden');
    document.getElementById('modalCard').style.maxWidth = '480px';
    document.getElementById('goTaintedNotice').classList.toggle('hidden', !adminTainted);
    modalMenuBtn.classList.remove('hidden');
    document.getElementById('goScore').textContent = String(score);
    document.getElementById('goBest').textContent = String(best);
    document.getElementById('goWave').textContent = String(wave);
    document.getElementById('goKills').textContent = String(kills);
    document.getElementById('goTime').textContent = mins + ':' + secs;
    document.getElementById('goAcc').textContent = acc + '% (' + shotsHit + '/' + shotsFired + ')';
    document.getElementById('goCombo').textContent = '×' + maxCombo;
    document.getElementById('goDmg').textContent = String(Math.round(dmgTaken));
    const gm = document.getElementById('goMode');
    gm.textContent = ds.label + (gameMode === 'defense' ? ' · База' : (gameMode === 'attack' ? ' · Атака' : ''));
    gm.style.color = difficulty === 'impossible' ? '#E11D48' : (difficulty === 'custom' ? '#8B5CF6' : 'var(--ink)');
    const playedAt = Date.now();
    const runId = playedAt + '-' + score + '-' + kills + '-' + Math.floor(Math.random()*100000);
    if (!adminTainted) {
      recentGames = [{ id: runId, score, wave, kills, elapsedTime: runTime, accuracy: acc, difficulty, mode: gameMode, playedAt }, ...recentGames]
        .sort((a,b) => (b.playedAt||0) - (a.playedAt||0))
        .slice(0, MAX_RECENT);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(recentGames)); } catch {}
    }
    const grb = document.getElementById('goRecentBox');
    grb.classList.remove('hidden');
    renderRecentTable(document.getElementById('goRecentWrap'), adminTainted ? null : runId);
    if (victory) unlockAch('destroyBase');
    else if (runTime > 0 && runTime < 12) unlockAch('fastDeath');
    modalBtn.textContent = 'Сыграть снова · ' + (gameMode === 'defense' ? 'База · ' : (gameMode === 'attack' ? 'Атака · ' : '')) + ds.label;
    logGame(victory ? 'info' : 'warn', 'Конец игры (' + (victory ? 'победа' : 'поражение') + '): очки=' + score + ', волна=' + wave + ', убийств=' + kills);
    saveLogs();
    modal.classList.remove('hidden');
  };

  const handlePlayerDeath = () => {
    if (gameMode === 'defense' && house && house.hp > 0) {
      respawnT = RESPAWN_TIME;
      p.hp = 0; p.vx = 0; p.vy = 0; p.dashT = 0; p.rel = false;
      debuffs = []; buffs = [];
      burst(p.x, p.y, '#2563EB', 16, 260);
      texts.push({x:p.x,y:p.y-20,t:'Возрождение...',l:1.1,col:'#E14D43'});
      beep(240, 75, 0.35, 0.16, 'sawtooth');
      return;
    }
    openGameOver();
  };

  const damageHouse = (rawDmg, attackerId) => {
    if (!house || phase !== 'playing' || house.hp <= 0) return;
    if (attackerId !== undefined && !house.attackerOrder.includes(attackerId)) house.attackerOrder.push(attackerId);
    const dmg = Math.max(1, Math.round(rawDmg));
    house.hp = Math.max(0, house.hp - dmg);
    house.hit = 0.18;
    shake = Math.min(1, shake + 0.38);
    texts.push({x:house.x+(Math.random()-0.5)*16,y:house.y-house.h/2-12,t:'−'+dmg,l:0.75,col:'#E14D43'});
    burst(house.x, house.y, '#E14D43', 8, 170);
    beep(160, 62, 0.18, 0.14, 'sawtooth');
    if (house.hp <= 0) {
      burst(house.x, house.y, '#2563EB', 22, 320);
      burst(house.x, house.y, '#F97316', 18, 280);
      rings.push({x:house.x,y:house.y,r:24,col:'#E14D43',l:0.45,ml:0.45});
      openGameOver();
    }
  };

  const healHouse = (fromDash) => {
    if (gameMode !== 'defense' || !house || house.hp <= 0 || house.hp >= house.maxHp) return;
    const raw = (difficulty === 'easy' || difficulty === 'normal')
      ? HOUSE_HEAL_KILL
      : (difficulty === 'hard' && fromDash ? HOUSE_HEAL_DASH_KILL : 0);
    if (raw <= 0) return;
    const healed = Math.min(house.maxHp - house.hp, raw);
    if (healed <= 0) return;
    house.hp += healed;
    texts.push({x:house.x+(Math.random()-0.5)*16,y:house.y-house.h/2-12,t:'+'+healed+' HP',l:0.75,col:'#10B981'});
  };

  const togglePause = () => {
    if (phase === 'playing') {
      phase = 'paused';
      modalTitle.textContent = 'Пауза';
      modalTitle.style.color = 'var(--ink)';
      modalStats.classList.remove('hidden');
      goStatsWrap.classList.add('hidden');
      document.getElementById('goTaintedNotice').classList.add('hidden');
      document.getElementById('pauseVthemeBar').classList.remove('hidden');
      document.getElementById('pauseConsoleFooter').classList.remove('hidden');
      document.getElementById('pauseConsoleSlot').classList.add('hidden');
      document.getElementById('pauseBackBtn').classList.add('hidden');
      document.getElementById('modalCard').style.maxWidth = '480px';
      modalMenuBtn.classList.remove('hidden');
      modalStats.textContent = 'Счёт: ' + score + ' · Волна: ' + wave + ' · ' + DIFF_SPECS[difficulty].label + (gameMode === 'defense' ? ' · Защита базы' : (gameMode === 'attack' ? ' · Атака базы' : ''));
      modalBtn.textContent = 'Продолжить';
      modal.classList.remove('hidden');
    } else if (phase === 'paused') {
      phase = 'playing';
      document.getElementById('pauseConsoleSlot').classList.add('hidden');
      document.getElementById('pauseBackBtn').classList.add('hidden');
      document.getElementById('modalCard').style.maxWidth = '480px';
      modal.classList.add('hidden');
    }
  };

  const startReload = () => {
    if (!p.rel && p.ammo < p.maxAmmo) { p.rel = true; p.relT = p.relDur * (hasDebuff('jammed') ? 1.6 : 1); beep(340, 220, 0.08, 0.08); }
  };

  document.getElementById('playBtn').onclick = start;
  document.getElementById('pauseBtn').onclick = togglePause;
  const ratingModal = document.getElementById('ratingModal');
  document.getElementById('ratingBtnTitle').onclick = () => {
    renderRecentTable(document.getElementById('titleRecentWrap'), null);
    ratingModal.classList.remove('hidden');
  };
  document.getElementById('ratingCloseBtn').onclick = () => ratingModal.classList.add('hidden');
  ratingModal.onclick = (e) => { if (e.target === ratingModal) ratingModal.classList.add('hidden'); };

  const GUIDE_DATA = {
    enemies: [
      { n:'Обычный куб', b:'HP 2 · Волна 1+', d:'Базовый противник, идёт напрямик к игроку или дому.', c:'#E14D43', s:'#182230' },
      { n:'Рывковый куб', b:'HP 2 · Волна 2+', d:'Заходит с фланга, замирает перед телеграфом и делает быстрый рывок.', c:'#0D9488', s:'#182230' },
      { n:'Большой куб', b:'HP 5 · Волна 2+', d:'Медленный, но живучий и наносит повышенный урон.', c:'#D97706', s:'#182230' },
      { n:'Куб-матрёшка', b:'HP 4 · Волна 2+', d:'После смерти разрывается на 2 маленьких и шустрых мини-куба.', c:'#16A34A', s:'#182230', i:'#84CC16' },
      { n:'Мини-матрёшка', b:'HP 1 · Из матрёшки', d:'Очень быстрый и хрупкий осколок матрёшки; больше не делится.', c:'#84CC16', s:'#182230' },
      { n:'Куб-турель', b:'HP 3 · Волна 2+', d:'Останавливается и стреляет крупным быстрым снарядом (своих не ранит).', c:'#831843', s:'#DB2777', i:'#F472B6' },
      { n:'Кубик-бомба', b:'HP 2 · Волна 2+', d:'Взрывается при контакте или с шансом от пули, задевая всех вокруг.', c:'#1F2937', s:'#F97316', i:'#EF4444' },
      { n:'Огромный куб', b:'HP 25 · Невозможно, волна 3+', d:'Бронированный гигант (в 5 раз прочнее большого куба), раз в 15 сек.', c:'#334155', s:'#E11D48', i:'#E11D48' },
    ],
    buffs: [
      { n:'Урон +2', b:'8с', d:'Увеличивает урон каждой пули на +2.', c:'#2563EB' },
      { n:'Большие пули', b:'8с', d:'Увеличивает все снаряды (слабее при высоком мультивыстреле).', c:'#059669' },
      { n:'Замедление врагов', b:'7с', d:'Замедляет всех врагов на 40%.', c:'#0EA5E9' },
      { n:'Снижение урона', b:'8с', d:'Снижает получаемый игроком урон на 45%.', c:'#6366F1' },
      { n:'Ускорение стрельбы', b:'7с', d:'Ускоряет темп стрельбы игрока и турели дома.', c:'#F59E0B' },
      { n:'Огненные снаряды', b:'8с', d:'Поджигает врагов на 3 сек (по 1 урону каждые 0,5 сек).', c:'#EF4444' },
      { n:'Молния', b:'5с', d:'При получении урона бьёт игрока и до 3 соседних врагов (дистанция 3 куба) током на 10 HP.', c:'#CA8A04' },
      { n:'Танк', b:'8с', d:'Снижает скорость игрока на 35%, но повышает урон на ×1,5.', c:'#4D7C0F' },
      { n:'Вампиризм', b:'7с', d:'Каждое убийство врага лечит игрока на +4 HP.', c:'#DB2777' },
      { n:'Взрывчатый снаряд · Редкий', b:'7с', d:'Снаряды взрываются по площади диаметром в 2 куба.', c:'#EA580C' },
    ],
    debuffs: [
      { n:'Медленная стрельба', b:'6с', d:'Снижает темп стрельбы игрока на 40% (на турель дома не влияет).', c:'#D97706' },
      { n:'Уязвимость', b:'6с', d:'Входящий урон по игроку увеличивается на 50%.', c:'#BE123C' },
      { n:'Вязкий пол', b:'5с', d:'Снижает скорость передвижения игрока на 30%.', c:'#0F766E' },
      { n:'Обратное управление', b:'5с', d:'Инвертирует управление движением (WASD / стрелки).', c:'#9333EA' },
      { n:'Тьма', b:'6с', d:'Видимость ограничивается небольшим радиусом вокруг игрока.', c:'#475569' },
      { n:'Огонь', b:'10с', d:'Наносит игроку 1 урона каждые 0,5 сек (дом не горит).', c:'#DC2626' },
      { n:'Осечка', b:'5с', d:'Перезарядка медленнее на 60%, а разброс пуль шире.', c:'#92400E' },
      { n:'Гололёд', b:'6с', d:'Низкое трение: персонажа заносит при движении, как на льду.', c:'#0369A1' },
      { n:'Раздвоение · Редкий', b:'7.5с', d:'У врагов появляются полупрозрачные неопасные двойники.', c:'#0891B2' },
    ],
  };
  const guideModal = document.getElementById('guideModal'), guideContent = document.getElementById('guideContent');
  const renderGuide = (tab) => {
    document.querySelectorAll('#guideTabs .diff-btn').forEach(b => b.classList.toggle('active', b.dataset.gtab === tab));
    const note = tab === 'buffs' ? '<p class="g-note">Боевые баффы действуют и на турель дома.</p>' : (tab === 'debuffs' ? '<p class="g-note">Рывок позволяет проскакивать сквозь ловушки. Дебаффы действуют только на игрока.</p>' : '');
    guideContent.innerHTML = note + GUIDE_DATA[tab].map(it => {
      const ico = tab === 'enemies'
        ? '<svg width="26" height="26" viewBox="0 0 28 28" style="flex-shrink:0"><rect x="3" y="3" width="22" height="22" rx="4" fill="'+it.c+'" stroke="'+it.s+'" stroke-width="2.4"/>'+(it.i?'<rect x="9" y="9" width="10" height="10" rx="2" fill="'+it.i+'" stroke="rgba(24,34,48,.55)" stroke-width="1.2"/>':'')+'</svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" style="flex-shrink:0"><circle cx="12" cy="12" r="9" fill="none" stroke="'+it.c+'" stroke-width="2.4"'+(tab==='debuffs'?' stroke-dasharray="4 2.5"':'')+'/><circle cx="12" cy="12" r="3" fill="'+it.c+'"/></svg>';
      return '<div class="g-item">'+ico+'<div style="flex:1;min-width:0"><div class="g-hdr"><b>'+it.n+'</b><span class="g-badge">'+it.b+'</span></div><p>'+it.d+'</p></div></div>';
    }).join('');
  };
  document.getElementById('guideBtnTitle').onclick = () => {
    document.getElementById('adminConsoleWrap').classList.add('hidden');
    document.getElementById('guideTabs').classList.remove('hidden');
    guideContent.classList.remove('hidden');
    document.getElementById('guideBackBtn').classList.add('hidden');
    document.getElementById('guideTitleText').textContent = 'Справка по игре';
    renderGuide('enemies');
    guideModal.classList.remove('hidden');
  };
  document.getElementById('guideCloseBtn').onclick = () => guideModal.classList.add('hidden');
  guideModal.onclick = (e) => { if (e.target === guideModal) guideModal.classList.add('hidden'); };
  document.querySelectorAll('#guideTabs .diff-btn').forEach(b => { b.onclick = () => renderGuide(b.dataset.gtab); });
  let adminUnlocked = false;
  let adminHost = 'guide';
  const adminWrap = document.getElementById('adminConsoleWrap');
  const adminLoginForm = document.getElementById('adminLoginForm');
  const adminPanel = document.getElementById('adminPanel');
  const adminWarnBox = document.getElementById('adminWarnBox');
  const adminLogsPre = document.getElementById('adminLogsPre');
  const adminFieldsGrid = document.getElementById('adminFieldsGrid');
  const adminBuffSel = document.getElementById('adminBuffSel');
  const adminDebuffSel = document.getElementById('adminDebuffSel');
  const adminCubeSel = document.getElementById('adminCubeSel');
  const adminSpawnNotice = document.getElementById('adminSpawnNotice');
  const guideConsoleParent = adminWrap.parentElement;
  const pauseConsoleSlot = document.getElementById('pauseConsoleSlot');
  const flashAdminNotice = (msg) => {
    adminSpawnNotice.textContent = msg;
    setTimeout(() => { if (adminSpawnNotice.textContent === msg) adminSpawnNotice.textContent = ''; }, 2000);
  };
  Object.keys(BUFF_SPECS).forEach(k => {
    const opt = document.createElement('option'); opt.value = k; opt.textContent = BUFF_SPECS[k].short;
    adminBuffSel.appendChild(opt);
  });
  adminBuffSel.value = 'vampirism';
  Object.keys(TRAP_SPECS).forEach(k => {
    const opt = document.createElement('option'); opt.value = k; opt.textContent = TRAP_SPECS[k].short;
    adminDebuffSel.appendChild(opt);
  });
  adminDebuffSel.value = 'darkness';
  [['chaser','Обычный куб'],['dasher','Рывковый куб'],['heavy','Большой куб'],['matryoshka','Куб-матрёшка'],['matryoshkaMini','Мини-матрёшка'],['turret','Куб-турель'],['bomb','Кубик-бомба'],['juggernaut','Огромный куб']].forEach(([k, lbl]) => {
    const opt = document.createElement('option'); opt.value = k; opt.textContent = lbl;
    adminCubeSel.appendChild(opt);
  });
  const refreshAdminHeader = () => {
    document.getElementById('adminEntryCounter').textContent = 'Вход ' + Math.min(adminAuth.usesSinceAuth, ADMIN_REAUTH_EVERY) + '/' + ADMIN_REAUTH_EVERY;
    document.getElementById('adminTaintBox').classList.toggle('hidden', !(adminTainted || hasActiveAdminOverrides()));
  };
  const refreshAdminWarns = () => {
    const ws = evalAdminWarns();
    if (!ws.length) { adminWarnBox.classList.add('hidden'); adminWarnBox.innerHTML = ''; return; }
    adminWarnBox.classList.remove('hidden');
    adminWarnBox.innerHTML = '<b>Внимание: игра может сломаться в сеансе!</b><br>' + ws.join('<br>');
  };
  const applyAdminLive = () => {
    if (hasActiveAdminOverrides()) markTainted();
    refreshAdminHeader();
    if (!adminOv.enabled) return;
    if (adminOv.playerMaxHp !== undefined) { p.maxHp = adminOv.playerMaxHp; p.hp = adminOv.playerMaxHp; }
    if (adminOv.playerDamage !== undefined) p.dmg = adminOv.playerDamage;
    if (adminOv.fireInterval !== undefined) p.fireInt = adminOv.fireInterval;
    if (adminOv.multishot !== undefined) p.multi = adminOv.multishot;
    if (adminOv.maxAmmo !== undefined) { p.maxAmmo = adminOv.maxAmmo; p.ammo = adminOv.maxAmmo; p.rel = false; }
    if (adminOv.reloadDuration !== undefined) p.relDur = adminOv.reloadDuration;
    if (adminOv.critChancePct !== undefined) p.crit = adminOv.critChancePct / 100;
  };
  const renderAdminLogs = () => {
    document.getElementById('adminLogsTabBtn').textContent = 'Логи (' + gameLogs.length + ')';
    adminLogsPre.textContent = gameLogs.length
      ? gameLogs.map(e => '[' + e.ts + '] [' + e.level.toUpperCase() + '] ' + e.msg).join('\\n')
      : 'Логов пока нет. Сыграйте хотя бы один раунд.';
  };
  const renderAdminFields = () => {
    refreshAdminHeader();
    document.getElementById('adminEnableChk').checked = Boolean(adminOv.enabled);
    adminFieldsGrid.innerHTML = ADMIN_FIELDS.map(([k, lbl, hint]) => {
      const val = adminOv[k] === undefined ? '' : (adminOv[k] === Infinity ? 'Infinity' : String(adminOv[k]));
      return '<label style="display:flex;flex-direction:column;gap:2px;font-size:10px;font-weight:700;padding:5px 7px;border-radius:6px;border:1px solid rgba(24,34,48,.18);background:var(--muted)">'
        + '<span>' + lbl + ' <span style="opacity:.6">(' + hint + ')</span></span>'
        + '<input data-af="' + k + '" type="text" value="' + val + '" placeholder="по умолчанию" style="padding:3px 6px;border-radius:4px;border:1px solid rgba(24,34,48,.3);background:var(--card);color:var(--ink);font-family:ui-monospace,monospace;font-size:11px">'
        + '</label>';
    }).join('');
    adminFieldsGrid.querySelectorAll('input[data-af]').forEach(inp => {
      inp.oninput = () => {
        const key = inp.dataset.af;
        if (!inp.value.trim()) { delete adminOv[key]; }
        else { const num = parseAdminNum(inp.value); if (num !== undefined) { adminOv[key] = num; adminOv.enabled = true; document.getElementById('adminEnableChk').checked = true; } }
        applyAdminLive(); refreshAdminWarns(); logGame('warn', 'Админ: ' + key + '=' + (adminOv[key] === undefined ? 'default' : String(adminOv[key]))); saveLogs();
      };
    });
    refreshAdminWarns();
  };
  let setConsoleVisible = (open, host = 'guide') => {
    adminHost = host;
    if (host === 'pause') {
      if (open) {
        adminUnlocked = consumeAdminEntry();
        pauseConsoleSlot.appendChild(adminWrap);
        pauseConsoleSlot.classList.remove('hidden');
        adminWrap.classList.remove('hidden');
        document.getElementById('pauseBackBtn').classList.remove('hidden');
        document.getElementById('pauseVthemeBar').classList.add('hidden');
        modalStats.classList.add('hidden');
        modalTitle.textContent = 'Служебная консоль';
        document.getElementById('modalCard').style.maxWidth = '580px';
        adminLoginForm.classList.toggle('hidden', adminUnlocked);
        adminPanel.classList.toggle('hidden', !adminUnlocked);
        if (adminUnlocked) { renderAdminFields(); renderAdminLogs(); }
      } else {
        adminWrap.classList.add('hidden');
        pauseConsoleSlot.classList.add('hidden');
        document.getElementById('pauseBackBtn').classList.add('hidden');
        document.getElementById('pauseVthemeBar').classList.remove('hidden');
        modalStats.classList.remove('hidden');
        modalTitle.textContent = 'Пауза';
        document.getElementById('modalCard').style.maxWidth = '480px';
      }
      return;
    }
    if (open) {
      adminUnlocked = consumeAdminEntry();
      guideConsoleParent.insertBefore(adminWrap, guideConsoleParent.lastElementChild);
    }
    adminWrap.classList.toggle('hidden', !open);
    document.getElementById('guideTabs').classList.toggle('hidden', open);
    guideContent.classList.toggle('hidden', open);
    document.getElementById('guideBackBtn').classList.toggle('hidden', !open);
    document.getElementById('guideTitleText').textContent = open ? 'Служебная консоль' : 'Справка по игре';
    if (open) {
      adminLoginForm.classList.toggle('hidden', adminUnlocked);
      adminPanel.classList.toggle('hidden', !adminUnlocked);
      if (adminUnlocked) { renderAdminFields(); renderAdminLogs(); }
    }
  };
  let mpActive = false;
  const origSetConsoleVisible = setConsoleVisible;
  setConsoleVisible = (open, host) => {
    if (mpActive && open) return;
    return origSetConsoleVisible(open, host);
  };
  document.getElementById('guideConsoleToggle').onclick = () => { if (!mpActive) setConsoleVisible(adminWrap.classList.contains('hidden') || adminHost !== 'guide', 'guide'); };
  document.getElementById('guideBackBtn').onclick = () => setConsoleVisible(false, 'guide');
  document.getElementById('pauseConsoleToggle').onclick = () => { if (!mpActive) setConsoleVisible(pauseConsoleSlot.classList.contains('hidden'), 'pause'); };
  document.getElementById('pauseBackBtn').onclick = () => setConsoleVisible(false, 'pause');
  adminLoginForm.onsubmit = (e) => {
    e.preventDefault();
    const lv = document.getElementById('adminLoginInput').value.trim();
    const pv = document.getElementById('adminPassInput').value;
    if (lv === 'admin' && pv === 'pass') {
      completeAdminAuth();
      adminUnlocked = true; document.getElementById('adminAuthErr').classList.add('hidden');
      document.getElementById('adminPassInput').value = '';
      adminLoginForm.classList.add('hidden'); adminPanel.classList.remove('hidden');
      renderAdminFields(); renderAdminLogs();
    } else {
      document.getElementById('adminAuthErr').classList.remove('hidden');
    }
  };
  document.getElementById('adminLogoutBtn').onclick = () => {
    clearAdminAuth();
    adminUnlocked = false; adminLoginForm.classList.remove('hidden'); adminPanel.classList.add('hidden');
  };
  document.getElementById('adminEnableChk').onchange = (e) => {
    adminOv.enabled = e.target.checked; applyAdminLive(); refreshAdminWarns();
    logGame(adminOv.enabled ? 'warn' : 'info', 'Админ-параметры: ' + (adminOv.enabled ? 'вкл' : 'выкл')); saveLogs();
  };
  document.getElementById('adminResetBtn').onclick = () => {
    Object.keys(adminOv).forEach(k => delete adminOv[k]); adminOv.enabled = false;
    renderAdminFields(); logGame('info', 'Админ-параметры сброшены'); saveLogs();
  };
  document.getElementById('adminBuffSpawnBtn').onclick = () => {
    markTainted(); refreshAdminHeader();
    const k = adminBuffSel.value;
    const bx = Math.max(70, Math.min(W - 70, p.x + 76)), by = Math.max(70, Math.min(H - 70, p.y));
    buffPickups.push({ kind: k, x: bx, y: by, r: BUFF_SPECS[k].r, life: 18, ph: 0 });
    flashAdminNotice('Бафф: ' + BUFF_SPECS[k].short);
    logGame('warn', 'Админ спавнил бафф: ' + BUFF_SPECS[k].short); saveLogs(); renderAdminLogs();
  };
  document.getElementById('adminBuffApplyBtn').onclick = () => {
    markTainted(); refreshAdminHeader();
    const k = adminBuffSel.value;
    applyBuff(k);
    flashAdminNotice('Выдан: ' + BUFF_SPECS[k].short);
    logGame('warn', 'Админ выдал бафф игроку: ' + BUFF_SPECS[k].short); saveLogs(); renderAdminLogs();
  };
  document.getElementById('adminTrapSpawnBtn').onclick = () => {
    markTainted(); refreshAdminHeader();
    const k = adminDebuffSel.value;
    const tx = Math.max(70, Math.min(W - 70, p.x - 76)), ty = Math.max(70, Math.min(H - 70, p.y));
    traps.push({ kind: k, x: tx, y: ty, r: TRAP_SPECS[k].r, life: 17, arm: 0, ph: Math.random()*Math.PI*2 });
    flashAdminNotice('Дебафф: ' + TRAP_SPECS[k].short);
    logGame('warn', 'Админ спавнил дебафф: ' + TRAP_SPECS[k].short); saveLogs(); renderAdminLogs();
  };
  document.getElementById('adminDebuffApplyBtn').onclick = () => {
    markTainted(); refreshAdminHeader();
    const k = adminDebuffSel.value;
    applyDebuff(k);
    flashAdminNotice('Наложен: ' + TRAP_SPECS[k].short);
    logGame('warn', 'Админ наложил дебафф игроку: ' + TRAP_SPECS[k].short); saveLogs(); renderAdminLogs();
  };
  document.getElementById('adminCubeSpawnBtn').onclick = () => {
    markTainted(); refreshAdminHeader();
    const k = adminCubeSel.value;
    const ang = Math.random() * Math.PI * 2;
    const cx = Math.max(60, Math.min(W - 60, p.x + Math.cos(ang) * 145));
    const cy = Math.max(60, Math.min(H - 60, p.y + Math.sin(ang) * 145));
    spawnCube(k, { x: cx, y: cy });
    flashAdminNotice('Куб: ' + k);
    logGame('warn', 'Админ спавнил куб: ' + k); saveLogs(); renderAdminLogs();
  };
  document.querySelectorAll('#adminPanel [data-atab]').forEach(btn => {
    btn.onclick = () => {
      const t = btn.dataset.atab;
      document.querySelectorAll('#adminPanel [data-atab]').forEach(b => b.classList.toggle('active', b === btn));
      document.getElementById('adminParamsTab').classList.toggle('hidden', t !== 'params');
      document.getElementById('adminLogsTab').classList.toggle('hidden', t !== 'logs');
      if (t === 'logs') renderAdminLogs();
    };
  });
  document.getElementById('adminCopyLogsBtn').onclick = () => {
    try { navigator.clipboard.writeText(adminLogsPre.textContent || ''); } catch {}
  };
  document.getElementById('adminClearLogsBtn').onclick = () => {
    gameLogs = []; saveLogs(); renderAdminLogs();
  };
  document.getElementById('muteBtn').onclick = () => { muted = !muted; document.getElementById('muteBtn').textContent = muted ? '🔇' : '🔊'; };
  modalBtn.onclick = () => phase === 'paused' ? togglePause() : start();
  modalMenuBtn.onclick = () => {
    phase = 'title';
    modal.classList.add('hidden'); hud.classList.add('hidden'); titleEl.classList.remove('hidden');
    syncBestLine();
  };
  goDiffGroup.querySelectorAll('.diff-btn').forEach(btn => {
    btn.onclick = () => setDifficulty(btn.dataset.difficulty);
  });
  syncBestLine();

  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'KeyM' && !e.repeat) { muted = !muted; document.getElementById('muteBtn').textContent = muted ? '🔇' : '🔊'; return; }
    if (e.code === 'Escape' && !e.repeat && phase === 'title') {
      ratingModal.classList.add('hidden'); guideModal.classList.add('hidden'); styleModal.classList.add('hidden'); achModal.classList.add('hidden');
      return;
    }
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat && (phase==='playing'||phase==='paused')) { togglePause(); return; }
    if (phase === 'upgrade' && !e.repeat) {
      if (e.code==='Digit1' && upgChoices[0]) pickUpgrade(upgChoices[0]);
      if (e.code==='Digit2' && upgChoices[1]) pickUpgrade(upgChoices[1]);
      if (e.code==='Digit3' && upgChoices[2]) pickUpgrade(upgChoices[2]);
      return;
    }
    const anyTitleModalOpen = !ratingModal.classList.contains('hidden') || !guideModal.classList.contains('hidden') || !styleModal.classList.contains('hidden') || !achModal.classList.contains('hidden');
    if (phase === 'title' && !anyTitleModalOpen && (e.code === 'Enter' || e.code === 'Space')) { start(); return; }
    if (phase !== 'playing') return;
    keys.add(e.code);
    if (e.code === 'KeyR' && !e.repeat) startReload();
    if ((e.code === 'Space' || e.code === 'ShiftLeft') && !e.repeat && p.dashCd <= 0) {
      const inv = hasDebuff('inverted') ? -1 : 1;
      let mx = ((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)) * inv;
      let my = ((keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)) * inv;
      let d = Math.hypot(mx, my);
      if (!d) { mx = Math.cos(p.ang); my = Math.sin(p.ang); d = 1; }
      p.dashT = 0.14; p.dashCd = 1.2; p.dashDirX = mx/d; p.dashDirY = my/d;
      p.dashHitIds = []; p.dashDamageHits = 0;
      p.vx = mx/d * 780; p.vy = my/d * 780; beep(240, 480, 0.1, 0.08, 'sine');
    }
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => { keys.clear(); mouseDown = false; });
  addEventListener('pointermove', e => { mouseX = e.clientX; mouseY = e.clientY; });
  c.addEventListener('pointerdown', e => { if (e.button === 0) { unlockAudio(); mouseDown = true; } });
  addEventListener('pointerup', () => mouseDown = false);

  const burst = (x,y,col,n,spd=220) => {
    for (let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2, s=60+Math.random()*spd;
      parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,s:4+Math.random()*6,a:Math.random()*6,sp:(Math.random()-.5)*14,col,l:0.35+Math.random()*0.25,ml:0.6});
    }
  };

  const spawnTrap = () => {
    const pad = 92;
    const minW = Math.max(40, W - pad * 2), minH = Math.max(40, H - pad * 2);
    let x = W/2, y = H/2, found = false;
    for (let i=0;i<14;i++) {
      const tx = pad + Math.random()*minW, ty = pad + Math.random()*minH;
      if (Math.hypot(tx - p.x, ty - p.y) < 130) continue;
      if (house && Math.hypot(tx - house.x, ty - house.y) < 100) continue;
      if (traps.some(t => Math.hypot(t.x - tx, t.y - ty) < 92)) continue;
      x = tx; y = ty; found = true; break;
    }
    if (!found) return;
    const totTw = TRAP_WEIGHTS.reduce((s, [,w]) => s + w, 0);
    let rTw = Math.random() * totTw, kind = TRAP_KINDS[0];
    for (const [k, w] of TRAP_WEIGHTS) { rTw -= w; if (rTw <= 0) { kind = k; break; } }
    traps.push({ kind, x, y, r: TRAP_SPECS[kind].r, life: 17, arm: 0.85, ph: Math.random()*Math.PI*2 });
  };

  const spawnBuff = () => {
    const pad = 92;
    const minW = Math.max(40, W - pad * 2), minH = Math.max(40, H - pad * 2);
    let x = W/2, y = H/2, found = false;
    for (let i=0;i<14;i++) {
      const tx = pad + Math.random()*minW, ty = pad + Math.random()*minH;
      if (Math.hypot(tx - p.x, ty - p.y) < 120) continue;
      if (house && Math.hypot(tx - house.x, ty - house.y) < 95) continue;
      if (traps.some(t => Math.hypot(t.x - tx, t.y - ty) < 84)) continue;
      if (buffPickups.some(b => Math.hypot(b.x - tx, b.y - ty) < 84)) continue;
      x = tx; y = ty; found = true; break;
    }
    if (!found) return;
    const totW = BUFF_WEIGHTS.reduce((s, [,w]) => s + w, 0);
    let rW = Math.random() * totW, kind = 'bonusDamage';
    for (const [k, w] of BUFF_WEIGHTS) { rW -= w; if (rW <= 0) { kind = k; break; } }
    buffPickups.push({ kind, x, y, r: BUFF_SPECS[kind].r, life: 18, ph: Math.random()*Math.PI*2 });
    logGame('info', 'Спавн баффа: ' + BUFF_SPECS[kind].short);
  };

  const spawnCube = (forcedKind, customPos) => {
    const ds = getDs();
    const pad = 42, edge = Math.floor(Math.random()*4);
    let x = pad, y = pad;
    if (customPos) { x = customPos.x; y = customPos.y; }
    else if (edge===0){x=pad+Math.random()*(W-pad*2);y=pad;}
    else if (edge===1){x=W-pad;y=pad+Math.random()*(H-pad*2);}
    else if (edge===2){x=pad+Math.random()*(W-pad*2);y=H-pad;}
    else {x=pad;y=pad+Math.random()*(H-pad*2);}
    const roll = Math.random();
    const heavyBaseHp = 5 + Math.floor(Math.max(0, wave - 4) / 2);
    let kind = 'chaser', s = 32, baseHp = 2 + Math.floor(Math.max(0,wave-4)/2), baseSpd = 118 + wave*6, col = '#E14D43', pts = 10, baseDmg = 14;
    if (forcedKind === 'juggernaut') {
      kind = 'juggernaut'; s = 58; baseHp = heavyBaseHp; baseSpd = 58 + wave*3; col = '#E11D48'; pts = 85; baseDmg = 28;
    } else if (forcedKind === 'matryoshka') {
      kind = 'matryoshka'; s = 38; baseHp = 4 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 94 + wave*5; col = '#16A34A'; pts = 30; baseDmg = 16;
    } else if (forcedKind === 'heavy') {
      kind = 'heavy'; s = 46; baseHp = heavyBaseHp; baseSpd = 74 + wave*4; col = '#D97706'; pts = 35; baseDmg = 22;
    } else if (forcedKind === 'dasher') {
      kind = 'dasher'; s = 27; baseHp = 2 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 132 + wave*7; col = '#0D9488'; pts = 20; baseDmg = 18;
    } else if (forcedKind === 'turret') {
      kind = 'turret'; s = 36; baseHp = 3 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 82 + wave*3; col = '#DB2777'; pts = 32; baseDmg = 16;
    } else if (forcedKind === 'bomb') {
      kind = 'bomb'; s = 34; baseHp = 2 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 108 + wave*4; col = '#F97316'; pts = 30; baseDmg = 14;
    } else if (forcedKind === 'matryoshkaMini') {
      kind = 'matryoshkaMini'; s = 20; baseHp = 1 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 165 + wave*7; col = '#84CC16'; pts = 10; baseDmg = 10;
    } else if (forcedKind === 'chaser') {
      // default chaser
    } else if (ds.bombs && wave >= 2 && roll > 0.87) {
      kind = 'bomb'; s = 34; baseHp = 2 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 108 + wave*4; col = '#F97316'; pts = 30; baseDmg = 14;
    } else if (wave >= 2 && roll > 0.74) {
      kind = 'matryoshka'; s = 38; baseHp = 4 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 94 + wave*5; col = '#16A34A'; pts = 30; baseDmg = 16;
    } else if (wave >= 2 && roll > 0.59) {
      kind = 'heavy'; s = 46; baseHp = heavyBaseHp; baseSpd = 74 + wave*4; col = '#D97706'; pts = 35; baseDmg = 22;
    } else if (wave >= 2 && roll > 0.43) {
      kind = 'dasher'; s = 27; baseHp = 2 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 132 + wave*7; col = '#0D9488'; pts = 20; baseDmg = 18;
    } else if (wave >= 2 && roll > 0.28) {
      kind = 'turret'; s = 36; baseHp = 3 + Math.floor(Math.max(0,wave-4)/2); baseSpd = 82 + wave*3; col = '#DB2777'; pts = 32; baseDmg = 16;
    }
    const hp = kind === 'juggernaut'
      ? Math.max(1, Math.round(heavyBaseHp * ds.hp)) * 5
      : Math.max(1, Math.round(baseHp * ds.hp));
    const spd = baseSpd * ds.spd;
    const dmg = Math.max(1, Math.round(baseDmg * ds.dmg));
    const obj = {id:nextId++,kind,x,y,vx:0,vy:0,s,hp,maxHp:hp,spd,col,pts,dmg,a:0,hit:0,st:'chase',stT:0,atkCd:1.4+Math.random()*1.1,tang:0,burnT:0,burnTick:0,houseCd:0};
    enemies.push(obj);
    return obj;
  };

  const splitMatryoshka = (o, kx, ky) => {
    if (o.kind !== 'matryoshka') return;
    const ds = getDs();
    const m = Math.hypot(kx, ky) || 1;
    const px = -ky / m, py = kx / m;
    const hp = Math.max(1, Math.round((1 + Math.floor(Math.max(0,wave-4)/2)) * ds.hp));
    const spd = (205 + wave * 6) * ds.spd;
    const dmg = Math.max(1, Math.round(10 * ds.dmg));
    for (const sgn of [-1, 1]) {
      const mx = Math.max(46, Math.min(W-46, o.x + px * sgn * 15));
      const my = Math.max(46, Math.min(H-46, o.y + py * sgn * 15));
      enemies.push({id:nextId++,kind:'matryoshkaMini',x:mx,y:my,vx:px*sgn*185+(kx/m)*55,vy:py*sgn*185+(ky/m)*55,s:20,hp,maxHp:hp,spd,col:'#84CC16',pts:10,dmg,a:Math.random()*6.28,hit:0,st:'chase',stT:0,atkCd:2,tang:0,burnT:0,burnTick:0,houseCd:0});
    }
    burst(o.x, o.y, '#84CC16', 10, 200);
  };

  const circRect = (cx,cy,cr,rx,ry,hw,hh) => {
    const x = Math.max(rx-hw, Math.min(cx, rx+hw));
    const y = Math.max(ry-hh, Math.min(cy, ry+hh));
    return (cx-x)*(cx-x)+(cy-y)*(cy-y) <= cr*cr;
  };
  const segCircRect = (x1,y1,x2,y2,cr,rx,ry,hw,hh) => {
    const dist = Math.hypot(x2-x1, y2-y1);
    const steps = Math.max(1, Math.ceil(dist / Math.max(4, cr * 0.45)));
    for (let s=0; s<=steps; s++) {
      const t = s / steps;
      if (circRect(x1+(x2-x1)*t, y1+(y2-y1)*t, cr, rx, ry, hw, hh)) return true;
    }
    return false;
  };
  const pushOutOfRect = (cx,cy,cr,rx,ry,rw,rh) => {
    const hw = rw/2, hh = rh/2;
    const nearX = Math.max(rx-hw, Math.min(cx, rx+hw));
    const nearY = Math.max(ry-hh, Math.min(cy, ry+hh));
    const dx = cx - nearX, dy = cy - nearY, d2 = dx*dx + dy*dy;
    if (d2 >= cr*cr) return { x: cx, y: cy, hit: false };
    if (d2 > 1e-6) {
      const d = Math.sqrt(d2);
      return { x: nearX + dx/d * cr, y: nearY + dy/d * cr, hit: true };
    }
    const dl = Math.abs(cx - (rx-hw)), dr = Math.abs((rx+hw) - cx);
    const dt = Math.abs(cy - (ry-hh)), db = Math.abs((ry+hh) - cy);
    const m = Math.min(dl, dr, dt, db);
    if (m === dl) return { x: rx - hw - cr, y: cy, hit: true };
    if (m === dr) return { x: rx + hw + cr, y: cy, hit: true };
    if (m === dt) return { x: cx, y: ry - hh - cr, hit: true };
    return { x: cx, y: ry + hh + cr, hit: true };
  };

  const drawTrap = (tr) => {
    const sp = TRAP_SPECS[tr.kind];
    const arming = tr.arm > 0;
    if (!arming && tr.life < 3.0 && Math.floor(tr.life * 6) % 2 === 0) return;
    ctx.save(); ctx.translate(tr.x, tr.y);
    const pulse = arming ? 0.55 : 0.92 + Math.sin(tr.ph) * 0.08;
    ctx.globalAlpha = arming ? 0.55 : 1;
    const rr = tr.r * pulse;
    if (tr.kind === 'doubleVision') {
      ctx.beginPath(); ctx.arc(0,0,(tr.r+5)*pulse,0,Math.PI*2);
      ctx.setLineDash([3,5]); ctx.strokeStyle = '#67E8F9'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.beginPath(); ctx.arc(0,0,rr,0,Math.PI*2); ctx.fillStyle = sp.fill; ctx.fill();
    ctx.setLineDash(arming ? [4,6] : [7,4]); ctx.strokeStyle = sp.col; ctx.lineWidth = arming ? 2 : 2.6; ctx.stroke(); ctx.setLineDash([]);
    const inner = tr.r * 0.54;
    ctx.rotate(Math.PI/4); ctx.fillStyle = '#fff'; ctx.fillRect(-inner,-inner,inner*2,inner*2);
    ctx.strokeStyle = sp.col; ctx.lineWidth = 2; ctx.strokeRect(-inner,-inner,inner*2,inner*2);
    ctx.rotate(-Math.PI/4);
    ctx.strokeStyle = sp.col; ctx.fillStyle = sp.col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (tr.kind === 'slowFire') {
      ctx.beginPath(); ctx.arc(0,0,7,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-4.5); ctx.moveTo(0,0); ctx.lineTo(3.8,2); ctx.stroke();
    } else if (tr.kind === 'vulnerable') {
      ctx.beginPath(); ctx.moveTo(0,-7); ctx.lineTo(0,1.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(0,6,1.8,0,Math.PI*2); ctx.fill();
    } else if (tr.kind === 'inverted') {
      ctx.beginPath(); ctx.moveTo(-6,-3); ctx.lineTo(6,-3); ctx.lineTo(2.5,-6.5);
      ctx.moveTo(6,3); ctx.lineTo(-6,3); ctx.lineTo(-2.5,6.5); ctx.stroke();
    } else if (tr.kind === 'darkness') {
      ctx.beginPath(); ctx.arc(0.5,0,6.5,0.35*Math.PI,1.65*Math.PI,false);
      ctx.arc(3.5,-1,5.2,1.48*Math.PI,0.52*Math.PI,true); ctx.closePath(); ctx.fill();
    } else if (tr.kind === 'burn') {
      ctx.beginPath();
      ctx.moveTo(0,-7.5);
      ctx.quadraticCurveTo(6.5,-2,5.5,3);
      ctx.arc(0,3,5.5,0,Math.PI,false);
      ctx.quadraticCurveTo(-6.5,-2,0,-7.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(0,3.2,2.4,0,Math.PI*2); ctx.fill();
    } else if (tr.kind === 'doubleVision') {
      ctx.save(); ctx.globalAlpha *= 0.45; ctx.fillStyle = sp.col;
      ctx.fillRect(0,-6.5,8.5,8.5); ctx.strokeRect(0,-6.5,8.5,8.5); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.fillRect(-7,-1.5,9,9); ctx.strokeRect(-7,-1.5,9,9);
    } else if (tr.kind === 'jammed') {
      ctx.fillRect(-4.5,-6.5,9,13); ctx.strokeStyle='#fff'; ctx.lineWidth=2.2;
      ctx.beginPath(); ctx.moveTo(-4,-3.5); ctx.lineTo(4,3.5); ctx.moveTo(4,-3.5); ctx.lineTo(-4,3.5); ctx.stroke();
    } else if (tr.kind === 'slippery') {
      ctx.lineWidth=2.1;
      for (let rw=-1;rw<=1;rw++){ const yy=rw*4.6; ctx.beginPath(); ctx.moveTo(-6.5,yy); ctx.quadraticCurveTo(-3.2,yy-2.6,0,yy); ctx.quadraticCurveTo(3.2,yy+2.6,6.5,yy); ctx.stroke(); }
    } else {
      ctx.beginPath(); ctx.moveTo(-5,-4); ctx.lineTo(0,1); ctx.lineTo(5,-4); ctx.moveTo(-5,2); ctx.lineTo(0,7); ctx.lineTo(5,2); ctx.stroke();
    }
    ctx.restore();
  };

  const drawBuff = (bp) => {
    const sp = BUFF_SPECS[bp.kind];
    if (bp.life < 3.0 && Math.floor(bp.life * 6) % 2 === 0) return;
    ctx.save(); ctx.translate(bp.x, bp.y + Math.sin(bp.ph) * 2.5);
    const rr = bp.r * (0.94 + Math.sin(bp.ph * 1.2) * 0.08);
    if (bp.kind === 'explosiveShots') {
      ctx.beginPath(); ctx.arc(0,0,(bp.r+5)*(0.94+Math.sin(bp.ph*1.2)*0.08),0,Math.PI*2);
      ctx.setLineDash([4,4]); ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.beginPath(); ctx.arc(0,0,rr,0,Math.PI*2); ctx.fillStyle = sp.fill; ctx.fill();
    ctx.strokeStyle = sp.col; ctx.lineWidth = 2.4; ctx.stroke();
    const ir = bp.r * 0.62;
    ctx.beginPath(); ctx.arc(0,0,ir,0,Math.PI*2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = '#182230'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = sp.col; ctx.fillStyle = sp.col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (bp.kind === 'bonusDamage') {
      ctx.beginPath(); ctx.moveTo(-5,2); ctx.lineTo(0,-4); ctx.lineTo(5,2); ctx.moveTo(0,-4); ctx.lineTo(0,6); ctx.stroke();
    } else if (bp.kind === 'slowEnemies') {
      for (let k=0;k<3;k++) { const a=k*Math.PI/3; ctx.beginPath(); ctx.moveTo(-Math.cos(a)*6.5,-Math.sin(a)*6.5); ctx.lineTo(Math.cos(a)*6.5,Math.sin(a)*6.5); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0,0,2.2,0,Math.PI*2); ctx.fill();
    } else if (bp.kind === 'damageShield') {
      ctx.beginPath(); ctx.moveTo(0,-7); ctx.lineTo(6,-4); ctx.lineTo(5.2,2.2); ctx.lineTo(0,7); ctx.lineTo(-5.2,2.2); ctx.lineTo(-6,-4); ctx.closePath();
      ctx.fillStyle = sp.fill; ctx.fill(); ctx.stroke();
    } else if (bp.kind === 'rapidFire') {
      ctx.beginPath(); ctx.moveTo(1.5,-7); ctx.lineTo(-4.5,1); ctx.lineTo(0.2,1); ctx.lineTo(-1.5,7); ctx.lineTo(4.5,-1); ctx.lineTo(-0.2,-1); ctx.closePath(); ctx.fill();
    } else if (bp.kind === 'fireShots') {
      ctx.beginPath();
      ctx.moveTo(0,-7.5);
      ctx.quadraticCurveTo(6.5,-2,5.5,3);
      ctx.arc(0,3,5.5,0,Math.PI,false);
      ctx.quadraticCurveTo(-6.5,-2,0,-7.5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(0,3.2,2.4,0,Math.PI*2); ctx.fill();
    } else if (bp.kind === 'explosiveShots') {
      ctx.beginPath();
      for (let k=0;k<16;k++) { const a=k*Math.PI/8, rd=k%2===0?7.5:3.2; if (k===0) ctx.moveTo(Math.cos(a)*rd,Math.sin(a)*rd); else ctx.lineTo(Math.cos(a)*rd,Math.sin(a)*rd); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle='#FACC15'; ctx.beginPath(); ctx.arc(0,0,2.2,0,Math.PI*2); ctx.fill();
    } else if (bp.kind === 'lightning') {
      ctx.strokeStyle='#38BDF8'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,8.5,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle='#FACC15'; ctx.strokeStyle='#854D0E'; ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(1.8,-7.2); ctx.lineTo(-4.8,0.8); ctx.lineTo(-0.2,0.8); ctx.lineTo(-1.8,7.2); ctx.lineTo(4.8,-0.8); ctx.lineTo(0.2,-0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (bp.kind === 'tank') {
      ctx.fillRect(-7.5,0.8,15,5.2); ctx.fillRect(-4.2,-3.2,8.4,4.2); ctx.fillRect(2,-1.8,6.2,2.2);
      ctx.strokeStyle='#182230'; ctx.lineWidth=1.2; ctx.strokeRect(-7.5,0.8,15,5.2);
      ctx.fillStyle='#D9F99D'; ctx.beginPath(); ctx.arc(-4.5,3.4,1.3,0,Math.PI*2); ctx.arc(0,3.4,1.3,0,Math.PI*2); ctx.arc(4.5,3.4,1.3,0,Math.PI*2); ctx.fill();
    } else if (bp.kind === 'vampirism') {
      ctx.beginPath(); ctx.moveTo(0,6.8); ctx.bezierCurveTo(-8.5,1.4,-7.5,-6.5,-2.5,-6.2); ctx.bezierCurveTo(-0.6,-6.1,0,-4.4,0,-4.4); ctx.bezierCurveTo(0,-4.4,0.6,-6.1,2.5,-6.2); ctx.bezierCurveTo(7.5,-6.5,8.5,1.4,0,6.8); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0,0,6.5,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#182230'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    ctx.restore();
  };

  let last = performance.now();
  let lastErrMsg = '', lastErrAt = 0;
  const loop = (now) => {
    try {
    const dt = Math.min((now - last)/1000, 0.05); last = now;
    shake = Math.max(0, shake - dt*2.4);

    for (const a of ambient) {
      a.x += a.vx*dt; a.y += a.vy*dt; a.a += a.sp*dt;
      if (a.x<-40) a.x=W+40; if (a.x>W+40) a.x=-40; if (a.y<-40) a.y=H+40; if (a.y>H+40) a.y=-40;
    }

    if (phase === 'playing') {
      const ds = getDs();
      runTime += dt;
      if (house) {
        house.hit = Math.max(0, house.hit - dt);
        house.flash = Math.max(0, house.flash - dt);
        house.recoil *= Math.pow(0.05, dt);
        house.cd = Math.max(0, house.cd - dt);
        if (house.hasTurret && house.hp > 0 && enemies.length > 0) {
          const aliveMap = new Map();
          for (let k=0;k<enemies.length;k++) aliveMap.set(enemies[k].id, enemies[k]);
          house.attackerOrder = house.attackerOrder.filter(id => aliveMap.has(id));
          let near = null;
          if (house.attackerOrder.length > 0) {
            near = aliveMap.get(house.attackerOrder[0]) || null;
          } else {
            let prio = null, pd2 = Infinity, nd2 = Infinity;
            for (let k=0;k<enemies.length;k++) {
              const e = enemies[k];
              const d2 = (e.x-house.x)*(e.x-house.x) + (e.y-house.y)*(e.y-house.y);
              if (d2 < nd2) { nd2 = d2; near = e; }
              if ((e.kind === 'bomb' || e.kind === 'turret') && d2 < pd2) { pd2 = d2; prio = e; }
            }
            near = prio || near;
          }
          if (near) {
            const tAng = Math.atan2(near.y - house.y, near.x - house.x);
            let diff = (tAng - house.ang) % (Math.PI * 2);
            if (diff > Math.PI) diff -= Math.PI * 2;
            if (diff < -Math.PI) diff += Math.PI * 2;
            const maxStep = 3.2 * dt;
            if (Math.abs(diff) <= maxStep) house.ang = tAng;
            else house.ang += Math.sign(diff) * maxStep;
            let rem = (tAng - house.ang) % (Math.PI * 2);
            if (rem > Math.PI) rem -= Math.PI * 2;
            if (rem < -Math.PI) rem += Math.PI * 2;
            if (house.cd <= 0 && Math.abs(rem) <= (2 * Math.PI) / 180) {
              const giant = hasBuff('giantBullet');
              const explosive = hasBuff('explosiveShots');
              const fire = hasBuff('fireShots');
              const bonusDmg = hasBuff('bonusDamage') ? 2 : 0;
              const gs = giant ? { r: 2, d: 1, s: 0.94 } : { r: 1, d: 0, s: 1 };
              const cr = Math.min(house.w, house.h) * 0.32;
              const mLen = cr + 10 + (giant ? 3 : 0);
              let fAng = house.ang;
              if (hasDebuff('doubleVision') && Math.random() < 0.4) {
                const ba = near.id * 2.3999632 + Math.sin(runTime * 1.6 + near.id * 0.7) * 0.35;
                const dd = Math.max(near.s * 1.15, 42) + Math.sin(runTime * 2.8 + near.id) * 6;
                fAng = Math.atan2(near.y + Math.sin(ba) * dd - house.y, near.x + Math.cos(ba) * dd - house.x);
                house.ang = fAng;
              }
              const cos = Math.cos(fAng), sin = Math.sin(fAng);
              const spd = 760 * gs.s;
              const dmg = Math.max(0.5, 1 - 1 + bonusDmg + gs.d) * (hasBuff('tank') ? 1.5 : 1);
              bullets.push({fromEnemy:false,fromTurret:true,x:house.x+cos*mLen,y:house.y+sin*mLen,vx:cos*spd,vy:sin*spd,r:5.5*gs.r,dmg,pierce:0,hits:[],l:1.35,giant,explosive,fire});
              house.cd = 0.135 * 2.5 * (hasBuff('rapidFire') ? 0.65 : 1);
              house.recoil = giant ? 6.5 : 4.5;
              house.flash = giant ? 0.07 : 0.05;
            }
          }
        }
      }
      for (const eb of enemyBases) {
        eb.hit = Math.max(0, eb.hit - dt);
        if (eb.hp <= 0) continue;
        eb.spawnT -= dt;
        if (eb.spawnT <= 0) {
          const seq = ['chaser','dasher','heavy','matryoshka','turret'];
          if (ds.bombs) seq.push('bomb');
          const kind = seq[eb.spawnIdx % seq.length];
          eb.spawnIdx++;
          const sp = spawnCube(kind, { x: eb.x, y: eb.y });
          sp.vx = eb.side === 'left' ? 155 : -155; sp.vy = (Math.random() - 0.5) * 44;
          eb.spawnT = eb.spawnInt;
        }
        const tDmg = Math.max(4, Math.round(12 * ds.dmg));
        const tCr = Math.min(eb.w * 0.24, eb.h * 0.13);
        const inZone = respawnT <= 0 && Math.hypot(p.x - eb.x, p.y - eb.y) <= eb.range;
        for (const t of eb.turrets) {
          t.flash = Math.max(0, t.flash - dt);
          t.recoil *= Math.pow(0.05, dt);
          t.cd = Math.max(0, t.cd - dt);
          const tx = eb.x, ty = eb.y + t.oy;
          t.inR = inZone;
          if (!t.inR) continue;
          const tAng = Math.atan2(p.y - ty, p.x - tx);
          let diff = (tAng - t.ang) % (Math.PI * 2);
          if (diff > Math.PI) diff -= Math.PI * 2;
          if (diff < -Math.PI) diff += Math.PI * 2;
          const maxStep = 3.2 * dt;
          if (Math.abs(diff) <= maxStep) t.ang = tAng;
          else t.ang += Math.sign(diff) * maxStep;
          let rem = (tAng - t.ang) % (Math.PI * 2);
          if (rem > Math.PI) rem -= Math.PI * 2;
          if (rem < -Math.PI) rem += Math.PI * 2;
          if (t.cd <= 0 && Math.abs(rem) <= (2 * Math.PI) / 180) {
            const cos = Math.cos(t.ang), sin = Math.sin(t.ang), mLen = tCr + 10;
            bullets.push({fromEnemy:true,fromTurret:true,x:tx+cos*mLen,y:ty+sin*mLen,vx:cos*560,vy:sin*560,r:6,dmg:tDmg,pierce:0,hits:[],l:1.6});
            t.cd = 0.135 * 2.5; t.recoil = 4.5; t.flash = 0.055;
          }
        }
      }
      if (combo > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
      const prevPx = p.x, prevPy = p.y;
      let playerDashing = false;
      let playerAlive = respawnT <= 0;
      if (!playerAlive) {
        respawnT = Math.max(0, respawnT - dt);
        if (respawnT <= 0) {
          p.x = house ? house.x : W/2;
          p.y = house ? Math.min(H-56, house.y + house.h/2 + p.r + 26) : H/2;
          p.vx = 0; p.vy = 0; p.hp = p.maxHp; p.ammo = p.maxAmmo; p.rel = false; p.relT = 0;
          p.dashT = 0; p.dashCd = 0; p.inv = 2.0; debuffs = []; buffs = [];
          burst(p.x, p.y, '#60A5FA', 14, 210);
          texts.push({x:p.x,y:p.y-28,t:'В строю!',l:0.9,col:'#2563EB'});
          beep(520, 880, 0.16, 0.1, 'sine');
          playerAlive = true;
        }
      }
      if (playerAlive) {
        p.ang = Math.atan2(mouseY - p.y, mouseX - p.x);
        p.cd = Math.max(0, p.cd - dt); p.dashCd = Math.max(0, p.dashCd - dt);
        p.inv = Math.max(0, p.inv - dt); p.recoil *= Math.pow(0.05, dt);
        for (let i=debuffs.length-1;i>=0;i--) {
          const d = debuffs[i];
          if (d.kind === 'burn' && d.rem > 0) {
            d.tick = (d.tick === undefined ? BURN_TICK_INT : d.tick) - dt;
            while (d.tick <= 1e-6 && d.rem > 0 && phase === 'playing') {
              d.tick += BURN_TICK_INT;
              p.hp = Math.max(0, p.hp - BURN_TICK_DMG);
              dmgTaken += BURN_TICK_DMG;
              texts.push({x:p.x+(Math.random()-0.5)*14,y:p.y-p.r-8,t:'−'+BURN_TICK_DMG,l:0.78,col:'#EF4444'});
              burst(p.x,p.y,'#EF4444',4,110);
              beep(210,120,0.06,0.06,'sawtooth');
              if (p.hp <= 0) { if (debuffs.filter(db => db.rem > 0).length >= 3) unlockAch('absurdDeath'); handlePlayerDeath(); playerAlive = false; break; }
            }
            if (!playerAlive) break;
          }
          d.rem -= dt;
          if (d.rem <= 1e-6) { if (d.kind === 'darkness') darkKillStreak = 0; debuffs.splice(i,1); }
        }
        if (phase !== 'playing') { syncHud(); return requestAnimationFrame(loop); }
        if (playerAlive) {
          for (let i=buffs.length-1;i>=0;i--) { buffs[i].rem -= dt; if (buffs[i].rem <= 0) buffs.splice(i,1); }
          if (p.dashT > 0) { playerDashing = true; p.dashT = Math.max(0, p.dashT - dt); }
          else {
            const baseSpd = adminOv.enabled && adminOv.playerSpeed !== undefined ? adminOv.playerSpeed : 330 * (ds.playerSpd || 1);
            const maxSpd = baseSpd * (hasDebuff('sluggish') ? 0.7 : 1) * (hasBuff('tank') ? 0.65 : 1);
            const slip = hasDebuff('slippery');
            const accel = 2400 * (slip ? 0.55 : 1), fric = 1750 * (slip ? 0.16 : 1);
            const inv = hasDebuff('inverted') ? -1 : 1;
            let mx = ((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)) * inv;
            let my = ((keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)) * inv;
            const d = Math.hypot(mx, my);
            if (d > 0) {
              p.vx += (mx/d)*accel*dt; p.vy += (my/d)*accel*dt;
              const sp = Math.hypot(p.vx, p.vy);
              if (sp > maxSpd) { p.vx = p.vx/sp*maxSpd; p.vy = p.vy/sp*maxSpd; }
            } else {
              const sp = Math.hypot(p.vx, p.vy), drop = fric*dt;
              if (drop >= sp) { p.vx = 0; p.vy = 0; } else { p.vx *= (sp-drop)/sp; p.vy *= (sp-drop)/sp; }
            }
          }
          p.x = Math.max(36+p.r, Math.min(W-36-p.r, p.x + p.vx*dt));
          p.y = Math.max(36+p.r, Math.min(H-36-p.r, p.y + p.vy*dt));
          if (house && !playerDashing) {
            const pr = pushOutOfRect(p.x, p.y, p.r, house.x, house.y, house.w, house.h);
            if (pr.hit) { p.x = pr.x; p.y = pr.y; }
          }
          for (const eb of enemyBases) {
            if (eb.hp <= 0) continue;
            const prb = pushOutOfRect(p.x, p.y, p.r, eb.x, eb.y, eb.w, eb.h);
            if (prb.hit) { p.x = prb.x; p.y = prb.y; }
          }
          if (p.rel) {
            p.relT -= dt;
            if (p.relT <= 0) { p.rel = false; p.ammo = p.maxAmmo; beep(460, 780, 0.1, 0.1); }
          } else if (p.ammo === 0) startReload();
          if (mouseDown && !p.rel && p.ammo > 0 && p.cd <= 0) {
            const w = getWpn(wpnState.equipped);
            const giant = hasBuff('giantBullet');
            const explosive = hasBuff('explosiveShots');
            const fire = hasBuff('fireShots');
            const bonusDmg = hasBuff('bonusDamage') ? 2 * w.dmg : 0;
            const br = Math.min(11, w.rad + p.up.damage * 0.6);
            const rawCnt = Math.max(1, p.multi);
            const cnt = rawCnt > 200 || !Number.isFinite(rawCnt) ? 200 : Math.floor(rawCnt);
            const step = cnt === 1 ? 0 : (w.spr > 0 && w.pel > 1 ? (w.spr * (1 + (cnt - w.pel) * 0.12)) / (cnt - 1) : 0.105);
            const gs = giant
              ? { r: 1 + 1 / Math.pow(cnt, 0.72), d: Math.round((1 / cnt) * 10) / 10 * w.dmg, s: 1 - 0.06 / cnt }
              : { r: 1, d: 0, s: 1 };
            const bOff = w.id === 'sniper' ? 22 : 11;
            const off = giant ? bOff + 3 : bOff;
            const spd = w.spd * gs.s;
            const jammedAct = hasDebuff('jammed');
            const shotBaseDmg = (p.dmg + bonusDmg + gs.d) * (hasBuff('tank') ? 1.5 : 1);
            for (let s=0; s<cnt; s++) {
              const jit = w.pel === 1 && w.spr > 0 ? (Math.random() - 0.5) * w.spr : 0;
              const jamJit = jammedAct ? (Math.random() - 0.5) * 0.14 : 0;
              const ang = p.ang + (s - (cnt-1)/2) * step + jit + jamJit;
              const mPush = p.r + off;
              const rCap = gameMode === 'attack' ? Math.min(EB_PLAYER_BULLET_RANGE, w.rng || Infinity) : (w.rng || 0);
              const maxD = rCap > 0 ? Math.max(80, rCap - mPush) : 0;
              bullets.push({fromEnemy:false,x:p.x+Math.cos(ang)*mPush,y:p.y+Math.sin(ang)*mPush,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:br*gs.r,dmg:shotBaseDmg,pierce:p.pierce,hits:[],l:1.3,giant,explosive,fire:fire||Boolean(w.isFlame),flame:Boolean(w.isFlame),srcW:w.id,maxD,tr:0,kb:w.kb||135,sr:w.sr||0,sm:w.sm||0});
              shotsFired++;
            }
            if (Number.isFinite(p.ammo)) p.ammo--;
            const fireMult = (hasDebuff('slowFire') ? 1.67 : 1) * (hasBuff('rapidFire') ? 0.65 : 1);
            p.cd = Math.max(0, p.fireInt * fireMult);
            p.recoil = giant ? w.rec * 1.45 : w.rec; shake = Math.min(1, shake + (giant ? 0.2 : (w.rec >= 10 ? 0.16 : (w.isFlame ? 0.04 : 0.1))));
            beep(w.isFlame ? 220 : 480, w.isFlame ? 110 : 150, 0.06, w.isFlame ? 0.06 : 0.1);
          }
        }
      }

      if (gameMode !== 'attack') {
        const canJugg = difficulty === 'impossible' && wave >= 3;
        if (canJugg) juggT = Math.max(0, juggT - dt);
        spawnT -= dt;
        const maxEnemies = difficulty === 'impossible' || (difficulty === 'custom' && ds.spawn <= 0.55) ? Math.min(28, 14 + wave * 2) : Math.min(20, 6 + wave * 2);
        const minSpawn = adminOv.enabled && adminOv.spawnInterval !== undefined ? 0 : (difficulty === 'impossible' || difficulty === 'custom' ? 0.24 : 0.45);
        if (spawnT <= 0 && enemies.length < maxEnemies) {
          if (canJugg && juggT <= 0) { spawnCube('juggernaut'); juggT = 15; }
          else spawnCube();
          const nextSp = adminOv.enabled && adminOv.spawnInterval !== undefined ? adminOv.spawnInterval : (1.5 - (wave-1)*0.12) * ds.spawn;
          spawnT = Math.max(minSpawn, nextSp);
        }
      }

      const maxTrapsCap = Number.isFinite(ds.maxTraps) ? Math.min(ds.maxTraps, 40) : 40;
      if (maxTrapsCap > 0) {
        trapT -= dt;
        if (trapT <= 0 && traps.length < maxTrapsCap) {
          spawnTrap(); trapT = Math.max(0.05, ds.trapInt * (0.85 + Math.random()*0.3));
        }
      }
      for (let i=traps.length-1;i>=0;i--) {
        const tr = traps[i];
        tr.life -= dt; tr.ph += dt * 4;
        if (tr.arm > 0) tr.arm = Math.max(0, tr.arm - dt);
        if (tr.life <= 0) { traps.splice(i,1); continue; }
        if (tr.arm <= 0 && playerAlive && p.dashT <= 0 && Math.hypot(p.x - tr.x, p.y - tr.y) < p.r + tr.r - 6) {
          applyDebuff(tr.kind);
          addAchStat('debuffsCollected', 1);
          const sp = TRAP_SPECS[tr.kind];
          logGame('info', 'Ловушка: ' + sp.short);
          texts.push({x:tr.x,y:tr.y-18,t:sp.pop,l:1.05,col:sp.col});
          burst(tr.x,tr.y,sp.col,10,170);
          shake = Math.min(1, shake + 0.25);
          beep(300, 110, 0.24, 0.14, 'sawtooth');
          traps.splice(i,1);
        }
      }

      if (ds.buffs) {
        const buffInt = adminOv.enabled && adminOv.buffSpawnInterval !== undefined ? Math.max(0.05, adminOv.buffSpawnInterval) : 10.5 * (0.85 + Math.random()*0.3);
        const maxBuffs = adminOv.enabled && adminOv.buffSpawnInterval !== undefined ? 30 : 2;
        buffT -= dt;
        if (buffT <= 0 && buffPickups.length < maxBuffs) {
          spawnBuff(); buffT = buffInt;
        }
      }
      for (let i=buffPickups.length-1;i>=0;i--) {
        const bp = buffPickups[i];
        bp.life -= dt; bp.ph += dt * 4.5;
        if (bp.life <= 0) { buffPickups.splice(i,1); continue; }
        if (playerAlive && Math.hypot(p.x - bp.x, p.y - bp.y) < p.r + bp.r - 4) {
          applyBuff(bp.kind);
          addAchStat('buffsCollected', 1);
          const sp = BUFF_SPECS[bp.kind];
          logGame('info', 'Подобран бафф: ' + sp.short);
          texts.push({x:bp.x,y:bp.y-18,t:sp.pop,l:1.1,col:sp.col});
          burst(bp.x,bp.y,sp.col,12,180);
          beep(523, 987, 0.18, 0.12, 'triangle');
          buffPickups.splice(i,1);
        }
      }

      const detonateBomb = (bomb, idx, fromShot) => {
        const blastDmg = bomb.dmg * 2;
        const bx = bomb.x, by = bomb.y;
        enemies.splice(idx, 1);
        rings.push({x:bx,y:by,r:28,col:'#F97316',l:0.45,ml:0.45});
        rings.push({x:bx,y:by,r:56,col:'#EF4444',l:0.35,ml:0.35});
        burst(bx,by,'#F97316',20,340); burst(bx,by,'#FACC15',12,260);
        texts.push({x:bx,y:by-22,t:'БУМ!',l:0.9,col:'#F97316'});
        beep(130,36,0.35,0.22,'sawtooth');
        const pDist = Math.hypot(p.x - bx, p.y - by);
        if (playerAlive && (!fromShot || pDist <= BOMB_BLAST_R + p.r) && p.inv <= 0 && p.dashT <= 0) {
          const dmgMult = (hasDebuff('vulnerable') ? 1.5 : 1) * (hasBuff('damageShield') ? 0.55 : 1);
          const hitDmg = Math.max(1, Math.round(blastDmg * dmgMult));
          const pdx = p.x - bx, pdy = p.y - by, pd = Math.hypot(pdx, pdy) || 1;
          const hpBeforeBomb = p.hp;
          p.hp = Math.max(0, p.hp - hitDmg); dmgTaken += hitDmg; p.inv = 0.65; shake = 1;
          if (hpBeforeBomb > 0 && p.hp <= 0) unlockAch('bombDeath');
          p.vx += pdx/pd*280; p.vy += pdy/pd*280;
          texts.push({x:p.x,y:p.y-24,t:'−'+hitDmg,l:0.65,col:hasDebuff('vulnerable')?'#BE123C':'#E14D43'});
          triggerLightningChain();
        } else {
          shake = Math.max(shake, 0.85);
        }
        if (house && house.hp > 0 && circRect(bx, by, BOMB_BLAST_R, house.x, house.y, house.w/2, house.h/2)) {
          damageHouse(blastDmg);
        }
        for (let k=enemies.length-1;k>=0;k--) {
          const o = enemies[k];
          const odx = o.x - bx, ody = o.y - by, od = Math.hypot(odx, ody);
          if (od <= BOMB_BLAST_R) {
            o.hp -= blastDmg; o.hit = 0.14;
            const nx = od > 0.01 ? odx/od : 1, ny = od > 0.01 ? ody/od : 0;
            o.vx += nx*240; o.vy += ny*240;
            texts.push({x:o.x,y:o.y-o.s/2-6,t:'−'+blastDmg,l:0.65,col:'#F97316'});
            if (o.hp <= 0) {
              kills++; combo++; if (combo > maxCombo) maxCombo = combo; comboT = 2.6;
              recordKillAch(o, false);
              healHouse(false);
              const mult = Math.min(5,1+Math.floor((combo-1)/3)), pts = Math.max(1, Math.round(o.pts * mult * ds.score));
              score += pts; recordBest();
              burst(o.x,o.y,o.col,10,220);
              texts.push({x:o.x,y:o.y-12,t:'+'+pts,l:0.7,col:mult>1?'#2563EB':'DEFAULT'});
              enemies.splice(k,1);
              splitMatryoshka(o, nx, ny);
              const nw = Math.floor(kills/10)+1;
              if (nw > wave) { wave = nw; if (wave >= 3 && gameMode === 'defense' && house && house.hp >= house.maxHp) unlockAch('untouchedHouse'); openUpgrades(); }
            }
          }
        }
        if (playerAlive && p.hp <= 0) {
          handlePlayerDeath();
        }
      };

      for (let i=bullets.length-1;i>=0;i--) {
        const b = bullets[i]; b.l -= dt;
        const dx = b.vx*dt, dy = b.vy*dt;
        b.x += dx; b.y += dy;
        if (b.maxD > 0) b.tr = (b.tr || 0) + Math.hypot(dx, dy);
        if (b.l<=0 || (b.maxD > 0 && b.tr >= b.maxD) || b.x<36 || b.x>W-36 || b.y<36 || b.y>H-36) {
          if (b.maxD > 0 && b.tr >= b.maxD) burst(b.x, b.y, b.fromEnemy ? '#DB2777' : '#64748B', 3, 95);
          bullets.splice(i,1); continue;
        }
        if (b.fromEnemy) {
          if (house && house.hp > 0 && circRect(b.x, b.y, b.r, house.x, house.y, house.w/2, house.h/2)) {
            damageHouse(b.dmg, b.ownerId);
            bullets.splice(i,1);
            continue;
          }
          // Enemy bolts hit player or house — never hurt allied cubes
          if (playerAlive && Math.hypot(b.x - p.x, b.y - p.y) <= b.r + p.r - 2) {
            if (p.inv <= 0 && p.dashT <= 0) {
              const dmgMult = (hasDebuff('vulnerable') ? 1.5 : 1) * (hasBuff('damageShield') ? 0.55 : 1);
              const hitDmg = Math.max(1, Math.round(b.dmg * dmgMult));
              p.hp = Math.max(0, p.hp - hitDmg); dmgTaken += hitDmg; p.inv = 0.65; shake = 0.6;
              texts.push({x:p.x,y:p.y-24,t:'−'+hitDmg,l:0.65,col:hasDebuff('vulnerable')?'#BE123C':'#DB2777'});
              burst(b.x,b.y,'#DB2777',8,180); beep(180,60,0.18,0.14,'sawtooth');
              triggerLightningChain();
              if (p.hp <= 0) { handlePlayerDeath(); playerAlive = false; }
            }
            bullets.splice(i,1);
          }
          continue;
        }
        let hitEb = false;
        for (const eb of enemyBases) {
          if (eb.hp > 0 && circRect(b.x, b.y, b.r, eb.x, eb.y, eb.w/2, eb.h/2)) {
            if (!b.fromTurret) shotsHit++;
            const isBCrit = !b.fromTurret && Math.random() < (p.crit || CRIT_BASE);
            const ebDmg = isBCrit ? b.dmg * CRIT_MULT : b.dmg;
            eb.hp = Math.max(0, eb.hp - ebDmg);
            eb.hit = 0.09;
            burst(b.x, b.y, isBCrit ? '#FACC15' : '#EF4444', 5, 140);
            texts.push({x:b.x,y:b.y-12,t:(isBCrit?'КРИТ −':'−')+fmtNum(ebDmg),l:0.65,col:isBCrit?'#F59E0B':'#DC2626'});
            bullets.splice(i,1);
            if (eb.hp <= 0) {
              burst(eb.x, eb.y, '#EF4444', 32, 360);
              burst(eb.x, eb.y, '#FACC15', 22, 300);
              rings.push({x:eb.x,y:eb.y,r:30,col:'#10B981',l:0.65,ml:0.65});
              if (!enemyBases.some(x => x.hp > 0)) {
                score += Math.round(EB_BONUS * ds.score);
                recordBest();
                openGameOver(true);
              } else {
                texts.push({x:eb.x,y:eb.y-28,t:'База уничтожена!',l:1.1,col:'#10B981'});
                beep(240, 80, 0.28, 0.16, 'sawtooth');
              }
            } else beep(380, 220, 0.05, 0.07, 'square');
            hitEb = true;
            break;
          }
        }
        if (hitEb) { if (phase !== 'playing') break; continue; }
        for (let j=enemies.length-1;j>=0;j--) {
          const e = enemies[j];
          if (!e || b.hits.includes(e.id)) continue;
          if (circRect(b.x,b.y,b.r,e.x,e.y,e.s/2,e.s/2)) {
            const isCrit = !b.fromTurret && Math.random() < (p.crit || CRIT_BASE);
            const hDmg = isCrit ? b.dmg * CRIT_MULT : b.dmg;
            b.hits.push(e.id); if (!b.fromTurret) shotsHit++; e.hp -= hDmg; e.hit = 0.09;
            if (isCrit) { texts.push({x:e.x,y:e.y-e.s/2-10,t:'КРИТ −'+fmtNum(hDmg),l:0.65,col:'#F59E0B'}); burst(b.x,b.y,'#FACC15',6,180); }
            if (b.fire) {
              if (e.burnT <= 0) e.burnTick = BURN_TICK_INT;
              e.burnT = ENEMY_BURN_DUR;
              if (b.flame || b.srcW === 'flamethrower') e.burnFromFlame = true;
              burst(b.x,b.y,'#EF4444',5,150);
            }
            const bm = Math.hypot(b.vx, b.vy) || 1;
            const baseKb = b.kb || 135;
            const hitKb = e.kind==='juggernaut'?baseKb*0.24:(e.kind==='heavy'?baseKb*0.5:baseKb);
            e.vx += (b.vx / bm) * hitKb; e.vy += (b.vy / bm) * hitKb;
            burst(b.x,b.y,e.col,4,130);
            const guarBomb = Boolean(b.flame || b.srcW === 'flamethrower' || b.srcW === 'grenade');
            const pendingBombs = [];
            if (!b.explosive && b.sr > 0) {
              const ex = e.x, ey = e.y, eid = e.id, sDmg = hDmg * (b.sm || 0.45);
              rings.push({x:ex,y:ey,r:b.sr*0.75,col:'#EA580C',l:0.22,ml:0.22});
              burst(ex,ey,'#F97316',5,140);
              for (let k=enemies.length-1;k>=0;k--) {
                const o = enemies[k];
                if (!o || o.id === eid) continue;
                if (circRect(ex, ey, b.sr, o.x, o.y, o.s/2, o.s/2)) {
                  o.hp -= sDmg; o.hit = 0.08;
                  const odx = o.x - ex, ody = o.y - ey, od = Math.hypot(odx, ody) || 1;
                  o.vx += odx/od * (o.kind==='juggernaut'?18:75); o.vy += ody/od * (o.kind==='juggernaut'?18:75);
                  texts.push({x:o.x,y:o.y-o.s/2-4,t:'−'+fmtNum(sDmg),l:0.5,col:'#EA580C'});
                  if (o.hp <= 0) {
                    if (o.kind === 'bomb' && guarBomb) {
                      pendingBombs.push(o);
                    } else {
                      kills++; combo++; if (combo > maxCombo) maxCombo = combo; comboT = 2.6;
                      recordKillAch(o, false);
                      healHouse(false);
                      const mult = Math.min(5,1+Math.floor((combo-1)/3)), pts = Math.max(1, Math.round(o.pts * mult * ds.score));
                      score += pts; recordBest();
                      burst(o.x,o.y,o.col,10,220);
                      texts.push({x:o.x,y:o.y-12,t:'+'+pts,l:0.7,col:mult>1?'#2563EB':'DEFAULT'});
                      enemies.splice(k,1);
                      if (k < j) j--;
                      splitMatryoshka(o, odx, ody);
                      const nw = Math.floor(kills/10)+1;
                      if (nw > wave) { wave = nw; openUpgrades(); }
                    }
                  }
                }
              }
            }
            if (b.explosive) {
              const ex = e.x, ey = e.y, eid = e.id;
              rings.push({x:ex,y:ey,r:EXPLOSIVE_BLAST_R*0.65,col:'#EA580C',l:0.28,ml:0.28});
              burst(ex,ey,'#F97316',9,200); burst(ex,ey,'#FACC15',5,160);
              for (let k=enemies.length-1;k>=0;k--) {
                const o = enemies[k];
                if (!o || o.id === eid) continue;
                if (circRect(ex, ey, EXPLOSIVE_BLAST_R, o.x, o.y, o.s/2, o.s/2)) {
                  o.hp -= hDmg; o.hit = 0.09;
                  const odx = o.x - ex, ody = o.y - ey, od = Math.hypot(odx, ody) || 1;
                  o.vx += odx/od * (o.kind==='juggernaut'?24:95); o.vy += ody/od * (o.kind==='juggernaut'?24:95);
                  texts.push({x:o.x,y:o.y-o.s/2-4,t:'−'+fmtNum(hDmg),l:0.55,col:'#EA580C'});
                  if (o.hp <= 0) {
                    if (o.kind === 'bomb' && guarBomb) {
                      if (!pendingBombs.includes(o)) pendingBombs.push(o);
                    } else {
                      kills++; combo++; if (combo > maxCombo) maxCombo = combo; comboT = 2.6;
                      healHouse(false);
                      const mult = Math.min(5,1+Math.floor((combo-1)/3)), pts = Math.max(1, Math.round(o.pts * mult * ds.score));
                      score += pts; recordBest();
                      burst(o.x,o.y,o.col,10,220);
                      texts.push({x:o.x,y:o.y-12,t:'+'+pts,l:0.7,col:mult>1?'#2563EB':'DEFAULT'});
                      enemies.splice(k,1);
                      if (k < j) j--;
                      splitMatryoshka(o, odx, ody);
                      const nw = Math.floor(kills/10)+1;
                      if (nw > wave) { wave = nw; openUpgrades(); }
                    }
                  }
                }
              }
            }
            for (const bm of pendingBombs) {
              const bIdx = enemies.indexOf(bm);
              if (bIdx !== -1) detonateBomb(bm, bIdx, true);
            }
            const eIdxNow = enemies.indexOf(e);
            if (eIdxNow !== -1) {
              if (e.kind === 'bomb' && ((e.hp <= 0 && guarBomb) || (ds.bombShot > 0 && Math.random() < ds.bombShot))) {
                detonateBomb(e, eIdxNow, true);
              } else if (e.hp <= 0) {
                kills++; combo++; if (combo > maxCombo) maxCombo = combo; comboT = 2.6;
                recordKillAch(e, false);
                healHouse(false);
                const mult = Math.min(5,1+Math.floor((combo-1)/3)), pts = Math.max(1, Math.round(e.pts * mult * ds.score));
                score += pts; recordBest();
                const isH = e.kind==='heavy'||e.kind==='juggernaut';
                shake = Math.min(1, shake + (e.kind==='juggernaut'?0.7:(isH?0.45:0.22)));
                burst(e.x,e.y,e.col,e.kind==='juggernaut'?26:(isH?18:10),260);
                texts.push({x:e.x,y:e.y-12,t:'+'+pts,l:0.7,col:mult>1?'#2563EB':'DEFAULT'});
                if (Math.random() < (e.kind==='juggernaut'?0.75:(isH?0.4:0.12)) && p.hp < p.maxHp) pickups.push({x:e.x,y:e.y,l:12});
                beep(260, 90, 0.14, 0.13);
                enemies.splice(eIdxNow,1);
                splitMatryoshka(e, b.vx, b.vy);
                const nw = Math.floor(kills/10)+1;
                if (nw > wave) { wave = nw; if (wave >= 3 && gameMode === 'defense' && house && house.hp >= house.maxHp) unlockAch('untouchedHouse'); openUpgrades(); }
              } else beep(b.explosive ? 160 : 320, b.explosive ? 70 : 200, b.explosive ? 0.12 : 0.04, 0.08, b.explosive ? 'sawtooth' : 'square');
            }
            if (b.pierce > 0) b.pierce--;
            else { bullets.splice(i,1); break; }
          }
        }
      }

      const slowMult = hasBuff('slowEnemies') ? 0.6 : 1;
      for (let i=enemies.length-1;i>=0;i--) {
        const e = enemies[i];
        if (!e) continue;
        e.hit = Math.max(0, e.hit - dt);
        e.atkCd = Math.max(0, (e.atkCd || 0) - dt);
        e.houseCd = Math.max(0, (e.houseCd || 0) - dt);
        if (e.burnT > 0) {
          e.burnTick -= dt;
          let burnedOut = false;
          while (e.burnTick <= 1e-6 && e.burnT > 0) {
            e.burnTick += BURN_TICK_INT;
            e.hp -= BURN_TICK_DMG;
            e.hit = 0.07;
            burst(e.x,e.y,'#EF4444',3,95);
            texts.push({x:e.x+(Math.random()-0.5)*12,y:e.y-e.s*0.5-6,t:'−'+BURN_TICK_DMG,l:0.78,col:'#EF4444'});
            if (e.hp <= 0) {
              if (e.kind === 'bomb' && e.burnFromFlame) {
                detonateBomb(e, i, true);
              } else {
                kills++; combo++; if (combo > maxCombo) maxCombo = combo; comboT = 2.6;
                recordKillAch(e, false);
                healHouse(false);
                const mult = Math.min(5,1+Math.floor((combo-1)/3)), pts = Math.max(1, Math.round(e.pts * mult * ds.score));
                score += pts; recordBest();
                const isH = e.kind==='heavy'||e.kind==='juggernaut';
                burst(e.x,e.y,e.col,e.kind==='juggernaut'?26:(isH?18:10),240);
                texts.push({x:e.x,y:e.y-12,t:'+'+pts,l:0.7,col:mult>1?'#2563EB':'DEFAULT'});
                if (Math.random() < (e.kind==='juggernaut'?0.75:(isH?0.4:0.12)) && p.hp < p.maxHp) pickups.push({x:e.x,y:e.y,l:12});
                enemies.splice(i,1);
                splitMatryoshka(e, 1, 0);
                const nw = Math.floor(kills/10)+1;
                if (nw > wave) { wave = nw; if (wave >= 3 && gameMode === 'defense' && house && house.hp >= house.maxHp) unlockAch('untouchedHouse'); openUpgrades(); }
              }
              burnedOut = true;
              break;
            }
          }
          if (burnedOut) continue;
          e.burnT = Math.max(0, e.burnT - dt);
          if (e.burnT <= 1e-6) { e.burnT = 0; e.burnFromFlame = false; }
        }
        const playerDist = playerAlive ? Math.hypot(p.x - e.x, p.y - e.y) : Infinity;
        let tx = p.x, ty = p.y;
        if (house && house.hp > 0) {
          if (e.kind === 'turret') {
            if (!playerAlive || playerDist > 135) { tx = house.x; ty = house.y; }
          } else {
            tx = house.x; ty = house.y;
          }
        }
        const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx,dy) || 1;
        const toAng = Math.atan2(dy, dx);
        const effSpd = e.spd * slowMult;
        if (e.kind === 'turret') {
          if (e.st === 'chase') {
            let mvx = 0, mvy = 0;
            if (d > 340) { mvx = dx/d*effSpd; mvy = dy/d*effSpd; }
            else if (d < 140) { mvx = -dx/d*effSpd*0.65; mvy = -dy/d*effSpd*0.65; }
            e.vx += (mvx - e.vx) * Math.min(1, dt*6);
            e.vy += (mvy - e.vy) * Math.min(1, dt*6);
            e.a = toAng;
            if (e.atkCd <= 0 && d < 580) { e.st = 'windup'; e.stT = 0.65; e.vx = 0; e.vy = 0; e.tang = toAng; }
          } else if (e.st === 'windup') {
            e.vx = 0; e.vy = 0; e.tang = toAng; e.a = toAng; e.stT -= dt;
            if (e.stT <= 0) {
              const bdmg = Math.max(8, Math.round(16 * ds.dmg));
              bullets.push({fromEnemy:true,ownerId:e.id,x:e.x+Math.cos(e.tang)*(e.s*0.5+10),y:e.y+Math.sin(e.tang)*(e.s*0.5+10),vx:Math.cos(e.tang)*660,vy:Math.sin(e.tang)*660,r:9.5,dmg:bdmg,pierce:0,hits:[],l:2.6,giant:false});
              beep(220, 110, 0.12, 0.11, 'sawtooth');
              e.st = 'recover'; e.stT = 0.5;
            }
          } else {
            e.vx = 0; e.vy = 0; e.stT -= dt;
            if (e.stT <= 0) { e.st = 'chase'; e.atkCd = 2.6 + Math.random()*0.8; }
          }
        } else if (e.kind === 'dasher') {
          if (e.st === 'chase') {
            const flank = d < 240 ? 0.55 : 0.25;
            const moveAng = toAng + flank * (e.id % 2 === 0 ? 1 : -1);
            e.vx += (Math.cos(moveAng)*effSpd - e.vx) * Math.min(1, dt*6);
            e.vy += (Math.sin(moveAng)*effSpd - e.vy) * Math.min(1, dt*6);
            e.a = toAng + Math.PI/4;
            if (e.atkCd <= 0 && d < 390 && d > 90) {
              e.st = 'windup'; e.stT = 0.55; e.tang = toAng;
              beep(420, 620, 0.08, 0.07, 'triangle');
            }
          } else if (e.st === 'windup') {
            e.vx *= Math.pow(0.002, dt); e.vy *= Math.pow(0.002, dt);
            e.stT -= dt; e.a = e.tang + Math.PI/4;
            if (e.stT <= 0) {
              e.st = 'dash'; e.stT = 0.28;
              e.vx = Math.cos(e.tang) * 440 * slowMult;
              e.vy = Math.sin(e.tang) * 440 * slowMult;
              burst(e.x, e.y, '#0D9488', 5, 160);
            }
          } else if (e.st === 'dash') {
            e.stT -= dt;
            if (e.stT <= 0) { e.st = 'recover'; e.stT = 0.35; }
          } else {
            e.vx *= Math.pow(0.01, dt); e.vy *= Math.pow(0.01, dt);
            e.stT -= dt;
            if (e.stT <= 0) { e.st = 'chase'; e.atkCd = 2.0 + Math.random()*0.9; }
          }
        } else {
          const accel = e.kind==='juggernaut'?3:6;
          e.vx += (dx/d*effSpd - e.vx) * Math.min(1, dt*accel);
          e.vy += (dy/d*effSpd - e.vy) * Math.min(1, dt*accel);
          e.a += dt * slowMult * (e.kind==='matryoshkaMini'?3.4:(e.kind==='bomb'?0.9:(e.kind==='juggernaut'?0.45:1.2)));
        }
        // Soft separation between cubes
        for (let j=i-1;j>=0;j--) {
          const o = enemies[j];
          const sdx = e.x - o.x, sdy = e.y - o.y, sd = Math.hypot(sdx, sdy) || 0.1;
          const minSep = (e.s + o.s) * 0.58;
          if (sd < minSep) {
            const push = (minSep - sd) * 3.8 * dt, nx = sdx/sd, ny = sdy/sd;
            e.x += nx*push; e.y += ny*push; o.x -= nx*push; o.y -= ny*push;
          }
        }
        e.x = Math.max(36+e.s/2, Math.min(W-36-e.s/2, e.x + e.vx*dt));
        e.y = Math.max(36+e.s/2, Math.min(H-36-e.s/2, e.y + e.vy*dt));
        // Enemy contact with central house
        if (house && house.hp > 0) {
          const hr = pushOutOfRect(e.x, e.y, e.s * 0.5, house.x, house.y, house.w, house.h);
          if (hr.hit) {
            if (e.kind === 'bomb') {
              detonateBomb(e, i, false);
              continue;
            }
            e.x = hr.x; e.y = hr.y;
            if (e.houseCd <= 0) {
              damageHouse(e.dmg, e.id);
              e.houseCd = HOUSE_HIT_CD;
              if (phase !== 'playing') break;
            }
            const hdx = e.x - house.x, hdy = e.y - house.y, hd = Math.hypot(hdx, hdy) || 1;
            const hnx = hdx/hd, hny = hdy/hd;
            const hvn = e.vx*hnx + e.vy*hny;
            if (hvn < 0) { e.vx -= hvn*hnx; e.vy -= hvn*hny; }
          }
        }
        const contactHit = playerDashing
          ? segCircRect(prevPx,prevPy,p.x,p.y,p.r+1,e.x,e.y,e.s*0.5,e.s*0.5)
          : circRect(p.x,p.y,p.r+1,e.x,e.y,e.s*0.5,e.s*0.5);
        if (playerAlive && contactHit) {
          if (playerDashing) {
            if (p.dashDamageHits < 3 && !p.dashHitIds.includes(e.id)) {
              p.dashHitIds.push(e.id);
              if (Math.random() < 0.4) {
                p.dashDamageHits++;
                e.hp -= 14; e.hit = 0.1;
                const bdx = e.x - p.x, bdy = e.y - p.y, bd = Math.hypot(bdx, bdy);
                const nx = bd > 0.01 ? bdx/bd : p.dashDirX, ny = bd > 0.01 ? bdy/bd : p.dashDirY;
                const bDist = e.kind==='juggernaut'?8:(e.kind==='heavy'?14:22);
                e.x = Math.max(36+e.s/2, Math.min(W-36-e.s/2, e.x + nx*bDist));
                e.y = Math.max(36+e.s/2, Math.min(H-36-e.s/2, e.y + ny*bDist));
                const kb = e.kind==='juggernaut'?80:(e.kind==='heavy'?150:260);
                e.vx += nx*kb; e.vy += ny*kb;
                burst(e.x,e.y,'#60A5FA',7,190);
                texts.push({x:e.x,y:e.y-e.s/2-6,t:'−14',l:0.65,col:'#2563EB'});
                shake = Math.min(1, shake + 0.18);
                if (e.hp <= 0) {
                  kills++; combo++; if (combo > maxCombo) maxCombo = combo; comboT = 2.6;
                  recordKillAch(e, true);
                  healHouse(true);
                  const mult = Math.min(5,1+Math.floor((combo-1)/3)), pts = Math.max(1, Math.round(e.pts * mult * ds.score));
                  score += pts; recordBest();
                  burst(e.x,e.y,e.col,e.kind==='juggernaut'?26:12,240);
                  texts.push({x:e.x,y:e.y-12,t:'+'+pts,l:0.7,col:mult>1?'#2563EB':'DEFAULT'});
                  enemies.splice(i,1);
                  splitMatryoshka(e, nx, ny);
                  const nw = Math.floor(kills/10)+1;
                  if (nw > wave) { wave = nw; if (wave >= 3 && gameMode === 'defense' && house && house.hp >= house.maxHp) unlockAch('untouchedHouse'); openUpgrades(); }
                  continue;
                } else {
                  beep(340, 190, 0.06, 0.09, 'square');
                  if (p.inv <= 0) {
                    const dmgMult = (hasDebuff('vulnerable') ? 1.5 : 1) * (hasBuff('damageShield') ? 0.55 : 1);
                    const reduced = Math.max(1, Math.round(Math.max(1, Math.round(e.dmg * 0.5)) * dmgMult));
                    p.hp = Math.max(0, p.hp - reduced); dmgTaken += reduced; p.inv = 0.65; shake = Math.min(1, shake + 0.45);
                    texts.push({x:p.x,y:p.y-24,t:'−'+reduced,l:0.65,col:hasDebuff('vulnerable')?'#BE123C':'#E14D43'});
                    burst(p.x,p.y,'#E14D43',8,180); beep(180,60,0.16,0.13,'sawtooth');
                    triggerLightningChain();
                    if (p.hp <= 0) { handlePlayerDeath(); playerAlive = false; break; }
                    if (!enemies.includes(e)) continue;
                  }
                }
              }
            }
          } else if (p.inv <= 0) {
            if (e.kind === 'bomb') {
              detonateBomb(e, i, false);
              if (playerAlive && p.hp <= 0) { handlePlayerDeath(); playerAlive = false; break; }
              continue;
            } else {
              const dmgMult = (hasDebuff('vulnerable') ? 1.5 : 1) * (hasBuff('damageShield') ? 0.55 : 1);
              const hitDmg = Math.max(0, Math.round(e.dmg * dmgMult));
              p.hp = Math.max(0, p.hp - hitDmg); dmgTaken += hitDmg; p.inv = 0.65; shake = 0.65;
              const pdx2 = p.x - e.x, pdy2 = p.y - e.y, pd2 = Math.hypot(pdx2, pdy2) || 1;
              p.vx += pdx2/pd2*240; p.vy += pdy2/pd2*240;
              texts.push({x:p.x,y:p.y-24,t:'−'+hitDmg,l:0.65,col:hasDebuff('vulnerable')?'#BE123C':'#E14D43'});
              burst(p.x,p.y,'#E14D43',10,220); beep(180,60,0.2,0.16,'sawtooth');
              triggerLightningChain();
            }
            if (p.hp <= 0) {
              handlePlayerDeath(); playerAlive = false; break;
            }
            if (!enemies.includes(e)) continue;
          }
        }
        // Solid push-out so enemies can never sit inside the player
        if (playerAlive && !playerDashing) {
          const pdx = e.x - p.x, pdy = e.y - p.y, pd = Math.hypot(pdx, pdy);
          const minDist = p.r + e.s * 0.52;
          if (pd < minDist) {
            const nx = pd > 0.01 ? pdx/pd : Math.cos(e.id), ny = pd > 0.01 ? pdy/pd : Math.sin(e.id);
            e.x = Math.max(36+e.s/2, Math.min(W-36-e.s/2, p.x + nx*minDist));
            e.y = Math.max(36+e.s/2, Math.min(H-36-e.s/2, p.y + ny*minDist));
            if (Math.hypot(e.x - p.x, e.y - p.y) < minDist) {
              p.x = Math.max(36+p.r, Math.min(W-36-p.r, e.x - nx*minDist));
              p.y = Math.max(36+p.r, Math.min(H-36-p.r, e.y - ny*minDist));
            }
            const vn = e.vx*nx + e.vy*ny;
            if (vn < 0) { e.vx -= vn*nx; e.vy -= vn*ny; }
          }
        }
      }

      for (let i=pickups.length-1;i>=0;i--) {
        const pk = pickups[i]; pk.l -= dt;
        if (pk.l<=0) { pickups.splice(i,1); continue; }
        if (playerAlive && Math.hypot(p.x-pk.x,p.y-pk.y) < p.r+16) {
          const beforeHp = p.hp;
          p.hp = Math.min(p.maxHp, p.hp+25);
          const healedHp = Math.round(p.hp - beforeHp);
          if (healedHp > 0) addAchStat('medkitHeal', healedHp);
          texts.push({x:pk.x,y:pk.y-12,t:healedHp>0?'+'+healedHp+' HP':'+HP',l:0.75,col:'#10B981'});
          beep(520,880,0.16,0.1,'sine'); pickups.splice(i,1);
        }
      }

      for (let i=parts.length-1;i>=0;i--) {
        const pt = parts[i]; pt.l -= dt; pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.vx *= 0.93; pt.vy *= 0.93; pt.a += pt.sp*dt;
        if (pt.l<=0) parts.splice(i,1);
      }
      for (let i=rings.length-1;i>=0;i--) {
        const rg = rings[i]; rg.l -= dt; rg.r += 180*dt;
        if (rg.l<=0) rings.splice(i,1);
      }
      for (let i=lightningArcs.length-1;i>=0;i--) {
        lightningArcs[i].l -= dt;
        if (lightningArcs[i].l<=0) lightningArcs.splice(i,1);
      }
      for (let i=texts.length-1;i>=0;i--) {
        const tx = texts[i]; tx.l -= dt; tx.y -= 44*dt; if (tx.l<=0) texts.splice(i,1);
      }
      syncHud();
    }

    const mpScrEl = document.getElementById('mpScreen');
    if (mpScrEl && !mpScrEl.classList.contains('hidden')) { requestAnimationFrame(loop); return; }
    const dark = theme === 'dark';
    ctx.save();
    if (shake > 0) ctx.translate((Math.random()*2-1)*shake*shake*10, (Math.random()*2-1)*shake*shake*10);
    const vtPal = getVtPal(dark);
    ctx.fillStyle = vtPal.bg; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle = vtPal.gl; ctx.lineWidth = 1; ctx.beginPath();
    for (let x=48;x<W;x+=48){ctx.moveTo(x,0);ctx.lineTo(x,H);}
    for (let y=48;y<H;y+=48){ctx.moveTo(0,y);ctx.lineTo(W,y);}
    ctx.stroke();
    ctx.fillStyle = vtPal.dot;
    for (let x=48;x<W;x+=48) for (let y=48;y<H;y+=48) ctx.fillRect(x-1,y-1,2.5,2.5);
    ctx.strokeStyle = vtPal.brd; ctx.lineWidth=2; ctx.strokeRect(36,36,W-72,H-72);
    if (visualTheme === 'newyear') {
      ctx.save(); ctx.fillStyle = dark ? 'rgba(224,242,254,0.72)' : '#fff'; ctx.strokeStyle = dark ? '#38BDF8' : '#93C5FD'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(44,40); ctx.quadraticCurveTo(70,28,106,38); ctx.quadraticCurveTo(132,32,152,41); ctx.lineTo(44,41); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W-44,40); ctx.quadraticCurveTo(W-70,28,W-106,38); ctx.quadraticCurveTo(W-132,32,W-152,41); ctx.lineTo(W-44,41); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (visualTheme === 'halloween') {
      ctx.save(); ctx.strokeStyle = dark ? 'rgba(216,180,254,0.35)' : 'rgba(88,28,135,0.25)'; ctx.lineWidth = 1.3;
      for (const [ox,oy,dx,dy] of [[36,36,1,1],[W-36,36,-1,1],[36,H-36,1,-1],[W-36,H-36,-1,-1]]) {
        for (const r of [24,44,64]) { ctx.beginPath(); ctx.moveTo(ox+dx*r,oy); ctx.quadraticCurveTo(ox+dx*r*0.56,oy+dy*r*0.56,ox,oy+dy*r); ctx.stroke(); }
      }
      ctx.restore();
    } else if (visualTheme === 'meme') {
      ctx.save(); ctx.font='800 11px ui-monospace,monospace'; ctx.fillStyle = dark ? 'rgba(196,181,253,0.42)' : 'rgba(91,75,122,0.36)';
      ctx.textAlign='left'; ctx.fillText('STONKS ↗', 54, H-50); ctx.textAlign='right'; ctx.fillText('SUSSY FIELD', W-54, H-50); ctx.restore();
    }

    for (const a of ambient) {
      ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(a.a); ctx.globalAlpha = phase==='title'?0.24:0.12;
      ctx.fillStyle=a.col; ctx.fillRect(-a.s/2,-a.s/2,a.s,a.s); ctx.strokeStyle=vtPal.eb; ctx.lineWidth=1.5; ctx.strokeRect(-a.s/2,-a.s/2,a.s,a.s); ctx.restore();
    }
    ctx.globalAlpha = 1;
    drawVtWeather(dark);

    for (const tr of traps) drawTrap(tr);
    for (const bp of buffPickups) drawBuff(bp);

    for (const pk of pickups) {
      ctx.save(); ctx.translate(pk.x,pk.y+Math.sin(now*0.005)*3);
      ctx.fillStyle=visualTheme==='newyear'?'#FEF2F2':'#fff'; ctx.fillRect(-11,-11,22,22);
      ctx.strokeStyle=visualTheme==='classic'?'#182230':vtPal.eb; ctx.lineWidth=2; ctx.strokeRect(-11,-11,22,22);
      ctx.fillStyle=visualTheme==='halloween'?'#10B981':(visualTheme==='meme'?'#16A34A':'#DC2626');
      ctx.fillRect(-3,-7,6,14); ctx.fillRect(-7,-3,14,6);
      ctx.restore();
    }
    for (const b of bullets) {
      if (b.fromEnemy) {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.fillStyle = '#DB2777'; ctx.fillRect(-b.r,-b.r,b.r*2,b.r*2);
        ctx.strokeStyle='#182230'; ctx.lineWidth=b.r>=8.5?2.2:1.8; ctx.strokeRect(-b.r,-b.r,b.r*2,b.r*2);
        if (b.r >= 8.5) { ctx.fillStyle='#FDF2F8'; ctx.fillRect(-b.r*0.4,-b.r*0.4,b.r*0.8,b.r*0.8); }
        ctx.restore();
      } else {
        ctx.save();
        if (b.maxD > 0) {
          const rem = Math.max(0, 1 - (b.tr || 0) / b.maxD);
          if (rem < 0.18) ctx.globalAlpha = 0.22 + (rem / 0.18) * 0.78;
        }
        if (b.flame) {
          const prog = b.maxD > 0 ? Math.min(1, (b.tr || 0) / b.maxD) : 0;
          const pr = b.r * (0.85 + prog * 0.95);
          ctx.globalAlpha = (1 - prog * 0.68) * (ctx.globalAlpha || 1);
          ctx.fillStyle = prog < 0.35 ? '#FACC15' : (prog < 0.72 ? '#F97316' : '#EF4444');
          ctx.beginPath(); ctx.arc(b.x, b.y, pr, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = 'rgba(255,247,205,0.55)'; ctx.beginPath(); ctx.arc(b.x - pr*0.15, b.y - pr*0.15, pr*0.45, 0, Math.PI*2); ctx.fill();
          ctx.restore();
          continue;
        }
        if (b.fire) {
          ctx.strokeStyle = 'rgba(239,68,68,0.55)'; ctx.lineWidth = b.r * 1.1; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.fillStyle = b.fire ? '#EF4444' : (b.explosive ? '#EA580C' : (b.giant ? '#10B981' : (b.pierce > 0 ? '#A78BFA' : (b.dmg >= 3 ? '#FB923C' : '#FACC15'))));
        ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle=b.fire?'#991B1B':(b.explosive?'#7C2D12':'#182230'); ctx.lineWidth=b.giant?2.8:2; ctx.stroke();
        if (b.fire || b.explosive) { ctx.fillStyle='#FACC15'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*0.44,0,Math.PI*2); ctx.fill(); }
        ctx.restore();
      }
    }
    const drawCubeBody = (e, px, py, rot, alpha) => {
      const hit = alpha === 1 && e.hit > 0;
      const hs = e.s / 2;
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(px, py); ctx.rotate(rot);
      if (visualTheme !== 'classic' && !hit) {
        const tc = getVtEnemyCol(e.kind, e.col);
        ctx.fillStyle = tc; ctx.fillRect(-hs,-hs,e.s,e.s);
        ctx.strokeStyle = getVtEnemyStroke(e.kind, '#182230', dark); ctx.lineWidth = e.kind === 'juggernaut' ? 3.6 : 2.4; ctx.strokeRect(-hs,-hs,e.s,e.s);
        if (drawVtFace(e, hs)) { ctx.restore(); return; }
      }
      if (e.kind === 'bomb') {
        ctx.fillStyle = hit?'#fff':'#1F2937'; ctx.fillRect(-e.s/2,-e.s/2,e.s,e.s);
        ctx.strokeStyle = '#F97316'; ctx.lineWidth = 3; ctx.strokeRect(-e.s/2,-e.s/2,e.s,e.s);
        if (!hit) {
          const pl = 0.55 + Math.sin(now*0.015 + e.id)*0.45;
          ctx.fillStyle='#EF4444'; ctx.beginPath(); ctx.arc(0,0,7+pl*2,0,Math.PI*2); ctx.fill();
          ctx.fillStyle='#FACC15'; ctx.beginPath(); ctx.arc(0,0,4,0,Math.PI*2); ctx.fill();
          ctx.strokeStyle='#E5E7EB'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-e.s/2); ctx.lineTo(4,-e.s/2-6); ctx.stroke();
          ctx.fillStyle=pl>0.5?'#FACC15':'#F97316'; ctx.beginPath(); ctx.arc(4.5,-e.s/2-7,3,0,Math.PI*2); ctx.fill();
        }
      } else if (e.kind === 'turret') {
        const planted = e.st === 'windup' || e.st === 'recover';
        ctx.fillStyle = hit?'#fff':'#831843'; ctx.fillRect(-hs,-hs,e.s,e.s);
        ctx.strokeStyle = '#DB2777'; ctx.lineWidth = 3; ctx.strokeRect(-hs,-hs,e.s,e.s);
        if (!hit) {
          ctx.fillStyle='#DB2777'; ctx.fillRect(hs-4,-5.5,13,11);
          ctx.strokeStyle='#182230'; ctx.lineWidth=1.8; ctx.strokeRect(hs-4,-5.5,13,11);
          ctx.fillStyle=planted?'#FDF2F8':'#F472B6'; ctx.fillRect(hs+4,-3,3,6);
          ctx.strokeStyle=planted?'#FBCFE8':'#DB2777'; ctx.lineWidth=2; ctx.strokeRect(-hs+6,-hs+6,e.s-12,e.s-12);
          ctx.fillStyle=planted?'#FDF2F8':'#F472B6'; ctx.beginPath(); ctx.arc(0,0,planted?6.5:5,0,Math.PI*2); ctx.fill();
          ctx.fillStyle='#182230'; ctx.beginPath(); ctx.arc(1,0,2.4,0,Math.PI*2); ctx.fill();
        }
      } else if (e.kind === 'juggernaut') {
        ctx.fillStyle = hit?'#fff':'#334155'; ctx.fillRect(-hs,-hs,e.s,e.s);
        ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 3.6; ctx.strokeRect(-hs,-hs,e.s,e.s);
        if (!hit) {
          ctx.strokeStyle='#94A3B8'; ctx.lineWidth=2.4; ctx.strokeRect(-hs+8,-hs+8,e.s-16,e.s-16);
          ctx.fillStyle='#0F172A'; ctx.fillRect(-hs+13,-hs+13,e.s-26,e.s-26);
          ctx.fillStyle='#E11D48'; ctx.fillRect(-5,-11,10,22); ctx.fillRect(-11,-5,22,10);
          ctx.fillStyle='#FDA4AF'; ctx.fillRect(-3,-3,6,6);
          ctx.fillStyle='#CBD5E1';
          const r = hs - 6;
          ctx.fillRect(-r-2,-r-2,4,4); ctx.fillRect(r-2,-r-2,4,4);
          ctx.fillRect(-r-2,r-2,4,4); ctx.fillRect(r-2,r-2,4,4);
        }
      } else if (e.kind === 'matryoshka') {
        const isz = e.s * 0.56, ih = isz / 2;
        ctx.fillStyle = hit?'#fff':'#16A34A'; ctx.fillRect(-hs,-hs,e.s,e.s);
        ctx.strokeStyle = '#182230'; ctx.lineWidth = 2.4; ctx.strokeRect(-hs,-hs,e.s,e.s);
        if (!hit) {
          ctx.fillStyle='#84CC16'; ctx.fillRect(-ih,-ih,isz,isz);
          ctx.strokeStyle='#182230'; ctx.lineWidth=1.8; ctx.strokeRect(-ih,-ih,isz,isz);
          ctx.fillStyle='#182230'; ctx.fillRect(-4.5,-3,3,3); ctx.fillRect(1.5,-3,3,3);
        }
      } else if (e.kind === 'matryoshkaMini') {
        ctx.fillStyle=hit?'#fff':'#84CC16'; ctx.fillRect(-e.s/2,-e.s/2,e.s,e.s);
        ctx.strokeStyle='#182230'; ctx.lineWidth=2; ctx.strokeRect(-e.s/2,-e.s/2,e.s,e.s);
        if (!hit) { ctx.fillStyle='#182230'; ctx.fillRect(-4,-2.5,2.6,2.6); ctx.fillRect(1.4,-2.5,2.6,2.6); }
      } else {
        ctx.fillStyle=hit?'#fff':e.col; ctx.fillRect(-e.s/2,-e.s/2,e.s,e.s);
        ctx.strokeStyle='#182230'; ctx.lineWidth=2.3; ctx.strokeRect(-e.s/2,-e.s/2,e.s,e.s);
        if (!hit) { ctx.fillStyle='#182230'; ctx.fillRect(-5,-4,3.5,3.5); ctx.fillRect(2,-4,3.5,3.5); }
      }
      ctx.restore();
    };
    const dblDeb = debuffs.find(d => d.kind === 'doubleVision' && d.rem > 0);
    if (phase === 'playing' && dblDeb) {
      const el = dblDeb.dur - dblDeb.rem;
      const fd = Math.max(0, Math.min(1, el / 0.25, dblDeb.rem / 0.45));
      for (const e of enemies) {
        const ba = e.id * 2.3999632 + Math.sin(runTime * 1.6 + e.id * 0.7) * 0.35;
        const dd = Math.max(e.s * 1.15, 42) + Math.sin(runTime * 2.8 + e.id) * 6;
        const ao = Math.sin(runTime * 2.1 + e.id) * 0.14;
        drawCubeBody(e, e.x + Math.cos(ba) * dd, e.y + Math.sin(ba) * dd, e.a + ao, 0.6 * fd);
      }
    }
    if (house && phase !== 'title' && house.hp > 0) {
      const hw = house.w/2, hh = house.h/2, hr = Math.max(0, house.hp / house.maxHp);
      const ic = hr > 0.6 ? '#2563EB' : (hr > 0.3 ? '#F59E0B' : '#EF4444');
      ctx.save(); ctx.translate(house.x, house.y);
      ctx.beginPath(); ctx.ellipse(0, 5, hw+6, hh+4, 0, 0, Math.PI*2);
      ctx.fillStyle = dark ? 'rgba(2,6,23,0.42)' : 'rgba(24,34,48,0.14)'; ctx.fill();
      ctx.fillStyle = house.hit > 0 ? '#fff' : (dark ? '#1E293B' : '#fff');
      ctx.fillRect(-hw, -hh, house.w, house.h);
      ctx.strokeStyle = house.hit > 0 ? ic : (visualTheme !== 'classic' ? vtPal.eb : (dark ? '#CBD5E1' : '#182230'));
      ctx.lineWidth = 3; ctx.strokeRect(-hw, -hh, house.w, house.h);
      const cr = Math.min(house.w, house.h) * 0.32;
      ctx.beginPath(); ctx.arc(0, 0, cr, 0, Math.PI*2);
      ctx.fillStyle = house.hit > 0 ? '#fff' : ic; ctx.fill();
      ctx.strokeStyle = dark ? '#0F172A' : '#182230'; ctx.lineWidth = 2.4; ctx.stroke();
      if (house.hasTurret) {
        const bLen = cr + 9 - (house.recoil || 0);
        ctx.save(); ctx.rotate(house.ang || -Math.PI/2);
        if (house.flash > 0) { ctx.beginPath(); ctx.arc(bLen + 4, 0, 6, 0, Math.PI*2); ctx.fillStyle = '#FACC15'; ctx.fill(); }
        ctx.fillStyle = house.hit > 0 ? '#fff' : (dark ? '#E2E8F0' : '#182230');
        ctx.fillRect(-2, -4.4, bLen + 2, 8.8);
        ctx.strokeStyle = dark ? '#0F172A' : '#182230'; ctx.lineWidth = 1.8; ctx.strokeRect(-2, -4.4, bLen + 2, 8.8);
        ctx.restore();
        ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI*2);
        ctx.fillStyle = house.hit > 0 ? '#fff' : (dark ? '#0F172A' : '#fff'); ctx.fill();
        ctx.strokeStyle = dark ? '#E2E8F0' : '#182230'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI*2);
        ctx.fillStyle = ic; ctx.fill();
      }
      const bw = house.w + 6, bx = -bw/2, by = hh + 9;
      ctx.fillStyle = dark ? 'rgba(15,23,42,0.85)' : 'rgba(24,34,48,0.16)'; ctx.fillRect(bx, by, bw, 6);
      ctx.fillStyle = ic; ctx.fillRect(bx, by, bw * hr, 6);
      ctx.strokeStyle = visualTheme !== 'classic' ? vtPal.eb : (dark ? '#94A3B8' : '#182230'); ctx.lineWidth = 1.3; ctx.strokeRect(bx, by, bw, 6);
      drawVtBaseTop(hw, hh, 'house');
      ctx.restore();
    }
    if (phase !== 'title') {
      for (const eb of enemyBases) {
        if (eb.hp <= 0) continue;
        const hw = eb.w/2, hh = eb.h/2, er = Math.max(0, eb.hp / eb.maxHp);
        const tCr = Math.min(eb.w * 0.24, eb.h * 0.13);
        ctx.save(); ctx.translate(eb.x, eb.y);
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, eb.range, 0, Math.PI*2);
        ctx.strokeStyle = dark ? 'rgba(239,68,68,0.24)' : 'rgba(220,38,38,0.18)'; ctx.lineWidth = 1.6; ctx.setLineDash([10,10]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, 6, hw+9, hh+7, 0, 0, Math.PI*2);
        ctx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(24,34,48,0.16)'; ctx.fill();
        ctx.fillStyle = eb.hit > 0 ? '#fff' : (dark ? '#7F1D1D' : '#FEE2E2');
        ctx.fillRect(-hw, -hh, eb.w, eb.h);
        ctx.strokeStyle = eb.hit > 0 ? '#EF4444' : (dark ? '#FCA5A5' : '#991B1B'); ctx.lineWidth = 3.2; ctx.strokeRect(-hw, -hh, eb.w, eb.h);
        const pw = Math.min(1.0, Math.max(0.35, eb.spawnInt * 0.45));
        const hpulse = eb.spawnT < pw ? 1 - eb.spawnT / pw : 0;
        ctx.beginPath(); ctx.arc(0, 0, 13 + hpulse*3, 0, Math.PI*2); ctx.fillStyle = dark ? '#450A0A' : '#FCA5A5'; ctx.fill();
        ctx.strokeStyle = hpulse > 0 ? '#F97316' : '#991B1B'; ctx.lineWidth = 2; ctx.stroke();
        for (const t of eb.turrets) {
          ctx.save(); ctx.translate(0, t.oy);
          ctx.beginPath(); ctx.arc(0, 0, tCr, 0, Math.PI*2); ctx.fillStyle = eb.hit > 0 ? '#fff' : (t.inR ? '#DC2626' : '#B91C1C'); ctx.fill();
          ctx.strokeStyle = dark ? '#0F172A' : '#182230'; ctx.lineWidth = 2.4; ctx.stroke();
          const bLen = tCr + 10 - t.recoil;
          ctx.save(); ctx.rotate(t.ang);
          if (t.flash > 0) { ctx.beginPath(); ctx.arc(bLen+4, 0, 6, 0, Math.PI*2); ctx.fillStyle = '#FACC15'; ctx.fill(); }
          ctx.fillStyle = eb.hit > 0 ? '#fff' : (dark ? '#E2E8F0' : '#182230');
          ctx.fillRect(-2, -4.4, bLen + 2, 8.8); ctx.strokeStyle = dark ? '#0F172A' : '#182230'; ctx.lineWidth = 1.8; ctx.strokeRect(-2, -4.4, bLen + 2, 8.8);
          ctx.restore();
          ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI*2); ctx.fillStyle = eb.hit > 0 ? '#fff' : (dark ? '#0F172A' : '#fff'); ctx.fill();
          ctx.strokeStyle = dark ? '#E2E8F0' : '#182230'; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
        }
        const bw = eb.w + 10, bx = -bw/2, by = -hh - 16;
        ctx.fillStyle = dark ? 'rgba(15,23,42,0.88)' : 'rgba(24,34,48,0.18)'; ctx.fillRect(bx, by, bw, 7);
        ctx.fillStyle = er > 0.5 ? '#DC2626' : (er > 0.25 ? '#F97316' : '#EAB308'); ctx.fillRect(bx, by, bw * er, 7);
        ctx.strokeStyle = visualTheme !== 'classic' ? vtPal.eb : (dark ? '#FCA5A5' : '#182230'); ctx.lineWidth = 1.4; ctx.strokeRect(bx, by, bw, 7);
        drawVtBaseTop(hw, hh, 'enemyBase');
        ctx.restore();
      }
    }
    for (const e of enemies) {
      if (e.kind === 'turret' && e.st === 'windup') {
        ctx.save(); ctx.strokeStyle='#DB2777'; ctx.globalAlpha=0.7; ctx.lineWidth=2.2; ctx.setLineDash([7,6]);
        ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.lineTo(e.x+Math.cos(e.tang)*390,e.y+Math.sin(e.tang)*390); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }
      if (e.kind === 'dasher' && e.st === 'windup') {
        const dtg = Math.max(0, 1 - e.stT / 0.55);
        ctx.save(); ctx.strokeStyle='#0D9488'; ctx.globalAlpha=0.35+dtg*0.5; ctx.lineWidth=2.4; ctx.setLineDash([7,6]);
        ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.lineTo(e.x+Math.cos(e.tang)*190,e.y+Math.sin(e.tang)*190); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }
      if (e.kind === 'bomb') {
        const dp = Math.hypot(p.x - e.x, p.y - e.y);
        if (dp < BOMB_BLAST_R * 1.15) {
          ctx.save(); ctx.beginPath(); ctx.arc(e.x, e.y, BOMB_BLAST_R, 0, Math.PI*2);
          ctx.fillStyle = 'rgba(249,115,22,0.08)'; ctx.fill();
          ctx.setLineDash([7,7]); ctx.strokeStyle = 'rgba(249,115,22,0.6)'; ctx.lineWidth = 2; ctx.stroke();
          ctx.setLineDash([]); ctx.restore();
        }
      }
      drawCubeBody(e, e.x, e.y, e.a, 1);
      if (e.burnT > 0) {
        const flick = 0.72 + Math.sin(now * 0.018 + e.id) * 0.28;
        ctx.save();
        ctx.strokeStyle = flick > 0.85 ? '#F97316' : '#EF4444';
        ctx.globalAlpha = flick;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(e.x - e.s/2 - 4, e.y - e.s/2 - 4, e.s + 8, e.s + 8);
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (e.kind === 'juggernaut' || (e.hp < e.maxHp && e.maxHp >= 2)) {
        const bw = e.kind === 'juggernaut' ? e.s + 6 : e.s;
        const bh = e.kind === 'juggernaut' ? 6 : 4;
        const bx = e.x - bw/2, by = e.y - e.s/2 - (e.kind === 'juggernaut' ? 14 : 10);
        ctx.fillStyle = e.kind === 'juggernaut' ? 'rgba(15,23,42,0.72)' : 'rgba(24,34,48,0.2)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = getVtEnemyCol(e.kind, e.col); ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);
        ctx.strokeStyle = getVtEnemyStroke(e.kind, e.kind === 'juggernaut' ? '#94A3B8' : '#182230', dark); ctx.lineWidth = 1.2; ctx.strokeRect(bx, by, bw, bh);
      }
    }
    if (phase !== 'gameover' && respawnT <= 0 && !(phase === 'title' && difficulty === 'custom')) {
      const px = phase==='title'?W/2:p.x, py = phase==='title'?Math.min(H-96,H/2+150):p.y;
      const pang = phase==='title'?Math.atan2(mouseY-py,mouseX-px):p.ang;
      ctx.save(); ctx.translate(px,py);
      if (phase === 'playing' && buffs.length > 0) {
        const bc = BUFF_SPECS[buffs[0].kind].col;
        ctx.save();
        ctx.beginPath(); ctx.arc(0,0,p.r+(debuffs.length>0?11:6),0,Math.PI*2);
        ctx.strokeStyle=bc; ctx.globalAlpha=0.72; ctx.lineWidth=2.4; ctx.stroke();
        ctx.restore();
      }
      if (phase === 'playing' && debuffs.length > 0) {
        const dc = TRAP_SPECS[debuffs[0].kind].col;
        ctx.save();
        ctx.beginPath(); ctx.arc(0,0,p.r+6,0,Math.PI*2);
        ctx.setLineDash([5,5]); ctx.strokeStyle=dc; ctx.lineWidth=2.4; ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (p.rel) {
        const pr = 1 - p.relT/p.relDur;
        ctx.beginPath(); ctx.arc(0,0,p.r+10,0,Math.PI*2); ctx.strokeStyle=dark?'rgba(148,163,184,0.25)':'rgba(24,34,48,0.16)'; ctx.lineWidth=4; ctx.stroke();
        ctx.beginPath(); ctx.arc(0,0,p.r+10,-Math.PI/2,-Math.PI/2+Math.PI*2*pr); ctx.strokeStyle=playerStyle.color; ctx.lineWidth=4; ctx.stroke();
      }
      ctx.globalAlpha = (p.inv>0 && Math.floor(p.inv*18)%2===0) ? 0.5 : 1;
      ctx.rotate(pang);
      drawWpnBarrel(ctx, wpnState.equipped, p.r, p.recoil, 1, p.up.damage, p.pierce > 0, p.multi >= 2 && p.up.multishot > 0);
      ctx.beginPath(); ctx.arc(0,0,p.r,0,Math.PI*2); ctx.fillStyle=playerStyle.color; ctx.fill();
      ctx.strokeStyle = vtPal.eb; ctx.lineWidth=2.6; ctx.stroke();
      drawVtPlayerHat(p.r, pang);
      drawPlayerEyes(ctx, playerStyle.eyeStyle, p.r / 19);
      drawVtPlayerAcc(p.r);
      ctx.restore();
    }
    if (phase === 'playing' && respawnT > 0 && house) {
      const lbl = 'Возрождение · ' + respawnT.toFixed(1) + 'с';
      ctx.save(); ctx.font='700 13px ui-monospace,monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
      const tw = ctx.measureText(lbl).width + 16, ay = house.y - house.h/2 - 24;
      ctx.fillStyle = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)';
      ctx.fillRect(house.x - tw/2, ay - 12, tw, 24);
      ctx.strokeStyle = dark ? '#60A5FA' : '#2563EB'; ctx.lineWidth = 2;
      ctx.strokeRect(house.x - tw/2, ay - 12, tw, 24);
      ctx.fillStyle = dark ? '#E2E8F0' : '#182230';
      ctx.fillText(lbl, house.x, ay);
      ctx.restore();
    }
    for (const pt of parts) {
      ctx.save(); ctx.globalAlpha=Math.max(0,pt.l/pt.ml); ctx.translate(pt.x,pt.y); ctx.rotate(pt.a);
      ctx.fillStyle=pt.col; ctx.fillRect(-pt.s/2,-pt.s/2,pt.s,pt.s); ctx.restore();
    }
    for (const rg of rings) {
      const t = Math.max(0, rg.l / rg.ml);
      ctx.save(); ctx.globalAlpha=t; ctx.beginPath(); ctx.arc(rg.x,rg.y,rg.r,0,Math.PI*2);
      ctx.strokeStyle=rg.col; ctx.lineWidth=3.5*t; ctx.stroke(); ctx.restore();
    }
    if (lightningArcs.length > 0) {
      ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
      for (const arc of lightningArcs) {
        const a = Math.max(0, arc.l / arc.ml), dx = arc.x2 - arc.x1, dy = arc.y2 - arc.y1, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const trace = () => {
          ctx.beginPath(); ctx.moveTo(arc.x1, arc.y1);
          for (let s = 1; s < 5; s++) {
            const tt = s / 5, jit = Math.sin(arc.seed + s * 7.3 + now * 0.055) * 10;
            ctx.lineTo(arc.x1 + dx * tt + nx * jit, arc.y1 + dy * tt + ny * jit);
          }
          ctx.lineTo(arc.x2, arc.y2);
        };
        ctx.globalAlpha = a * 0.85; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 6.5; trace(); ctx.stroke();
        ctx.globalAlpha = a; ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 2.6; trace(); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.font='700 15px ui-monospace,monospace'; ctx.textAlign='center';
    ctx.lineWidth=3.5; ctx.lineJoin='round'; ctx.strokeStyle=dark?'#0F172A':'#F2F4F7';
    for (let i=0;i<texts.length;i++) {
      const tx = texts[i];
      ctx.globalAlpha=Math.min(1,tx.l*2);
      ctx.fillStyle=tx.col==='DEFAULT'?(dark?'#F1F5F9':'#182230'):tx.col;
      ctx.strokeText(tx.t,tx.x,tx.y);
      ctx.fillText(tx.t,tx.x,tx.y);
    }
    ctx.globalAlpha = 1;
    const darkDeb = debuffs.find(d => d.kind === 'darkness' && d.rem > 0);
    if (phase === 'playing' && darkDeb && respawnT <= 0) {
      const elapsed = darkDeb.dur - darkDeb.rem;
      const fade = Math.max(0, Math.min(1, elapsed / 0.25, darkDeb.rem / 0.45));
      const rad = DARKNESS_R + Math.sin(runTime * 2.8) * 6;
      drawVtDarkness(rad, fade);
    }
    ctx.restore();
    } catch (err) {
      const m = err && err.message ? err.name + ': ' + err.message : String(err);
      if (m !== lastErrMsg || now - lastErrAt > 2000) {
        lastErrMsg = m; lastErrAt = now;
        logGame('error', 'Loop crash caught: ' + m); saveLogs();
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // ---- Multiplayer module: Serverless Web Bluetooth (BLE GATT Client) + Direct WebRTC P2P ----
  const MP_NICK_KEY = 'circle_vs_cubes_nick_v1';
  const MP_MAX_PLAYERS = 4;
  const MP_MAX_SIG = 32768;
  const BLE_UART_SVC = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  const BLE_UART_TX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
  const BLE_UART_RX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  const BLE_CHUNK = 20;
  const BLE_MAX_FRAME = 32768;
  const MP_MODE_LBL = { survival: 'Выживание', defense: 'Защита базы', attack: 'Атака базы' };
  const MP_DIFF_LBL = { easy: 'Лёгкая', normal: 'Обычная', hard: 'Сложная', impossible: 'Невозможно', custom: 'Кастомная' };
  const MP_DIFF_CFG = {
    easy: { enemyHp: 0.72, enemySpd: 0.85, spawn: 0.8, dmg: 0.7, scoreMult: 0.75, baseHp: 750, houseHp: 1200 },
    normal: { enemyHp: 1.0, enemySpd: 1.0, spawn: 1.0, dmg: 1.0, scoreMult: 1.0, baseHp: 1000, houseHp: 1000 },
    hard: { enemyHp: 1.35, enemySpd: 1.12, spawn: 1.25, dmg: 1.3, scoreMult: 1.35, baseHp: 1400, houseHp: 1000 },
    impossible: { enemyHp: 1.8, enemySpd: 1.25, spawn: 1.5, dmg: 1.7, scoreMult: 2.0, baseHp: 1800, houseHp: 1000 },
    custom: { enemyHp: 1.0, enemySpd: 1.0, spawn: 1.0, dmg: 1.0, scoreMult: 1.5, baseHp: 1000, houseHp: 1000 },
  };
  const MP_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const mpMkCode = () => { let s = ''; for (let i = 0; i < 4; i++) s += MP_ALPHA[Math.floor(Math.random() * MP_ALPHA.length)]; return s; };
  const mpMkId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const mpCopy = (txt, btn) => {
    try { navigator.clipboard && navigator.clipboard.writeText(txt); } catch {}
    if (btn) { const prev = btn.textContent; btn.textContent = 'Скопировано'; setTimeout(() => { btn.textContent = prev; }, 1600); }
  };
  const bleCheckAvail = () => {
    if (location.protocol === 'file:') {
      return { ok: false, msg: 'Браузер отключает Bluetooth при открытии локального файла (file://). Откройте игру через https:// или localhost в Chrome/Edge.' };
    }
    if (!window.isSecureContext) {
      return { ok: false, msg: 'Для Web Bluetooth нужен защищённый адрес (https:// или http://localhost).' };
    }
    if (!navigator.bluetooth) {
      return { ok: false, msg: 'Этот браузер не поддерживает Web Bluetooth (Safari и Firefox не поддерживают). Используйте Chrome, Edge или Opera.' };
    }
    return { ok: true, msg: '' };
  };
  const bleSplit = (txt) => {
    const enc = new TextEncoder().encode(txt + '\\n');
    const out = [];
    for (let i = 0; i < enc.length; i += BLE_CHUNK) out.push(enc.slice(i, i + BLE_CHUNK));
    return out;
  };
  const encodeSig = (obj) => {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
  };
  const decodeSig = (raw, expectedType) => {
    if (typeof raw !== 'string') return null;
    const cleaned = raw.replace(/\\s+/g, '');
    if (!cleaned || cleaned.length > MP_MAX_SIG || !/^[A-Za-z0-9\\-_=]+$/.test(cleaned)) return null;
    try {
      const b64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      if (json.length > MP_MAX_SIG) return null;
      const obj = JSON.parse(json);
      if (!obj || obj.v !== 1 || (obj.type !== 'offer' && obj.type !== 'answer')) return null;
      if (expectedType && obj.type !== expectedType) return null;
      if (typeof obj.sdp !== 'string' || obj.sdp.length < 20 || obj.sdp.indexOf('v=0') < 0) return null;
      return obj;
    } catch { return null; }
  };
  const MP_ICE_CFG = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }], iceCandidatePoolSize: 2 };
  const hasDirectCand = (sdp) => {
    if (typeof sdp !== 'string') return false;
    const lines = sdp.split(/\\r?\\n/);
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf('a=candidate:') !== 0) continue;
      const parts = lines[i].trim().split(/\\s+/);
      const ip = parts[4] || '', typ = parts[7] || '';
      if (typ === 'srflx' || typ === 'relay') return true;
      if (ip && ip.slice(-6) !== '.local' && (ip.indexOf('.') >= 0 || ip.indexOf(':') >= 0)) return true;
    }
    return false;
  };
  const waitIceGather = (pc) => new Promise((res) => {
    if (pc.iceGatheringState === 'complete') { res(); return; }
    let done = false;
    const fin = () => { if (done) return; done = true; pc.removeEventListener('icegatheringstatechange', onSt); pc.removeEventListener('icecandidate', onC); clearTimeout(tm); res(); };
    const onSt = () => { if (pc.iceGatheringState === 'complete') fin(); };
    const onC = (ev) => { if (!ev.candidate) fin(); };
    const tm = setTimeout(fin, 3500);
    pc.addEventListener('icegatheringstatechange', onSt);
    pc.addEventListener('icecandidate', onC);
  });

  const mpModal = document.getElementById('mpModal');
  const mpScreen = document.getElementById('mpScreen');
  const mpCanvas = document.getElementById('mpCanvas');
  const mpCtx = mpCanvas.getContext('2d');
  const mpNickInp = document.getElementById('mpNickInp');
  const mpErrBox = document.getElementById('mpErrBox');
  const mpErrTxt = document.getElementById('mpErrTxt');
  const mpStatusDot = document.getElementById('mpStatusDot');
  const mpStatusTxt = document.getElementById('mpStatusTxt');
  const mpHdrSub = document.getElementById('mpHdrSub');
  const mpTabs = document.getElementById('mpTabs');
  const mpTabBle = document.getElementById('mpTabBle');
  const mpTabP2p = document.getElementById('mpTabP2p');
  const mpNickBar = document.getElementById('mpNickBar');
  const mpBleView = document.getElementById('mpBleView');
  const mpBleWarn = document.getElementById('mpBleWarn');
  const mpBleStatus = document.getElementById('mpBleStatus');
  const mpBleConnectBtn = document.getElementById('mpBleConnectBtn');
  const mpBleConnectAllBtn = document.getElementById('mpBleConnectAllBtn');
  const mpBleDisconnectBtn = document.getElementById('mpBleDisconnectBtn');
  const mpP2pLobbyView = document.getElementById('mpP2pLobbyView');
  const mpRoomView = document.getElementById('mpRoomView');
  const mpPlayersList = document.getElementById('mpPlayersList');
  const mpPauseModal = document.getElementById('mpPauseModal');
  const mpOverModal = document.getElementById('mpOverModal');
  const mpP2pInvitePanel = document.getElementById('mpP2pInvitePanel');
  const mpP2pHostStatus = document.getElementById('mpP2pHostStatus');
  const mpP2pInviteCols = document.getElementById('mpP2pInviteCols');
  const mpP2pInviteOut = document.getElementById('mpP2pInviteOut');
  const mpP2pAnswerInp = document.getElementById('mpP2pAnswerInp');
  const mpP2pStatus = document.getElementById('mpP2pStatus');
  const mpP2pAnswerBox = document.getElementById('mpP2pAnswerBox');
  const mpP2pAnswerOut = document.getElementById('mpP2pAnswerOut');

  let mpTransport = 'ble';
  let mpMyId = null, mpRoom = null, mpSnap = null, mpOver = null;
  let mpP2pMode = 'survival', mpP2pDiff = 'normal', mpPaused = false;
  let p2pRole = 'idle', p2pHost = null, p2pGuestPc = null, p2pGuestDc = null;
  const p2pPeers = new Map();
  let p2pPendingPeerId = null, p2pSimTimer = null, p2pLastTick = 0, p2pLastSnap = 0;
  let bleDev = null, bleTx = null, bleRx = null, bleConnected = false, bleState = 'idle', bleName = '', bleWriting = false, bleBuf = '', bleDrop = false, blePendInp = null;
  const bleQueue = [];
  const mpInput = { up: false, down: false, left: false, right: false, aimX: 600, aimY: 380, shoot: false, reload: false, dash: false };
  const mpView = { s: 1, ox: 0, oy: 0 };
  const mpFx = [];
  const mpParts = [];
  const mpAfter = [];
  const mpArcs = [];
  const mpInterpP = new Map();
  const mpInterpE = new Map();
  const mpAmbient = Array.from({ length: 12 }, (_, i) => ({
    x: Math.random() * 1200, y: Math.random() * 760,
    vx: (Math.random() - 0.5) * 32, vy: (Math.random() - 0.5) * 32,
    s: 18 + Math.random() * 20, a: Math.random() * Math.PI * 2, sp: (Math.random() - 0.5) * 0.9,
    col: ['#E14D43', '#0D9488', '#D97706', '#7C3AED'][i % 4],
  }));
  const mpWeatherPts = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random() * 1200, y: Math.random() * 760,
    v: 28 + (i % 7) * 9, r: 1.8 + (i % 4) * 0.9, ph: Math.random() * Math.PI * 2,
  }));
  let mpShake = 0, mpLastWave = 0, mpWaveBanner = { text: '', t: 0 }, mpRenderLast = performance.now();

  try { mpNickInp.value = (localStorage.getItem(MP_NICK_KEY) || 'Игрок').slice(0, 16); } catch { mpNickInp.value = 'Игрок'; }

  const mpShowErr = (m) => { if (!m) { mpErrBox.classList.add('hidden'); return; } mpErrTxt.textContent = m; mpErrBox.classList.remove('hidden'); };
  const mpRefreshBleUi = () => {
    const av = bleCheckAvail();
    if (!av.ok) { mpBleWarn.textContent = av.msg; mpBleWarn.classList.remove('hidden'); }
    else mpBleWarn.classList.add('hidden');
    const busy = bleState === 'scanning' || bleState === 'connecting';
    mpBleConnectBtn.disabled = !av.ok || busy;
    mpBleConnectAllBtn.disabled = !av.ok || busy;
    mpBleConnectBtn.classList.toggle('hidden', bleConnected);
    mpBleConnectAllBtn.classList.toggle('hidden', bleConnected);
    mpBleDisconnectBtn.classList.toggle('hidden', !bleConnected);
    if (bleConnected && bleName) mpBleDisconnectBtn.textContent = 'Отключиться (' + bleName + ')';
  };
  const mpUpdateStatusPill = () => {
    if (mpTransport === 'ble') {
      const av = bleCheckAvail();
      if (bleConnected) { mpStatusDot.style.background = '#10B981'; mpStatusTxt.textContent = 'BLE: ' + (bleName || 'ок'); }
      else if (bleState === 'scanning' || bleState === 'connecting') { mpStatusDot.style.background = '#F59E0B'; mpStatusTxt.textContent = 'Поиск BLE...'; }
      else if (av.ok) { mpStatusDot.style.background = '#2563EB'; mpStatusTxt.textContent = 'BLE готов'; }
      else { mpStatusDot.style.background = '#EF4444'; mpStatusTxt.textContent = 'BLE недоступен'; }
      return;
    }
    let openCnt = 0;
    p2pPeers.forEach((sl) => { if (sl.dc && sl.dc.readyState === 'open') openCnt++; });
    if (p2pRole === 'host') { mpStatusDot.style.background = '#10B981'; mpStatusTxt.textContent = 'Хост (' + openCnt + ')'; }
    else if (p2pRole === 'guest') { mpStatusDot.style.background = '#2563EB'; mpStatusTxt.textContent = 'Гость (прямая сеть)'; }
    else { mpStatusDot.style.background = '#64748B'; mpStatusTxt.textContent = 'Без сервера'; }
  };

  const mpSyncConsoleLock = () => {
    mpActive = Boolean(mpRoom) || p2pRole !== 'idle' || bleConnected || !mpModal.classList.contains('hidden');
    const gT = document.getElementById('guideConsoleToggle');
    const pT = document.getElementById('pauseConsoleToggle');
    if (gT) gT.style.display = mpActive ? 'none' : '';
    if (pT) pT.style.display = mpActive ? 'none' : '';
    if (mpActive) { try { origSetConsoleVisible(false, adminHost); } catch {} }
  };

  const mpSetTransport = (next) => {
    if (next === mpTransport) return;
    mpShowErr('');
    if (mpTransport === 'p2p') p2pLeave();
    else bleDisconnect();
    mpRoom = null; mpSnap = null; mpOver = null; mpPaused = false;
    mpTransport = next;
    mpTabBle.classList.toggle('active', next === 'ble');
    mpTabP2p.classList.toggle('active', next === 'p2p');
    mpBleView.classList.toggle('hidden', next !== 'ble');
    mpP2pLobbyView.classList.toggle('hidden', next !== 'p2p');
    mpHdrSub.textContent = next === 'ble'
      ? 'Без сервера · Web Bluetooth (клиент BLE Nordic UART) · консоль отключена'
      : 'Без сервера · прямое соединение WebRTC (одно устройство — хост) · консоль отключена';
    mpRefreshBleUi();
    mpUpdateStatusPill();
    mpRenderRoom();
  };

  // ---- MiniCoopHost: full-fidelity authoritative in-browser server for P2P LAN ----
  const MP_ESPECS = {
    chaser:         { s: 32, hp: 2,  spd: 118, dmg: 14, pts: 10, col: '#E14D43', minW: 1 },
    dasher:         { s: 27, hp: 2,  spd: 132, dmg: 18, pts: 20, col: '#0D9488', minW: 2 },
    heavy:          { s: 46, hp: 5,  spd: 74,  dmg: 22, pts: 35, col: '#D97706', minW: 2 },
    ranged:         { s: 34, hp: 3,  spd: 96,  dmg: 15, pts: 25, col: '#7C3AED', minW: 3 },
    turret:         { s: 36, hp: 3,  spd: 82,  dmg: 16, pts: 32, col: '#DB2777', minW: 2 },
    bomb:           { s: 34, hp: 2,  spd: 108, dmg: 14, pts: 30, col: '#F97316', minW: 2 },
    juggernaut:     { s: 58, hp: 25, spd: 58,  dmg: 28, pts: 85, col: '#E11D48', minW: 1 },
    matryoshka:     { s: 38, hp: 4,  spd: 94,  dmg: 16, pts: 30, col: '#16A34A', minW: 2 },
    matryoshkaMini: { s: 20, hp: 1,  spd: 205, dmg: 10, pts: 10, col: '#84CC16', minW: 1 },
  };
  const mpPickWeighted = (weights) => {
    let tot = 0;
    for (let i = 0; i < weights.length; i++) tot += weights[i][1];
    let r = Math.random() * tot;
    for (let i = 0; i < weights.length; i++) { r -= weights[i][1]; if (r <= 0) return weights[i][0]; }
    return weights[0][0];
  };
  const mpClamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const mpDamp = (cur, tgt, lam, dt) => cur + (tgt - cur) * (1 - Math.exp(-lam * dt));
  const mpNormAngDiff = (t, c) => { let d = (t - c) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  const mpGiantScale = (n) => {
    const k = Math.max(1, Math.round(n));
    return { radiusMult: 1 + 1 / Math.pow(k, 0.72), damageBonus: Math.round((2 / k) * 10) / 10, speedMult: 1 - 0.06 / k };
  };
  const mpGetWaveCfg = (kills, bombsEnabled) => {
    const wave = Math.floor(kills / 10) + 1;
    return {
      wave,
      spawnInterval: Math.max(0.55, 1.55 - (wave - 1) * 0.14),
      maxEnemies: Math.min(20, 6 + wave * 2),
      speedMult: Math.min(1.55, 1 + (wave - 1) * 0.06),
      hpBonus: wave >= 5 ? Math.floor((wave - 3) / 2) : 0,
      weights: [
        ['chaser', 60],
        ['dasher', wave >= 2 ? 22 : 0],
        ['heavy', wave >= 2 ? 16 : 0],
        ['ranged', wave >= 3 ? 18 : 0],
        ['turret', wave >= 2 ? 18 : 0],
        ['bomb', bombsEnabled && wave >= 2 ? 15 : 0],
        ['matryoshka', wave >= 2 ? 16 : 0],
      ],
    };
  };
  const mpCalcScore = (basePts, combo, scoreMult) => {
    const mult = Math.min(5, 1 + Math.floor(Math.max(0, combo - 1) / 3));
    return Math.round(basePts * mult * scoreMult);
  };
  const mpGetDiff = (difficulty) => {
    const base = DIFF_SPECS[difficulty] || DIFF_SPECS.normal;
    if (difficulty === 'custom') {
      const c = custom || DEFAULT_CUSTOM;
      return {
        spd: c.spd, hp: c.hp, dmg: c.dmg, spawn: c.spawn, score: computeCustomScore(c),
        maxTraps: c.maxTraps, trapInt: c.trapInt, playerHp: c.playerHp, playerSpd: c.playerSpd,
        bombs: c.bombs, bombShot: c.bombShot, buffs: c.buffs,
        houseHp: c.houseHp || HOUSE_MAX_HP, houseTurret: c.houseTurret !== false,
        ebaseHp: c.ebaseHp || EB_HP.custom, ebaseSpawn: getEbSpawnInt('custom', c.spawn),
      };
    }
    return {
      spd: base.spd, hp: base.hp, dmg: base.dmg, spawn: base.spawn, score: base.score,
      maxTraps: base.maxTraps, trapInt: base.trapInt, playerHp: base.playerHp || 100, playerSpd: base.playerSpd || 1.0,
      bombs: base.bombs !== false, bombShot: base.bombShot !== undefined ? base.bombShot : 0.25, buffs: base.buffs !== false,
      houseHp: HOUSE_MAX_HP, houseTurret: true,
      ebaseHp: EB_HP[difficulty] || 1500, ebaseSpawn: getEbSpawnInt(difficulty, base.spawn),
    };
  };
  const createMiniCoopHost = (code, hostInfo, opts, onGameOver) => {
    const mode = MP_MODE_LBL[opts.mode] ? opts.mode : 'survival';
    const difficulty = MP_DIFF_LBL[opts.difficulty] ? opts.difficulty : 'normal';
    const cfg = mpGetDiff(difficulty);
    const room = {
      code,
      name: String(opts.name || ('Игра ' + hostInfo.nick)).slice(0, 26),
      mode, difficulty, maxPlayers: MP_MAX_PLAYERS, status: 'waiting', hostId: hostInfo.id,
      players: [{ id: hostInfo.id, nick: hostInfo.nick, style: hostInfo.style, weaponId: normWpnId(hostInfo.weaponId || 'pistol'), isHost: true, ready: true }],
      score: 0, kills: 0, wave: 1, elapsed: 0, combo: 0, comboT: 0,
      spawnTimer: 0.7, juggT: 15, trapT: 3.5, buffT: 6.8, medkitT: 12, nextId: 1,
      ebSeqIdx: 0, attackerOrder: [],
      simPlayers: [], enemies: [], bullets: [], traps: [], buffPickups: [], pickups: [],
      house: null, enemyBases: [], events: [],
    };
    const mkSimP = (p, idx) => {
      const w = getWpn(normWpnId(p.weaponId || 'pistol'));
      const sx = room.mode === 'defense' ? 600 + (idx % 2 === 0 ? -74 : 74) : 560 + idx * 34;
      const sy = 380 + (idx % 2 === 0 ? -16 : 16);
      return {
        id: p.id, nick: p.nick, style: p.style || { color: '#2563EB', eyeStyle: 'classic' }, weaponId: w.id,
        x: sx, y: sy, vx: 0, vy: 0, angle: 0,
        hp: cfg.playerHp, maxHp: cfg.playerHp, ammo: w.ammo, maxAmmo: w.ammo,
        dmg: w.dmg, fi: w.fi, relDur: w.rel, multi: w.pel, pierce: w.pierce, crit: CRIT_BASE,
        up: { damage: 0, fireRate: 0, multishot: 0, magazine: 0, reload: 0, pierce: 0, vitality: 0, crit: 0 },
        reloading: false, reloadT: 0, autoRelT: 0, fireCd: 0, emptySndCd: 0,
        recoil: 0, muzzle: 0,
        dashCd: 0, dashT: 0, dashDirX: 1, dashDirY: 0, dashHits: new Set(), dashDmgHits: 0,
        invuln: 0, hitFlash: 0, respawnT: 0, kills: 0, score: 0, dmgTaken: 0,
        buffs: [], debuffs: [], upgrades: [],
        inp: { up: false, down: false, left: false, right: false, aimX: 600, aimY: 380, shoot: false, reload: false, dash: false },
      };
    };
    const hasBuff = (pl, k) => pl.buffs.some((b) => b.kind === k && b.timer > 0);
    const hasDebuff = (pl, k) => pl.debuffs.some((d) => d.kind === k && d.timer > 0);
    const teamHasBuff = (k) => room.simPlayers.some((p) => p.hp > 0 && hasBuff(p, k));
    const findSafePos = (minPlayerD, minHouseD, minBaseD, minPickD) => {
      for (let t = 0; t < 18; t++) {
        const tx = 92 + Math.random() * (1200 - 184);
        const ty = 92 + Math.random() * (760 - 184);
        if (room.simPlayers.some((p) => p.hp > 0 && Math.hypot(tx - p.x, ty - p.y) < minPlayerD)) continue;
        if (room.house && room.house.hp > 0 && Math.hypot(tx - room.house.x, ty - room.house.y) < minHouseD) continue;
        if (room.enemyBases.some((b) => b.hp > 0 && Math.abs(tx - b.x) < b.w / 2 + minBaseD && Math.abs(ty - b.y) < b.h / 2 + minBaseD)) continue;
        if (room.traps.some((x) => Math.hypot(tx - x.x, ty - x.y) < minPickD)) continue;
        if (room.buffPickups.some((x) => Math.hypot(tx - x.x, ty - x.y) < minPickD)) continue;
        return { x: tx, y: ty };
      }
      return null;
    };
    const detail = () => ({
      code: room.code, name: room.name, mode: room.mode, difficulty: room.difficulty,
      status: room.status, hostId: room.hostId, maxPlayers: room.maxPlayers,
      players: room.players.map((p) => ({ id: p.id, nick: p.nick, style: p.style, weaponId: p.weaponId, isHost: p.isHost, ready: p.ready })),
    });
    const addPlayer = (info) => {
      if (room.players.length >= MP_MAX_PLAYERS) return false;
      if (room.players.some((x) => x.id === info.id)) return true;
      const np = { id: info.id, nick: String(info.nick || 'Игрок').slice(0, 16), style: info.style || { color: '#10B981', eyeStyle: 'classic' }, weaponId: normWpnId(info.weaponId || 'pistol'), isHost: false, ready: false };
      room.players.push(np);
      if (room.status === 'playing') room.simPlayers.push(mkSimP(np, room.simPlayers.length));
      return true;
    };
    const removePlayer = (id) => {
      room.players = room.players.filter((x) => x.id !== id);
      room.simPlayers = room.simPlayers.filter((x) => x.id !== id);
    };
    const setReady = (id, ready) => {
      const p = room.players.find((x) => x.id === id);
      if (!p || p.isHost) return false;
      p.ready = Boolean(ready);
      return true;
    };
    const setInput = (id, inp) => {
      const p = room.simPlayers.find((x) => x.id === id);
      if (!p || !inp || typeof inp !== 'object') return;
      p.inp.up = Boolean(inp.up); p.inp.down = Boolean(inp.down);
      p.inp.left = Boolean(inp.left); p.inp.right = Boolean(inp.right);
      p.inp.shoot = Boolean(inp.shoot); p.inp.reload = Boolean(inp.reload); p.inp.dash = Boolean(inp.dash);
      if (Number.isFinite(inp.aimX)) p.inp.aimX = mpClamp(inp.aimX, 0, 1200);
      if (Number.isFinite(inp.aimY)) p.inp.aimY = mpClamp(inp.aimY, 0, 760);
    };
    const rollUpgrades = (pl) => {
      const w = getWpn(pl.weaponId);
      const pool = Object.keys(UPG_SPECS).filter((id) => (id === 'vitality' ? pl.maxHp < 500 : pl.up[id] < getWpnUpgMax(w, id)));
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
      const magB = getWpnMagBonus(w);
      pl.upgrades = pool.slice(0, 3).map((id) => ({
        id,
        title: UPG_SPECS[id].t,
        effectText: id === 'magazine' ? ('+' + magB + ' патр.') : UPG_SPECS[id].d,
        accent: UPG_SPECS[id].col,
      }));
    };
    const pickUpgrade = (id, upgId) => {
      const pl = room.simPlayers.find((x) => x.id === id);
      if (!pl || !pl.upgrades.some((u) => u.id === upgId)) return false;
      const w = getWpn(pl.weaponId);
      pl.up[upgId] = (pl.up[upgId] || 0) + 1;
      if (upgId === 'damage') pl.dmg = Number((pl.dmg + w.dmg).toFixed(2));
      else if (upgId === 'fireRate') pl.fi = Math.max(0.035, pl.fi * 0.82);
      else if (upgId === 'multishot') pl.multi += 1;
      else if (upgId === 'magazine') { const b = getWpnMagBonus(w); pl.maxAmmo += b; pl.ammo += b; }
      else if (upgId === 'reload') pl.relDur = Math.max(0.32, pl.relDur * 0.8);
      else if (upgId === 'pierce') pl.pierce += 1;
      else if (upgId === 'vitality') { pl.maxHp = Math.min(500, pl.maxHp + 25); pl.hp = Math.min(pl.maxHp, pl.hp + 35); }
      else if (upgId === 'crit') pl.crit = Math.min(CRIT_MAX, Number((CRIT_BASE + pl.up.crit * CRIT_STEP).toFixed(4)));
      pl.upgrades = [];
      room.events.push({ t: 'txt', x: pl.x, y: pl.y - 30, s: UPG_SPECS[upgId].t + '!', col: UPG_SPECS[upgId].col });
      room.events.push({ t: 'snd', k: 'upgrade' });
      return true;
    };
    const startMatch = (requesterId) => {
      if (requesterId !== room.hostId) return false;
      room.status = 'playing'; room.score = 0; room.kills = 0; room.wave = 1; room.elapsed = 0;
      room.combo = 0; room.comboT = 0; room.ebSeqIdx = 0; room.attackerOrder = [];
      room.spawnTimer = 0.65; room.juggT = 15; room.trapT = 3.5; room.buffT = 6.8; room.medkitT = 12;
      room.enemies = []; room.bullets = []; room.traps = []; room.buffPickups = []; room.pickups = []; room.events = [];
      room.simPlayers = room.players.map((p, i) => mkSimP(p, i));
      room.house = room.mode === 'defense'
        ? { x: 600, y: 380, w: HOUSE_W, h: HOUSE_H, hp: cfg.houseHp, maxHp: cfg.houseHp, hit: 0, turCd: 0.4, ang: -Math.PI / 2, hasTurret: cfg.houseTurret, recoil: 0, muzzle: 0 }
        : null;
      const lx = EB_MARGIN + EB_W / 2, rx = 1200 - EB_MARGIN - EB_W / 2;
      room.enemyBases = room.mode === 'attack'
        ? [
            { side: 'left', x: lx, y: 380, w: EB_W, h: EB_H, hp: cfg.ebaseHp, maxHp: cfg.ebaseHp, hit: 0, spawnT: cfg.ebaseSpawn, spawnInt: cfg.ebaseSpawn, turrets: [{ oy: -44, ang: 0, cd: 0.9, inR: false, recoil: 0, muzzle: 0 }, { oy: 44, ang: 0, cd: 1.5, inR: false, recoil: 0, muzzle: 0 }] },
            { side: 'right', x: rx, y: 380, w: EB_W, h: EB_H, hp: cfg.ebaseHp, maxHp: cfg.ebaseHp, hit: 0, spawnT: cfg.ebaseSpawn, spawnInt: cfg.ebaseSpawn, turrets: [{ oy: -44, ang: Math.PI, cd: 1.1, inR: false, recoil: 0, muzzle: 0 }, { oy: 44, ang: Math.PI, cd: 1.7, inR: false, recoil: 0, muzzle: 0 }] },
          ]
        : [];
      return true;
    };
    const returnToLobby = (requesterId) => {
      if (requesterId !== room.hostId) return false;
      room.status = 'waiting'; room.enemies = []; room.bullets = []; room.traps = []; room.buffPickups = []; room.pickups = []; room.events = []; room.attackerOrder = [];
      return true;
    };
    const spawnEnemy = (forceKind, fx, fy) => {
      const wCfg = mpGetWaveCfg(room.kills, cfg.bombs);
      const kind = forceKind || mpPickWeighted(wCfg.weights.filter((x) => x[1] > 0));
      const sp = MP_ESPECS[kind] || MP_ESPECS.chaser;
      let x = fx, y = fy;
      if (x === undefined || y === undefined) {
        const side = Math.floor(Math.random() * 4);
        if (side === 0) { x = 52 + Math.random() * 1096; y = 52; }
        else if (side === 1) { x = 1148; y = 52 + Math.random() * 656; }
        else if (side === 2) { x = 52 + Math.random() * 1096; y = 708; }
        else { x = 52; y = 52 + Math.random() * 656; }
      }
      const heavyBaseHp = 5 + wCfg.hpBonus;
      const baseHp = kind === 'juggernaut' ? heavyBaseHp : (sp.hp + (kind === 'matryoshkaMini' ? Math.floor(wCfg.hpBonus * 0.5) : wCfg.hpBonus));
      const hp = kind === 'juggernaut'
        ? Math.max(1, Math.round(heavyBaseHp * cfg.hp)) * 5
        : Math.max(1, Math.round(baseHp * cfg.hp));
      const baseSpd = kind === 'chaser' ? 118 + wCfg.wave * 6
        : kind === 'dasher' ? 132 + wCfg.wave * 7
        : kind === 'heavy' ? 74 + wCfg.wave * 4
        : kind === 'ranged' ? 96 + wCfg.wave * 4
        : kind === 'turret' ? 82 + wCfg.wave * 3
        : kind === 'bomb' ? 108 + wCfg.wave * 4
        : kind === 'juggernaut' ? 58 + wCfg.wave * 3
        : kind === 'matryoshka' ? 94 + wCfg.wave * 5
        : 205 + wCfg.wave * 6;
      room.enemies.push({
        id: room.nextId++, kind, x, y, vx: 0, vy: 0, size: sp.s, hp, maxHp: hp,
        spd: baseSpd * cfg.spd,
        damage: Math.max(1, Math.round(sp.dmg * cfg.dmg)), pts: sp.pts, angle: 0,
        hit: 0, burnT: 0, burnTick: 0, burnFlame: false,
        st: 'chase', stT: 0, atkCd: 1.4 + Math.random() * 1.1, tang: 0, houseCd: 0,
      });
    };
    const damagePlayer = (pl, rawDmg, optsDmg) => {
      const ignoreInv = optsDmg && optsDmg.ignoreInv;
      const ignoreDash = optsDmg && optsDmg.ignoreDash;
      if (pl.hp <= 0) return;
      if (!ignoreInv && pl.invuln > 0) return;
      if (!ignoreDash && pl.dashT > 0) return;
      let d = rawDmg;
      if (hasDebuff(pl, 'vulnerable')) d *= 1.5;
      if (hasBuff(pl, 'damageShield')) d *= 0.55;
      const final = Math.max(1, Math.round(d));
      pl.hp = Math.max(0, pl.hp - final);
      pl.dmgTaken += final;
      pl.hitFlash = 0.14;
      if (!ignoreInv) pl.invuln = 0.55;
      room.events.push({ t: 'burst', x: pl.x, y: pl.y, col: '#EF4444', n: 6 });
      room.events.push({ t: 'txt', x: pl.x, y: pl.y - 24, s: '-' + final, col: '#EF4444' });
      room.events.push({ t: 'shake', v: 0.48 });
      room.events.push({ t: 'snd', k: 'hurt' });
      if (pl.hp <= 0) {
        const othersAlive = room.simPlayers.some((o) => o.id !== pl.id && o.hp > 0);
        pl.respawnT = room.mode === 'survival' ? (othersAlive ? 5.0 : 0) : RESPAWN_TIME;
        pl.buffs = []; pl.debuffs = [];
      }
    };
    const finishGame = (victory) => {
      room.status = 'gameover';
      room.events.push({ t: 'snd', k: 'over' });
      onGameOver({
        victory,
        mode: room.mode,
        difficulty: room.difficulty,
        score: room.score,
        kills: room.kills,
        wave: room.wave,
        elapsed: Math.round(room.elapsed * 10) / 10,
        players: room.simPlayers.map((p) => ({ id: p.id, nick: p.nick, color: (p.style && p.style.color) || '#2563EB', kills: p.kills, score: p.score, dmgTaken: p.dmgTaken })),
      });
    };
    const splitMatryoshka = (o, kx, ky) => {
      const m = Math.hypot(kx, ky) || 1;
      const px = -ky / m, py = kx / m;
      const wCfg = mpGetWaveCfg(room.kills, cfg.bombs);
      const hp = Math.max(1, Math.round((1 + wCfg.hpBonus) * cfg.hp));
      const spd = (205 + wCfg.wave * 6) * cfg.spd;
      const dmg = Math.max(1, Math.round(10 * cfg.dmg));
      [-1, 1].forEach((sgn) => {
        const mx = mpClamp(o.x + px * sgn * 15, 46, 1154);
        const my = mpClamp(o.y + py * sgn * 15, 46, 714);
        room.enemies.push({
          id: room.nextId++, kind: 'matryoshkaMini', x: mx, y: my,
          vx: px * sgn * 185 + (kx / m) * 55, vy: py * sgn * 185 + (ky / m) * 55,
          size: 20, hp, maxHp: hp, spd, damage: dmg, pts: 10, angle: Math.random() * 6.28,
          hit: 0, burnT: 0, burnTick: 0, burnFlame: false, st: 'chase', stT: 0, atkCd: 2, tang: 0, houseCd: 0,
        });
      });
      room.events.push({ t: 'burst', x: o.x, y: o.y, col: '#84CC16', n: 10 });
    };
    const awardKillProgress = () => {
      const nextWave = Math.floor(room.kills / 10) + 1;
      if (nextWave > room.wave) {
        room.wave = nextWave;
        room.events.push({ t: 'snd', k: 'wave' });
        room.simPlayers.forEach((p) => { if (p.hp > 0 && p.upgrades.length === 0) rollUpgrades(p); });
      }
    };
    const detonateBomb = (bx, by, bombDmg, ownerId, fromShot) => {
      const blastDmg = Math.max(1, Math.round(bombDmg * 2));
      room.events.push({ t: 'ring', x: bx, y: by, r: BOMB_BLAST_R, col: '#F97316' });
      room.events.push({ t: 'burst', x: bx, y: by, col: '#FACC15', n: 14 });
      room.events.push({ t: 'shake', v: 0.72 });
      room.events.push({ t: 'snd', k: 'bomb' });
      room.simPlayers.forEach((p) => {
        if (p.hp <= 0) return;
        const d = Math.hypot(p.x - bx, p.y - by);
        if (!fromShot || d <= BOMB_BLAST_R + 19) damagePlayer(p, blastDmg);
      });
      if (room.house && room.house.hp > 0 && circRect(bx, by, BOMB_BLAST_R, room.house.x, room.house.y, room.house.w / 2, room.house.h / 2)) {
        room.house.hp = Math.max(0, room.house.hp - blastDmg);
        room.house.hit = 0.22;
        if (room.house.hp <= 0) finishGame(false);
      }
      for (let i = room.enemies.length - 1; i >= 0; i--) {
        const o = room.enemies[i];
        if (!o || Math.hypot(o.x - bx, o.y - by) > BOMB_BLAST_R) continue;
        o.hp -= blastDmg; o.hit = 0.1;
        if (o.hp <= 0) killEnemyAt(i, ownerId, false, false, 0, 0);
      }
    };
    const killEnemyAt = (idx, ownerId, fromDash, guaranteedBomb, kx, ky) => {
      const e = room.enemies[idx];
      if (!e) return;
      room.enemies.splice(idx, 1);
      room.attackerOrder = room.attackerOrder.filter((id) => id !== e.id);
      const sp = MP_ESPECS[e.kind] || MP_ESPECS.chaser;
      room.combo = room.comboT > 0 ? room.combo + 1 : 1;
      room.comboT = 2.6;
      const pts = mpCalcScore(e.pts, room.combo, cfg.score);
      room.score += pts; room.kills += 1;
      const ow = room.simPlayers.find((x) => x.id === ownerId);
      if (ow) {
        ow.kills += 1; ow.score += pts;
        if (hasBuff(ow, 'vampirism') && ow.hp > 0 && ow.hp < ow.maxHp) {
          ow.hp = Math.min(ow.maxHp, ow.hp + 4);
          room.events.push({ t: 'txt', x: ow.x, y: ow.y - 24, s: '+4 HP', col: '#DB2777' });
        }
      }
      if (room.house && room.house.hp > 0 && room.house.hp < room.house.maxHp) {
        const hAmt = (room.difficulty === 'easy' || room.difficulty === 'normal')
          ? HOUSE_HEAL_KILL
          : (room.difficulty === 'hard' && fromDash ? HOUSE_HEAL_DASH_KILL : 0);
        if (hAmt > 0) {
          room.house.hp = Math.min(room.house.maxHp, room.house.hp + hAmt);
          room.events.push({ t: 'txt', x: room.house.x, y: room.house.y - room.house.h / 2 - 12, s: '+' + hAmt + ' ДОМ', col: '#10B981' });
        }
      }
      const heavy = e.kind === 'heavy' || e.kind === 'juggernaut' || e.kind === 'turret';
      room.events.push({ t: 'burst', x: e.x, y: e.y, col: sp.col, n: heavy ? 14 : 8 });
      room.events.push({ t: 'txt', x: e.x, y: e.y - 12, s: '+' + pts, col: '#D97706' });
      room.events.push({ t: 'snd', k: heavy ? 'heavyKill' : 'kill', c: room.combo });
      if (heavy) room.events.push({ t: 'shake', v: 0.34 });
      if (e.kind === 'bomb' && (guaranteedBomb || Math.random() < cfg.bombShot)) {
        detonateBomb(e.x, e.y, e.damage, ownerId, true);
      } else if (e.kind === 'matryoshka') {
        splitMatryoshka(e, kx || 1, ky || 0);
      }
      if (room.pickups.length < 3 && Math.random() < 0.085) {
        room.pickups.push({ id: room.nextId++, x: mpClamp(e.x, 64, 1136), y: mpClamp(e.y, 64, 696), life: 14 });
      }
      awardKillProgress();
    };
    const triggerLightning = (pl, srcX, srcY) => {
      damagePlayer(pl, LIGHTNING_DMG, { ignoreInv: true, ignoreDash: true });
      let left = LIGHTNING_COUNT, cx = srcX, cy = srcY;
      const hitIds = new Set();
      while (left > 0) {
        let bestI = -1, bestD = LIGHTNING_RANGE;
        for (let i = 0; i < room.enemies.length; i++) {
          const o = room.enemies[i];
          if (!o || hitIds.has(o.id)) continue;
          const d = Math.hypot(o.x - cx, o.y - cy);
          if (d < bestD) { bestD = d; bestI = i; }
        }
        if (bestI < 0) break;
        const tgt = room.enemies[bestI];
        hitIds.add(tgt.id);
        room.events.push({ t: 'arc', x1: cx, y1: cy, x2: tgt.x, y2: tgt.y });
        cx = tgt.x; cy = tgt.y;
        tgt.hp -= LIGHTNING_DMG; tgt.hit = 0.14;
        if (tgt.hp <= 0) killEnemyAt(bestI, pl.id, false, false, 1, 0);
        left -= 1;
      }
    };
    const step = (dt) => {
      if (room.status !== 'playing') return;
      room.events = [];
      room.elapsed += dt;
      if (room.comboT > 0) { room.comboT -= dt; if (room.comboT <= 0) room.combo = 0; }
      const wCfg = mpGetWaveCfg(room.kills, cfg.bombs);

      // Edge wave spawner disabled in Attack mode (enemies spawn solely from alive bases)
      if (room.mode !== 'attack') {
        room.spawnTimer -= dt;
        if (room.spawnTimer <= 0 && room.enemies.length < wCfg.maxEnemies) {
          spawnEnemy();
          room.spawnTimer = wCfg.spawnInterval * cfg.spawn;
        }
      }
      // Juggernaut only spawns on Impossible wave >= 3
      if (room.difficulty === 'impossible' && room.wave >= 3) {
        room.juggT -= dt;
        if (room.juggT <= 0) {
          room.juggT = 15;
          if (room.enemies.length < wCfg.maxEnemies + 6) spawnEnemy('juggernaut');
        }
      }
      if (cfg.maxTraps > 0) {
        room.trapT -= dt;
        if (room.trapT <= 0 && room.traps.length < cfg.maxTraps) {
          room.trapT = cfg.trapInt;
          const pos = findSafePos(130, 100, 62, 92);
          if (pos) {
            const kind = mpPickWeighted(TRAP_WEIGHTS);
            const spec = TRAP_SPECS[kind];
            room.traps.push({ id: room.nextId++, kind, x: pos.x, y: pos.y, r: spec.r, arm: 0.85, life: 17 });
          }
        }
      }
      if (cfg.buffs) {
        room.buffT -= dt;
        if (room.buffT <= 0 && room.buffPickups.length < 3) {
          room.buffT = 8.0;
          const pos = findSafePos(120, 95, 62, 84);
          if (pos) {
            const kind = mpPickWeighted(BUFF_WEIGHTS);
            const spec = BUFF_SPECS[kind];
            room.buffPickups.push({ id: room.nextId++, kind, x: pos.x, y: pos.y, r: spec.r, life: 18 });
          }
        }
      }
      room.medkitT -= dt;
      if (room.medkitT <= 0 && room.pickups.length < 3) {
        room.medkitT = 16;
        const pos = findSafePos(100, 80, 62, 70);
        if (pos) room.pickups.push({ id: room.nextId++, x: pos.x, y: pos.y, life: 14 });
      }

      // House turret (defense mode: FIFO targeting, smooth turn, inherits team offensive buffs, doubleVision 40% miss)
      if (room.house && room.house.hp > 0) {
        const h = room.house;
        if (h.hit > 0) h.hit -= dt;
        if (h.recoil > 0) h.recoil = Math.max(0, h.recoil - dt * 28);
        if (h.muzzle > 0) h.muzzle = Math.max(0, h.muzzle - dt);
        if (h.hasTurret) {
          h.turCd -= dt;
          let target = null;
          for (let i = 0; i < room.attackerOrder.length; i++) {
            const eid = room.attackerOrder[i];
            const found = room.enemies.find((e) => e.id === eid);
            if (found) { target = found; break; }
          }
          if (!target && room.enemies.length > 0) {
            let bd = Infinity;
            room.enemies.forEach((e) => { const d = Math.hypot(e.x - h.x, e.y - h.y); if (d < bd) { bd = d; target = e; } });
          }
          if (target) {
            const des = Math.atan2(target.y - h.y, target.x - h.x);
            const diff = mpNormAngDiff(des, h.ang);
            const maxStep = 3.2 * dt;
            h.ang += mpClamp(diff, -maxStep, maxStep);
            if (h.turCd <= 0 && Math.abs(diff) <= 0.035) {
              const owner = room.simPlayers.find((p) => p.hp > 0) || room.simPlayers[0];
              const w = owner ? getWpn(owner.weaponId) : getWpn('pistol');
              const giant = teamHasBuff('giantBullet');
              const fire = teamHasBuff('fireShots');
              const exp = teamHasBuff('explosiveShots');
              const gs = giant ? mpGiantScale(1) : null;
              let dmg = Math.max(0.5, ((owner ? owner.dmg : w.dmg) + (teamHasBuff('bonusDamage') ? 2 * w.dmg : 0) + (gs ? gs.damageBonus * w.dmg : 0)) * (teamHasBuff('tank') ? 1.5 : 1) * 0.72);
              let sa = h.ang;
              if (room.simPlayers.some((p) => p.hp > 0 && hasDebuff(p, 'doubleVision')) && Math.random() < 0.4) {
                sa += (Math.random() < 0.5 ? -1 : 1) * (0.26 + Math.random() * 0.24);
              }
              const spd = 760 * (gs ? gs.speedMult : 1);
              room.bullets.push({
                x: h.x + Math.cos(sa) * 28, y: h.y + Math.sin(sa) * 28,
                vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
                r: 5.2 * (gs ? gs.radiusMult : 1), dmg, crit: false,
                enemy: false, turret: true, flame: false, fire, exp, giant,
                pierce: 0, sr: exp ? EXPLOSIVE_BLAST_R : 0, sm: exp ? 0.6 : 0,
                owner: owner ? owner.id : 'turret', srcW: 'turret', maxD: 0, tr: 0, hits: new Set(), life: 1.5,
              });
              h.turCd = Math.max(0.18, (owner ? owner.fi : w.fi) * 1.45 * (teamHasBuff('rapidFire') ? 0.64 : 1));
              h.recoil = 6.5; h.muzzle = 0.06;
              room.events.push({ t: 'snd', k: 'shoot' });
            }
          }
        }
      }

      // Attack enemy bases (sequential hatch spawn from center + 2 smooth-aiming turrets at 440px range)
      const alivePs = room.simPlayers.filter((p) => p.hp > 0);
      const seqKinds = ['chaser', 'dasher', 'heavy', 'matryoshka', 'turret'];
      if (cfg.bombs) seqKinds.push('bomb');
      room.enemyBases.forEach((eb) => {
        if (eb.hp <= 0) return;
        if (eb.hit > 0) eb.hit -= dt;
        eb.spawnT -= dt;
        if (eb.spawnT <= 0 && room.enemies.length < 28) {
          eb.spawnT = eb.spawnInt;
          const k = seqKinds[room.ebSeqIdx % seqKinds.length];
          room.ebSeqIdx += 1;
          spawnEnemy(k, eb.x, eb.y);
        }
        eb.turrets.forEach((t) => {
          t.cd -= dt;
          if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 28);
          if (t.muzzle > 0) t.muzzle = Math.max(0, t.muzzle - dt);
          const tx = eb.x, ty = eb.y + t.oy;
          let tgt = null, bd = EB_RANGE;
          alivePs.forEach((p) => { const d = Math.hypot(p.x - tx, p.y - ty); if (d < bd) { bd = d; tgt = p; } });
          t.inR = Boolean(tgt);
          if (tgt) {
            const des = Math.atan2(tgt.y - ty, tgt.x - tx);
            const diff = mpNormAngDiff(des, t.ang);
            const maxStep = 3.2 * dt;
            t.ang += mpClamp(diff, -maxStep, maxStep);
            if (t.cd <= 0 && Math.abs(diff) <= 0.035) {
              t.cd = 1.6;
              t.recoil = 7; t.muzzle = 0.06;
              room.bullets.push({
                x: tx + Math.cos(t.ang) * 26, y: ty + Math.sin(t.ang) * 26,
                vx: Math.cos(t.ang) * 560, vy: Math.sin(t.ang) * 560,
                r: 6, dmg: Math.max(1, Math.round(12 * cfg.dmg)),
                enemy: true, turret: true, flame: false, fire: false, exp: false, giant: false,
                pierce: 0, sr: 0, sm: 0, owner: 'ebase', srcW: 'ebase', maxD: EB_RANGE + 80, tr: 0, hits: new Set(), life: 1.5,
              });
              room.events.push({ t: 'snd', k: 'enemyShoot' });
            }
          }
        });
      });

      // Update players (ZERO player-player collision — players freely overlap/pass through each other!)
      room.simPlayers.forEach((p) => {
        if (p.hitFlash > 0) p.hitFlash -= dt;
        if (p.invuln > 0) p.invuln -= dt;
        if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 42);
        if (p.muzzle > 0) p.muzzle = Math.max(0, p.muzzle - dt);
        if (p.emptySndCd > 0) p.emptySndCd -= dt;
        for (let i = p.buffs.length - 1; i >= 0; i--) { p.buffs[i].timer -= dt; if (p.buffs[i].timer <= 0) p.buffs.splice(i, 1); }
        for (let i = p.debuffs.length - 1; i >= 0; i--) {
          const df = p.debuffs[i]; df.timer -= dt;
          if (df.kind === 'burn') {
            df.tick = (df.tick === undefined ? BURN_TICK_INT : df.tick) - dt;
            if (df.tick <= 0 && p.hp > 0) {
              df.tick += BURN_TICK_INT;
              damagePlayer(p, BURN_TICK_DMG, { ignoreInv: true, ignoreDash: true });
            }
          }
          if (df.timer <= 0) p.debuffs.splice(i, 1);
        }
        if (p.hp <= 0) {
          p.respawnT -= dt;
          if (p.respawnT <= 0) {
            const othersAlive = room.simPlayers.some((o) => o.id !== p.id && o.hp > 0);
            if (room.mode !== 'survival' || othersAlive) {
              p.hp = p.maxHp; p.invuln = 1.6;
              if (room.mode === 'defense' && room.house) { p.x = room.house.x; p.y = room.house.y + room.house.h / 2 + 28; }
              else { const ally = room.simPlayers.find((o) => o.id !== p.id && o.hp > 0); p.x = ally ? ally.x : 600; p.y = ally ? ally.y : 380; }
              p.buffs = []; p.debuffs = [];
            }
          }
          return;
        }
        const inv = hasDebuff(p, 'inverted') ? -1 : 1;
        let mx = ((p.inp.right ? 1 : 0) - (p.inp.left ? 1 : 0)) * inv;
        let my = ((p.inp.down ? 1 : 0) - (p.inp.up ? 1 : 0)) * inv;
        if (mx || my) { const l = Math.hypot(mx, my); mx /= l; my /= l; }
        const maxSpd = 320 * cfg.playerSpd * (hasDebuff(p, 'sluggish') ? 0.7 : 1) * (hasBuff(p, 'tank') ? 0.65 : 1);
        if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
        const prevX = p.x, prevY = p.y;
        if (p.dashT > 0) {
          p.dashT -= dt;
          p.vx = p.dashDirX * 780; p.vy = p.dashDirY * 780;
        } else {
          if (p.inp.dash && p.dashCd <= 0) {
            p.dashCd = 1.2; p.dashT = 0.14; p.invuln = Math.max(p.invuln, 0.22); p.dashHits.clear(); p.dashDmgHits = 0;
            p.dashDirX = mx || Math.cos(p.angle); p.dashDirY = my || Math.sin(p.angle);
            p.inp.dash = false;
            room.events.push({ t: 'snd', k: 'dash' });
          }
          const slip = hasDebuff(p, 'slippery');
          const acc = slip ? 720 : 2400;
          const fric = slip ? 240 : 1750;
          if (mx || my) { p.vx += mx * acc * dt; p.vy += my * acc * dt; }
          else {
            const sp = Math.hypot(p.vx, p.vy);
            if (sp > 0) { const ns = Math.max(0, sp - fric * dt); p.vx *= ns / sp; p.vy *= ns / sp; }
          }
          const sp = Math.hypot(p.vx, p.vy);
          if (sp > maxSpd) { p.vx *= maxSpd / sp; p.vy *= maxSpd / sp; }
        }
        p.x = mpClamp(p.x + p.vx * dt, 55, 1145);
        p.y = mpClamp(p.y + p.vy * dt, 55, 705);
        // Walking player cannot pass through house (dashing crosses house freely)
        if (room.house && room.house.hp > 0 && p.dashT <= 0) {
          const po = pushOutOfRect(p.x, p.y, 19, room.house.x, room.house.y, room.house.w, room.house.h);
          if (po.hit) { p.x = po.x; p.y = po.y; }
        }
        // Alive enemy bases are solid obstacles for all players
        room.enemyBases.forEach((eb) => {
          if (eb.hp <= 0) return;
          const po = pushOutOfRect(p.x, p.y, 19, eb.x, eb.y, eb.w, eb.h);
          if (po.hit) { p.x = po.x; p.y = po.y; }
        });
        p.angle = Math.atan2(p.inp.aimY - p.y, p.inp.aimX - p.x);

        // Swept dash collision vs enemies (40% chance, max 3 targets, 14 dmg, knockback, half-dmg recoil on survive)
        if (p.dashT > 0 && p.dashDmgHits < 3) {
          for (let j = room.enemies.length - 1; j >= 0; j--) {
            const e = room.enemies[j];
            if (!e || p.dashHits.has(e.id) || p.dashDmgHits >= 3) continue;
            if (segCircRect(prevX, prevY, p.x, p.y, 19, e.x, e.y, e.size / 2, e.size / 2)) {
              p.dashHits.add(e.id);
              if (Math.random() < 0.4) {
                p.dashDmgHits += 1;
                const ddx = e.x - p.x, ddy = e.y - p.y, dd = Math.hypot(ddx, ddy) || 1;
                const nx = ddx / dd, ny = ddy / dd;
                const kb = e.kind === 'juggernaut' ? 80 : (e.kind === 'heavy' ? 150 : 260);
                e.vx += nx * kb; e.vy += ny * kb;
                e.hp -= 14; e.hit = 0.14;
                if (e.hp <= 0) {
                  killEnemyAt(j, p.id, true, false, nx, ny);
                } else {
                  const bDist = e.kind === 'juggernaut' ? 8 : (e.kind === 'heavy' ? 14 : 22);
                  e.x = mpClamp(e.x + nx * bDist, 36 + e.size / 2, 1164 - e.size / 2);
                  e.y = mpClamp(e.y + ny * bDist, 36 + e.size / 2, 724 - e.size / 2);
                  damagePlayer(p, Math.max(1, Math.round(e.damage * 0.5)), { ignoreInv: true, ignoreDash: true });
                }
              }
            }
          }
        }

        const relMul = hasDebuff(p, 'jammed') ? 1.6 : 1;
        if (p.inp.reload && !p.reloading && p.ammo < p.maxAmmo) {
          p.reloading = true; p.reloadT = 0; p.autoRelT = 0;
          room.events.push({ t: 'snd', k: 'reloadStart' });
        }
        if (p.reloading) {
          p.reloadT += dt;
          if (p.reloadT >= p.relDur * relMul) {
            p.reloading = false; p.ammo = p.maxAmmo; p.reloadT = 0;
            room.events.push({ t: 'snd', k: 'reloadDone' });
          }
        } else if (p.ammo <= 0) {
          p.autoRelT += dt;
          if (p.autoRelT >= 0.16) {
            p.reloading = true; p.reloadT = 0; p.autoRelT = 0;
            room.events.push({ t: 'snd', k: 'reloadStart' });
          }
        } else p.autoRelT = 0;
        if (p.fireCd > 0) p.fireCd -= dt;
        const fiEff = p.fi * (hasDebuff(p, 'slowFire') ? 1.67 : 1) * (hasBuff(p, 'rapidFire') ? 0.64 : 1);
        if (p.inp.shoot && !p.reloading && p.fireCd <= 0) {
          if (p.ammo <= 0) {
            if (p.emptySndCd <= 0) { p.emptySndCd = 0.28; room.events.push({ t: 'snd', k: 'empty' }); }
          } else {
            const w = getWpn(p.weaponId);
            const n = Math.max(1, p.multi);
            const giant = hasBuff(p, 'giantBullet');
            const fire = hasBuff(p, 'fireShots');
            const exp = hasBuff(p, 'explosiveShots');
            const gs = giant ? mpGiantScale(n) : null;
            const dmgPer = (p.dmg + (hasBuff(p, 'bonusDamage') ? 2 * w.dmg : 0) + (gs ? gs.damageBonus * w.dmg : 0)) * (hasBuff(p, 'tank') ? 1.5 : 1);
            const bSpd = w.spd * (gs ? gs.speedMult : 1);
            const bRad = w.rad * (gs ? gs.radiusMult : 1);
            const spreadAdd = hasDebuff(p, 'jammed') ? 0.08 : 0;
            const sprTot = (w.spr || 0) + spreadAdd;
            for (let k = 0; k < n; k++) {
              const fan = n === 1 ? 0 : (k - (n - 1) / 2) * (w.spr > 0 ? Math.min(0.16, w.spr * 0.7) : 0.08);
              const ang = p.angle + fan + (sprTot > 0 ? (Math.random() - 0.5) * sprTot : 0);
              room.bullets.push({
                x: p.x + Math.cos(ang) * 24, y: p.y + Math.sin(ang) * 24,
                vx: Math.cos(ang) * bSpd, vy: Math.sin(ang) * bSpd,
                r: bRad, dmg: dmgPer, enemy: false, turret: false,
                flame: Boolean(w.isFlame), fire: fire || Boolean(w.isFlame), exp, giant,
                pierce: p.pierce, sr: exp ? EXPLOSIVE_BLAST_R : (w.sr || 0), sm: exp ? 0.6 : (w.sm || 0),
                owner: p.id, srcW: w.id, maxD: room.mode === 'attack' ? Math.min(w.rng || Infinity, Math.max(10, EB_PLAYER_BULLET_RANGE - 24)) : (w.rng || 0), tr: 0, hits: new Set(), life: w.isFlame ? 0.65 : 1.6,
              });
            }
            p.ammo -= 1; p.fireCd = fiEff;
            p.recoil = w.rec || 6; p.muzzle = 0.055;
            room.events.push({ t: 'snd', k: 'shoot' });
          }
        }
      });

      // Traps pickup/trigger
      for (let i = room.traps.length - 1; i >= 0; i--) {
        const tr = room.traps[i];
        tr.life -= dt; if (tr.arm > 0) tr.arm -= dt;
        if (tr.life <= 0) { room.traps.splice(i, 1); continue; }
        if (tr.arm > 0) continue;
        let hit = false;
        room.simPlayers.forEach((p) => {
          if (hit || p.hp <= 0) return;
          if (Math.hypot(p.x - tr.x, p.y - tr.y) <= tr.r + 16) {
            hit = true;
            const sp = TRAP_SPECS[tr.kind];
            const ex = p.debuffs.find((d) => d.kind === tr.kind);
            if (ex) { ex.timer = sp.dur; ex.maxTimer = sp.dur; if (tr.kind === 'burn') ex.tick = BURN_TICK_INT; }
            else p.debuffs.push({ kind: tr.kind, timer: sp.dur, maxTimer: sp.dur, tick: BURN_TICK_INT });
            room.events.push({ t: 'txt', x: p.x, y: p.y - 26, s: sp.pop, col: sp.col });
            room.events.push({ t: 'ring', x: tr.x, y: tr.y, r: tr.r + 14, col: sp.col });
            room.events.push({ t: 'snd', k: 'trap' });
          }
        });
        if (hit) room.traps.splice(i, 1);
      }

      // Buff pickups
      for (let i = room.buffPickups.length - 1; i >= 0; i--) {
        const bp = room.buffPickups[i];
        bp.life -= dt;
        if (bp.life <= 0) { room.buffPickups.splice(i, 1); continue; }
        let hit = false;
        room.simPlayers.forEach((p) => {
          if (hit || p.hp <= 0) return;
          if (Math.hypot(p.x - bp.x, p.y - bp.y) <= bp.r + 19) {
            hit = true;
            const sp = BUFF_SPECS[bp.kind];
            const ex = p.buffs.find((b) => b.kind === bp.kind);
            if (ex) { ex.timer = sp.dur; ex.maxTimer = sp.dur; }
            else p.buffs.push({ kind: bp.kind, timer: sp.dur, maxTimer: sp.dur });
            room.events.push({ t: 'txt', x: p.x, y: p.y - 26, s: sp.pop, col: sp.col });
            room.events.push({ t: 'ring', x: bp.x, y: bp.y, r: bp.r + 16, col: sp.col });
            room.events.push({ t: 'snd', k: 'buff' });
          }
        });
        if (hit) room.buffPickups.splice(i, 1);
      }

      // Medkits
      for (let i = room.pickups.length - 1; i >= 0; i--) {
        const mk = room.pickups[i];
        mk.life -= dt;
        if (mk.life <= 0) { room.pickups.splice(i, 1); continue; }
        let hit = false;
        room.simPlayers.forEach((p) => {
          if (hit || p.hp <= 0) return;
          if (Math.hypot(p.x - mk.x, p.y - mk.y) <= 35) {
            hit = true;
            const before = p.hp;
            p.hp = Math.min(p.maxHp, p.hp + 25);
            const healed = Math.round(p.hp - before);
            room.events.push({ t: 'txt', x: p.x, y: p.y - 26, s: healed > 0 ? '+' + healed + ' HP' : '+HP', col: '#10B981' });
            room.events.push({ t: 'snd', k: 'medkit' });
          }
        });
        if (hit) room.pickups.splice(i, 1);
      }

      // Enemies AI, smooth velocity, separation & collision
      const slowMult = teamHasBuff('slowEnemies') ? 0.6 : 1;
      for (let i = room.enemies.length - 1; i >= 0; i--) {
        const e = room.enemies[i];
        if (!e) continue;
        if (e.hit > 0) e.hit -= dt;
        if (e.houseCd > 0) e.houseCd -= dt;
        if (e.burnT > 0) {
          e.burnT -= dt; e.burnTick -= dt;
          if (e.burnTick <= 0) {
            e.burnTick += BURN_TICK_INT; e.hp -= BURN_TICK_DMG; e.hit = 0.06;
            if (e.hp <= 0) { killEnemyAt(i, room.hostId, false, e.burnFlame, 1, 0); continue; }
          }
        }
        // Target selection: in defense mode melee cubes lock to house; ranged/dasher/turret switch to nearby player within 135px
        let tx = 600, ty = 380, bestD = Infinity, tgtP = null;
        if (room.house && room.house.hp > 0) {
          tx = room.house.x; ty = room.house.y; bestD = Math.hypot(tx - e.x, ty - e.y);
          if (e.kind === 'dasher' || e.kind === 'ranged' || e.kind === 'turret') {
            alivePs.forEach((p) => { const d = Math.hypot(p.x - e.x, p.y - e.y); if (d < 135 && d < bestD) { bestD = d; tx = p.x; ty = p.y; tgtP = p; } });
          }
        } else {
          alivePs.forEach((p) => { const d = Math.hypot(p.x - e.x, p.y - e.y); if (d < bestD) { bestD = d; tx = p.x; ty = p.y; tgtP = p; } });
        }
        const ang = Math.atan2(ty - e.y, tx - e.x);
        const spd = e.spd * slowMult;
        e.angle = ang;
        if (e.kind === 'ranged') {
          if (e.st === 'windup') {
            e.stT -= dt; e.vx = mpDamp(e.vx, 0, 10, dt); e.vy = mpDamp(e.vy, 0, 10, dt);
            if (e.stT <= 0) {
              e.st = 'chase'; e.atkCd = 2.1 + Math.random() * 0.6;
              room.bullets.push({ x: e.x + Math.cos(e.tang) * 19, y: e.y + Math.sin(e.tang) * 19, vx: Math.cos(e.tang) * 290, vy: Math.sin(e.tang) * 290, r: 6, dmg: Math.max(1, Math.round(12 * cfg.dmg)), enemy: true, turret: false, flame: false, fire: false, exp: false, giant: false, pierce: 0, sr: 0, sm: 0, owner: 'enemy', srcW: 'enemy', maxD: 0, tr: 0, hits: new Set(), life: 2.6 });
              room.events.push({ t: 'snd', k: 'enemyShoot' });
            }
          } else {
            const diff = bestD - 270;
            const moveAng = diff > 36 ? ang : (diff < -46 ? ang + Math.PI : ang + Math.PI / 2 * (e.id % 2 === 0 ? 1 : -1));
            e.vx = mpDamp(e.vx, Math.cos(moveAng) * spd, 8, dt); e.vy = mpDamp(e.vy, Math.sin(moveAng) * spd, 8, dt);
            e.atkCd -= dt;
            if (e.atkCd <= 0 && bestD < 540) { e.st = 'windup'; e.stT = 0.6; e.tang = ang; room.events.push({ t: 'snd', k: 'telegraph' }); }
          }
        } else if (e.kind === 'turret') {
          if (e.st === 'windup') {
            e.stT -= dt; e.vx = mpDamp(e.vx, 0, 12, dt); e.vy = mpDamp(e.vy, 0, 12, dt);
            if (e.stT <= 0) {
              e.st = 'recover'; e.stT = 0.5; e.atkCd = 2.5 + Math.random() * 0.6;
              room.bullets.push({ x: e.x + Math.cos(e.tang) * 20, y: e.y + Math.sin(e.tang) * 20, vx: Math.cos(e.tang) * 660, vy: Math.sin(e.tang) * 660, r: 9.5, dmg: Math.max(1, Math.round(20 * cfg.dmg)), enemy: true, turret: true, flame: false, fire: false, exp: false, giant: false, pierce: 0, sr: 0, sm: 0, owner: 'enemy', srcW: 'enemy', maxD: 0, tr: 0, hits: new Set(), life: 2.0 });
              room.events.push({ t: 'snd', k: 'enemyShoot' });
            }
          } else if (e.st === 'recover') {
            e.stT -= dt; e.vx = mpDamp(e.vx, 0, 12, dt); e.vy = mpDamp(e.vy, 0, 12, dt);
            if (e.stT <= 0) e.st = 'chase';
          } else {
            let tvx = 0, tvy = 0;
            if (bestD > 340) { tvx = Math.cos(ang) * spd; tvy = Math.sin(ang) * spd; }
            else if (bestD < 140) { tvx = -Math.cos(ang) * spd * 0.65; tvy = -Math.sin(ang) * spd * 0.65; }
            e.vx = mpDamp(e.vx, tvx, 8, dt); e.vy = mpDamp(e.vy, tvy, 8, dt);
            e.atkCd -= dt;
            if (e.atkCd <= 0 && bestD < 520) { e.st = 'windup'; e.stT = 0.65; e.tang = ang; room.events.push({ t: 'snd', k: 'telegraph' }); }
          }
        } else if (e.kind === 'dasher') {
          if (e.st === 'windup') {
            e.stT -= dt; e.vx = mpDamp(e.vx, 0, 12, dt); e.vy = mpDamp(e.vy, 0, 12, dt);
            if (e.stT <= 0) { e.st = 'lunge'; e.stT = 0.28; }
          } else if (e.st === 'lunge') {
            e.stT -= dt; e.vx = Math.cos(e.tang) * 440 * slowMult; e.vy = Math.sin(e.tang) * 440 * slowMult;
            if (e.stT <= 0) { e.st = 'recover'; e.stT = 0.35; e.atkCd = 2.4 + Math.random() * 0.7; }
          } else if (e.st === 'recover') {
            e.stT -= dt; e.vx = mpDamp(e.vx, 0, 10, dt); e.vy = mpDamp(e.vy, 0, 10, dt);
            if (e.stT <= 0) e.st = 'chase';
          } else {
            const flank = tgtP ? Math.sin(room.elapsed * 2 + e.id) * 0.35 : 0;
            e.vx = mpDamp(e.vx, Math.cos(ang + flank) * spd, 8, dt); e.vy = mpDamp(e.vy, Math.sin(ang + flank) * spd, 8, dt);
            e.atkCd -= dt;
            if (e.atkCd <= 0 && bestD < 260) { e.st = 'windup'; e.stT = 0.55; e.tang = ang; room.events.push({ t: 'snd', k: 'telegraph' }); }
          }
        } else {
          e.vx = mpDamp(e.vx, Math.cos(ang) * spd, 7, dt); e.vy = mpDamp(e.vy, Math.sin(ang) * spd, 7, dt);
        }
        e.x = mpClamp(e.x + e.vx * dt, 36 + e.size / 2, 1164 - e.size / 2);
        e.y = mpClamp(e.y + e.vy * dt, 36 + e.size / 2, 724 - e.size / 2);

        if (room.house && room.house.hp > 0 && circRect(e.x, e.y, e.size * 0.5, room.house.x, room.house.y, room.house.w / 2, room.house.h / 2)) {
          if (!room.attackerOrder.includes(e.id)) room.attackerOrder.push(e.id);
          if (e.houseCd <= 0) {
            e.houseCd = HOUSE_HIT_CD;
            if (e.kind === 'bomb') { room.enemies.splice(i, 1); detonateBomb(e.x, e.y, e.damage, room.hostId, false); continue; }
            room.house.hp = Math.max(0, room.house.hp - e.damage); room.house.hit = 0.16;
            room.events.push({ t: 'shake', v: 0.3 });
            if (room.house.hp <= 0) { finishGame(false); return; }
          }
        }
        let removed = false;
        for (let pi = 0; pi < alivePs.length; pi++) {
          const pl = alivePs[pi];
          if (pl.dashT > 0) continue;
          if (Math.hypot(pl.x - e.x, pl.y - e.y) <= e.size * 0.5 + 17) {
            if (e.kind === 'bomb') { room.enemies.splice(i, 1); detonateBomb(e.x, e.y, e.damage, pl.id, false); removed = true; break; }
            damagePlayer(pl, e.damage);
            if (hasBuff(pl, 'lightning')) { triggerLightning(pl, pl.x, pl.y); }
          }
        }
        if (removed) continue;
      }

      // Soft cube separation
      for (let i = 0; i < room.enemies.length; i++) {
        const a = room.enemies[i];
        for (let j = i + 1; j < room.enemies.length; j++) {
          const b = room.enemies[j];
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          const minD = (a.size + b.size) * 0.46;
          if (d > 0.01 && d < minD) {
            const p = (minD - d) * 0.35, nx = dx / d, ny = dy / d;
            a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
          }
        }
      }

      // Bullets update
      for (let i = room.bullets.length - 1; i >= 0; i--) {
        const b = room.bullets[i];
        const sx = b.vx * dt, sy = b.vy * dt;
        b.x += sx; b.y += sy; b.tr += Math.hypot(sx, sy); b.life -= dt;
        if (b.life <= 0 || (b.maxD > 0 && b.tr >= b.maxD) || b.x < 32 || b.x > 1168 || b.y < 32 || b.y > 728) {
          room.bullets.splice(i, 1); continue;
        }
        if (b.enemy) {
          let dead = false;
          if (room.house && room.house.hp > 0 && circRect(b.x, b.y, b.r, room.house.x, room.house.y, room.house.w / 2, room.house.h / 2)) {
            room.house.hp = Math.max(0, room.house.hp - b.dmg); room.house.hit = 0.14; dead = true;
            if (room.house.hp <= 0) { finishGame(false); return; }
          }
          if (!dead) {
            for (let pi = 0; pi < alivePs.length; pi++) {
              const pl = alivePs[pi];
              if (Math.hypot(pl.x - b.x, pl.y - b.y) <= 19 + b.r) { damagePlayer(pl, b.dmg); dead = true; break; }
            }
          }
          if (dead) room.bullets.splice(i, 1);
          continue;
        }
        let consumed = false;
        for (let bi = 0; bi < room.enemyBases.length; bi++) {
          const eb = room.enemyBases[bi];
          if (eb.hp <= 0) continue;
          if (circRect(b.x, b.y, b.r, eb.x, eb.y, eb.w / 2, eb.h / 2)) {
            const ownerP = room.simPlayers.find((x) => x.id === b.owner);
            const isCrit = !b.turret && ownerP && Math.random() < (ownerP.crit || CRIT_BASE);
            const dmgB = isCrit ? b.dmg * CRIT_MULT : b.dmg;
            eb.hp = Math.max(0, eb.hp - dmgB); eb.hit = 0.1; consumed = true;
            room.events.push({ t: 'burst', x: b.x, y: b.y, col: '#DC2626', n: 3 });
            room.events.push({ t: 'snd', k: 'hit' });
            if (isCrit) room.events.push({ t: 'txt', x: b.x, y: b.y - 14, s: 'КРИТ!', col: '#D97706' });
            if (eb.hp <= 0 && !room.enemyBases.some((x) => x.hp > 0)) {
              room.score += Math.round(EB_BONUS * cfg.score);
              finishGame(true); return;
            }
            break;
          }
        }
        if (consumed) { room.bullets.splice(i, 1); continue; }
        for (let j = room.enemies.length - 1; j >= 0; j--) {
          const e = room.enemies[j];
          if (!e || b.hits.has(e.id)) continue;
          if (circRect(b.x, b.y, b.r, e.x, e.y, e.size / 2, e.size / 2)) {
            b.hits.add(e.id);
            const ownerP = room.simPlayers.find((x) => x.id === b.owner);
            const isCrit = !b.turret && ownerP && Math.random() < (ownerP.crit || CRIT_BASE);
            const dmgH = isCrit ? b.dmg * CRIT_MULT : b.dmg;
            e.hp -= dmgH; e.hit = 0.1;
            const bm = Math.hypot(b.vx, b.vy) || 1;
            room.events.push({ t: 'snd', k: 'hit' });
            if (isCrit) room.events.push({ t: 'txt', x: e.x, y: e.y - 18, s: 'КРИТ!', col: '#D97706' });
            if (b.fire || b.flame) { if (e.burnT <= 0) e.burnTick = BURN_TICK_INT; e.burnT = ENEMY_BURN_DUR; if (b.flame) e.burnFlame = true; }
            const gBomb = b.srcW === 'flamethrower' || b.srcW === 'grenade';
            if (b.sr > 0) {
              room.events.push({ t: 'ring', x: b.x, y: b.y, r: b.sr, col: '#EA580C' });
              for (let k = room.enemies.length - 1; k >= 0; k--) {
                if (k === j) continue;
                const o = room.enemies[k];
                if (o && circRect(b.x, b.y, b.sr, o.x, o.y, o.size / 2, o.size / 2)) {
                  o.hp -= dmgH * b.sm; o.hit = 0.08;
                  if (o.hp <= 0) killEnemyAt(k, b.owner, false, gBomb, b.vx / bm, b.vy / bm);
                }
              }
            }
            if (e.hp <= 0) killEnemyAt(j, b.owner, false, gBomb, b.vx / bm, b.vy / bm);
            if (b.pierce <= 0) { consumed = true; break; }
            b.pierce -= 1;
          }
        }
        if (consumed) room.bullets.splice(i, 1);
      }

      if (room.mode === 'survival' && !room.simPlayers.some((p) => p.hp > 0)) finishGame(false);
    };
    const snap = () => ({
      status: room.status, mode: room.mode, difficulty: room.difficulty,
      score: room.score, wave: room.wave, kills: room.kills, elapsed: Math.round(room.elapsed * 10) / 10, combo: room.combo,
      house: room.house ? { x: room.house.x, y: room.house.y, w: room.house.w, h: room.house.h, hp: Math.round(room.house.hp), maxHp: room.house.maxHp, hit: room.house.hit > 0, ang: Math.round(room.house.ang * 100) / 100, hasTurret: room.house.hasTurret, recoil: Math.round(room.house.recoil * 10) / 10, muzzle: room.house.muzzle > 0 ? 1 : 0 } : null,
      enemyBases: room.enemyBases.map((b) => ({
        side: b.side, x: b.x, y: b.y, w: b.w, h: b.h, hp: Math.round(b.hp), maxHp: b.maxHp, hit: b.hit > 0,
        spawnT: Math.round(b.spawnT * 100) / 100, spawnInt: b.spawnInt, turretRange: EB_RANGE,
        turrets: b.turrets.map((t) => ({ oy: t.oy, ang: Math.round(t.ang * 100) / 100, inR: t.inR, recoil: Math.round(t.recoil * 10) / 10, muzzle: t.muzzle > 0 ? 1 : 0 })),
      })),
      traps: room.traps.map((t) => ({ id: t.id, kind: t.kind, x: Math.round(t.x), y: Math.round(t.y), r: t.r, armed: t.arm <= 0 })),
      buffPickups: room.buffPickups.map((b) => ({ id: b.id, kind: b.kind, x: Math.round(b.x), y: Math.round(b.y), r: b.r })),
      pickups: room.pickups.map((m) => ({ id: m.id, x: Math.round(m.x), y: Math.round(m.y), life: Math.round(m.life) })),
      enemies: room.enemies.map((e) => ({ id: e.id, kind: e.kind, x: Math.round(e.x), y: Math.round(e.y), size: e.size, angle: Math.round(e.angle * 100) / 100, hp: Math.round(e.hp), maxHp: e.maxHp, hit: e.hit > 0, burning: e.burnT > 0, windup: e.st === 'windup', st: e.st })),
      bullets: room.bullets.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), r: b.r, enemy: b.enemy, turret: b.turret || undefined, flame: b.flame || undefined, fire: b.fire || undefined, exp: b.exp || undefined, giant: b.giant || undefined })),
      players: room.simPlayers.map((p) => {
        const relMul = hasDebuff(p, 'jammed') ? 1.6 : 1;
        return {
          id: p.id, nick: p.nick, style: p.style, weaponId: p.weaponId,
          x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, aim: Math.round(p.angle * 100) / 100,
          hp: Math.round(p.hp), maxHp: p.maxHp, ammo: p.ammo, maxAmmo: p.maxAmmo,
          reloading: p.reloading, reloadProg: p.reloading ? Math.min(1, p.reloadT / Math.max(0.01, p.relDur * relMul)) : 0,
          dashReady: p.dashCd <= 0, dashProg: Math.min(1, 1 - p.dashCd / 1.2), dashing: p.dashT > 0,
          invuln: p.invuln > 0, hitFlash: p.hitFlash > 0, respawnTimer: Math.max(0, Math.round(p.respawnT * 10) / 10),
          kills: p.kills, score: p.score, dmg: Number(p.dmg.toFixed(1)), multi: p.multi, pierce: p.pierce, crit: Math.round((p.crit || CRIT_BASE) * 100),
          recoil: Math.round(p.recoil * 10) / 10, muzzle: p.muzzle > 0 ? 1 : 0,
          buffs: p.buffs.map((b) => ({ kind: b.kind, timer: b.timer, maxTimer: b.maxTimer })),
          debuffs: p.debuffs.map((d) => ({ kind: d.kind, timer: d.timer, maxTimer: d.maxTimer })),
          upgrades: p.upgrades,
        };
      }),
      events: room.events,
    });
    return { room, detail, addPlayer, removePlayer, setReady, setInput, pickUpgrade, startMatch, returnToLobby, step, snap };
  };

  const p2pStopSim = () => { if (p2pSimTimer !== null) { clearInterval(p2pSimTimer); p2pSimTimer = null; } };
  const p2pBroadcast = (msg) => {
    const raw = JSON.stringify(msg);
    p2pPeers.forEach((sl) => { if (sl.dc && sl.dc.readyState === 'open') { try { sl.dc.send(raw); } catch {} } });
  };
  const p2pEmitRoom = () => {
    if (!p2pHost) return;
    const d = p2pHost.detail();
    mpRoom = d;
    p2pBroadcast({ type: 'room:state', room: d });
    mpUpdateStatusPill();
    mpRenderRoom();
  };
  const p2pRemovePeer = (pid) => {
    const sl = p2pPeers.get(pid);
    if (!sl) return;
    p2pPeers.delete(pid);
    if (p2pPendingPeerId === pid) { p2pPendingPeerId = null; mpP2pInviteCols.classList.add('hidden'); }
    try { sl.dc && sl.dc.close(); } catch {}
    try { sl.pc.close(); } catch {}
    if (p2pHost && sl.joined) { p2pHost.removePlayer(pid); p2pEmitRoom(); }
    else mpUpdateStatusPill();
  };
  const p2pLeave = () => {
    p2pStopSim();
    if (p2pRole === 'guest') {
      if (p2pGuestDc && p2pGuestDc.readyState === 'open') { try { p2pGuestDc.send(JSON.stringify({ type: 'room:leave' })); } catch {} }
      try { p2pGuestDc && p2pGuestDc.close(); } catch {}
      try { p2pGuestPc && p2pGuestPc.close(); } catch {}
      p2pGuestDc = null; p2pGuestPc = null;
    } else if (p2pRole === 'host') {
      p2pPeers.forEach((sl) => { try { sl.dc && sl.dc.close(); } catch {} try { sl.pc.close(); } catch {} });
      p2pPeers.clear();
      p2pHost = null; p2pPendingPeerId = null;
    }
    p2pRole = 'idle'; mpRoom = null; mpSnap = null; mpOver = null; mpPaused = false;
    mpP2pAnswerBox.classList.add('hidden');
    mpP2pInviteCols.classList.add('hidden');
    mpP2pStatus.textContent = 'Статус: Не запущено';
    mpUpdateStatusPill();
    titleEl.classList.remove('hidden');
    mpRenderRoom();
  };

  let mpGhostHpPct = 100;
  const mpApplySnapshot = (snap) => {
    mpSnap = snap;
    if (snap.wave > mpLastWave) {
      if (mpLastWave > 0) mpWaveBanner = { text: 'ВОЛНА ' + snap.wave, t: 2.2 };
      mpLastWave = snap.wave;
    }
    const scEl = document.getElementById('mpScore');
    if (scEl) scEl.textContent = String(mpSnap.score || 0);
    const metaEl = document.getElementById('mpMeta');
    if (metaEl) {
      const mParts = ['Волна ' + (mpSnap.wave || 1), MP_DIFF_LBL[mpSnap.difficulty] || mpSnap.difficulty, 'Убийств ' + (mpSnap.kills || 0)];
      if (mpRoom && mpRoom.code) mParts.push('Код ' + mpRoom.code);
      metaEl.textContent = mParts.join(' · ');
    }
    const cw = document.getElementById('mpComboWrap');
    if (cw) {
      if ((mpSnap.combo || 0) >= 2) { cw.classList.remove('hidden'); document.getElementById('mpCombo').textContent = 'КОМБО ×' + mpSnap.combo; }
      else cw.classList.add('hidden');
    }
    const hCard = document.getElementById('mpHouseCard');
    if (hCard) {
      if (mpSnap.house) {
        const hr = Math.max(0, mpSnap.house.hp / Math.max(1, mpSnap.house.maxHp));
        const hCol = hr > 0.6 ? '#2563EB' : (hr > 0.3 ? '#F59E0B' : '#EF4444');
        hCard.classList.remove('hidden');
        const hTxt = document.getElementById('mpHouseHpTxt');
        if (hTxt) { hTxt.textContent = Math.max(0, Math.round(mpSnap.house.hp)) + ' / ' + mpSnap.house.maxHp; hTxt.style.color = hr <= 0.3 ? '#E14D43' : 'var(--ink)'; }
        const hBar = document.getElementById('mpHouseBar');
        if (hBar) { hBar.style.width = (hr * 100) + '%'; hBar.style.background = hCol; }
        const hDot = document.getElementById('mpHouseDot');
        if (hDot) hDot.setAttribute('fill', hCol);
      } else hCard.classList.add('hidden');
    }
    const ebCard = document.getElementById('mpEbaseCard');
    if (ebCard) {
      if (mpSnap.enemyBases && mpSnap.enemyBases.length > 0) {
        const totHp = mpSnap.enemyBases.reduce((s, b) => s + Math.max(0, Math.round(b.hp)), 0);
        const totMax = mpSnap.enemyBases.reduce((s, b) => s + b.maxHp, 0);
        const aliveCnt = mpSnap.enemyBases.filter((b) => b.hp > 0).length;
        const er = totMax > 0 ? Math.max(0, totHp / totMax) : 0;
        ebCard.classList.remove('hidden');
        const ebLbl = document.getElementById('mpEbaseLbl');
        if (ebLbl && ebLbl.lastChild) ebLbl.lastChild.textContent = 'БАЗЫ ВРАГА · ' + aliveCnt + '/' + mpSnap.enemyBases.length;
        const ebTxt = document.getElementById('mpEbaseHpTxt');
        if (ebTxt) ebTxt.textContent = totHp + ' / ' + totMax;
        const ebBar = document.getElementById('mpEbaseBar');
        if (ebBar) ebBar.style.width = (er * 100) + '%';
      } else ebCard.classList.add('hidden');
    }
    const tm = document.getElementById('mpTeamMini');
    if (tm) tm.textContent = '';
    const effBar = document.getElementById('mpEffectsBar');
    if (effBar) effBar.textContent = '';
    const vig = document.getElementById('mpLowHpVig');
    mpSnap.players.forEach((p) => {
      if (tm) {
        const line = document.createElement('div');
        line.style.cssText = 'display:flex;align-items:center;gap:6px';
        const sw = document.createElement('span');
        sw.style.cssText = 'width:9px;height:9px;border-radius:999px;border:1.5px solid var(--border);display:inline-block;background:' + ((p.style && p.style.color) || '#2563EB');
        const lb = document.createElement('span');
        lb.textContent = p.nick + ': ' + (p.hp > 0 ? p.hp + ' HP' : '☠');
        line.appendChild(sw); line.appendChild(lb); tm.appendChild(line);
      }
      if (p.id === mpMyId) {
        const hpPct = Math.max(0, Math.min(100, (p.hp / Math.max(1, p.maxHp)) * 100));
        if (hpPct > mpGhostHpPct) mpGhostHpPct = hpPct;
        else mpGhostHpPct += (hpPct - mpGhostHpPct) * 0.25;
        const hpEl = document.getElementById('mpMeHp');
        if (hpEl) hpEl.textContent = p.hp <= 0 && p.respawnTimer > 0 ? ('Возр. ' + p.respawnTimer.toFixed(1) + 'с') : (Math.max(0, Math.round(p.hp)) + ' / ' + p.maxHp);
        const hpBar = document.getElementById('mpHpBar');
        if (hpBar) { hpBar.style.width = hpPct + '%'; hpBar.style.background = (p.hp <= 30 && p.hp > 0) ? '#E14D43' : '#2563EB'; }
        const hpGhost = document.getElementById('mpHpGhost');
        if (hpGhost) hpGhost.style.width = Math.max(hpPct, mpGhostHpPct) + '%';
        if (vig) vig.classList.toggle('hidden', !(p.hp > 0 && p.hp <= 30));

        const ammoLbl = document.getElementById('mpAmmoLbl');
        const ammoTxt = document.getElementById('mpAmmoTxt');
        const pipsEl = document.getElementById('mpPips');
        const statsEl = document.getElementById('mpStatsLine');
        const hintEl = document.getElementById('mpAmmoHint');
        if (ammoLbl && ammoTxt && pipsEl) {
          if (p.reloading) {
            const pct = Math.round((p.reloadProg || 0) * 100);
            ammoLbl.textContent = 'ПЕРЕЗАРЯДКА...';
            ammoTxt.textContent = pct + '%';
            pipsEl.innerHTML = '<div style="height:14px;width:152px;border:2px solid var(--border);background:var(--muted);border-radius:3px;overflow:hidden"><div style="height:100%;background:#2563EB;width:' + pct + '%"></div></div>';
          } else {
            ammoLbl.textContent = 'ПАТРОНЫ';
            ammoTxt.textContent = p.ammo + ' / ' + p.maxAmmo;
            const total = Math.min(18, p.maxAmmo);
            const filled = p.maxAmmo <= 18 ? p.ammo : (p.ammo === 0 ? 0 : Math.max(1, Math.round((p.ammo / Math.max(1, p.maxAmmo)) * total)));
            pipsEl.innerHTML = Array.from({ length: total }, (_, i) => '<span class="pip ' + (i >= filled ? 'off' : (p.ammo <= 3 ? 'low' : '')) + '"></span>').join('');
          }
        }
        if (hintEl) hintEl.classList.toggle('hidden', !(!p.reloading && p.ammo <= Math.max(1, Math.floor(p.maxAmmo * 0.25))));
        if (statsEl) {
          const w = getWpn(p.weaponId || 'pistol');
          const hasB = (k) => (p.buffs || []).some((b) => b.kind === k && b.timer > 0);
          const totDmg = ((p.dmg || w.dmg) + (hasB('bonusDamage') ? 2 * w.dmg : 0)) * (hasB('tank') ? 1.5 : 1);
          const sParts = [w.n, 'Урон ' + fmtNum(totDmg)];
          if ((p.multi || 1) > 1) sParts.push('Залп ×' + p.multi);
          if ((p.pierce || 0) > 0) sParts.push('Проб. ' + p.pierce);
          sParts.push('Крит ' + (p.crit !== undefined ? p.crit : Math.round(CRIT_BASE * 100)) + '%');
          statsEl.textContent = sParts.join(' · ');
        }
        const dashEl = document.getElementById('mpMeDash');
        if (dashEl) dashEl.textContent = p.dashReady ? 'Пробел' : (Math.round((p.dashProg || 0) * 100) + '%');
        const dashRing = document.getElementById('mpDashRing');
        if (dashRing) {
          dashRing.setAttribute('stroke-dashoffset', String(87.96 * (1 - Math.max(0, Math.min(1, p.dashProg || 0)))));
          dashRing.setAttribute('stroke', p.dashReady ? '#2563EB' : '#94A3B8');
        }
        if (effBar) {
          (p.buffs || []).forEach((bf) => {
            const sp = BUFF_SPECS[bf.kind]; if (!sp) return;
            const el = document.createElement('div');
            el.style.cssText = 'font-size:11px;font-weight:800;text-shadow:0 1px 0 var(--paper);color:' + sp.col;
            el.textContent = sp.short + ' · ' + bf.timer.toFixed(1) + 'с';
            effBar.appendChild(el);
          });
          (p.debuffs || []).forEach((df) => {
            const sp = TRAP_SPECS[df.kind]; if (!sp) return;
            const el = document.createElement('div');
            el.style.cssText = 'font-size:11px;font-weight:800;text-shadow:0 1px 0 var(--paper);color:' + sp.col;
            const nm = df.kind === 'darkness' && visualTheme === 'newyear' ? 'Метель' : sp.short;
            el.textContent = nm + ' · ' + df.timer.toFixed(1) + 'с';
            effBar.appendChild(el);
          });
        }
        const ub = document.getElementById('mpUpgradesBar');
        if (ub) {
          ub.textContent = '';
          (p.upgrades || []).forEach((u, idx) => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'card';
            b.style.cssText = 'cursor:pointer;padding:6px 10px;font-size:11px;font-weight:800;border-color:' + (u.accent || 'var(--border)');
            b.textContent = '[' + (idx + 1) + '] ' + u.title + ' · ' + u.effectText;
            b.onclick = () => mpSend({ type: 'coop:pickUpgrade', id: u.id });
            ub.appendChild(b);
          });
        }
      }
    });
    (mpSnap.events || []).forEach((e) => {
      if (e.t === 'ring' || e.t === 'txt') mpFx.push(Object.assign({ life: e.t === 'txt' ? 0.85 : 0.36, maxLife: e.t === 'txt' ? 0.85 : 0.36 }, e));
      else if (e.t === 'shake') mpShake = Math.min(1, mpShake + (e.v || 0.3));
      else if (e.t === 'burst') {
        for (let k = 0; k < Math.min(18, e.n || 6); k++) {
          const a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 190;
          mpParts.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col: e.col || '#F97316', s: 4 + Math.random() * 5, l: 0.4 + Math.random() * 0.25, ml: 0.65 });
        }
      } else if (e.t === 'arc') {
        mpArcs.push({ x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, l: 0.22 });
      } else if (e.t === 'snd') {
        if (e.k === 'shoot') beep(520, 160, 0.06, 0.06, 'triangle');
        else if (e.k === 'hit') beep(300, 180, 0.04, 0.035, 'square');
        else if (e.k === 'kill') { const boost = Math.min(260, ((e.c || 1) - 1) * 28); beep(240 + boost, 520 + boost, 0.09, 0.05, 'square'); }
        else if (e.k === 'heavyKill') beep(150, 58, 0.19, 0.085, 'sawtooth');
        else if (e.k === 'hurt' || e.k === 'trap') beep(160, 68, 0.15, 0.07, 'sawtooth');
        else if (e.k === 'buff' || e.k === 'medkit') beep(520, 880, 0.14, 0.055, 'sine');
        else if (e.k === 'upgrade') beep(440, 920, 0.2, 0.065, 'triangle');
        else if (e.k === 'wave') beep(440, 660, 0.18, 0.06, 'sine');
        else if (e.k === 'bomb') { beep(110, 36, 0.26, 0.095, 'sawtooth'); mpShake = Math.min(1, mpShake + 0.55); }
        else if (e.k === 'dash') beep(240, 520, 0.09, 0.05, 'sine');
        else if (e.k === 'empty') beep(190, 120, 0.045, 0.035, 'square');
        else if (e.k === 'reloadStart') beep(340, 220, 0.06, 0.04, 'triangle');
        else if (e.k === 'reloadDone') beep(520, 760, 0.08, 0.045, 'triangle');
        else if (e.k === 'telegraph') beep(640, 820, 0.09, 0.035, 'sine');
        else if (e.k === 'enemyShoot') beep(280, 110, 0.08, 0.045, 'sawtooth');
        else if (e.k === 'over') beep(220, 90, 0.35, 0.07, 'sawtooth');
      }
    });
  };

  const mpApplyGameOver = (summary) => {
    mpOver = summary;
    document.getElementById('mpOverTitle').textContent = mpOver.victory ? 'Победа команды!' : 'Игра окончена';
    document.getElementById('mpOverMeta').textContent = (MP_MODE_LBL[mpOver.mode] || mpOver.mode) + ' · ' + (MP_DIFF_LBL[mpOver.difficulty] || mpOver.difficulty) + ' · Счёт ' + mpOver.score;
    const ol = document.getElementById('mpOverList'); ol.textContent = '';
    (mpOver.players || []).forEach((p) => {
      const r = document.createElement('div'); r.className = 'mp-player-row';
      const n = document.createElement('span'); n.style.fontWeight = '800'; n.textContent = p.nick;
      const sc = document.createElement('span'); sc.className = 'mono'; sc.style.fontSize = '12px'; sc.textContent = p.kills + ' убит. · ' + p.score;
      r.appendChild(n); r.appendChild(sc); ol.appendChild(r);
    });
    mpOverModal.classList.remove('hidden');
  };

  const p2pStartSim = () => {
    p2pStopSim();
    p2pLastTick = performance.now(); p2pLastSnap = p2pLastTick;
    p2pSimTimer = setInterval(() => {
      if (!p2pHost || p2pHost.room.status !== 'playing') return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - p2pLastTick) / 1000));
      p2pLastTick = now;
      p2pHost.step(dt);
      if (now - p2pLastSnap >= 50) {
        p2pLastSnap = now;
        const sn = p2pHost.snap();
        mpApplySnapshot(sn);
        p2pBroadcast({ type: 'coop:snapshot', snap: sn });
      }
    }, 33);
  };

  const bleFlush = async () => {
    if (bleWriting || !bleTx || !bleConnected) return;
    bleWriting = true;
    try {
      while (bleConnected && bleTx) {
        if (bleQueue.length === 0) {
          if (!blePendInp) break;
          const j = blePendInp; blePendInp = null;
          bleSplit(j).forEach((c) => bleQueue.push(c));
        }
        const ch = bleQueue.shift();
        if (!ch) continue;
        const buf = ch.buffer.slice(ch.byteOffset, ch.byteOffset + ch.byteLength);
        if (typeof bleTx.writeValueWithoutResponse === 'function') await bleTx.writeValueWithoutResponse(buf);
        else await bleTx.writeValue(buf);
      }
    } catch {} finally { bleWriting = false; }
  };
  const bleSendObj = (obj) => {
    if (!bleConnected || !bleTx) return;
    if (obj.type === 'coop:input') { blePendInp = JSON.stringify(obj); bleFlush(); return; }
    if (bleQueue.length < 120) bleSplit(JSON.stringify(obj)).forEach((c) => bleQueue.push(c));
    bleFlush();
  };
  const bleHandleLine = (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.type !== 'string') return;
    if (m.type === 'welcome') mpMyId = m.playerId;
    else if (m.type === 'room:state') { mpRoom = m.room; if (mpRoom.status === 'waiting') { mpSnap = null; mpOver = null; } mpRenderRoom(); }
    else if (m.type === 'coop:snapshot') mpApplySnapshot(m.snap);
    else if (m.type === 'coop:gameover') mpApplyGameOver(m.summary);
    else if (m.type === 'room:error') mpShowErr(m.message || 'Ошибка');
  };
  const bleOnRx = (ev) => {
    const val = ev && ev.target && ev.target.value;
    if (!val) return;
    const bytes = new Uint8Array(val.buffer, val.byteOffset, val.byteLength);
    const txt = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    let st = 0;
    for (let i = 0; i < txt.length; i++) {
      if (txt.charCodeAt(i) === 10) {
        if (!bleDrop) {
          const line = (bleBuf + txt.slice(st, i)).trim();
          if (line && line.length <= BLE_MAX_FRAME) bleHandleLine(line);
        }
        bleBuf = ''; bleDrop = false; st = i + 1;
      }
    }
    const tail = txt.slice(st);
    if (!bleDrop && tail) {
      if (bleBuf.length + tail.length > BLE_MAX_FRAME) { bleBuf = ''; bleDrop = true; }
      else bleBuf += tail;
    }
  };
  const bleCleanup = () => {
    bleConnected = false; bleWriting = false; bleQueue.length = 0; blePendInp = null; bleBuf = ''; bleDrop = false;
    if (bleRx) { try { bleRx.removeEventListener('characteristicvaluechanged', bleOnRx); } catch {} bleRx = null; }
    bleTx = null;
    if (bleDev) { try { bleDev.removeEventListener('gattserverdisconnected', bleOnDisc); } catch {} bleDev = null; }
  };
  const bleOnDisc = () => {
    bleCleanup();
    bleState = 'idle'; bleName = ''; mpRoom = null; mpSnap = null; mpOver = null; mpPaused = false;
    mpBleStatus.textContent = 'Bluetooth-устройство отключено';
    mpRefreshBleUi(); mpUpdateStatusPill(); titleEl.classList.remove('hidden'); mpRenderRoom();
  };
  const bleDisconnect = () => {
    if (bleConnected && bleTx) {
      try {
        const ch = bleSplit(JSON.stringify({ type: 'room:leave' }));
        if (ch.length === 1) bleTx.writeValue(ch[0].buffer.slice(ch[0].byteOffset, ch[0].byteOffset + ch[0].byteLength)).catch(() => {});
      } catch {}
    }
    const d = bleDev, r = bleRx;
    bleCleanup();
    if (r && r.stopNotifications) r.stopNotifications().catch(() => {});
    if (d && d.gatt && d.gatt.connected) { try { d.gatt.disconnect(); } catch {} }
    bleState = 'idle'; bleName = ''; mpRoom = null; mpSnap = null; mpOver = null; mpPaused = false;
    mpBleStatus.textContent = 'Не подключено';
    mpRefreshBleUi(); mpUpdateStatusPill(); titleEl.classList.remove('hidden'); mpRenderRoom();
  };
  const bleConnect = async (showAll) => {
    const av = bleCheckAvail();
    if (!av.ok) { bleState = 'error'; mpShowErr(av.msg); mpRefreshBleUi(); mpUpdateStatusPill(); return; }
    bleDisconnect();
    mpShowErr(''); bleState = 'scanning'; mpBleStatus.textContent = 'Выбор Bluetooth-устройства...';
    mpRefreshBleUi(); mpUpdateStatusPill();
    try {
      const opts = showAll
        ? { acceptAllDevices: true, optionalServices: [BLE_UART_SVC] }
        : { filters: [{ services: [BLE_UART_SVC] }] };
      const dev = await navigator.bluetooth.requestDevice(opts);
      if (!dev.gatt) throw new Error('no gatt');
      bleDev = dev;
      dev.addEventListener('gattserverdisconnected', bleOnDisc);
      bleState = 'connecting'; mpBleStatus.textContent = 'Подключение к ' + (dev.name || 'BLE') + '...';
      mpRefreshBleUi(); mpUpdateStatusPill();
      const srv = await dev.gatt.connect();
      const svc = await srv.getPrimaryService(BLE_UART_SVC);
      bleTx = await svc.getCharacteristic(BLE_UART_TX);
      bleRx = await svc.getCharacteristic(BLE_UART_RX);
      bleBuf = ''; bleDrop = false;
      bleRx.addEventListener('characteristicvaluechanged', bleOnRx);
      await bleRx.startNotifications();
      bleConnected = true; bleState = 'connected'; bleName = dev.name || 'BLE-хост';
      mpBleStatus.textContent = 'Подключено: ' + bleName;
      mpRefreshBleUi(); mpUpdateStatusPill(); mpSyncConsoleLock();
      const nick = (mpNickInp.value.trim() || 'Игрок').slice(0, 16);
      try { localStorage.setItem(MP_NICK_KEY, nick); } catch {}
      bleSendObj({ type: 'hello', nick, style: playerStyle, weaponId: wpnState.equipped });
    } catch (err) {
      const nm = err && err.name ? String(err.name) : '';
      bleCleanup();
      if (nm === 'NotFoundError') { bleState = 'idle'; mpBleStatus.textContent = 'Устройство не выбрано'; }
      else {
        bleState = 'error';
        mpShowErr(nm === 'SecurityError'
          ? 'Браузер заблокировал доступ к Bluetooth (нужны https:// и разрешение).'
          : 'Не удалось подключиться к Nordic UART Service (6e400001-...). Убедитесь, что устройство работает как BLE-хост.');
        mpBleStatus.textContent = 'Ошибка подключения';
      }
      mpRefreshBleUi(); mpUpdateStatusPill(); mpSyncConsoleLock();
    }
  };

  const mpSend = (obj) => {
    if (mpTransport === 'p2p') {
      if (p2pRole === 'host' && p2pHost) {
        if (obj.type === 'coop:input') p2pHost.setInput(mpMyId, obj.input);
        else if (obj.type === 'coop:pickUpgrade') p2pHost.pickUpgrade(mpMyId, obj.id);
        else if (obj.type === 'room:start') { mpLastWave = 0; mpWaveBanner = { text: '', t: 0 }; if (p2pHost.startMatch(mpMyId)) { mpOverModal.classList.add('hidden'); p2pEmitRoom(); const sn = p2pHost.snap(); mpApplySnapshot(sn); p2pBroadcast({ type: 'coop:snapshot', snap: sn }); p2pStartSim(); } }
        else if (obj.type === 'room:returnLobby') { p2pStopSim(); if (p2pHost.returnToLobby(mpMyId)) { mpSnap = null; mpOver = null; mpLastWave = 0; p2pEmitRoom(); } }
        else if (obj.type === 'room:leave') p2pLeave();
      } else if (p2pRole === 'guest') {
        if (obj.type === 'room:leave') p2pLeave();
        else if (p2pGuestDc && p2pGuestDc.readyState === 'open') { try { p2pGuestDc.send(JSON.stringify(obj)); } catch {} }
      }
      return;
    }
    if (obj.type === 'room:leave') bleDisconnect();
    else bleSendObj(obj);
  };

  const mpRenderRoom = () => {
    if (!mpRoom) {
      mpTabs.classList.remove('hidden');
      mpNickBar.classList.remove('hidden');
      mpBleView.classList.toggle('hidden', mpTransport !== 'ble');
      mpP2pLobbyView.classList.toggle('hidden', mpTransport !== 'p2p');
      mpRoomView.classList.add('hidden');
      mpScreen.classList.add('hidden');
      mpRefreshBleUi();
      mpSyncConsoleLock();
      return;
    }
    mpTabs.classList.add('hidden');
    mpNickBar.classList.add('hidden');
    mpBleView.classList.add('hidden');
    mpP2pLobbyView.classList.add('hidden');
    const isHost = mpRoom.hostId === mpMyId;
    if (mpRoom.status === 'playing' || mpRoom.status === 'gameover') {
      mpModal.classList.add('hidden'); titleEl.classList.add('hidden');
      mpScreen.classList.remove('hidden');
      document.getElementById('mpReturnBtn').classList.toggle('hidden', !isHost);
      document.getElementById('mpRematchBtn').classList.toggle('hidden', !isHost);
      document.getElementById('mpOverLobbyBtn').classList.toggle('hidden', !isHost);
      mpSyncConsoleLock();
      return;
    }
    mpScreen.classList.add('hidden');
    mpPauseModal.classList.add('hidden');
    mpOverModal.classList.add('hidden');
    mpModal.classList.remove('hidden');
    mpRoomView.classList.remove('hidden');
    mpP2pInvitePanel.classList.toggle('hidden', !(mpTransport === 'p2p' && p2pRole === 'host' && mpRoom.players.length < mpRoom.maxPlayers));
    document.getElementById('mpCurRoomName').textContent = mpRoom.name;
    document.getElementById('mpCurRoomCode').textContent = mpRoom.code;
    document.getElementById('mpCurRoomMeta').textContent = (MP_MODE_LBL[mpRoom.mode] || mpRoom.mode) + ' · ' + (MP_DIFF_LBL[mpRoom.difficulty] || mpRoom.difficulty);
    mpPlayersList.textContent = '';
    let me = null;
    mpRoom.players.forEach((p) => {
      if (p.id === mpMyId) me = p;
      const card = document.createElement('div'); card.className = 'mp-player-row';
      const l = document.createElement('div'); l.style.cssText = 'display:flex;align-items:center;gap:8px';
      const dot = document.createElement('span'); dot.style.cssText = 'width:18px;height:18px;border-radius:999px;border:2px solid var(--border);display:inline-block;background:' + (p.style && p.style.color ? p.style.color : '#2563EB');
      const nm = document.createElement('span'); nm.style.cssText = 'font-size:13px;font-weight:800'; nm.textContent = p.nick + (p.id === mpMyId ? ' (вы)' : '');
      l.appendChild(dot); l.appendChild(nm);
      const st = document.createElement('span'); st.style.cssText = 'font-size:11px;font-weight:800;color:' + (p.isHost ? '#D97706' : p.ready ? '#10B981' : 'var(--soft)');
      st.textContent = p.isHost ? 'Хост' : p.ready ? 'Готов' : 'Ждёт';
      card.appendChild(l); card.appendChild(st); mpPlayersList.appendChild(card);
    });
    const rBtn = document.getElementById('mpReadyBtn');
    const sBtn = document.getElementById('mpStartBtn');
    rBtn.classList.toggle('hidden', isHost || !me);
    if (me) rBtn.textContent = me.ready ? 'Готов!' : 'Я готов';
    sBtn.classList.toggle('hidden', !isHost);
    mpSyncConsoleLock();
  };

  // P2P host/guest buttons
  document.getElementById('mpP2pHostBtn').onclick = () => {
    if (typeof RTCPeerConnection !== 'function') { mpShowErr('Браузер не поддерживает прямое соединение (WebRTC).'); return; }
    mpShowErr(''); p2pLeave();
    const nick = (mpNickInp.value.trim() || 'Игрок').slice(0, 16);
    try { localStorage.setItem(MP_NICK_KEY, nick); } catch {}
    p2pRole = 'host'; mpMyId = mpMkId();
    p2pHost = createMiniCoopHost(
      mpMkCode(),
      { id: mpMyId, nick, style: playerStyle, weaponId: wpnState.equipped },
      { name: document.getElementById('mpP2pRoomName').value.trim(), mode: mpP2pMode, difficulty: mpP2pDiff },
      (sum) => { mpApplyGameOver(sum); p2pBroadcast({ type: 'coop:gameover', summary: sum }); p2pEmitRoom(); }
    );
    mpP2pHostStatus.textContent = 'Нажмите, чтобы создать код приглашения для друга';
    p2pEmitRoom();
  };
  document.getElementById('mpP2pCreateInviteBtn').onclick = async () => {
    if (p2pRole !== 'host' || !p2pHost) return;
    if (p2pPendingPeerId) p2pRemovePeer(p2pPendingPeerId);
    mpShowErr(''); mpP2pHostStatus.textContent = 'Создание кода приглашения...';
    const pid = mpMkId();
    const pc = new RTCPeerConnection(MP_ICE_CFG);
    const dc = pc.createDataChannel('game', { ordered: false, maxRetransmits: 2 });
    const sl = { id: pid, pc, dc, rateWin: performance.now(), msgC: 0, inpC: 0, joined: false };
    p2pPeers.set(pid, sl); p2pPendingPeerId = pid;
    dc.onopen = () => {
      if (p2pPendingPeerId === pid) { p2pPendingPeerId = null; mpP2pInviteCols.classList.add('hidden'); }
      mpShowErr('');
      mpP2pHostStatus.textContent = 'Игрок подключён!';
      mpUpdateStatusPill();
    };
    dc.onmessage = (ev) => {
      if (typeof ev.data !== 'string' || !p2pHost) return;
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      const now = performance.now();
      if (now - sl.rateWin >= 1000) { sl.rateWin = now; sl.msgC = 0; sl.inpC = 0; }
      if (m.type === 'coop:input') { if (++sl.inpC > 90) return; if (sl.joined) p2pHost.setInput(pid, m.input); return; }
      if (++sl.msgC > 25) return;
      if (m.type === 'hello') {
        if (!sl.joined) {
          if (!p2pHost.addPlayer({ id: pid, nick: m.nick, style: m.style, weaponId: m.weaponId })) return;
          sl.joined = true;
        }
        try { dc.send(JSON.stringify({ type: 'welcome', playerId: pid })); } catch {}
        p2pEmitRoom();
      } else if (m.type === 'coop:ready' && sl.joined) {
        if (p2pHost.setReady(pid, Boolean(m.ready))) p2pEmitRoom();
      } else if (m.type === 'coop:pickUpgrade' && sl.joined) {
        p2pHost.pickUpgrade(pid, m.id);
      } else if (m.type === 'room:leave') {
        p2pRemovePeer(pid);
      }
      // Guests cannot start matches, change settings, or run any admin/console commands.
    };
    dc.onclose = () => p2pRemovePeer(pid);
    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'checking') mpP2pHostStatus.textContent = 'Поиск пути в сети...';
      else if (pc.iceConnectionState === 'failed') {
        mpShowErr('Сеть заблокировала прямое соединение (часто бывает на точке доступа телефона или Wi-Fi с изоляцией клиентов). Отключите VPN или смените сеть.');
        p2pRemovePeer(pid);
      }
    };
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitIceGather(pc);
      const code = encodeSig({ v: 1, type: 'offer', sdp: pc.localDescription.sdp, code: p2pHost.room.code });
      mpP2pInviteOut.value = code;
      mpP2pInviteCols.classList.remove('hidden');
      mpP2pHostStatus.textContent = hasDirectCand(pc.localDescription.sdp)
        ? 'Отправьте код другу и вставьте его ответ'
        : 'Внимание: браузер скрыл IP (.local). При сбое отключите VPN или смените сеть.';
    } catch { p2pRemovePeer(pid); mpShowErr('Не удалось создать код приглашения.'); }
  };
  document.getElementById('mpP2pCopyInviteBtn').onclick = (e) => mpCopy(mpP2pInviteOut.value, e.currentTarget);
  document.getElementById('mpP2pConnectAnswerBtn').onclick = async () => {
    if (p2pRole !== 'host' || !p2pPendingPeerId) { mpShowErr('Сначала создайте код приглашения.'); return; }
    const dec = decodeSig(mpP2pAnswerInp.value, 'answer');
    if (!dec) { mpShowErr('Неверный код ответа от друга.'); return; }
    const sl = p2pPeers.get(p2pPendingPeerId);
    if (!sl) { mpShowErr('Ожидание сброшено, создайте новый код.'); return; }
    try {
      await sl.pc.setRemoteDescription({ type: 'answer', sdp: dec.sdp });
      mpP2pAnswerInp.value = ''; mpShowErr('');
      mpP2pHostStatus.textContent = 'Соединение устанавливается...';
    } catch { mpShowErr('Не удалось применить код ответа.'); }
  };
  document.getElementById('mpP2pMakeAnswerBtn').onclick = async () => {
    if (typeof RTCPeerConnection !== 'function') { mpShowErr('Браузер не поддерживает WebRTC.'); return; }
    const dec = decodeSig(document.getElementById('mpP2pInviteInp').value, 'offer');
    if (!dec) { mpShowErr('Неверный код приглашения от хоста.'); return; }
    mpShowErr(''); p2pLeave();
    const nick = (mpNickInp.value.trim() || 'Игрок').slice(0, 16);
    try { localStorage.setItem(MP_NICK_KEY, nick); } catch {}
    p2pRole = 'guest'; mpP2pStatus.textContent = 'Статус: Создание кода ответа...';
    const pc = new RTCPeerConnection(MP_ICE_CFG);
    p2pGuestPc = pc;
    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'checking') mpP2pStatus.textContent = 'Статус: Подключение...';
      else if (pc.iceConnectionState === 'failed' && p2pRole === 'guest') {
        mpShowErr('Сеть заблокировала прямое соединение. Отключите VPN или попробуйте другую Wi-Fi сеть без изоляции клиентов.');
        p2pLeave();
      }
    };
    pc.ondatachannel = (ev) => {
      const dc = ev.channel; p2pGuestDc = dc;
      dc.onopen = () => {
        mpShowErr('');
        mpP2pStatus.textContent = 'Статус: Подключено к хосту';
        mpP2pAnswerBox.classList.add('hidden');
        mpUpdateStatusPill();
        dc.send(JSON.stringify({ type: 'hello', nick, style: playerStyle, weaponId: wpnState.equipped }));
      };
      dc.onmessage = (mev) => {
        let m; try { m = JSON.parse(mev.data); } catch { return; }
        if (m.type === 'welcome') mpMyId = m.playerId;
        else if (m.type === 'room:state') { mpRoom = m.room; if (mpRoom.status === 'waiting') { mpSnap = null; mpOver = null; } mpRenderRoom(); }
        else if (m.type === 'coop:snapshot') mpApplySnapshot(m.snap);
        else if (m.type === 'coop:gameover') mpApplyGameOver(m.summary);
        else if (m.type === 'room:error') mpShowErr(m.message || 'Ошибка');
      };
      dc.onclose = () => { if (p2pGuestDc === dc) p2pLeave(); };
    };
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp: dec.sdp });
      const ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      await waitIceGather(pc);
      mpP2pAnswerOut.value = encodeSig({ v: 1, type: 'answer', sdp: pc.localDescription.sdp, code: dec.code });
      mpP2pAnswerBox.classList.remove('hidden');
      mpP2pStatus.textContent = hasDirectCand(pc.localDescription.sdp)
        ? 'Статус: Отправьте этот код ответа хосту'
        : 'Статус: Внимание — браузер скрыл IP (.local). При сбое отключите VPN или смените сеть.';
      mpUpdateStatusPill();
    } catch { p2pLeave(); mpShowErr('Не удалось обработать код приглашения.'); }
  };
  document.getElementById('mpP2pCopyAnswerBtn').onclick = (e) => mpCopy(mpP2pAnswerOut.value, e.currentTarget);

  mpBleConnectBtn.onclick = () => bleConnect(false);
  mpBleConnectAllBtn.onclick = () => bleConnect(true);
  mpBleDisconnectBtn.onclick = bleDisconnect;
  mpTabBle.onclick = () => mpSetTransport('ble');
  mpTabP2p.onclick = () => mpSetTransport('p2p');
  document.getElementById('mpBtnTitle').onclick = () => {
    mpModal.classList.remove('hidden');
    mpRefreshBleUi();
    mpUpdateStatusPill();
    mpSyncConsoleLock();
  };
  document.getElementById('mpCloseBtn').onclick = () => { mpModal.classList.add('hidden'); mpSyncConsoleLock(); };
  document.getElementById('mpErrClose').onclick = () => mpShowErr('');
  document.querySelectorAll('[data-mp-p2p-mode]').forEach((btn) => {
    btn.onclick = () => { mpP2pMode = btn.dataset.mpP2pMode; document.querySelectorAll('[data-mp-p2p-mode]').forEach((x) => x.classList.toggle('active', x === btn)); };
  });
  document.querySelectorAll('[data-mp-p2p-diff]').forEach((btn) => {
    btn.onclick = () => { mpP2pDiff = btn.dataset.mpP2pDiff; document.querySelectorAll('[data-mp-p2p-diff]').forEach((x) => x.classList.toggle('active', x === btn)); };
  });
  document.getElementById('mpLeaveBtn').onclick = () => mpSend({ type: 'room:leave' });
  document.getElementById('mpExitBtn').onclick = () => mpSend({ type: 'room:leave' });
  document.getElementById('mpOverExitBtn').onclick = () => mpSend({ type: 'room:leave' });
  document.getElementById('mpReadyBtn').onclick = () => {
    const me = mpRoom && mpRoom.players.find((p) => p.id === mpMyId);
    if (me) mpSend({ type: 'coop:ready', ready: !me.ready });
  };
  document.getElementById('mpStartBtn').onclick = () => mpSend({ type: 'room:start' });
  document.getElementById('mpRematchBtn').onclick = () => { mpOverModal.classList.add('hidden'); mpSend({ type: 'room:start' }); };
  document.getElementById('mpReturnBtn').onclick = () => { mpPaused = false; mpPauseModal.classList.add('hidden'); mpSend({ type: 'room:returnLobby' }); };
  document.getElementById('mpOverLobbyBtn').onclick = () => { mpOverModal.classList.add('hidden'); mpSend({ type: 'room:returnLobby' }); };
  document.getElementById('mpMenuBtn').onclick = () => { mpPaused = !mpPaused; mpPauseModal.classList.toggle('hidden', !mpPaused); };
  document.getElementById('mpResumeBtn').onclick = () => { mpPaused = false; mpPauseModal.classList.add('hidden'); };
  document.getElementById('mpSoundBtn').onclick = (e) => { unlockAudio(); muted = !muted; e.currentTarget.textContent = muted ? '🔇' : '🔊'; };
  document.getElementById('mpThemeBtn').onclick = (e) => { toggleTheme(); e.currentTarget.textContent = theme === 'dark' ? '☀' : '☾'; };

  const mpSendInp = () => {
    if (!mpRoom || mpRoom.status !== 'playing') return;
    mpSend({ type: 'coop:input', input: mpPaused ? { up: false, down: false, left: false, right: false, aimX: mpInput.aimX, aimY: mpInput.aimY, shoot: false, reload: false, dash: false } : mpInput });
  };
  addEventListener('keydown', (e) => {
    if (!mpRoom || mpRoom.status !== 'playing') return;
    if (e.code === 'Escape' || e.code === 'KeyP') { mpPaused = !mpPaused; mpPauseModal.classList.toggle('hidden', !mpPaused); return; }
    if (!mpPaused && mpSnap) {
      const me = (mpSnap.players || []).find((p) => p.id === mpMyId);
      if (me && me.upgrades && me.upgrades.length > 0) {
        if (e.code === 'Digit1' && me.upgrades[0]) mpSend({ type: 'coop:pickUpgrade', id: me.upgrades[0].id });
        if (e.code === 'Digit2' && me.upgrades[1]) mpSend({ type: 'coop:pickUpgrade', id: me.upgrades[1].id });
        if (e.code === 'Digit3' && me.upgrades[2]) mpSend({ type: 'coop:pickUpgrade', id: me.upgrades[2].id });
      }
    }
    if (e.code === 'KeyW' || e.code === 'ArrowUp') mpInput.up = true;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') mpInput.down = true;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') mpInput.left = true;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') mpInput.right = true;
    if (e.code === 'KeyR') mpInput.reload = true;
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); mpInput.dash = true; }
    mpSendInp();
  });
  addEventListener('keyup', (e) => {
    if (!mpRoom || mpRoom.status !== 'playing') return;
    if (e.code === 'KeyW' || e.code === 'ArrowUp') mpInput.up = false;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') mpInput.down = false;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') mpInput.left = false;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') mpInput.right = false;
    if (e.code === 'KeyR') mpInput.reload = false;
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') mpInput.dash = false;
    mpSendInp();
  });
  addEventListener('mousemove', (e) => {
    if (!mpRoom || mpRoom.status !== 'playing') return;
    mpInput.aimX = Math.max(0, Math.min(1200, (e.clientX - mpView.ox) / Math.max(0.01, mpView.s)));
    mpInput.aimY = Math.max(0, Math.min(760, (e.clientY - mpView.oy) / Math.max(0.01, mpView.s)));
  });
  addEventListener('mousedown', (e) => {
    if (e.button !== 0 || !mpRoom || mpRoom.status !== 'playing' || (e.target && e.target.closest && e.target.closest('button'))) return;
    unlockAudio(); mpInput.shoot = true; mpSendInp();
  });
  addEventListener('mouseup', (e) => {
    if (e.button !== 0 || !mpRoom || mpRoom.status !== 'playing') return;
    mpInput.shoot = false; mpSendInp();
  });
  setInterval(mpSendInp, 45);

  const mpRR = (c, x, y, w, h, r) => {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + rad, y); c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad); c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad); c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y); c.closePath();
  };
  const mpDrawTrap = (c, tr, now) => {
    const sp = TRAP_SPECS[tr.kind]; if (!sp) return;
    const pulse = !tr.armed ? 0.55 : (0.92 + Math.sin(now * 0.006 + (tr.id || 0)) * 0.08);
    c.save(); c.translate(tr.x, tr.y); c.globalAlpha = tr.armed ? 1 : 0.55;
    if (tr.kind === 'doubleVision') { c.beginPath(); c.arc(0, 0, (tr.r + 5) * pulse, 0, Math.PI * 2); c.setLineDash([3, 5]); c.strokeStyle = '#67E8F9'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
    c.beginPath(); c.arc(0, 0, tr.r * pulse, 0, Math.PI * 2); c.fillStyle = sp.fill; c.fill();
    c.setLineDash(tr.armed ? [7, 4] : [4, 6]); c.strokeStyle = sp.col; c.lineWidth = tr.armed ? 2.4 : 2; c.stroke(); c.setLineDash([]);
    const ins = tr.r * 0.54;
    c.rotate(Math.PI / 4); c.fillStyle = '#fff'; mpRR(c, -ins, -ins, ins * 2, ins * 2, 5); c.fill(); c.strokeStyle = sp.col; c.lineWidth = 2; c.stroke(); c.rotate(-Math.PI / 4);
    c.strokeStyle = sp.col; c.fillStyle = sp.col; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round';
    if (tr.kind === 'slowFire') { c.beginPath(); c.arc(0, 0, 6.5, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -4); c.moveTo(0, 0); c.lineTo(3.5, 2); c.stroke(); }
    else if (tr.kind === 'vulnerable') { c.beginPath(); c.moveTo(0, -6.5); c.lineTo(0, 1.2); c.stroke(); c.beginPath(); c.arc(0, 5.5, 1.7, 0, Math.PI * 2); c.fill(); }
    else if (tr.kind === 'inverted') { c.beginPath(); c.moveTo(-5.5, -3); c.lineTo(5.5, -3); c.lineTo(2, -6); c.moveTo(5.5, 3); c.lineTo(-5.5, 3); c.lineTo(-2, 6); c.stroke(); }
    else if (tr.kind === 'darkness') { c.beginPath(); c.arc(0.5, 0, 6, 0.35 * Math.PI, 1.65 * Math.PI, false); c.arc(3.2, -1, 4.8, 1.48 * Math.PI, 0.52 * Math.PI, true); c.closePath(); c.fill(); }
    else if (tr.kind === 'burn') { c.beginPath(); c.moveTo(0, -7.5); c.quadraticCurveTo(6, -1, 4.8, 3.6); c.quadraticCurveTo(3.2, 7.2, 0, 7.2); c.quadraticCurveTo(-3.2, 7.2, -4.8, 3.6); c.quadraticCurveTo(-6, -1, -2, -3.2); c.quadraticCurveTo(-1.5, -1, -0.6, 0); c.quadraticCurveTo(-1, -4.2, 0, -7.5); c.closePath(); c.fill(); c.fillStyle = '#FACC15'; c.beginPath(); c.arc(0, 3.2, 2.3, 0, Math.PI * 2); c.fill(); }
    else if (tr.kind === 'doubleVision') { c.fillStyle = sp.col; c.globalAlpha *= 0.45; c.fillRect(0, -6, 8, 8); c.strokeRect(0, -6, 8, 8); c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(-6.5, -1.5, 8.5, 8.5); c.strokeRect(-6.5, -1.5, 8.5, 8.5); }
    else if (tr.kind === 'jammed') { c.fillRect(-4, -6, 8, 12); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3.5, -3); c.lineTo(3.5, 3); c.moveTo(3.5, -3); c.lineTo(-3.5, 3); c.stroke(); }
    else if (tr.kind === 'slippery') { c.lineWidth = 2; for (let r = -1; r <= 1; r++) { const y = r * 4.2; c.beginPath(); c.moveTo(-6, y); c.quadraticCurveTo(-3, y - 2.4, 0, y); c.quadraticCurveTo(3, y + 2.4, 6, y); c.stroke(); } }
    else { c.beginPath(); c.moveTo(-4.5, -3.5); c.lineTo(0, 1); c.lineTo(4.5, -3.5); c.moveTo(-4.5, 2); c.lineTo(0, 6.5); c.lineTo(4.5, 2); c.stroke(); }
    c.restore();
  };
  const mpDrawBuff = (c, bp, now) => {
    const sp = BUFF_SPECS[bp.kind]; if (!sp) return;
    const pulse = 0.94 + Math.sin(now * 0.007 + (bp.id || 0)) * 0.08;
    c.save(); c.translate(bp.x, bp.y + Math.sin(now * 0.005 + (bp.id || 0)) * 2.5);
    if (bp.kind === 'explosiveShots') { c.beginPath(); c.arc(0, 0, (bp.r + 5) * pulse, 0, Math.PI * 2); c.setLineDash([4, 4]); c.strokeStyle = '#FACC15'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
    c.beginPath(); c.arc(0, 0, bp.r * pulse, 0, Math.PI * 2); c.fillStyle = sp.fill; c.fill(); c.strokeStyle = sp.col; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.arc(0, 0, bp.r * 0.62, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#182230'; c.lineWidth = 2; c.stroke();
    c.fillStyle = sp.col; c.strokeStyle = sp.col; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round';
    if (bp.kind === 'bonusDamage') { c.beginPath(); c.moveTo(-4.5, 2); c.lineTo(0, -4); c.lineTo(4.5, 2); c.moveTo(0, -4); c.lineTo(0, 5.5); c.stroke(); }
    else if (bp.kind === 'slowEnemies') { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(-Math.cos(a) * 6, -Math.sin(a) * 6); c.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); c.stroke(); } c.beginPath(); c.arc(0, 0, 2, 0, Math.PI * 2); c.fill(); }
    else if (bp.kind === 'damageShield') { c.beginPath(); c.moveTo(0, -6.5); c.lineTo(5.5, -3.5); c.lineTo(4.8, 2); c.lineTo(0, 6.5); c.lineTo(-4.8, 2); c.lineTo(-5.5, -3.5); c.closePath(); c.fillStyle = sp.fill; c.fill(); c.stroke(); }
    else if (bp.kind === 'rapidFire') { c.beginPath(); c.moveTo(1.5, -6.5); c.lineTo(-4, 1); c.lineTo(0.2, 1); c.lineTo(-1.5, 6.5); c.lineTo(4, -1); c.lineTo(-0.2, -1); c.closePath(); c.fill(); }
    else if (bp.kind === 'explosiveShots') { c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rad = k % 2 === 0 ? 7 : 3; if (k === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } c.closePath(); c.fill(); c.fillStyle = '#FACC15'; c.beginPath(); c.arc(0, 0, 2, 0, Math.PI * 2); c.fill(); }
    else if (bp.kind === 'fireShots') { c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(5.5, -1, 4.4, 3.2); c.quadraticCurveTo(3, 6.6, 0, 6.6); c.quadraticCurveTo(-3, 6.6, -4.4, 3.2); c.quadraticCurveTo(-5.5, -1, -1.8, -3); c.quadraticCurveTo(-1.4, -0.8, -0.5, 0); c.quadraticCurveTo(-0.9, -3.8, 0, -7); c.closePath(); c.fill(); c.fillStyle = '#FACC15'; c.beginPath(); c.arc(0, 2.8, 2.1, 0, Math.PI * 2); c.fill(); }
    else if (bp.kind === 'lightning') { c.strokeStyle = '#38BDF8'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, 7.8, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#FACC15'; c.strokeStyle = '#854D0E'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(1.6, -6.5); c.lineTo(-4.2, 0.8); c.lineTo(-0.2, 0.8); c.lineTo(-1.6, 6.5); c.lineTo(4.2, -0.8); c.lineTo(0.2, -0.8); c.closePath(); c.fill(); c.stroke(); }
    else if (bp.kind === 'tank') { c.fillRect(-6.8, 0.6, 13.6, 4.8); c.fillRect(-3.8, -3, 7.6, 3.8); c.fillRect(1.8, -1.6, 5.6, 2); c.fillStyle = '#D9F99D'; [-4, 0, 4].forEach((wx) => { c.beginPath(); c.arc(wx, 3, 1.2, 0, Math.PI * 2); c.fill(); }); }
    else if (bp.kind === 'vampirism') { c.beginPath(); c.moveTo(0, 6.2); c.bezierCurveTo(-7.8, 1.2, -6.8, -5.8, -2.2, -5.6); c.bezierCurveTo(-0.5, -5.5, 0, -4, 0, -4); c.bezierCurveTo(0, -4, 0.5, -5.5, 2.2, -5.6); c.bezierCurveTo(6.8, -5.8, 7.8, 1.2, 0, 6.2); c.closePath(); c.fill(); }
    else { c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#182230'; c.lineWidth = 1.5; c.stroke(); }
    c.restore();
  };
  const mpDrawEnemy = (c, e, ex, ey, ang, now, isPh, phFade, localP, dark, vtPal) => {
    const sp = MP_ESPECS[e.kind] || MP_ESPECS.chaser;
    const hs = e.size / 2;
    const rad = e.kind === 'juggernaut' ? 8 : (e.kind === 'heavy' ? 6 : 5);
    const bodyCol = e.kind === 'bomb' ? '#1F2937' : (e.kind === 'juggernaut' ? '#334155' : (e.kind === 'turret' ? '#831843' : sp.col));
    const strCol = e.kind === 'bomb' ? '#F97316' : (e.kind === 'juggernaut' ? '#E11D48' : (e.kind === 'turret' ? '#DB2777' : '#182230'));
    if (!isPh && e.windup && (e.kind === 'dasher' || e.kind === 'turret' || e.kind === 'ranged')) {
      c.save(); c.strokeStyle = e.kind === 'dasher' ? '#0D9488' : (e.kind === 'turret' ? '#DB2777' : '#7C3AED');
      c.globalAlpha = 0.65; c.lineWidth = 2.2; c.setLineDash([7, 6]);
      const ln = e.kind === 'dasher' ? 190 : 340;
      c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + Math.cos(ang) * ln, ey + Math.sin(ang) * ln); c.stroke(); c.setLineDash([]); c.restore();
    }
    if (!isPh && e.kind === 'bomb' && localP && localP.hp > 0) {
      const dist = Math.hypot(localP.x - ex, localP.y - ey);
      if (dist < BOMB_BLAST_R * 1.15) {
        c.save(); c.beginPath(); c.arc(ex, ey, BOMB_BLAST_R, 0, Math.PI * 2);
        c.fillStyle = 'rgba(249,115,22,0.08)'; c.fill();
        c.setLineDash([7, 7]); c.strokeStyle = 'rgba(249,115,22,0.6)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); c.restore();
      }
    }
    c.save(); c.globalAlpha = isPh ? 0.56 * phFade : 1; c.translate(ex, ey);
    c.save(); c.translate(0, 5); c.rotate(ang); c.fillStyle = 'rgba(24,34,48,0.16)'; mpRR(c, -hs, -hs, e.size, e.size, rad); c.fill(); c.restore();
    c.rotate(ang);
    const fillC = (!isPh && e.hit) ? '#fff' : (visualTheme !== 'classic' ? getVtEnemyCol(e.kind, bodyCol) : bodyCol);
    c.fillStyle = fillC; mpRR(c, -hs, -hs, e.size, e.size, rad); c.fill();
    if (!e.hit) { c.fillStyle = (e.kind === 'juggernaut' || e.kind === 'turret') ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.22)'; mpRR(c, -hs + 3, -hs + 3, e.size - 6, e.size * 0.34, 3); c.fill(); }
    c.strokeStyle = visualTheme !== 'classic' ? getVtEnemyStroke(e.kind, strCol, dark) : strCol;
    c.lineWidth = e.kind === 'juggernaut' ? 3.6 : ((e.kind === 'bomb' || e.kind === 'turret') ? 3 : 2.4);
    mpRR(c, -hs, -hs, e.size, e.size, rad); c.stroke();
    const vtUsed = !e.hit && visualTheme !== 'classic' && drawVtFace({ id: e.id, kind: e.kind, s: e.size, st: e.st || (e.windup ? 'windup' : 'chase') }, hs, c);
    if (!e.hit && !vtUsed) {
      if (e.kind === 'juggernaut') {
        c.strokeStyle = '#94A3B8'; c.lineWidth = 2.4; mpRR(c, -hs + 8, -hs + 8, e.size - 16, e.size - 16, 4); c.stroke();
        c.fillStyle = '#0F172A'; mpRR(c, -hs + 13, -hs + 13, e.size - 26, e.size - 26, 3); c.fill();
        c.fillStyle = '#E11D48'; c.fillRect(-5, -11, 10, 22); c.fillRect(-11, -5, 22, 10);
        c.fillStyle = '#FDA4AF'; c.fillRect(-3, -3, 6, 6);
        c.fillStyle = '#CBD5E1'; const ro = hs - 6;
        c.fillRect(-ro - 2, -ro - 2, 4, 4); c.fillRect(ro - 2, -ro - 2, 4, 4); c.fillRect(-ro - 2, ro - 2, 4, 4); c.fillRect(ro - 2, ro - 2, 4, 4);
      } else if (e.kind === 'heavy') {
        c.strokeStyle = 'rgba(24,34,48,0.45)'; c.lineWidth = 2.4; c.strokeRect(-hs + 7, -hs + 7, e.size - 14, e.size - 14);
        c.fillStyle = '#182230'; c.fillRect(-3.5, -3.5, 7, 7);
      } else if (e.kind === 'dasher') {
        c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(-4, -5); c.lineTo(5, 0); c.lineTo(-4, 5); c.stroke();
      } else if (e.kind === 'ranged') {
        c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#182230'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#182230'; c.fillRect(hs - 3, -3.5, 7, 7);
      } else if (e.kind === 'turret') {
        c.fillStyle = '#DB2777'; c.fillRect(hs - 4, -5.5, 13, 11); c.strokeStyle = '#182230'; c.lineWidth = 1.8; c.strokeRect(hs - 4, -5.5, 13, 11);
        c.fillStyle = e.windup ? '#FDF2F8' : '#F472B6'; c.fillRect(hs + 4, -3, 3, 6);
        c.strokeStyle = e.windup ? '#FBCFE8' : '#DB2777'; c.lineWidth = 2; c.strokeRect(-hs + 6, -hs + 6, e.size - 12, e.size - 12);
        c.fillStyle = e.windup ? '#FDF2F8' : '#F472B6'; c.beginPath(); c.arc(0, 0, e.windup ? 6.5 : 5, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#182230'; c.beginPath(); c.arc(1, 0, 2.4, 0, Math.PI * 2); c.fill();
      } else if (e.kind === 'bomb') {
        const pl = 0.55 + Math.sin(now * 0.015 + (e.id || 0)) * 0.45;
        c.fillStyle = '#EF4444'; c.beginPath(); c.arc(0, 0, 7.5 + pl * 2, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FACC15'; c.beginPath(); c.arc(0, 0, 4, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#E5E7EB'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -hs); c.lineTo(4, -hs - 6); c.stroke();
        c.fillStyle = pl > 0.5 ? '#FACC15' : '#F97316'; c.beginPath(); c.arc(4.5, -hs - 7, 2.8 + pl * 1.3, 0, Math.PI * 2); c.fill();
      } else if (e.kind === 'matryoshka') {
        const isz = e.size * 0.56;
        c.fillStyle = '#84CC16'; mpRR(c, -isz / 2, -isz / 2, isz, isz, 4); c.fill(); c.strokeStyle = '#182230'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#182230'; c.fillRect(-5, -3.5, 3.2, 3.2); c.fillRect(1.8, -3.5, 3.2, 3.2);
      } else if (e.kind === 'matryoshkaMini') {
        c.fillStyle = '#182230'; c.fillRect(-4.2, -3, 2.8, 2.8); c.fillRect(1.4, -3, 2.8, 2.8);
      } else {
        c.fillStyle = '#182230'; c.fillRect(-6, -4, 4, 4); c.fillRect(2, -4, 4, 4);
      }
    }
    c.restore();
    if (isPh) return;
    if (e.burning) {
      const fl = 0.5 + Math.sin(now * 0.02 + (e.id || 0)) * 0.5;
      c.save(); c.translate(ex, ey); c.rotate(ang); c.strokeStyle = fl > 0.5 ? '#F97316' : '#EF4444'; c.lineWidth = 2.6; c.setLineDash([5, 4]); mpRR(c, -hs - 4, -hs - 4, e.size + 8, e.size + 8, rad + 3); c.stroke(); c.setLineDash([]); c.restore();
    }
    if (e.kind === 'juggernaut' || (e.hp < e.maxHp && e.maxHp >= 2)) {
      const bw = e.kind === 'juggernaut' ? e.size + 6 : e.size;
      const bh = e.kind === 'juggernaut' ? 6 : 4;
      const bx = ex - bw / 2, by = ey - hs - (e.kind === 'juggernaut' ? 14 : 10);
      c.fillStyle = e.kind === 'juggernaut' ? 'rgba(15,23,42,0.72)' : 'rgba(24,34,48,0.22)'; c.fillRect(bx, by, bw, bh);
      c.fillStyle = visualTheme !== 'classic' ? getVtEnemyCol(e.kind, sp.col) : sp.col; c.fillRect(bx, by, bw * Math.max(0, e.hp / Math.max(1, e.maxHp)), bh);
      c.strokeStyle = vtPal.eb; c.lineWidth = e.kind === 'juggernaut' ? 1.4 : 1; c.strokeRect(bx, by, bw, bh);
    }
  };
  const mpRenderLoop = () => {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - mpRenderLast) / 1000));
    mpRenderLast = now;
    if (mpRoom && (mpRoom.status === 'playing' || mpRoom.status === 'gameover')) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = window.innerWidth, ch = window.innerHeight;
      if (mpCanvas.width !== Math.floor(cw * dpr) || mpCanvas.height !== Math.floor(ch * dpr)) {
        mpCanvas.width = Math.floor(cw * dpr); mpCanvas.height = Math.floor(ch * dpr);
      }
      const dark = theme === 'dark';
      const vtPal = getVtPal(dark);
      mpCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mpCtx.fillStyle = vtPal.bg; mpCtx.fillRect(0, 0, cw, ch);
      // Drafting grid & intersection dots
      const gStep = 48;
      mpCtx.strokeStyle = vtPal.gl; mpCtx.lineWidth = 1; mpCtx.beginPath();
      for (let gx = gStep; gx < cw; gx += gStep) { mpCtx.moveTo(gx + 0.5, 0); mpCtx.lineTo(gx + 0.5, ch); }
      for (let gy = gStep; gy < ch; gy += gStep) { mpCtx.moveTo(0, gy + 0.5); mpCtx.lineTo(cw, gy + 0.5); }
      mpCtx.stroke();
      mpCtx.fillStyle = vtPal.dot;
      for (let gx = gStep; gx < cw; gx += gStep) for (let gy = gStep; gy < ch; gy += gStep) mpCtx.fillRect(gx - 1, gy - 1, 2.5, 2.5);

      const s = Math.min((cw - 24) / 1200, (ch - 24) / 760);
      let ox = (cw - 1200 * s) / 2, oy = (ch - 760 * s) / 2;
      mpView.s = s; mpView.ox = ox; mpView.oy = oy;
      if (mpShake > 0.002) { const sh = mpShake * mpShake * 10; ox += (Math.random() * 2 - 1) * sh; oy += (Math.random() * 2 - 1) * sh; mpShake = Math.max(0, mpShake - dt * 2.4); }

      mpCtx.save(); mpCtx.translate(ox, oy); mpCtx.scale(s, s);
      // Arena rounded frame & corner ticks
      mpCtx.strokeStyle = vtPal.brd; mpCtx.lineWidth = 2.5; mpRR(mpCtx, 36, 36, 1128, 688, 14); mpCtx.stroke();
      const tk = 14; mpCtx.strokeStyle = vtPal.eb; mpCtx.lineWidth = 2.2; mpCtx.beginPath();
      mpCtx.moveTo(36, 50); mpCtx.lineTo(36, 36); mpCtx.lineTo(50, 36);
      mpCtx.moveTo(1150, 36); mpCtx.lineTo(1164, 36); mpCtx.lineTo(1164, 50);
      mpCtx.moveTo(1164, 710); mpCtx.lineTo(1164, 724); mpCtx.lineTo(1150, 724);
      mpCtx.moveTo(50, 724); mpCtx.lineTo(36, 724); mpCtx.lineTo(36, 710); mpCtx.stroke();
      if (visualTheme === 'newyear') {
        mpCtx.save(); mpCtx.fillStyle = dark ? 'rgba(224,242,254,0.72)' : '#fff'; mpCtx.strokeStyle = dark ? '#38BDF8' : '#93C5FD'; mpCtx.lineWidth = 1.6;
        mpCtx.beginPath(); mpCtx.moveTo(44,40); mpCtx.quadraticCurveTo(70,28,106,38); mpCtx.quadraticCurveTo(132,32,152,41); mpCtx.lineTo(44,41); mpCtx.closePath(); mpCtx.fill(); mpCtx.stroke();
        mpCtx.beginPath(); mpCtx.moveTo(1156,40); mpCtx.quadraticCurveTo(1130,28,1094,38); mpCtx.quadraticCurveTo(1068,32,1048,41); mpCtx.lineTo(1156,41); mpCtx.closePath(); mpCtx.fill(); mpCtx.stroke(); mpCtx.restore();
      } else if (visualTheme === 'halloween') {
        mpCtx.save(); mpCtx.strokeStyle = dark ? 'rgba(216,180,254,0.35)' : 'rgba(88,28,135,0.25)'; mpCtx.lineWidth = 1.3;
        [[36,36,1,1],[1164,36,-1,1],[36,724,1,-1],[1164,724,-1,-1]].forEach(([ox,oy,dx,dy]) => {
          [24,44,64].forEach((r) => { mpCtx.beginPath(); mpCtx.moveTo(ox+dx*r,oy); mpCtx.quadraticCurveTo(ox+dx*r*0.56,oy+dy*r*0.56,ox,oy+dy*r); mpCtx.stroke(); });
        });
        mpCtx.restore();
      } else if (visualTheme === 'meme') {
        mpCtx.save(); mpCtx.font='800 11px ui-monospace,monospace'; mpCtx.fillStyle = dark ? 'rgba(196,181,253,0.42)' : 'rgba(91,75,122,0.36)';
        mpCtx.textAlign='left'; mpCtx.fillText('STONKS ↗', 54, 710); mpCtx.textAlign='right'; mpCtx.fillText('SUSSY FIELD', 1146, 710); mpCtx.restore();
      }
      // Ambient cubes
      mpAmbient.forEach((ac) => {
        ac.x += ac.vx * dt; ac.y += ac.vy * dt; ac.a += ac.sp * dt;
        if (ac.x < 36) ac.x = 1164; if (ac.x > 1164) ac.x = 36;
        if (ac.y < 36) ac.y = 724; if (ac.y > 724) ac.y = 36;
        mpCtx.save(); mpCtx.translate(ac.x, ac.y); mpCtx.rotate(ac.a); mpCtx.globalAlpha = dark ? 0.12 : 0.16;
        mpCtx.fillStyle = ac.col; mpRR(mpCtx, -ac.s / 2, -ac.s / 2, ac.s, ac.s, 4); mpCtx.fill(); mpCtx.strokeStyle = vtPal.eb; mpCtx.lineWidth = 1.4; mpCtx.stroke(); mpCtx.restore();
      });
      drawVtWeather(dark, mpCtx, (mpSnap && mpSnap.elapsed) || now * 0.001, 1200, 760);

      const lerpAmt = Math.min(1, dt * 18);
      let localP = null;
      if (mpSnap) {
        const tNow = mpSnap.elapsed || now * 0.001;
        localP = (mpSnap.players || []).find((pl) => pl.id === mpMyId) || null;
        const seenP = new Set(), seenE = new Set();
        (mpSnap.players || []).forEach((p) => {
          seenP.add(p.id);
          const cur = mpInterpP.get(p.id);
          if (!cur || Math.hypot(p.x - cur.x, p.y - cur.y) > 160) mpInterpP.set(p.id, { x: p.x, y: p.y, aim: p.aim || 0 });
          else { cur.x += (p.x - cur.x) * lerpAmt; cur.y += (p.y - cur.y) * lerpAmt; const da = Math.atan2(Math.sin((p.aim || 0) - cur.aim), Math.cos((p.aim || 0) - cur.aim)); cur.aim += da * lerpAmt; }
        });
        mpInterpP.forEach((_, k) => { if (!seenP.has(k)) mpInterpP.delete(k); });
        (mpSnap.enemies || []).forEach((e) => {
          seenE.add(e.id);
          const cur = mpInterpE.get(e.id);
          if (!cur || Math.hypot(e.x - cur.x, e.y - cur.y) > 140) mpInterpE.set(e.id, { x: e.x, y: e.y, ang: e.angle || 0 });
          else { cur.x += (e.x - cur.x) * lerpAmt; cur.y += (e.y - cur.y) * lerpAmt; const da = Math.atan2(Math.sin((e.angle || 0) - cur.ang), Math.cos((e.angle || 0) - cur.ang)); cur.ang += da * lerpAmt; }
        });
        mpInterpE.forEach((_, k) => { if (!seenE.has(k)) mpInterpE.delete(k); });

        (mpSnap.traps || []).forEach((t) => mpDrawTrap(mpCtx, t, now));
        (mpSnap.buffPickups || []).forEach((b) => mpDrawBuff(mpCtx, b, now));
        (mpSnap.pickups || []).forEach((mk) => {
          if (mk.life < 3.5 && Math.floor(mk.life * 6) % 2 === 0) return;
          mpCtx.save(); mpCtx.translate(mk.x, mk.y + Math.sin(now * 0.005 + (mk.id || 0)) * 3);
          mpCtx.beginPath(); mpCtx.arc(0, 0, 18 + Math.sin(now * 0.007 + (mk.id || 0)) * 3, 0, Math.PI * 2); mpCtx.strokeStyle = 'rgba(16,185,129,0.45)'; mpCtx.lineWidth = 2; mpCtx.stroke();
          mpCtx.fillStyle = 'rgba(24,34,48,0.14)'; mpRR(mpCtx, -12, -2, 24, 24, 6); mpCtx.fill();
          mpCtx.fillStyle = visualTheme === 'newyear' ? '#FEF2F2' : '#fff'; mpRR(mpCtx, -12, -12, 24, 24, 6); mpCtx.fill(); mpCtx.strokeStyle = vtPal.eb; mpCtx.lineWidth = 2; mpCtx.stroke();
          mpCtx.fillStyle = visualTheme === 'halloween' ? '#10B981' : (visualTheme === 'meme' ? '#16A34A' : '#DC2626'); mpCtx.fillRect(-3, -7.5, 6, 15); mpCtx.fillRect(-7.5, -3, 15, 6);
          mpCtx.restore();
        });

        // Bullets
        (mpSnap.bullets || []).forEach((b) => {
          mpCtx.save(); mpCtx.translate(b.x, b.y); mpCtx.rotate(Math.atan2(b.vy || 0, b.vx || 1));
          if (b.enemy) {
            const hvy = b.r >= 8;
            mpCtx.fillStyle = hvy ? '#DB2777' : '#7C3AED'; mpCtx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
            mpCtx.strokeStyle = '#182230'; mpCtx.lineWidth = hvy ? 2.2 : 1.8; mpCtx.strokeRect(-b.r, -b.r, b.r * 2, b.r * 2);
            if (hvy) { mpCtx.fillStyle = '#FDF2F8'; mpCtx.fillRect(-b.r * 0.4, -b.r * 0.4, b.r * 0.8, b.r * 0.8); }
          } else if (b.flame) {
            mpCtx.globalAlpha = 0.85; mpCtx.fillStyle = '#F97316'; mpCtx.beginPath(); mpCtx.arc(0, 0, b.r * 1.15, 0, Math.PI * 2); mpCtx.fill();
            mpCtx.fillStyle = 'rgba(255,247,205,0.62)'; mpCtx.beginPath(); mpCtx.arc(-b.r * 0.2, -b.r * 0.2, b.r * 0.48, 0, Math.PI * 2); mpCtx.fill();
          } else {
            mpCtx.strokeStyle = b.fire ? 'rgba(239,68,68,0.58)' : (b.exp ? 'rgba(234,88,12,0.52)' : (b.giant ? 'rgba(5,150,105,0.48)' : (b.turret ? 'rgba(56,189,248,0.5)' : 'rgba(37,99,235,0.34)')));
            mpCtx.lineWidth = b.giant ? Math.max(8, b.r * 0.9) : ((b.fire || b.exp) ? 5.2 : 3.5); mpCtx.lineCap = 'round';
            mpCtx.beginPath(); mpCtx.moveTo(b.giant ? -26 : -16, 0); mpCtx.lineTo(-2, 0); mpCtx.stroke();
            mpCtx.fillStyle = b.fire ? '#EF4444' : (b.exp ? '#EA580C' : (b.giant ? '#10B981' : (b.turret ? '#38BDF8' : '#FACC15')));
            mpCtx.beginPath(); mpCtx.arc(0, 0, b.r, 0, Math.PI * 2); mpCtx.fill();
            mpCtx.strokeStyle = b.fire ? '#7F1D1D' : (b.exp ? '#7C2D12' : '#182230'); mpCtx.lineWidth = b.giant ? 2.6 : 2; mpCtx.stroke();
            if (b.fire || b.exp) { mpCtx.fillStyle = '#FACC15'; mpCtx.beginPath(); mpCtx.arc(0, 0, b.r * 0.45, 0, Math.PI * 2); mpCtx.fill(); }
          }
          mpCtx.restore();
        });

        // Defense house
        if (mpSnap.house && mpSnap.house.hp > 0) {
          const h = mpSnap.house, hw = h.w / 2, hh = h.h / 2, hr = Math.max(0, h.hp / Math.max(1, h.maxHp));
          const ic = hr > 0.6 ? '#2563EB' : (hr > 0.3 ? '#F59E0B' : '#EF4444');
          const cr = Math.min(h.w, h.h) * 0.32;
          const rec = h.recoil || 0;
          mpCtx.save(); mpCtx.translate(h.x, h.y);
          mpCtx.beginPath(); mpCtx.ellipse(0, 5, hw + 7, hh + 5, 0, 0, Math.PI * 2); mpCtx.fillStyle = dark ? 'rgba(2,6,23,0.42)' : 'rgba(24,34,48,0.14)'; mpCtx.fill();
          mpCtx.fillStyle = h.hit ? '#fff' : (dark ? '#1E293B' : '#fff'); mpRR(mpCtx, -hw, -hh, h.w, h.h, 8); mpCtx.fill();
          mpCtx.strokeStyle = h.hit ? ic : (dark ? '#CBD5E1' : '#182230'); mpCtx.lineWidth = 3; mpCtx.stroke();
          drawVtBaseTop(hw, hh, 'house', mpCtx, tNow);
          mpCtx.beginPath(); mpCtx.arc(0, 0, cr, 0, Math.PI * 2); mpCtx.fillStyle = h.hit ? '#fff' : ic; mpCtx.fill(); mpCtx.strokeStyle = '#182230'; mpCtx.lineWidth = 2.4; mpCtx.stroke();
          if (!h.hit) { mpCtx.beginPath(); mpCtx.arc(-cr * 0.28, -cr * 0.28, cr * 0.28, 0, Math.PI * 2); mpCtx.fillStyle = 'rgba(255,255,255,0.32)'; mpCtx.fill(); }
          if (h.hasTurret !== false) {
            mpCtx.save(); mpCtx.rotate(h.ang || -Math.PI / 2); mpCtx.fillStyle = h.hit ? '#fff' : (dark ? '#E2E8F0' : '#182230'); mpRR(mpCtx, -2 - rec, -4.4, cr + 11, 8.8, 3); mpCtx.fill(); mpCtx.strokeStyle = '#0F172A'; mpCtx.lineWidth = 1.8; mpCtx.stroke();
            if (h.muzzle) { mpCtx.fillStyle = '#FEF08A'; mpCtx.beginPath(); mpCtx.arc(cr + 12 - rec, 0, 7, 0, Math.PI * 2); mpCtx.fill(); mpCtx.fillStyle = '#F97316'; mpCtx.beginPath(); mpCtx.arc(cr + 11 - rec, 0, 3.8, 0, Math.PI * 2); mpCtx.fill(); }
            mpCtx.restore();
          }
          mpCtx.beginPath(); mpCtx.arc(0, 0, 5.2, 0, Math.PI * 2); mpCtx.fillStyle = dark ? '#0F172A' : '#fff'; mpCtx.fill(); mpCtx.strokeStyle = dark ? '#E2E8F0' : '#182230'; mpCtx.lineWidth = 2; mpCtx.stroke();
          const bw = h.w + 8; mpCtx.fillStyle = dark ? 'rgba(15,23,42,0.85)' : 'rgba(24,34,48,0.16)'; mpCtx.fillRect(-bw / 2, hh + 9, bw, 6);
          mpCtx.fillStyle = ic; mpCtx.fillRect(-bw / 2, hh + 9, bw * hr, 6); mpCtx.strokeStyle = vtPal.eb; mpCtx.lineWidth = 1.4; mpCtx.strokeRect(-bw / 2, hh + 9, bw, 6);
          mpCtx.restore();
        }

        // Attack enemy bases (440px dashed range rings, hatch pulse driven by spawnT/spawnInt, recoil & muzzle flash)
        (mpSnap.enemyBases || []).forEach((eb) => {
          if (eb.hp <= 0) return;
          const hw = eb.w / 2, hh = eb.h / 2, er = Math.max(0, eb.hp / Math.max(1, eb.maxHp)), cr = Math.min(eb.w * 0.24, eb.h * 0.13);
          const rng = eb.turretRange || EB_RANGE;
          const hatchProg = eb.spawnInt ? Math.max(0, Math.min(1, 1 - (eb.spawnT || 0) / Math.max(0.1, eb.spawnInt))) : 0.5;
          mpCtx.save(); mpCtx.translate(eb.x, eb.y);
          mpCtx.beginPath(); mpCtx.arc(0, 0, rng, 0, Math.PI * 2); mpCtx.strokeStyle = dark ? 'rgba(239,68,68,0.24)' : 'rgba(220,38,38,0.18)'; mpCtx.lineWidth = 1.6; mpCtx.setLineDash([10, 10]); mpCtx.stroke(); mpCtx.setLineDash([]);
          mpCtx.beginPath(); mpCtx.ellipse(0, 6, hw + 9, hh + 7, 0, 0, Math.PI * 2); mpCtx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(24,34,48,0.16)'; mpCtx.fill();
          mpCtx.fillStyle = eb.hit ? '#fff' : (dark ? '#7F1D1D' : '#FEE2E2'); mpRR(mpCtx, -hw, -hh, eb.w, eb.h, 10); mpCtx.fill();
          mpCtx.strokeStyle = eb.hit ? '#EF4444' : (dark ? '#FCA5A5' : '#991B1B'); mpCtx.lineWidth = 3.2; mpCtx.stroke();
          drawVtBaseTop(hw, hh, 'enemyBase', mpCtx, tNow);
          mpCtx.beginPath(); mpCtx.arc(0, 0, 10 + hatchProg * 7, 0, Math.PI * 2); mpCtx.fillStyle = dark ? '#450A0A' : '#FCA5A5'; mpCtx.fill(); mpCtx.strokeStyle = hatchProg > 0.8 ? '#FEF08A' : '#991B1B'; mpCtx.lineWidth = 2; mpCtx.stroke();
          (eb.turrets || []).forEach((t) => {
            const tr = t.recoil || 0;
            mpCtx.save(); mpCtx.translate(0, t.oy);
            mpCtx.beginPath(); mpCtx.arc(0, 0, cr, 0, Math.PI * 2); mpCtx.fillStyle = eb.hit ? '#fff' : (t.inR ? '#DC2626' : '#B91C1C'); mpCtx.fill(); mpCtx.strokeStyle = '#182230'; mpCtx.lineWidth = 2.4; mpCtx.stroke();
            mpCtx.save(); mpCtx.rotate(t.ang); mpCtx.fillStyle = eb.hit ? '#fff' : (dark ? '#E2E8F0' : '#182230'); mpRR(mpCtx, -2 - tr, -4.4, cr + 12, 8.8, 3); mpCtx.fill(); mpCtx.strokeStyle = '#0F172A'; mpCtx.lineWidth = 1.8; mpCtx.stroke();
            if (t.muzzle) { mpCtx.fillStyle = '#FEF08A'; mpCtx.beginPath(); mpCtx.arc(cr + 13 - tr, 0, 7.2, 0, Math.PI * 2); mpCtx.fill(); mpCtx.fillStyle = '#EF4444'; mpCtx.beginPath(); mpCtx.arc(cr + 12 - tr, 0, 4, 0, Math.PI * 2); mpCtx.fill(); }
            mpCtx.restore();
            mpCtx.beginPath(); mpCtx.arc(0, 0, 5, 0, Math.PI * 2); mpCtx.fillStyle = dark ? '#0F172A' : '#fff'; mpCtx.fill(); mpCtx.strokeStyle = dark ? '#E2E8F0' : '#182230'; mpCtx.lineWidth = 2; mpCtx.stroke();
            mpCtx.restore();
          });
          const bw = eb.w + 10; mpCtx.fillStyle = dark ? 'rgba(15,23,42,0.88)' : 'rgba(24,34,48,0.18)'; mpRR(mpCtx, -bw / 2, -hh - 16, bw, 7, 3); mpCtx.fill();
          mpCtx.fillStyle = er > 0.5 ? '#DC2626' : (er > 0.25 ? '#F97316' : '#EAB308'); mpRR(mpCtx, -bw / 2, -hh - 16, bw * er, 7, 3); mpCtx.fill();
          mpCtx.strokeStyle = vtPal.eb; mpCtx.lineWidth = 1.4; mpRR(mpCtx, -bw / 2, -hh - 16, bw, 7, 3); mpCtx.stroke();
          mpCtx.restore();
        });

        // Double vision phantoms
        const dblDeb = localP && (localP.debuffs || []).find((d) => d.kind === 'doubleVision' && d.timer > 0);
        if (dblDeb) {
          const fd = Math.max(0, Math.min(1, (dblDeb.maxTimer - dblDeb.timer) / 0.25, dblDeb.timer / 0.45));
          (mpSnap.enemies || []).forEach((e) => {
            const ie = mpInterpE.get(e.id) || { x: e.x, y: e.y, ang: e.angle || 0 };
            const ba = (e.id || 1) * 2.3999632 + Math.sin(tNow * 1.6 + (e.id || 1) * 0.7) * 0.35;
            const dd = Math.max(e.size * 1.15, 42) + Math.sin(tNow * 2.8 + (e.id || 1)) * 6;
            mpDrawEnemy(mpCtx, e, ie.x + Math.cos(ba) * dd, ie.y + Math.sin(ba) * dd, ie.ang + 0.12, now, true, fd, localP, dark, vtPal);
          });
        }
        (mpSnap.enemies || []).forEach((e) => {
          const ie = mpInterpE.get(e.id) || { x: e.x, y: e.y, ang: e.angle || 0 };
          mpDrawEnemy(mpCtx, e, ie.x, ie.y, ie.ang, now, false, 1, localP, dark, vtPal);
        });

        // Dash afterimages
        for (let i = mpAfter.length - 1; i >= 0; i--) {
          const img = mpAfter[i]; img.l -= dt;
          if (img.l <= 0) { mpAfter.splice(i, 1); continue; }
          const k = img.l / img.ml;
          mpCtx.save(); mpCtx.globalAlpha = k * 0.34; mpCtx.fillStyle = img.col;
          mpCtx.beginPath(); mpCtx.arc(img.x, img.y, 19 * (0.7 + 0.3 * k), 0, Math.PI * 2); mpCtx.fill(); mpCtx.restore();
        }

        // Players (overlap freely — no player-player collision)
        (mpSnap.players || []).forEach((p) => {
          const ip = mpInterpP.get(p.id) || { x: p.x, y: p.y, aim: p.aim || 0 };
          if (p.hp <= 0) {
            mpCtx.save(); mpCtx.globalAlpha = 0.5; mpCtx.strokeStyle = (p.style && p.style.color) || '#2563EB'; mpCtx.lineWidth = 2.5; mpCtx.setLineDash([4, 4]);
            mpCtx.beginPath(); mpCtx.arc(ip.x, ip.y, 19, 0, Math.PI * 2); mpCtx.stroke(); mpCtx.setLineDash([]);
            if (p.respawnTimer > 0) { mpCtx.globalAlpha = 1; mpCtx.fillStyle = dark ? '#F8FAFC' : '#182230'; mpCtx.font = '800 12px monospace'; mpCtx.textAlign = 'center'; mpCtx.fillText(p.respawnTimer.toFixed(1) + 'с', ip.x, ip.y + 4); }
            mpCtx.restore(); return;
          }
          if (p.dashing && Math.random() < 0.6) mpAfter.push({ x: ip.x, y: ip.y, col: (p.style && p.style.color) || '#2563EB', l: 0.22, ml: 0.22 });
          mpCtx.save(); mpCtx.translate(ip.x, ip.y);
          if (p.buffs && p.buffs.length > 0 && BUFF_SPECS[p.buffs[0].kind]) {
            mpCtx.beginPath(); mpCtx.arc(0, 0, 19 + (p.debuffs && p.debuffs.length > 0 ? 11.5 : 7), 0, Math.PI * 2);
            mpCtx.strokeStyle = BUFF_SPECS[p.buffs[0].kind].col; mpCtx.globalAlpha = 0.72; mpCtx.lineWidth = 2.5; mpCtx.stroke(); mpCtx.globalAlpha = 1;
          }
          if (p.debuffs && p.debuffs.length > 0 && TRAP_SPECS[p.debuffs[0].kind]) {
            mpCtx.beginPath(); mpCtx.arc(0, 0, 26, 0, Math.PI * 2); mpCtx.setLineDash([5, 4]);
            mpCtx.strokeStyle = TRAP_SPECS[p.debuffs[0].kind].col; mpCtx.lineWidth = 2.5; mpCtx.stroke(); mpCtx.setLineDash([]);
          }
          if (p.reloading) {
            mpCtx.beginPath(); mpCtx.arc(0, 0, 30, 0, Math.PI * 2); mpCtx.strokeStyle = dark ? 'rgba(148,163,184,0.25)' : 'rgba(24,34,48,0.16)'; mpCtx.lineWidth = 4; mpCtx.stroke();
            mpCtx.beginPath(); mpCtx.arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (p.reloadProg || 0)); mpCtx.strokeStyle = (p.style && p.style.color) || '#2563EB'; mpCtx.lineWidth = 4; mpCtx.lineCap = 'round'; mpCtx.stroke();
          }
          if (p.invuln && Math.floor(now / 80) % 2 === 0) mpCtx.globalAlpha = 0.55;
          mpCtx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(24,34,48,0.18)'; mpCtx.beginPath(); mpCtx.ellipse(0, 6, 18.2, 16.7, 0, 0, Math.PI * 2); mpCtx.fill();
          mpCtx.save(); mpCtx.rotate(ip.aim);
          drawWpnBarrel(mpCtx, p.weaponId || 'pistol', 19, p.recoil || 0, 1, Math.max(0, Math.round((p.dmg || 1) - 1)), (p.pierce || 0) > 0, (p.multi || 1) >= 2);
          if (p.muzzle) {
            const mx = 33 - (p.recoil || 0) * 0.5;
            mpCtx.fillStyle = '#FEF08A'; mpCtx.beginPath(); mpCtx.arc(mx, 0, 6.2, 0, Math.PI * 2); mpCtx.fill();
            mpCtx.fillStyle = '#F97316'; mpCtx.beginPath(); mpCtx.arc(mx - 1, 0, 3.2, 0, Math.PI * 2); mpCtx.fill();
          }
          mpCtx.beginPath(); mpCtx.arc(0, 0, 19, 0, Math.PI * 2); mpCtx.fillStyle = p.hitFlash ? '#fff' : ((p.style && p.style.color) || '#2563EB'); mpCtx.fill();
          if (!p.hitFlash) { mpCtx.beginPath(); mpCtx.arc(-4, -5, 10.6, 0, Math.PI * 2); mpCtx.fillStyle = 'rgba(255,255,255,0.25)'; mpCtx.fill(); }
          mpCtx.beginPath(); mpCtx.arc(0, 0, 19, 0, Math.PI * 2); mpCtx.strokeStyle = vtPal.eb; mpCtx.lineWidth = p.id === mpMyId ? 3 : 2.6; mpCtx.stroke();
          drawVtPlayerHat(19, ip.aim, mpCtx);
          if (!p.hitFlash) drawPlayerEyes(mpCtx, (p.style && p.style.eyeStyle) || 'classic', 1);
          drawVtPlayerAcc(19, mpCtx);
          mpCtx.restore();
          mpCtx.font = '800 11px sans-serif'; mpCtx.textAlign = 'center'; mpCtx.lineWidth = 3.5; mpCtx.strokeStyle = dark ? '#0F172A' : '#F2F4F7'; mpCtx.strokeText(p.nick, 0, -38);
          mpCtx.fillStyle = dark ? '#F8FAFC' : '#182230'; mpCtx.fillText(p.nick, 0, -38);
          if (p.hp < p.maxHp) {
            const hpR = Math.max(0, p.hp / Math.max(1, p.maxHp));
            mpCtx.fillStyle = 'rgba(15,23,42,0.72)'; mpCtx.fillRect(-20, 26, 40, 4.5);
            mpCtx.fillStyle = hpR > 0.5 ? '#10B981' : (hpR > 0.25 ? '#F59E0B' : '#EF4444'); mpCtx.fillRect(-20, 26, 40 * hpR, 4.5);
          }
          mpCtx.restore();
        });

        // Respawn pill above house in defense mode
        if (localP && localP.hp <= 0 && localP.respawnTimer > 0 && mpSnap.house) {
          const lbl = 'Возрождение · ' + localP.respawnTimer.toFixed(1) + 'с';
          mpCtx.save(); mpCtx.font = '700 13px ui-monospace,monospace'; mpCtx.textAlign = 'center'; mpCtx.textBaseline = 'middle';
          const tw = mpCtx.measureText(lbl).width + 16, ay = mpSnap.house.y - mpSnap.house.h / 2 - 26;
          mpCtx.fillStyle = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)';
          mpCtx.fillRect(mpSnap.house.x - tw / 2, ay - 12, tw, 24);
          mpCtx.strokeStyle = dark ? '#60A5FA' : '#2563EB'; mpCtx.lineWidth = 2;
          mpCtx.strokeRect(mpSnap.house.x - tw / 2, ay - 12, tw, 24);
          mpCtx.fillStyle = dark ? '#E2E8F0' : '#182230';
          mpCtx.fillText(lbl, mpSnap.house.x, ay);
          mpCtx.restore();
        }

        // Particles, rings, lightning arcs, texts
        for (let i = mpParts.length - 1; i >= 0; i--) {
          const pt = mpParts[i]; pt.l -= dt;
          if (pt.l <= 0) { mpParts.splice(i, 1); continue; }
          pt.x += pt.vx * dt; pt.y += pt.vy * dt;
          const k = Math.max(0, pt.l / pt.ml), sz = pt.s * (0.5 + 0.5 * k);
          mpCtx.save(); mpCtx.globalAlpha = k; mpCtx.fillStyle = pt.col; mpCtx.fillRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz);
          if (sz > 4) { mpCtx.strokeStyle = '#182230'; mpCtx.lineWidth = 1; mpCtx.strokeRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz); }
          mpCtx.restore();
        }
        for (let i = mpFx.length - 1; i >= 0; i--) {
          const fx = mpFx[i]; fx.life -= dt;
          if (fx.life <= 0) { mpFx.splice(i, 1); continue; }
          if (fx.t === 'ring') {
            const k = 1 - fx.life / (fx.maxLife || 0.36);
            mpCtx.save(); mpCtx.globalAlpha = 1 - k; mpCtx.strokeStyle = fx.col; mpCtx.lineWidth = 4 * (1 - k * 0.5);
            mpCtx.beginPath(); mpCtx.arc(fx.x, fx.y, fx.r * (0.25 + 0.75 * k), 0, Math.PI * 2); mpCtx.stroke(); mpCtx.restore();
          } else if (fx.t === 'txt') {
            mpCtx.save(); mpCtx.globalAlpha = Math.min(1, fx.life * 2); mpCtx.font = '700 15px monospace'; mpCtx.textAlign = 'center';
            mpCtx.lineWidth = 4; mpCtx.strokeStyle = dark ? '#0F172A' : '#F2F4F7';
            const yy = fx.y - ((fx.maxLife || 0.85) - fx.life) * 34;
            mpCtx.strokeText(fx.s, fx.x, yy); mpCtx.fillStyle = fx.col; mpCtx.fillText(fx.s, fx.x, yy); mpCtx.restore();
          }
        }
        for (let i = mpArcs.length - 1; i >= 0; i--) {
          const a = mpArcs[i]; a.l -= dt;
          if (a.l <= 0) { mpArcs.splice(i, 1); continue; }
          const dx = a.x2 - a.x1, dy = a.y2 - a.y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
          const trace = () => { mpCtx.beginPath(); mpCtx.moveTo(a.x1, a.y1); for (let sg = 1; sg < 5; sg++) { const tt = sg / 5, jit = Math.sin(sg * 7.3 + now * 0.055) * 10; mpCtx.lineTo(a.x1 + dx * tt + nx * jit, a.y1 + dy * tt + ny * jit); } mpCtx.lineTo(a.x2, a.y2); };
          mpCtx.save(); mpCtx.lineCap = 'round'; mpCtx.globalAlpha = Math.min(1, a.l / 0.22) * 0.85; mpCtx.strokeStyle = '#38BDF8'; mpCtx.lineWidth = 6.5; trace(); mpCtx.stroke();
          mpCtx.globalAlpha = Math.min(1, a.l / 0.22); mpCtx.strokeStyle = '#FEF08A'; mpCtx.lineWidth = 2.6; trace(); mpCtx.stroke(); mpCtx.restore();
        }
        if (mpWaveBanner.t > 0) {
          mpWaveBanner.t -= dt;
          mpCtx.save(); mpCtx.globalAlpha = Math.max(0, Math.min(1, mpWaveBanner.t / 0.5, (2.2 - mpWaveBanner.t) / 0.25));
          mpCtx.font = '900 34px sans-serif'; mpCtx.textAlign = 'center'; mpCtx.lineWidth = 7; mpCtx.strokeStyle = dark ? '#0F172A' : '#F2F4F7';
          mpCtx.strokeText(mpWaveBanner.text, 600, 130); mpCtx.fillStyle = '#2563EB'; mpCtx.fillText(mpWaveBanner.text, 600, 130); mpCtx.restore();
        }
        const darkDeb = localP && (localP.debuffs || []).find((d) => d.kind === 'darkness' && d.timer > 0);
        if (localP && localP.hp > 0 && darkDeb) {
          const lp = mpInterpP.get(localP.id) || { x: localP.x, y: localP.y };
          const fade = Math.max(0, Math.min(1, (darkDeb.maxTimer - darkDeb.timer) / 0.25, darkDeb.timer / 0.45));
          const rad = DARKNESS_R + Math.sin(tNow * 2.8) * 6;
          drawVtDarkness(rad, fade, mpCtx, lp.x, lp.y, tNow, 1200, 760);
        }
        if (localP && localP.hp > 0 && !mpPaused) {
          const isD = dark || Boolean(darkDeb);
          mpCtx.save(); mpCtx.translate(mpInput.aimX, mpInput.aimY);
          if (localP.reloading) {
            mpCtx.beginPath(); mpCtx.arc(0, 0, 14, 0, Math.PI * 2); mpCtx.strokeStyle = isD ? 'rgba(148,163,184,0.28)' : 'rgba(24,34,48,0.2)'; mpCtx.lineWidth = 2.5; mpCtx.stroke();
            mpCtx.beginPath(); mpCtx.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (localP.reloadProg || 0)); mpCtx.strokeStyle = isD ? '#60A5FA' : '#2563EB'; mpCtx.lineWidth = 3; mpCtx.lineCap = 'round'; mpCtx.stroke();
          } else {
            mpCtx.strokeStyle = isD ? '#F1F5F9' : '#182230'; mpCtx.lineWidth = 2;
            mpCtx.beginPath(); mpCtx.moveTo(-13, 0); mpCtx.lineTo(-7, 0); mpCtx.moveTo(7, 0); mpCtx.lineTo(13, 0); mpCtx.moveTo(0, -13); mpCtx.lineTo(0, -7); mpCtx.moveTo(0, 7); mpCtx.lineTo(0, 13); mpCtx.stroke();
            mpCtx.fillStyle = localP.ammo <= 3 ? '#E14D43' : (isD ? '#60A5FA' : '#2563EB'); mpCtx.beginPath(); mpCtx.arc(0, 0, 2.2, 0, Math.PI * 2); mpCtx.fill();
          }
          mpCtx.restore();
        }
      }
      mpCtx.restore();
    }
    requestAnimationFrame(mpRenderLoop);
  };
  requestAnimationFrame(mpRenderLoop);
})();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(): void {
  const html = buildStandaloneHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'oni-nastupayut.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
