/* ============================================================
   ui.js — ชุดเครื่องมือ UI: ไอคอน (inline SVG), ป้ายสถานะ,
   Toast, Dialog ยืนยัน, Tab bar, Empty state, แถวสรุปข้อมูล
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;

  /* ---------- ไอคอน: stroke-based 24×24 ---------- */
  var PATHS = {
    scan:
      '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M4 12h16"/>',
    card:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/><path d="M7 14h4"/>',
    laptop:
      '<rect x="4" y="5" width="16" height="11" rx="1.8"/><path d="M2.5 19h19"/>',
    projector:
      '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h4"/>',
    mic:
      '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
    wifi:
      '<path d="M4 9a13 13 0 0 1 16 0"/><path d="M7 12.5a8.5 8.5 0 0 1 10 0"/><path d="M10 16a4 4 0 0 1 4 0"/><path d="M12 19.5v.1"/>',
    printer:
      '<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7" rx="2"/><path d="M7 15h10v5H7z"/>',
    radio:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8 7 8-4"/><circle cx="9" cy="13" r="2"/><path d="M15 12h3M15 16h3"/>',
    camera:
      '<path d="M3 8h3l1.5-2h9L18 8h3v12H3z"/><circle cx="12" cy="14" r="3.2"/>',
    power:
      '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>',
    box:
      '<path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z"/><path d="m4 7 8 4 8-4M12 11v10"/>',
    search:
      '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8v.1"/>',
    checkCircle:
      '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    check: '<path d="m5 13 4 4L19 7"/>',
    alertTriangle:
      '<path d="M12 4 2.5 20h19L12 4Z"/><path d="M12 10v4"/><path d="M12 17.2v.1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
    calendar:
      '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    user:
      '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.4-3.2 3.8-4.5 7-4.5s5.6 1.3 7 4.5"/>',
    clipboard:
      '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6"/>',
    shield:
      '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
    trash:
      '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/>',
    building:
      '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M9 16h6"/>',
    phone:
      '<path d="M6 3h3l2 5-2.4 1.5a12 12 0 0 0 5 5L15 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
    lock:
      '<rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };

  function icon(name, cls) {
    var path = PATHS[name] || PATHS.box;
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' + path + '</svg>';
  }

  /* ---------- ป้ายสถานะ: ข้อความ + ไอคอน (ไม่พึ่งสีอย่างเดียว) ---------- */
  function badge(text, tone, iconName) {
    return '<span class="badge badge--' + (tone || 'neutral') + '">' +
      (iconName ? icon(iconName) : '') +
      '<span>' + U.esc(text) + '</span></span>';
  }

  /* ---------- Empty state ---------- */
  function emptyState(opts) {
    var action = '';
    if (opts.action) {
      action = '<a class="btn btn--secondary" href="' + opts.action.href + '">' +
        U.esc(opts.action.label) + '</a>';
    }
    return '<div class="empty">' +
      '<span class="empty__icon">' + icon(opts.icon || 'box') + '</span>' +
      '<p class="empty__title">' + U.esc(opts.title || 'ไม่พบข้อมูล') + '</p>' +
      '<p class="empty__text">' + U.esc(opts.text || '') + '</p>' +
      action +
      '</div>';
  }

  /* ---------- Notice ---------- */
  function notice(tone, title, text) {
    return '<section class="notice notice--' + tone + '">' +
      icon(tone === 'warn' || tone === 'danger' ? 'alertTriangle' : 'info') +
      '<p><strong>' + U.esc(title) + '</strong>' + U.esc(text) + '</p></section>';
  }

  /* ---------- แถวสรุปข้อมูล ---------- */
  function row(label, value) {
    return '<div class="summary__row"><dt>' + U.esc(label) + '</dt>' +
      '<dd>' + U.esc(value || '—') + '</dd></div>';
  }

  /* ---------- Toast ---------- */
  function toast(message, tone) {
    var root = document.getElementById('toast-root');
    if (!root) return;

    var el = document.createElement('div');
    el.className = 'toast' +
      (tone === 'warn' ? ' toast--warn' : tone === 'danger' ? ' toast--danger' : '');
    el.innerHTML = icon(tone === 'warn' || tone === 'danger' ? 'alertTriangle' : 'info') +
      '<span>' + U.esc(message) + '</span>';
    root.appendChild(el);

    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
    }, 2800);

    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  /* ---------- Dialog ยืนยัน (คืนค่า Promise<boolean>) ---------- */
  function confirm(opts) {
    var dlg = document.getElementById('confirm-dialog');

    if (!dlg || typeof dlg.showModal !== 'function') {
      return Promise.resolve(
        window.confirm(opts.title + '\n\n' + (opts.message || ''))
      );
    }

    return new Promise(function (resolve) {
      dlg.querySelector('[data-dialog="title"]').textContent = opts.title || 'ยืนยัน';
      dlg.querySelector('[data-dialog="body"]').innerHTML =
        opts.html || '<p>' + U.esc(opts.message || '') + '</p>';

      var okBtn = dlg.querySelector('[data-dialog="ok"]');
      var cancelBtn = dlg.querySelector('[data-dialog="cancel"]');
      okBtn.textContent = opts.confirmText || 'ยืนยัน';
      cancelBtn.textContent = opts.cancelText || 'ยกเลิก';
      okBtn.className = 'btn ' + (opts.tone === 'danger' ? 'btn--danger' : 'btn--primary');

      function onClose() {
        dlg.removeEventListener('close', onClose);
        resolve(dlg.returnValue === 'ok');
      }

      dlg.returnValue = '';
      dlg.addEventListener('close', onClose);
      dlg.showModal();
    });
  }

  /* ---------- Tab bar ---------- */
  var TABS = [
    { id: 'equipment', label: 'อุปกรณ์', href: '#/equipment', icon: 'box' },
    { id: 'requests', label: 'คำขอของฉัน', href: '#/requests', icon: 'clipboard' },
    { id: 'account', label: 'บัญชี', href: '#/account', icon: 'user' }
  ];

  function renderTabs(active) {
    var nav = document.getElementById('tabbar');
    if (!nav) return;

    var inner = nav.querySelector('.tabbar__inner');
    var pending = App.store ? App.store.count() : 0;

    inner.innerHTML = TABS.map(function (t) {
      var isActive = t.id === active;
      var count = t.id === 'requests' && pending > 0
        ? '<span class="tab__count" aria-hidden="true">' + pending + '</span>'
        : '';
      return '<a class="tab" href="' + t.href + '"' +
        (isActive ? ' aria-current="page"' : '') +
        (count ? ' aria-label="' + t.label + ' (' + pending + ')"' : '') +
        '>' + icon(t.icon) + '<span>' + t.label + '</span>' + count + '</a>';
    }).join('');
  }

  App.ui = {
    icon: icon,
    badge: badge,
    emptyState: emptyState,
    notice: notice,
    row: row,
    toast: toast,
    confirm: confirm,
    renderTabs: renderTabs
  };
})(window.App = window.App || {});
