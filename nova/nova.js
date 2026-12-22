/*!
 * Nova UI · 交互脚本 v0.2
 * 纯原生 JS，无依赖。页面加载后自动 Nova.init(document)；动态插入的内容调用 Nova.init(容器)。
 * 对外 API：Nova.init / icon / toast / confirm / open / close / setMotion / icons
 */
(function (global) {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = !reduce, mode = reduce ? 'off' : 'standard';
  function safe(value) {
    var span = document.createElement('span');
    span.textContent = value == null ? '' : String(value);
    return span.innerHTML;
  }
  var uid = 0;

  /* ---------------- 图标（线性 24px 网格） ---------------- */
  var ICONS = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    layout: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    graduation: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/><path d="M22 10v6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    density: '<path d="M4 3h16M4 21h16M4 12h16M9.5 8 12 5.5 14.5 8M9.5 16l2.5 2.5 2.5-2.5"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    clip: '<path d="M9 11h6M9 15h6"/><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4 12 14.01l-3-3"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    stamp: '<path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77z"/><path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13"/>',
    archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    sparkles: '<path d="M12 3 13.9 8.1 19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15v4M17 17h4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20c.93 0 1.5-.75 1.5-1.5 0-.39-.15-.74-.39-1.04-.23-.29-.38-.63-.38-1.04a1.5 1.5 0 0 1 1.5-1.5H16a6 6 0 0 0 6-6c0-4.97-4.48-9-10-9z"/>',
    type: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    form: '<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="12" width="18" height="4" rx="1"/><path d="M3 20h8"/>',
    bellRing: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M2 8c0-2.2.7-4.3 2-6M22 8a10 10 0 0 0-2-6"/>',
    workflow: '<rect x="3" y="3" width="8" height="8" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    cube: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>'
  };
  function icon(name, sw) {
    var p = ICONS[name];
    if (!p) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  function once(el, key) { if (el['__nv_' + key]) return false; el['__nv_' + key] = 1; return true; }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail })); }

  /* ---------------- 数字滚动 ---------------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-nv-count')), dec = +(el.getAttribute('data-dec') || 0);
    var fmt = function (v) { return v.toLocaleString('zh-CN', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    if (!motion) { el.textContent = fmt(to); return; }
    var t0 = performance.now(), dur = +(el.getAttribute('data-dur') || 1600);
    (function step(t) {
      var k = motion ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(to * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------------- 走势线 ---------------- */
  function spark(el) {
    var pts = el.getAttribute('data-nv-spark').split(',').map(Number), color = el.getAttribute('data-color') || getComputedStyle(el).color;
    var w = 300, h = 50, max = Math.max.apply(null, pts) * 1.15, id = 'nvsg' + (++uid);
    var xy = pts.map(function (p, i) { return [i * w / (pts.length - 1), h - p / max * h * .85]; });
    var d = xy.map(function (p, i) {
      if (!i) return 'M' + p[0] + ',' + p[1];
      var q = xy[i - 1], cx = (q[0] + p[0]) / 2;
      return 'C' + cx + ',' + q[1] + ' ' + cx + ',' + p[1] + ' ' + p[0] + ',' + p[1];
    }).join('');
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" style="width:100%;height:100%"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".24"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + d + 'L' + w + ',' + h + 'L0,' + h + 'Z" fill="url(#' + id + ')"/><path class="nv-spark-line" d="' + d + '" stroke="' + color + '"/></svg>';
  }

  /* ---------------- 环形进度 ---------------- */
  var RING_C = 2 * Math.PI * 78;
  function ringBuild(el) {
    var v = parseFloat(el.getAttribute('data-nv-ring')), id = 'nvrg' + (++uid);
    el.innerHTML = '<svg viewBox="0 0 200 200"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--nv-primary)"/><stop offset="1" style="stop-color:var(--nv-primary-2)"/></linearGradient></defs>' +
      '<circle class="nv-ring-track" cx="100" cy="100" r="78" fill="none" stroke-width="16"/>' +
      '<circle class="nv-ring-arc" cx="100" cy="100" r="78" fill="none" stroke="url(#' + id + ')" stroke-width="16" transform="rotate(-90 100 100)" stroke-dasharray="' + RING_C + '" stroke-dashoffset="' + RING_C + '"/></svg>' +
      '<div class="nv-ring-center"><b><span data-nv-count="' + v + '" data-dec="' + (el.getAttribute('data-dec') || 0) + '">0</span>' + (el.getAttribute('data-unit') || '%') + '</b><span>' + (el.getAttribute('data-label') || '') + '</span></div>';
  }
  function ringPlay(el) {
    var v = parseFloat(el.getAttribute('data-nv-ring')), max = parseFloat(el.getAttribute('data-max') || 100);
    var arc = $('.nv-ring-arc', el);
    setTimeout(function () { arc.style.strokeDashoffset = RING_C * (1 - Math.min(1, v / max)); }, 60);
    $$('[data-nv-count]', el).forEach(countUp);
  }

  /* ---------------- 3D 立方块 / 数据堆栈 ---------------- */
  /* 入口图标用业务图形本身塑形。自定义图标仍可使用已有线性图标。 */
  const tileShapes={
    calendar:'<rect x="4" y="7" width="32" height="29" rx="6"/><path fill="#fff" opacity=".95" d="M6 16h28v13q0 5-5 5H11q-5 0-5-5Z"/><path d="M12 4v7m16-7v7" stroke="var(--edge)" stroke-width="3.6"/><path stroke="currentColor" stroke-width="3.6" d="M12 22h1m6 0h1m6 0h1m-15 6h1m6 0h1"/>',
    book:'<path d="M7 6q0-3 4-3h21v32H11q-5 0-5-5V8Z"/><path fill="var(--edge)" d="M6 9q0-6 6-6v25h-1q-5 0-5 4Z"/><path fill="#fff" d="M30 28v5H11a2.5 2.5 0 0 1 0-5Z"/><path stroke="#fff" stroke-width="2.4" d="M17 11h10m-10 5h6"/>',
    briefcase:'<rect x="13" y="5" width="14" height="10" rx="3" stroke="var(--edge)" stroke-width="3" fill="none"/><rect x="3" y="10" width="34" height="24" rx="5"/><path d="M3 17q16 10 34 0v2Q20 30 3 19Z" fill="var(--edge)" opacity=".8"/><rect x="17" y="19" width="6" height="7" rx="2" fill="#fff"/>',
    trophy:'<path d="M11 8H3q0 12 12 12M29 8h8q0 12-12 12M20 23v8M11 35h18" fill="none" stroke="var(--edge)" stroke-width="3.2"/><path d="M9 4h22v9a11 12 0 0 1-22 0Zm5 30q1-5 6-5t6 5Z"/><path fill="#fff" d="m20 8 1.8 3.7 4 .5-3 3 .8 4-3.6-2-3.6 2 .8-4-3-3 4-.5Z"/>',
    shield:'<path d="M20 2 35 8v10q0 11-15 19Q5 29 5 18V8Z"/><path d="M20 5v28Q8 26 8 18V10Z" fill="#fff" opacity=".2"/><path stroke="white" stroke-width="3.6" fill="none" d="m13 19 5 5 9-10"/>',
    award:'<path fill="var(--edge)" d="m12 20-4 17 7-3 4 3 3-15 2 15 4-3 5 2-5-17Z"/><circle cx="20" cy="15" r="13"/><circle cx="20" cy="15" r="10" stroke="#fff" stroke-width="1.4" opacity=".5"/><path fill="#fff" d="m20 8 2 4.5 5 .6-3.8 3.5 1 5-4.2-2.5-4.2 2.5 1-5-3.8-3.5 5-.6Z"/>',
    graduation:'<path d="M8 16h24v12q-12 9-24 0Z" fill="var(--edge)"/><path d="m20 5 19 10-19 10L1 15Z"/><path d="m20 15 16 2v10" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M36 18v11" stroke="currentColor" stroke-width="2.4"/><circle cx="36" cy="30" r="2.4"/>',
    settings:'<path fill-rule="evenodd" d="M17 3h6l1 4 3 1 4-2 4 5-2 4 1 2 4 1v6l-5 1-1 3 2 3-5 4-4-2-2 1-1 4h-6l-1-5-3-1-4 2-4-5 2-4-1-2-4-1v-6l5-1 1-3-2-3 5-4 4 2 2-1ZM20 13a7 7 0 1 0 .01 0Z"/><circle cx="20" cy="20" r="9" stroke="white" fill="none" opacity=".45" stroke-width="1.8"/>',
    swap:'<path d="M5 9h18V3l13 9-13 9v-6H5a3 3 0 0 1 0-6Z"/><path d="M35 25H17v-6L4 28l13 9v-6h18a3 3 0 0 0 0-6Z" fill="var(--edge)"/>',
    clip:'<rect x="6" y="6" width="28" height="31" rx="5"/><rect x="9" y="10" width="22" height="24" rx="2" fill="#fff"/><rect x="13" y="3" width="14" height="9" rx="3" fill="var(--edge)"/><path d="m14 22 4 4 8-9" stroke="currentColor" stroke-width="3" fill="none"/>'
  };
  function cube(el) {
    const name=el.dataset.nvCube;
    const shape=Object.hasOwn(tileShapes,name)&&tileShapes[name];
    el.setAttribute('aria-hidden','true');
    if(!shape){ el.innerHTML=icon(name,2.4)||icon('grid');return; }
    const gradient='nv-symbol-'+(++uid);
    el.innerHTML=`<svg viewBox="0 0 40 40" stroke-linejoin="round" stroke-linecap="round">
      <defs><linearGradient id="${gradient}" x1="0%" y1="0%" x2="80%" y2="100%">
        <stop stop-color="var(--lit)"/><stop offset=".5" stop-color="currentColor"/><stop offset="1" stop-color="var(--edge)"/>
      </linearGradient></defs><g fill="url(#${gradient})">${shape}</g></svg>`;
  }

  // 业务模块网格。与快捷入口共用业务图标，业务数据和跳转由调用方提供。
  function moduleTiles(root, {items=[],columns=4,onSelect}={}) {
    root.classList.add('nv-tiles','nv-module-tiles');
    root.style.setProperty('--nv-module-cols',Number.isInteger(columns)&&columns>0 ? columns : 4);
    function render(next){
      const buttons=next.map(item=>{
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='nv-tile';
        if(item.color)btn.style.setProperty('--c',item.color);
        const block=document.createElement('span');
        block.className='nv-cube';
        block.dataset.nvCube=Object.hasOwn(ICONS,item.icon)?item.icon:'grid';
        block.setAttribute('aria-hidden','true');
        const label=document.createElement('b');
        label.textContent=item.name;
        btn.append(block,label);
        if(item.desc){
          const desc=document.createElement('small');
          desc.textContent=item.desc;desc.title=item.desc;
          btn.append(desc);
        }
        if(item.count>0){
          const count=document.createElement('span');
          count.className='nv-tile-n';
          count.textContent=item.count+' 待办';
          btn.append(count);
        }
        btn.onclick=()=>{
          emit(root,'nv:select',{item});
          onSelect?.(item);
        };
        return btn;
      });
      root.replaceChildren(...buttons);
      init(root);
    }
    render(items);
    return {setItems:render};
  }

  function stack(el) {
    var hs = (el.getAttribute('data-nv-stack') || '60,92,74,120,84,140,100,70,110').split(',').map(Number);
    var bars = hs.slice(0, 9).map(function (h, i) {
      return '<span class="nv-bar3d" style="left:' + (36 + (i % 3) * 62) + 'px;top:' + (36 + Math.floor(i / 3) * 62) + 'px;--nv-h:' + (h * .55) + 'px;--i:' + i + '"><i></i><i></i><i></i></span>';
    }).join('');
    var s = document.createElement('div');
    s.className = 'nv-stack';
    s.innerHTML = '<span class="nv-orbit"></span><div class="nv-plate"></div><div class="nv-plate"></div><div class="nv-plate">' + bars + '</div><span class="nv-orbit"></span>';
    el.insertBefore(s, el.firstChild);
    var host = el.closest('.nv-hero') || el;
    host.addEventListener('pointermove', function (e) {
      if (!motion) return;
      var r = host.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      s.style.setProperty('--nv-rx', (58 - py * 16) + 'deg'); s.style.setProperty('--nv-rz', (-38 + px * 26) + 'deg');
    });
    host.addEventListener('pointerleave', function () { s.style.removeProperty('--nv-rx'); s.style.removeProperty('--nv-rz'); });
  }

  /* ---------------- 审批流 ---------------- */
  function flowBuild(el) {
    var nodes = $$('.nv-flow-node', el), n = nodes.length, rail = $('.nv-flow-rail', el);
    if (!rail || !n) return;
    var off = 'calc(8px + (100% - 16px) / ' + (2 * n) + ')';
    rail.style.left = off; rail.style.right = off;
    if (!rail.firstElementChild) rail.innerHTML = '<i></i>';
  }
  function flowPlay(el) {
    var nodes = $$('.nv-flow-node', el), n = nodes.length, fill = $('.nv-flow-rail > i', el);
    if (!fill || n < 2) return;
    var idx = 0;
    nodes.forEach(function (x, i) {
      if (x.matches('.is-done, .is-current, .is-reject')) idx = i;
      if (x.classList.contains('is-current')) x.setAttribute('aria-current', 'step');
      else x.removeAttribute('aria-current');
    });
    // 连线匀速到达每个节点。长流程的总时长限制在 1.6 秒内。
    var step = Math.min(400, 1600 / Math.max(1, idx));
    nodes.forEach(function (x, i) { x.style.setProperty('--arrival', (step * i) + 'ms'); });
    el.style.setProperty('--travel', (step * idx) + 'ms');
    el.classList.remove('is-in');
    fill.style.transition = 'none'; fill.style.width = '0';
    void fill.offsetWidth; fill.style.transition = '';
    el.classList.add('is-in');
    fill.style.width = (idx / (n - 1) * 100) + '%';
  }

  /* ---------------- 入场观察 ---------------- */
  var io = 'IntersectionObserver' in global ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); activate(e.target);
    });
  }, { threshold: .12 }) : null;
  function watch(el) { if (io) io.observe(el); else activate(el); }
  function activate(el) {
    if (el.classList.contains('nv-reveal')) el.classList.add('is-in');
    if (el.hasAttribute('data-nv-count') && !el.closest('.nv-ring')) countUp(el);
    if (el.classList.contains('nv-progress')) el.classList.add('is-in');
    if (el.hasAttribute('data-nv-ring')) ringPlay(el);
    if (el.classList.contains('nv-flow')) flowPlay(el);
    if (el.classList.contains('nv-table') && el.classList.contains('is-animated')) {
      $$('tbody tr', el).forEach(function (tr, i) { tr.style.setProperty('--nv-d', (i * .06) + 's'); tr.classList.add('is-in'); });
    }
  }

  /* ---------------- 指示条类：导航 / 标签页 / 分段 ---------------- */
  function navMove(nav) {
    var ind = $('.nv-nav-ind', nav), a = $('.nv-nav-item.is-active', nav);
    if (!ind) return;
    if (!a || !a.offsetParent || a.closest('.nv-nav-group:not(.is-open)')) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1;
    if (ind.current !== a) {
      ind.current = a;
      ind.classList.remove('is-sweeping');
      void ind.offsetWidth;
      if (motion) ind.classList.add('is-sweeping');
      $$('.nv-nav-item[aria-current]', nav).forEach(x => x.removeAttribute('aria-current'));
      a.setAttribute('aria-current','location');
    }
    ind.style.transform = 'translateY(' + (a.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop) + 'px)';
  }
  function navInit(nav) {
    if (!$('.nv-nav-ind', nav)) nav.insertAdjacentHTML('afterbegin', '<span class="nv-nav-ind"></span>');
    nav.addEventListener('click', function (e) {
      var mod = e.target.closest('.nv-nav-mod');
      if (mod && mod.parentNode.classList.contains('nv-nav-group')) {
        mod.parentNode.classList.toggle('is-open'); navMove(nav); setTimeout(function () { navMove(nav); }, 420); return;
      }
      var it = e.target.closest('.nv-nav-item');
      if (it) {
        $$('.nv-nav-item.is-active', nav).forEach(function (x) { x.classList.remove('is-active'); });
        it.classList.add('is-active'); navMove(nav); emit(it, 'nv:navigate', { item: it });
      }
    });
    nav.addEventListener('scroll', function () { navMove(nav); }, { passive: true });
    setTimeout(function () { navMove(nav); }, 30);
  }
  function tabsMove(tabs) {
    var ink = $('.nv-tabs-ink', tabs), a = $('.nv-tab.is-active', tabs);
    if (ink && a) { ink.style.left = a.offsetLeft + 'px'; ink.style.width = a.offsetWidth + 'px'; }
  }
  function tabsInit(tabs) {
    if (!$('.nv-tabs-ink', tabs)) tabs.insertAdjacentHTML('beforeend', '<span class="nv-tabs-ink"></span>');
    function syncTabs() {
      tabs.setAttribute('role','tablist');
      $$('.nv-tab',tabs).forEach(function (btn) {
        var selected = btn.classList.contains('is-active'), panel = btn.dataset.target && $(btn.dataset.target);
        btn.setAttribute('role','tab'); btn.setAttribute('aria-selected',String(selected)); btn.tabIndex = selected ? 0 : -1;
        if (panel) {
          if (!btn.id) btn.id = 'nv-tab-' + (++uid);
          btn.setAttribute('aria-controls',panel.id); panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',btn.id);
        }
      });
    }
    syncTabs();
    tabs.addEventListener('keydown',function (e) {
      var list = $$('.nv-tab:not(:disabled)',tabs), i = list.indexOf(e.target);
      if (i < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      var btn = list[e.key === 'Home' ? 0 : e.key === 'End' ? list.length-1 : (i + (e.key==='ArrowRight'?1:-1)+list.length)%list.length];
      btn.focus(); btn.click();
    });
    tabs.addEventListener('click', function (e) {
      var t = e.target.closest('.nv-tab'); if (!t) return;
      $$('.nv-tab', tabs).forEach(function (x) { x.classList.toggle('is-active', x === t); });
      syncTabs(); tabsMove(tabs);
      var target = t.getAttribute('data-target');
      if (target) {
        var panel = $(target);
        if (panel) { $$(':scope > *', panel.parentNode).forEach(function (p) { p.classList.toggle('is-active', p === panel); }); Nova.init(panel); }
      }
      emit(tabs, 'nv:change', { value: t.getAttribute('data-value') || t.textContent.trim() });
    });
    requestAnimationFrame(function () { tabsMove(tabs); });
  }
  function segMove(seg, animate) {
    var pill = $('.nv-seg-pill', seg), a = $('button.is-active', seg);
    if (!pill || !a) return;
    var l0 = parseFloat(pill.style.left), w0 = parseFloat(pill.style.width), l1 = a.offsetLeft, w1 = a.offsetWidth;
    pill.style.left = l1 + 'px'; pill.style.width = w1 + 'px';
    if (!animate || !motion || !pill.animate || isNaN(l0) || l0 === l1) return;
    var r0 = l0 + w0, r1 = l1 + w1, right = l1 > l0,
      ml = l0 + (l1 - l0) * (right ? .3 : .85), mr = r0 + (r1 - r0) * (right ? .85 : .3);
    pill.style.transition = 'none';
    pill.animate([
      { left: l0 + 'px', width: w0 + 'px' },
      { left: ml + 'px', width: (mr - ml) + 'px', offset: .45 },
      { left: l1 + 'px', width: w1 + 'px' }
    ], { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = function () { pill.style.transition = ''; };
  }
  function segInit(seg) {
    if (!$('.nv-seg-pill', seg)) seg.insertAdjacentHTML('afterbegin', '<span class="nv-seg-pill"></span>');
    if (!$('button.is-active', seg)) { var f = $('button', seg); if (f) f.classList.add('is-active'); }
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach(function (x) { x.classList.toggle('is-active', x === b); });
      segMove(seg, true); emit(seg, 'nv:change', { value: b.getAttribute('data-value') || b.textContent.trim() });
    });
    requestAnimationFrame(function () { segMove(seg); });
  }

  /* ---------------- 树形导航 ---------------- */
  function treeInit(tree) {
    const leaves=$$('.nv-tree-leaf',tree);
    const active=leaves.find(x=>x.classList.contains('is-active')||x.getAttribute('aria-pressed')==='true');
    function mark(node){
      $$('.nv-tree-leaf',tree).forEach(leaf=>{
        leaf.classList.toggle('is-active',leaf===node);
        leaf.setAttribute('aria-pressed',String(leaf===node));
      });
    }
    leaves.forEach(leaf=>{
      if(leaf.tagName!=='BUTTON'){leaf.tabIndex=0;leaf.setAttribute('role','button');}
    });
    mark(active);
    tree.addEventListener('click',e=>{
      const leaf=e.target.closest('.nv-tree-leaf');
      if(!leaf||leaf.closest('.nv-tree')!==tree||leaf.matches('[aria-disabled=true],:disabled'))return;
      mark(leaf);
      const path=[leaf.textContent.trim()];
      for(let group=leaf.closest('details');group&&tree.contains(group);group=group.parentElement.closest('details')){
        path.unshift(group.querySelector('summary').textContent.trim());
      }
      emit(tree,'nv:change',{value:leaf.dataset.value??path.at(-1),path});
    });
    tree.addEventListener('keydown',e=>{
      const leaf=e.target.closest('.nv-tree-leaf');
      if(leaf&&leaf.tagName!=='BUTTON'&&['Enter',' '].includes(e.key)){
        e.preventDefault();leaf.click();return;
      }
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
      const nodes=$$('summary,.nv-tree-leaf:not(:disabled)',tree).filter(node=>node.getClientRects().length);
      const index=nodes.indexOf(e.target);if(index<0)return;
      e.preventDefault();
      nodes[index+(e.key==='ArrowDown'?1:-1)]?.focus();
    });
  }

  /* ---------------- 表格：勾选 / 排序 ---------------- */
  const sortIcon='<svg class="nv-sort-icon" width="11" height="15" viewBox="0 0 12 16" aria-hidden="true"><path d="M1 6 6 1l5 5z"/><path d="M1 10h10l-5 5z"/></svg>';
  function tableInit(tb) {
    var all = $('thead .nv-check input', tb);
    if (all) all.setAttribute('aria-label', '全选当前页');
    $$('tbody .nv-check input', tb).forEach(x => {
      var name = $('.nv-cell-main b', x.closest('tr'));
      if (name) x.setAttribute('aria-label','选择' + name.textContent);
    });
    var bulk = tb.id ? $('[data-nv-bulk="#' + tb.id + '"]') : null;
    function sync() {
      var rows = $$('tbody .nv-check input', tb), on = rows.filter(function (x) { return x.checked; });
      rows.forEach(function (x) { x.closest('tr').classList.toggle('is-selected', x.checked); });
      if (all) { all.checked = on.length && on.length === rows.length; all.indeterminate = on.length > 0 && on.length < rows.length; }
      if (bulk) { bulk.classList.toggle('is-show', on.length > 0); var c = $('[data-nv-bulk-count]', bulk); if (c) c.textContent = on.length; }
      emit(tb, 'nv:select', { count: on.length });
    }
    tb.addEventListener('change', function (e) {
      if (e.target === all) $$('tbody .nv-check input', tb).forEach(function (x) { x.checked = all.checked; });
      if (e.target.closest('.nv-check')) sync();
    });
    if (bulk) bulk.addEventListener('click', function (e) {
      if (e.target.closest('[data-nv-bulk-clear]')) { $$('.nv-check input', tb).forEach(function (x) { x.checked = false; }); sync(); }
    });
    $$('th[data-nv-sort]', tb).forEach(function (th) {
      var button = document.createElement('button');
      button.type = 'button'; button.textContent = th.textContent;
      button.insertAdjacentHTML('beforeend',sortIcon); th.replaceChildren(button);
      th.addEventListener('click', function () {
        var idx = Array.prototype.indexOf.call(th.parentNode.children, th), num = th.getAttribute('data-nv-sort') === 'num';
        var dir = th.classList.contains('is-asc') ? -1 : 1;
        $$('th', tb).forEach(function (x) { x.classList.remove('is-asc', 'is-desc'); x.removeAttribute('aria-sort'); });
        th.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
        th.classList.add(dir === 1 ? 'is-asc' : 'is-desc');
        var body = $('tbody', tb), rows = $$('tr', body);
        rows.sort(function (a, b) {
          var x = a.children[idx].textContent.trim(), y = b.children[idx].textContent.trim();
          return (num ? (parseFloat(x.replace(/[^\d.-]/g, '')) - parseFloat(y.replace(/[^\d.-]/g, ''))) : x.localeCompare(y, 'zh-CN')) * dir;
        });
        rows.forEach(function (r, i) {
          body.appendChild(r);
          if (mode === 'enhanced' && r.animate) r.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 30, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
        });
      });
    });
  }

  /* ---------------- 弹窗 / 抽屉 ---------------- */
  var openStack = [];
  function topLayer() { return openStack[openStack.length - 1]; }
  function focusables(el) {
    return $$('button,a[href],input,select,textarea,summary,[tabindex]',el).filter(x =>
      x.tabIndex >= 0 && !x.disabled && x.getClientRects().length && !x.closest('[inert]') && getComputedStyle(x).visibility === 'visible');
  }
  function open(sel) {
    var el = typeof sel === 'string' ? $(sel) : sel;
    if (!el || openStack.includes(el)) return;
    selectClose(true);
    $$('.nv-toasts .nv-toast').forEach(t=>t.remove());
    el.returnFocus = document.activeElement;
    var panel = $('.nv-modal,.nv-drawer',el) || el, title = $('h3,h2', panel);
    if (!panel.hasAttribute('role')) panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.tabIndex = -1;
    if (title) {
      if (!title.id) title.id = 'nv-title-' + (++uid);
      panel.setAttribute('aria-labelledby',title.id);
    }
    el.blocked = [];
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      Array.from(node.parentElement.children).forEach(other => {
        if (other !== node && !other.inert && !other.matches('script,style,template,.nv-toasts,.nv-overlay:not(.is-open)')) {
          other.inert = true; el.blocked.push(other);
        }
      });
    }
    el.inert = false;
    el.style.zIndex = 'calc(var(--nv-z-overlay) + ' + openStack.length + ')';
    el.classList.add('is-open'); openStack.push(el); Nova.init(el);
    var first = $('[autofocus],[data-r="0"],input:not([disabled]):not([type=hidden]),.nv-select-trigger:not(:disabled),textarea', panel);
    (first?.__nvTrigger || first || focusables(panel)[0] || panel).focus({preventScroll:true});
    emit(el,'nv:open');
  }
  function close(sel, result) {
    var el = typeof sel === 'string' ? $(sel) : (sel || topLayer());
    if (!el || el !== topLayer()) return;
    if (!el.dispatchEvent(new CustomEvent('nv:beforeclose',{cancelable:true,detail:{result:result}}))) return;
    selectClose(true);
    openStack.pop(); el.classList.remove('is-open'); el.inert = true;
    el.blocked.forEach(x => { x.inert = false; }); el.blocked = [];
    if (el.returnFocus?.isConnected) el.returnFocus.focus({preventScroll:true});
    emit(el,'nv:close',{result:result});
  }

  /* ---------------- Toast ---------------- */
  var TOAST_ICON = { success: 'check', warning: 'alert', danger: 'x', info: 'info' };
  function toast(opt) {
    if (typeof opt === 'string') { var p = opt.split('|'); opt = { title: p[0], desc: p[1], type: p[2] }; }
    var type = opt.type || 'success', dur = opt.duration || 3200;
    var box = $('.nv-toasts');
    if (!box) { box = document.createElement('div'); box.className = 'nv-toasts'; box.setAttribute('role','status'); document.body.appendChild(box); }
    var el = document.createElement('div');
    el.className = 'nv-toast is-' + type;
    el.style.setProperty('--dur', dur + 'ms');
    el.innerHTML = '<span class="nv-toast-ic">' + icon(TOAST_ICON[type] || 'check', 2.6) + '</span><div><b>' + safe(opt.title || '') + '</b><small>' + safe(opt.desc || '') + '</small></div><i></i>';
    box.appendChild(el);
    // 弹窗内连续操作只保留最新提示，避免消息堆叠遮住标题。
    var limit = topLayer() ? 1 : 3;
    while (box.children.length > limit) box.firstElementChild.remove();
    var timer = setTimeout(kill, dur);
    el.addEventListener('click', function () { clearTimeout(timer); kill(); });
    function kill() { el.classList.add('is-out'); setTimeout(function () { el.remove(); }, 420); }
    return el;
  }

  /* ---------------- 确认框 ---------------- */
  function confirm(opt) {
    if (typeof opt === 'string') { var p = opt.split('|'); opt = { title: p[0], desc: p[1], type: p[2] }; }
    var type = opt.type || 'warning';
    var col = { warning: 'var(--nv-warning)', danger: 'var(--nv-danger)', info: 'var(--nv-info)', success: 'var(--nv-success)' }[type];
    var ov = document.createElement('div');
    ov.className = 'nv-overlay';
    ov.innerHTML = '<div class="nv-modal nv-modal-sm" role="alertdialog" aria-modal="true"><div class="nv-modal-body"><div class="nv-confirm"><div class="nv-confirm-ic" style="--c:' + col + '">' + icon(type === 'danger' ? 'trash' : type === 'info' ? 'info' : 'alert', 2.2) + '</div><h3>' + safe(opt.title || '确认操作？') + '</h3><p>' + safe(opt.desc || '') + '</p></div></div>' +
      '<div class="nv-modal-foot" style="justify-content:center"><button class="nv-btn" data-r="0">' + safe(opt.cancelText || '取消') + '</button><button class="nv-btn ' + (type === 'danger' ? 'nv-btn-danger' : 'nv-btn-primary') + '" data-r="1">' + safe(opt.okText || '确定') + '</button></div></div>';
    document.body.appendChild(ov);
    return new Promise(function (resolve) {
      ov.addEventListener('nv:close', function (e) {
        resolve(e.detail.result === true);
        ov.remove();
      }, {once:true});
      ov.addEventListener('click', function (e) {
        var b = e.target.closest('[data-r]');
        if (b || e.target === ov) close(ov, !!b && b.dataset.r === '1');
      });
      open(ov);
    });
  }

  /* ---------------- 上传 ---------------- */
  function uploadInit(up) {
    var input = $('input[type=file]', up), list = up.nextElementSibling && up.nextElementSibling.classList.contains('nv-upload-list') ? up.nextElementSibling : null;
    ['dragenter', 'dragover'].forEach(function (t) { up.addEventListener(t, function (e) { e.preventDefault(); up.classList.add('is-drag'); }); });
    ['dragleave', 'drop'].forEach(function (t) { up.addEventListener(t, function () { up.classList.remove('is-drag'); }); });
    up.addEventListener('drop', function (e) { e.preventDefault(); add(e.dataTransfer.files); });
    if (input) input.addEventListener('change', function () { add(input.files); input.value = ''; });
    function add(files) {
      if (input && input.dataset.nvLimit) {
        const accept=input.accept.toLowerCase().split(',');
        files=Array.from(files).filter(f=>{
          if(f.size<=+input.dataset.nvLimit && accept.some(ext=>f.name.toLowerCase().endsWith(ext))) return true;
          toast({title:'文件类型或大小不符合要求',desc:f.name,type:'warning'});return false;
        });
      }
      if(!files.length)return;
      emit(up, 'nv:files', { files: files });
      if (!list) return;
      Array.prototype.forEach.call(files, function (f) {
        var ext = (f.name.split('.').pop() || '').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0, 4);
        var row = document.createElement('div');
        row.className = 'nv-attach';
        row.innerHTML = '<div class="nv-file"><span class="nv-fext" data-ext="' + ext + '">' + ext + '</span><div class="nv-file-meta"><b>' + f.name.replace(/</g, '&lt;') + '</b><small>' + (f.size / 1024).toFixed(0) + ' KB · 上传中</small><div class="nv-progress nv-progress-sm is-running" style="--p:100%"><i></i></div></div><button class="nv-btn nv-btn-text nv-btn-sm" aria-label="移除附件" data-nv-remove>' + icon('x', 2) + '</button></div>';
        list.appendChild(row);
        requestAnimationFrame(function () { requestAnimationFrame(function () { $('.nv-progress', row).classList.add('is-in'); }); });
        setTimeout(function () { $('.nv-progress',row).classList.remove('is-running'); $('small', row).textContent = (f.size / 1024).toFixed(0) + ' KB · 模拟上传完成'; }, 1400);
      });
    }
    if (list) list.addEventListener('click', function (e) { var r = e.target.closest('[data-nv-remove]'); if (r) { var a = r.closest('.nv-attach'); a.classList.add('nv-alert', 'is-closing'); setTimeout(function () { a.remove(); }, 400); } });
  }

  /* ---------------- 下拉选择 ---------------- */
  var selOpen = null;

  /* 日期、时间与教学周共用浮层。进入浏览器顶层，避免被滚动容器或 3D 卡片截断。 */
  function picker(trigger, title, draw) {
    const panel = document.createElement('div');
    panel.className = 'nv-picker';
    panel.id = 'nv-picker-' + (++uid);
    panel.setAttribute('popover','auto');
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label',title);
    trigger.after(panel);
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls',panel.id);
    trigger.setAttribute('aria-expanded','false');
    trigger.setAttribute('popovertarget',panel.id);
    function place(e) {
      if (e?.target instanceof Node && panel.contains(e.target)) return;
      const r=trigger.getBoundingClientRect(), w=panel.offsetWidth, h=panel.offsetHeight;
      const up = r.bottom+8+h > innerHeight-8 && r.top > innerHeight-r.bottom;
      panel.style.left = Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
      panel.style.top = Math.max(8,Math.min(up?r.top-h-8:r.bottom+8,innerHeight-h-8))+'px';
      panel.classList.toggle('is-above',up);
    }
    function dismiss() {
      panel.hidePopover();
      trigger.focus({preventScroll:true});
    }
    panel.addEventListener('beforetoggle', e=>{
      const open=e.newState==='open';
      trigger.setAttribute('aria-expanded',String(open));
      if (open) {
        draw(panel,dismiss);
        requestAnimationFrame(()=>{ if(panel.matches(':popover-open')) place(); });
        document.addEventListener('scroll',place,true);
        global.addEventListener('resize',place);
      } else {
        document.removeEventListener('scroll',place,true);
        global.removeEventListener('resize',place);
      }
    });
    panel.addEventListener('toggle',()=>{
      if (!panel.matches(':popover-open')) return;
      place();
      $$('[data-scroll]',panel).forEach(col=>{
        const active=$('[aria-pressed=true]',col);
        if(active) col.scrollTop=active.offsetTop-(col.clientHeight-active.offsetHeight)/2;
      });
      $('[data-start-focus]',panel)?.focus({preventScroll:true});
    });
    panel.addEventListener('keydown',e=>{
      if(e.key==='Escape'){ e.preventDefault();dismiss(); }
      if(e.key==='Tab'){
        const list=$$('button,input,summary',panel).filter(el=>el.tabIndex>=0&&!el.disabled&&el.getClientRects().length);
        if(e.target===list[e.shiftKey?0:list.length-1]){
          e.preventDefault();list[e.shiftKey?list.length-1:0].focus();
        }
      }
    });
    return panel;
  }

  const two=n=>String(n).padStart(2,'0');
  const dateKey=d=>[d.getFullYear(),two(d.getMonth()+1),two(d.getDate())].join('-');
  function dateInit(input) {
    const hasDate=input.type!=='time', hasTime=input.type!=='date';
    const wrap=document.createElement('div'), trigger=document.createElement('button');
    const label=input.labels?.[0], title=label?.textContent || input.getAttribute('aria-label') || (hasDate?'日期':'时间');
    const placeholder=input.placeholder || (hasDate?(hasTime?'选择日期和时间':'选择日期'):'选择时间');
    wrap.className='nv-date';
    trigger.type='button';trigger.className='nv-input nv-date-trigger';
    trigger.innerHTML=icon(hasDate?'calendar':'clock')+'<span></span>'+icon('chevronDown');
    input.before(wrap);wrap.append(input,trigger);
    input.tabIndex=-1; input.__nvTrigger=trigger;
    input.setAttribute('aria-hidden','true');
    if(label) label.htmlFor=trigger.id='nv-date-'+(++uid);
    function sync(){
      const text=input.value.replace('T',' ') || placeholder;
      trigger.querySelector('span').textContent=text;
      trigger.classList.toggle('is-empty',!input.value);
      trigger.setAttribute('aria-label',title+'，'+text);
      trigger.setAttribute('aria-required',String(input.required));
      trigger.disabled=input.disabled || input.readOnly;
    }
    input.__nvSync=sync;
    input.addEventListener('input',sync);
    input.addEventListener('change',sync);
    input.form?.addEventListener('reset',()=>queueMicrotask(sync));
    new MutationObserver(sync).observe(input,{attributes:true,attributeFilter:['disabled','readonly','value','required']});
    sync();
    picker(trigger,title,(panel,dismiss)=>{
      const now=new Date(), today=dateKey(now);
      const peer=input.__nvPeer?.value.slice(0,10);
      const initial=input.value || input.min || '';
      let day=hasDate && initial ? initial.slice(0,10) : today;
      let [hour,minute]=(hasTime && initial ? initial.slice(-5) : '08:00').split(':').map(Number);
      let cursor=new Date(day+'T12:00:00'), months=false;
      const clock=()=>two(hour)+':'+two(minute);
      const value=()=>hasDate ? day+(hasTime?'T'+clock():'') : clock();
      const btn=(op,text,attrs='')=>`<button type="button" data-op="${op}" ${attrs}>${text}</button>`;
      panel.classList.toggle('has-time',hasTime);
      panel.innerHTML=`<div class="nv-pick-body">${hasDate?'<div class="nv-calendar"></div>':''}
        ${hasTime?`<div class="nv-clock"><strong>${icon('clock')}<span></span></strong><div class="nv-clock-cols">${[24,60].map((n,k)=>`<div data-scroll="${k}" role="group" aria-label="${k?'分钟':'小时'}">${Array.from({length:n},(_,i)=>btn(k?'minute':'hour',two(i),`data-n="${i}" aria-label="${i}${k?'分':'时'}"`)).join('')}</div>`).join('')}</div></div>`:''}</div>
        <div class="nv-pick-foot">${btn('clear','清空')}${btn('now',hasTime?'现在':'今天')}<span></span>${btn('cancel','取消')}${btn('ok','确定','class="nv-btn nv-btn-primary nv-btn-sm"')}</div>`;
      function calendar(){
        if(!hasDate)return;
        const y=cursor.getFullYear(), m=cursor.getMonth();
        const begin=new Date(y,m,1), offset=(begin.getDay()+6)%7;
        const head=`<div class="nv-cal-head">${btn('back',icon('chevronLeft'),months?'aria-label="上一年"':'aria-label="上个月"')}${btn('title',y+' 年'+(months?'':' '+(m+1)+' 月')+icon('chevronDown'))}${btn('forward',icon('chevronRight'),months?'aria-label="下一年"':'aria-label="下个月"')}</div>`;
        const days=Array.from({length:42},(_,i)=>{
          const d=new Date(y,m,i+1-offset), key=dateKey(d);
          const active=key===day, start=active || (d.getDate()===1 && d.getMonth()===m && day.slice(0,7)!==key.slice(0,7));
          const cls=[d.getMonth()===m?'':'is-out',key===peer?'is-endpoint':'',
            peer && ((peer<key && key<day) || (day<key && key<peer))?'is-between':''].join(' ');
          return btn('day',d.getDate(),`data-day="${key}" aria-label="${key}" aria-pressed="${active}" class="${cls}" ${key===today?'aria-current="date"':''} ${start?'data-start-focus':'tabindex="-1"'}`);
        });
        $('.nv-calendar',panel).innerHTML=head+(months?
          `<div class="nv-month-grid">${Array.from({length:12},(_,i)=>btn('month',(i+1)+' 月',`data-n="${i}" aria-pressed="${i===m}"`)).join('')}</div>`:
          `<div class="nv-day-grid">${[...'一二三四五六日'].map(w=>'<small>'+w+'</small>').join('')}${days.join('')}</div>`);
      }
      function clockSync(scroll=false){
        if(!hasTime)return;
        $('.nv-clock strong span',panel).textContent=clock();
        $$('[data-scroll]',panel).forEach((col,i)=>{
          const active=col.children[i?minute:hour];
          Array.from(col.children).forEach(b=>{
            b.setAttribute('aria-pressed',String(b===active));b.tabIndex=b===active?0:-1;
          });
          if(!hasDate && !i) active.dataset.startFocus='';
          if(scroll) col.scrollTop=active.offsetTop-(col.clientHeight-active.offsetHeight)/2;
        });
      }
      function commit(next){
        input.value=next;
        dismiss();
        input.dispatchEvent(new Event('input',{bubbles:true}));
        input.dispatchEvent(new Event('change',{bubbles:true}));
      }
      calendar();clockSync();
      panel.onclick=e=>{
        const b=e.target.closest('button');if(!b)return;
        const op=b.dataset.op, n=Number(b.dataset.n);
        if(op==='clear')return commit('');
        if(op==='cancel')return dismiss();
        if(op==='ok')return commit(value());
        if(op==='hour'||op==='minute'){
          if(op==='hour')hour=n;else minute=n;
          clockSync(true);return;
        }
        if(op==='now'){day=today;cursor=now;months=false;hour=now.getHours();minute=now.getMinutes();clockSync(true);}
        if(op==='title')months=!months;
        if(op==='month'){cursor=new Date(cursor.getFullYear(),n,1);months=false;}
        if(op==='back'||op==='forward') cursor=new Date(cursor.getFullYear(),cursor.getMonth()+(op==='back'?-1:1)*(months?12:1),1);
        if(op==='day'){day=b.dataset.day;cursor=new Date(day+'T12:00:00');}
        calendar();
        if(hasDate) (panel.querySelector('[data-op="'+op+'"]:not([data-day],[data-n])') || panel.querySelector('[data-start-focus]'))?.focus({preventScroll:true});
      };
      panel.onkeydown=e=>{
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
        if(!step)return;
        const b=e.target;
        if(b.dataset.day){
          e.preventDefault();
          cursor=new Date(b.dataset.day+'T12:00:00');cursor.setDate(cursor.getDate()+step);
          day=dateKey(cursor);calendar();$('[data-start-focus]',panel).focus({preventScroll:true});
        }else if(b.closest('[data-scroll]')){
          e.preventDefault();
          const list=b.parentElement.children, next=list[(+b.dataset.n+Math.sign(step)+list.length)%list.length];
          next.click();next.focus({preventScroll:true});
        }
      };
    });
  }

  function selectInit(sel) {
    var wrap = document.createElement('span'), tg = document.createElement('button');
    wrap.className = 'nv-select';
    tg.type = 'button'; tg.className = 'nv-input nv-select-trigger';
    tg.setAttribute('aria-haspopup', 'listbox'); tg.setAttribute('role','combobox'); tg.setAttribute('aria-expanded', 'false');
    if (sel.getAttribute('style')) { wrap.setAttribute('style', sel.getAttribute('style')); sel.removeAttribute('style'); tg.style.height = wrap.style.height || ''; wrap.style.height = ''; }
    var tool = sel.dataset.nvTool;
    if (tool) tg.classList.add('nv-tool');
    tg.innerHTML = '<span></span>' + icon(tool || 'chevronDown', 2.2);
    sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); wrap.appendChild(tg);
    sel.tabIndex = -1; sel.__nvWrap = wrap; wrap.__nvSel = sel;
    var label = sel.id && document.querySelector('label[for="' + sel.id + '"]'); if (label) label.addEventListener('click', function (e) { e.preventDefault(); tg.focus(); });
    function sync() {
      var o = sel.options[sel.selectedIndex], t = $('span', tg);
      t.textContent = o ? o.textContent : (sel.getAttribute('placeholder') || '请选择');
      tg.setAttribute('aria-label', (label ? label.textContent : sel.getAttribute('aria-label') || '选择') + '，' + t.textContent);
      if (tool) tg.dataset.nvTip = tg.getAttribute('aria-label');
      tg.setAttribute('aria-required',String(sel.required));
      t.classList.toggle('is-placeholder', !o || o.value === '' && !!sel.getAttribute('placeholder'));
      wrap.classList.toggle('is-disabled', sel.disabled); tg.disabled = sel.disabled;
    }
    sel.addEventListener('change', sync); sel.__nvSync = sync; sync();
    tg.addEventListener('click', function () { selOpen && selOpen.wrap === wrap ? selectClose() : selectOpen(wrap); });
    tg.addEventListener('keydown', function (e) {
      if (!selOpen || selOpen.wrap !== wrap) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) > -1) { e.preventDefault(); selectOpen(wrap); } return; }
      var items = $$('.nv-menu-item:not([disabled])', selOpen.menu), i = items.indexOf($('.is-focus', selOpen.menu));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); selectFocus(items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (items[i]) items[i].click(); }
      else if (e.key === 'Tab') selectClose(true);
    });
  }
  function selectFocus(it,scroll=true) {
    if (!it || !selOpen) return;
    $$('.is-focus', selOpen.menu).forEach(function (x) { x.classList.remove('is-focus'); });
    it.classList.add('is-focus');
    $('.nv-select-trigger',selOpen.wrap).setAttribute('aria-activedescendant',it.id);
    if(scroll)it.scrollIntoView({ block: 'nearest' });
  }
  function selectPlace() {
    if (!selOpen) return;
    var r = selOpen.wrap.getBoundingClientRect(), m = selOpen.menu, vh = global.innerHeight;
    m.style.minWidth = r.width + 'px';
    var h = Math.min(m.scrollHeight, 280), up = r.bottom + 8 + h > vh - 8 && r.top - 8 - h > 8;
    m.classList.toggle('is-up', up);
    m.style.left = Math.max(8, Math.min(r.left, global.innerWidth - m.offsetWidth - 8)) + 'px';
    m.style.top = (up ? r.top - 8 - h : r.bottom + 6) + 'px';
  }
  function selectOpen(wrap) {
    selectClose(true);
    var sel = wrap.__nvSel; if (sel.disabled) return;
    var m = document.createElement('div'), html = '', n = 0;
    m.className = 'nv-menu nv-select-menu'; m.setAttribute('role', 'listbox');
    Array.prototype.forEach.call(sel.children, function (c) {
      var opts = c.tagName === 'OPTGROUP' ? (html += '<div class="nv-select-group" style="--i:' + (n++) + '">' + safe(c.label) + '</div>', c.children) : [c];
      Array.prototype.forEach.call(opts, function (o) {
        html += '<button type="button" role="option" class="nv-menu-item' + (o.selected ? ' is-active is-focus' : '') + '" data-i="' + o.index + '"' + (o.disabled ? ' disabled' : '') + ' style="--i:' + (n++) + '"><span>' + o.textContent.replace(/</g, '&lt;') + '</span>' + icon('check', 2.4).replace('<svg', '<svg class="nv-select-tick"') + '</button>';
      });
    });
    m.innerHTML = html; m.id = 'nv-list-' + (++uid);
    var trigger = $('.nv-select-trigger',wrap);
    trigger.setAttribute('aria-controls',m.id);
    $$('[role=option]',m).forEach(function (op,i) {
      op.id = m.id + '-' + i; op.tabIndex = -1;
      op.setAttribute('aria-selected',String(op.classList.contains('is-active')));
      if (op.classList.contains('is-active')) trigger.setAttribute('aria-activedescendant',op.id);
    });
    document.body.appendChild(m);
    selOpen = { wrap: wrap, menu: m };
    wrap.classList.add('is-open'); $('.nv-select-trigger', wrap).setAttribute('aria-expanded', 'true');
    selectPlace();
    var cur = $('.is-active', m); if (cur) m.scrollTop = cur.offsetTop - m.clientHeight / 2 + cur.offsetHeight / 2;
    requestAnimationFrame(function () { m.classList.add('is-open'); });
    m.addEventListener('pointermove', function (e) {
      const it=e.target.closest('.nv-menu-item');
      if(it&&!it.disabled&&!it.classList.contains('is-focus'))selectFocus(it,false);
    });
    m.addEventListener('click', function (e) {
      var it = e.target.closest('.nv-menu-item'); if (!it) return;
      var idx = +it.getAttribute('data-i');
      if (sel.selectedIndex !== idx) { sel.selectedIndex = idx; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      selectClose(); $('.nv-select-trigger', wrap).focus();
    });
  }
  function selectClose(instant) {
    if (!selOpen) return;
    var s = selOpen; selOpen = null;
    s.wrap.classList.remove('is-open'); $('.nv-select-trigger', s.wrap).setAttribute('aria-expanded', 'false');
    var trigger = $('.nv-select-trigger',s.wrap);
    trigger.removeAttribute('aria-controls'); trigger.removeAttribute('aria-activedescendant');
    s.menu.inert = true;
    s.menu.classList.remove('is-open'); s.menu.style.pointerEvents = 'none';
    setTimeout(function () { s.menu.remove(); }, instant ? 0 : 320);
  }

  // 分页只处理显式标记的页码与方向按钮。初始化及外部刷新不反发请求。
  function pager(el, opts) {
    if (typeof el === 'string') el = $(el);
    var pick = $('select', el), total = $('.nv-pager-total b',el);
    if (!pick || !total) return;
    var state = el.nvPage || (el.nvPage = {page:1,total:Number(total.textContent),size:parseInt(pick.value,10)});
    Object.assign(state,opts || {});
    var last = Math.max(1,Math.ceil(state.total/state.size));
    state.page = Math.min(last,Math.max(1,state.page));
    total.textContent = state.total;
    var index = Array.from(pick.options).findIndex(function (o) {return parseInt(o.value,10) === state.size;});
    if (index >= 0) pick.selectedIndex = index;
    if (pick.__nvSync) pick.__nvSync();
    var strip = $('.nv-page-strip', el);
    if (strip && strip.dataset.state === state.page+'/'+last) return Object.assign({},state);
    if (!strip) {
      el.setAttribute('role','navigation'); el.setAttribute('aria-label','分页');
      pick.setAttribute('aria-label','每页条数');
      $$(':scope > button,:scope > span:not(.nv-pager-total,.nv-select)',el).forEach(function (b) { b.remove(); });
      strip = document.createElement('div'); strip.className = 'nv-page-strip';
      $('.nv-pager-total',el).after(strip);
      strip.addEventListener('click',function (e) {
        var b = e.target.closest('button');
        if (!b || b.disabled) return;
        var prev = state.page;
        pager(el,{page:b.dataset.step ? prev + Number(b.dataset.step) : Number(b.dataset.page)});
        var next = b.dataset.step && $('button[data-step="' + b.dataset.step + '"]:enabled',strip);
        (next || $('[aria-current]',strip)).focus({preventScroll:true});
        if (prev !== state.page) emit(el,'nv:page',Object.assign({},state));
      });
      pick.addEventListener('change',function () {
        pager(el,{page:1,size:parseInt(pick.value,10)});
        emit(el,'nv:size',Object.assign({},state));
      });
    }
    strip.dataset.state=state.page+'/'+last;
    var html = '<button type="button" data-step="-1" aria-label="上一页" '+(state.page<=1?'disabled':'')+'>'+icon('chevronLeft')+'</button>';
    var start = Math.max(1,Math.min(state.page-2,last-4)), end = Math.min(last,start+4);
    var nums = Array.from(new Set([1,...Array.from({length:end-start+1},function (_,i) {return start+i;}),last]));
    nums.forEach(function (n,i) {
      if (i && nums[i-1]+1<n) html += '<span>…</span>';
      html += '<button type="button" data-page="'+n+'" '+(state.page===n?'class="is-active" aria-current="page"':'')+'>'+n+'</button>';
    });
    strip.innerHTML = html + '<button type="button" data-step="1" aria-label="下一页" '+(state.page>=last?'disabled':'')+'>'+icon('chevronRight')+'</button>';
    return Object.assign({},state);
  }

  function validateField(input) {
    var field = input.closest('.nv-field'), msg = $('.nv-error-msg',field);
    var error = input.disabled ? '' : input.required && !input.value.trim() ? '请填写' + ($('.nv-label',field)?.textContent || '必填项')
      : input.validity.valid ? '' : input.dataset.error || input.validationMessage;
    if (!msg && error) {
      msg = document.createElement('span'); msg.className = 'nv-error-msg'; msg.setAttribute('role','alert'); field.append(msg);
    }
    if (msg) {
      if (!msg.id) msg.id = 'nv-error-' + (++uid);
      msg.textContent = error;
    }
    field.classList.toggle('is-error',!!error);
    var help = $('.nv-help',field);
    if (help && !help.id) help.id = 'nv-help-' + (++uid);
    [input,input.__nvTrigger,input.__nvWrap && $('.nv-select-trigger',input.__nvWrap)].filter(Boolean).forEach(function (node) {
      node.setAttribute('aria-invalid',String(!!error));
      if (error || help) node.setAttribute('aria-describedby',error ? msg.id : help.id);
      else node.removeAttribute('aria-describedby');
    });
    return !error;
  }
  function validate(root) {
    var first = $$('input,textarea,select',root).filter(function (x) { return x.__nv_field && !validateField(x); })[0];
    if (first) (first.__nvTrigger || (first.__nvWrap ? $('.nv-select-trigger',first.__nvWrap) : first)).focus();
    return !first;
  }
  function fieldInit(field) {
    var label = $('label.nv-label',field), input = $('input,select,textarea',field);
    if (!label || !input || !once(input,'field')) return;
    if (!input.id) input.id = 'nv-field-' + (++uid);
    label.htmlFor = input.id;
    if (label.classList.contains('is-required')) input.required = true;
    if (field.classList.contains('is-error') || $('.nv-help',field)) validateField(input);
    input.addEventListener('blur',function () {validateField(input);});
    input.addEventListener('change',function () {validateField(input);});
    input.addEventListener('input',function () { if (field.classList.contains('is-error')) validateField(input); });
  }
  function filterInit(fl) {
    var toggle = $('.nv-filter-toggle',fl);
    var inputs = $$('input,select,textarea',fl);
    var initial = inputs.map(function (x) {return x.value;});
    function update() {
      if (!toggle) return;
      var collapsed = fl.classList.contains('is-collapsed');
      var count = inputs.filter(function (x,i) {return x.closest('.nv-field:nth-child(n+4)') && x.value !== initial[i];}).length;
      toggle.setAttribute('aria-expanded',String(!collapsed));
      $('span',toggle).textContent = collapsed ? '展开'+(count?' ('+count+')':'') : '收起';
    }
    fl.addEventListener('input',update);
    fl.addEventListener('change',update);
    fl.addEventListener('click',function (e) {
      if (e.target.closest('.nv-filter-toggle')) {
        fl.classList.toggle('is-collapsed');
        update();
        return;
      }
      var reset = e.target.closest('[data-nv-reset]');
      if (reset) {
        inputs.forEach(function (x,i) { x.value = initial[i]; if (x.__nvSync) x.__nvSync(); });
        update();
      }
      if (reset || e.target.closest('[data-nv-query]')) emit(fl,'nv:query',{reset:!!reset,values:inputs.map(function (x) {return x.value;})});
    });
    update();
  }

  /* ---------------- 初始化 ---------------- */
  function init(root) {
    root = root || document;
    $$('.nv-field',root).forEach(fieldInit);
    if ('showPopover' in HTMLElement.prototype) {
      $$('input.nv-input:is([type=date],[type=time],[type=datetime-local]):not([data-native])',root).forEach(function(el) {
        if(once(el,'picker')) dateInit(el); else el.__nvSync();
      });
    }
    $$('.nv-upload input',root).forEach(input=>{
      const box=input.closest('.nv-upload');
      if(!once(box,'keys'))return;
      box.tabIndex=0; box.setAttribute('role','button');
      box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click();}});
    });
    $$('.nv-filter',root).forEach(function (el) { if (once(el,'filter')) filterInit(el); });
    $$('.nv-pager',root).forEach(function (el) { if (!el.nvPage) pager(el); });
    $$('button[data-nv-close]:not([aria-label]),button[data-nv-tip]:not([aria-label])',root).forEach(function (b) {
      if (!b.textContent.trim() || b.dataset.nvTip) b.setAttribute('aria-label',b.dataset.nvTip || '关闭');
    });
    $$('[data-nv-icon]', root).forEach(function (el) {
      var tmp = document.createElement('div'), cls = el.getAttribute('class');
      tmp.innerHTML = icon(el.getAttribute('data-nv-icon'), el.getAttribute('data-sw'));
      var svg = tmp.firstChild; if (!svg) return;
      if (cls) svg.setAttribute('class', cls);
      el.parentNode.replaceChild(svg, el);
    });
    $$('[data-nv-cube]', root).forEach(function (el) { if (once(el, 'cube')) cube(el); });
    $$('[data-nv-stack]', root).forEach(function (el) { if (once(el, 'stack')) stack(el); });
    $$('[data-nv-spark]', root).forEach(function (el) { if (once(el, 'spark')) spark(el); });
    $$('[data-nv-ring]', root).forEach(function (el) { if (once(el, 'ring')) { ringBuild(el); watch(el); } });
    $$('.nv-flow', root).forEach(function (el) { if (once(el, 'flow')) { flowBuild(el); watch(el); } });
    $$('.nv-tilt', root).forEach(function (el) { if (once(el, 'tilt') && !$('.nv-glare', el)) el.insertAdjacentHTML('beforeend', '<span class="nv-glare"></span>'); });
    $$('.nv-reveal, .nv-progress, .nv-table.is-animated', root).forEach(function (el) { if (once(el, 'watch')) watch(el); });
    $$('[data-nv-count]', root).forEach(function (el) { if (!el.closest('.nv-ring') && once(el, 'watch')) watch(el); });
    $$('.nv-nav', root).forEach(function (el) { if (once(el, 'nav')) navInit(el); });
    $$('.nv-tabs', root).forEach(function (el) { if (once(el, 'tabs')) tabsInit(el); else tabsMove(el); });
    $$('.nv-seg', root).forEach(function (el) { if (once(el, 'seg')) segInit(el); else segMove(el); });
    $$('.nv-tree',root).forEach(el=>{if(once(el,'tree'))treeInit(el);});
    $$('.nv-table', root).forEach(function (el) { if (once(el, 'table')) tableInit(el); });
    $$('.nv-upload', root).forEach(function (el) { if (once(el, 'upload')) uploadInit(el); });
    $$('select.nv-input:not([multiple]):not([data-native])', root).forEach(function (el) { if (once(el, 'select')) selectInit(el); else if (el.__nvSync) el.__nvSync(); });
    $$('.nv-range', root).forEach(function (el) {
      var set = function () { var mn = +el.min || 0, mx = +el.max || 100; el.style.setProperty('--p', ((el.value - mn) / (mx - mn) * 100) + '%'); var o = el.getAttribute('data-output'); if (o && $(o)) $(o).textContent = el.value; };
      if (once(el, 'range')) el.addEventListener('input', set);
      set();
    });
  }

  /* ---------------- 全局委托事件 ---------------- */
  function bindGlobal() {
    function positionTip(e) {
      const el=e.target.closest?.('[data-nv-tip]');
      if(!el) return;
      const rect=el.getBoundingClientRect();
      el.classList.toggle('nv-tip-below',rect.top < 56 || rect.top < (el.closest('.nv-content')?.getBoundingClientRect().top || 0)+46);
      const half=Math.ceil(parseFloat(getComputedStyle(el,'::after').width)/2)+20;
      const mid=rect.left+rect.width/2;
      el.style.setProperty('--nv-tip-shift', (Math.max(half,Math.min(innerWidth-half,mid))-mid)+'px');
    }
    document.addEventListener('pointerover',positionTip);
    document.addEventListener('focusin',positionTip);
    document.addEventListener('pointermove', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var spot = t.closest('.nv-spot');
      if (spot && mode === 'enhanced') { var r = spot.getBoundingClientRect(); spot.style.setProperty('--nv-mx', (e.clientX - r.left) + 'px'); spot.style.setProperty('--nv-my', (e.clientY - r.top) + 'px'); }
      if (mode !== 'enhanced') return;
      var tilt = t.closest('.nv-tilt');
      if (tilt) {
        var b = tilt.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height, k = +(tilt.getAttribute('data-tilt') || 1);
        tilt.classList.add('is-tilting');
        tilt.style.transform = 'perspective(900px) rotateX(' + ((.5 - py) * 14 * k) + 'deg) rotateY(' + ((px - .5) * 16 * k) + 'deg) translateZ(8px)';
        tilt.style.setProperty('--nv-gx', px * 100 + '%'); tilt.style.setProperty('--nv-gy', py * 100 + '%');
      }
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var t = e.target.closest && e.target.closest('.nv-tilt');
      if (t && !t.contains(e.relatedTarget)) { t.classList.remove('is-tilting'); t.style.transform = ''; }
    });

    document.addEventListener('pointerdown', function (e) {
      if (!motion || !e.target.closest) return;
      var b = e.target.closest('.nv-btn, .nv-tile, .nv-icon-btn, [data-nv-ripple]');
      if (!b || b.hasAttribute('disabled')) return;
      var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
      sp.className = 'nv-ripple';
      sp.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
      if (!b.hasAttribute('data-nv-tip')) b.style.overflow = 'hidden';
      b.appendChild(sp); setTimeout(function () { sp.remove(); }, 700);
    });

    document.addEventListener('click', function (e) {
      var t = e.target; if (!t.closest) return;
      var o = t.closest('[data-nv-open]'); if (o) { e.preventDefault(); open(o.getAttribute('data-nv-open')); }
      var c = t.closest('[data-nv-close]'); if (c) close(c.closest('.nv-overlay'));
      if (t.classList.contains('nv-overlay') && !t.hasAttribute('data-static') && openStack.indexOf(t) > -1 && !t.querySelector('[role=alertdialog]')) close(t);
      var ts = t.closest('[data-nv-toast]'); if (ts) toast(ts.getAttribute('data-nv-toast'));
      var ax = t.closest('.nv-alert-x'); if (ax) { var al = ax.closest('.nv-alert'); al.style.maxHeight = al.offsetHeight + 'px'; al.classList.add('is-closing'); setTimeout(function () { al.remove(); }, 420); }
      var st = t.closest('.nv-stepper button');
      if (st) { var inp = $('input', st.parentNode), step = +(st.getAttribute('data-step') || 1), v = (+inp.value || 0) + step; if (inp.min !== '' && v < +inp.min) v = +inp.min; if (inp.max !== '' && v > +inp.max) v = +inp.max; inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true })); }
      var tagx = t.closest('.nv-tag-x'); if (tagx) { var tg = tagx.closest('.nv-tag'); motion && tg.animate ? tg.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 250 }).onfinish = function () { tg.remove(); } : tg.remove(); }

      if (selOpen && !selOpen.wrap.contains(t) && !selOpen.menu.contains(t)) selectClose();
      var dt = t.closest('[data-nv-dropdown-toggle]');
      $$('.nv-dropdown.is-open').forEach(function (d) { if (!dt || !d.contains(dt)) d.classList.remove('is-open'); });
      if (dt) dt.closest('.nv-dropdown').classList.toggle('is-open');
      var mi = t.closest('.nv-menu-item'); if (mi) { var dd = mi.closest('.nv-dropdown'); if (dd) dd.classList.remove('is-open'); }

    });

    document.addEventListener('keydown', function (e) {
      var layer = topLayer();
      if (e.defaultPrevented) return;
      if (e.key === 'Escape' && $('.nv-picker[popover]') && 'showPopover' in HTMLElement.prototype && $('.nv-picker:popover-open')) return;
      if (e.key === 'Escape') {
        if (selOpen) { e.preventDefault(); selectClose(true); return; }
        var dropdown = $('.nv-dropdown.is-open',layer || document);
        if (dropdown) { dropdown.classList.remove('is-open'); $('[data-nv-dropdown-toggle]',dropdown).focus(); return; }
        if (layer) { e.preventDefault(); close(); }
        return;
      }
      if (layer && e.key === 'Tab') {
        var list = focusables(layer), at = list.indexOf(document.activeElement);
        if (at < 0 || (e.shiftKey ? at === 0 : at === list.length-1)) {
          e.preventDefault();
          (list[e.shiftKey ? list.length-1 : 0] || $('[role=dialog],[role=alertdialog]',layer))?.focus();
        }
      }
      if (!layer && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        var q = $('[data-nv-hotkey="k"]');
        if (q) { e.preventDefault(); q.dispatchEvent(new Event('nv:search')); q.focus(); }
      }
    });

    document.addEventListener('scroll', function (e) {
      var c = e.target; if (!c.classList || !c.classList.contains('nv-content')) return;
      var tb = c.parentNode.querySelector('.nv-topbar'); if (tb) tb.classList.toggle('is-scrolled', c.scrollTop > 8);
    }, true);

    document.addEventListener('scroll', function (e) { if (selOpen && !selOpen.menu.contains(e.target)) selectPlace(); }, true);
    global.addEventListener('resize', function () { selectClose(true); });
    global.addEventListener('resize', function () { $$('.nv-tabs').forEach(tabsMove); $$('.nv-seg').forEach(segMove); $$('.nv-nav').forEach(navMove); });
  }

  function setMotion(on) {
    if (global.matchMedia?.('(prefers-reduced-motion: reduce)').matches) on=false;
    var previous = mode;
    mode = on === 'enhanced' ? 'enhanced' : on === true || on === 'standard' ? 'standard' : 'off';
    motion = mode !== 'off';
    var root = document.documentElement;
    root.classList.toggle('nv-no-motion', !motion);
    root.classList.toggle('nv-enhanced', mode === 'enhanced');
    if (mode === 'enhanced' && previous !== mode) {
      $$('.nv-reveal.is-in').forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight && el.animate) {
          el.animate([{opacity: .65, transform: 'perspective(1200px) translate3d(0,20px,-36px) rotateX(6deg)'},
            {opacity: 1, transform: 'none'}], {duration: 720, easing: 'cubic-bezier(.22,1,.36,1)'});
        }
      });
    }
    if (mode !== 'enhanced') $$('.nv-tilt.is-tilting').forEach(el => { el.style.transform = ''; el.classList.remove('is-tilting'); });
    if (!motion) document.getAnimations().forEach(a => {
      if (!a.animationName && a.effect?.target?.closest('.nv-root') && a.effect.getTiming().iterations === 1) a.finish();
    });
    emit(document, 'nv:motion', { on: motion, mode:mode });
  }
  global.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',function (e) { setMotion(!e.matches); });

  var Nova = global.Nova = {
    version: '0.2.0', flowPlay: flowPlay, picker: picker, dateKey: dateKey, pager: pager, validate: validate, get motionMode() { return mode; }, icons: ICONS, icon: icon, init: init, moduleTiles: moduleTiles, sortIcon: sortIcon, toast: toast, confirm: confirm, open: open, close: close,
    setMotion: setMotion, get motion() { return motion; }, refresh: function () { $$('.nv-tabs').forEach(tabsMove); $$('.nv-seg').forEach(segMove); $$('.nv-nav').forEach(navMove); }
  };

  bindGlobal();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(document); });
  else init(document);
})(window);
