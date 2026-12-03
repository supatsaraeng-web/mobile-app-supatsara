/* ============================================================
   router.js — Hash Router แบบง่าย (ไม่ต้องมี server)
   รูปแบบ URL:  #/equipment
                #/equipment/EQ-001
                #/borrow/EQ-001
                #/sent/req-xxxx
                #/requests
                #/account
   ============================================================ */
(function (App) {
  'use strict';

  var routes = [
    { re: /^\/equipment$/, view: 'equipmentList', tab: 'equipment', back: null },
    {
      re: /^\/equipment\/([A-Za-z0-9_-]+)$/,
      view: 'equipmentDetail',
      tab: 'equipment',
      back: '#/equipment'
    },
    {
      re: /^\/borrow\/([A-Za-z0-9_-]+)$/,
      view: 'borrowForm',
      tab: 'equipment',
      back: function (params) {
        return '#/equipment/' + params[0];
      }
    },
    { re: /^\/sent\/([A-Za-z0-9_-]+)$/, view: 'borrowSent', tab: 'requests', back: '#/requests' },
    { re: /^\/requests$/, view: 'myRequests', tab: 'requests', back: null },
    { re: /^\/account$/, view: 'account', tab: 'account', back: null }
  ];

  var lastPath = null;
  var backTarget = '#/equipment';

  function currentPath() {
    var hash = window.location.hash.replace(/^#/, '');
    if (!hash) return '/equipment';
    if (hash.charAt(0) !== '/') hash = '/' + hash;
    hash = hash.replace(/\/+$/, '');
    return hash || '/equipment';
  }

  function match(path) {
    for (var i = 0; i < routes.length; i++) {
      var m = path.match(routes[i].re);
      if (m) {
        return { route: routes[i], params: m.slice(1) };
      }
    }
    return null;
  }

  function render() {
    var path = currentPath();
    var hit = match(path);
    var view = hit ? App.views[hit.route.view] : null;

    if (!view || typeof view.render !== 'function') {
      view = App.views.notFound;
    }

    var out = view.render(hit ? hit.params : []);
    if (!out) return;

    /* ---- Header ---- */
    var title = out.title || 'ยืมอุปกรณ์';
    document.getElementById('page-title').textContent = title;
    document.title = title + ' · ระบบเช็กชื่อเข้าร่วมกิจกรรม (เดโม)';

    var subEl = document.getElementById('page-sub');
    subEl.textContent = out.sub || '';
    subEl.hidden = !out.sub;

    /* ---- ปุ่มย้อนกลับ ---- */
    var back = out.back;
    if (back === undefined) {
      back = hit && hit.route.back
        ? (typeof hit.route.back === 'function' ? hit.route.back(hit.params) : hit.route.back)
        : null;
    }

    var backBtn = document.getElementById('btn-back');
    if (back) {
      backTarget = back;
      backBtn.hidden = false;
    } else {
      backBtn.hidden = true;
    }

    /* ---- เนื้อหา ---- */
    var root = document.getElementById('view');
    root.innerHTML = out.html || '';

    /* ---- Tab bar ---- */
    App.ui.renderTabs(out.tab || (hit && hit.route.tab));

    /* ---- ผูก event ของ view ---- */
    if (typeof out.mount === 'function') {
      out.mount(root);
    }

    /* ---- เลื่อนขึ้นบนสุดเมื่อเปลี่ยนหน้า ---- */
    if (path !== lastPath) {
      window.scrollTo(0, 0);
      lastPath = path;
    }
  }

  function init() {
    var backBtn = document.getElementById('btn-back');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        window.location.hash = backTarget;
      });
    }

    window.addEventListener('hashchange', render);

    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/equipment');
    }

    render();
  }

  App.router = {
    init: init,
    render: render,
    refresh: render,
    go: function (hash) {
      window.location.hash = hash;
    }
  };
})(window.App = window.App || {});
