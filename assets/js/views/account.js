/* ============================================================
   views/account.js — หน้าจอ "บัญชี"
   แสดงผู้ใช้จำลอง สิทธิ์ สถานะการจัดเก็บข้อมูล และเครื่องมือ
   ล้างข้อมูลเดโม (มีประโยชน์เวลาทดสอบ)
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;
  var ui = App.ui;

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/);
    return (parts[0] ? parts[0].charAt(0) : '?') +
      (parts[1] ? parts[1].charAt(0) : '');
  }

  function render() {
    var user = App.data.currentUser;
    var requests = App.store.count();
    var storageOK = App.store.isPersistent();

    var storageTone = storageOK ? 'success' : 'warn';
    var storageText = storageOK
      ? 'เก็บแบบร่างใน localStorage ได้'
      : 'localStorage ถูกบล็อก — ใช้หน่วยความจำชั่วคราว';

    return {
      title: 'บัญชี',
      sub: 'ข้อมูลผู้ใช้จำลอง',
      tab: 'account',
      back: null,
      html:
        '<section class="card">' +
          '<div class="profile">' +
            '<span class="avatar" aria-hidden="true">' + U.esc(initials(user.name)) + '</span>' +
            '<div style="min-width:0">' +
              '<p class="profile__name">' + U.esc(user.name) + '</p>' +
              '<p class="profile__meta">' + U.esc(user.code) + ' · ' + U.esc(user.role) + '</p>' +
              '<p class="profile__meta">' + U.esc(user.department) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="stat-row">' +
            ui.badge('แบบร่างในเครื่อง ' + requests + ' รายการ', 'neutral', 'clipboard') +
            ui.badge(storageOK ? 'จัดเก็บถาวรในเครื่อง' : 'จัดเก็บชั่วคราว', storageTone,
              storageOK ? 'checkCircle' : 'alertTriangle') +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('shield') + 'สิทธิ์การใช้งาน</h2>' +
          '<ul class="rule-list">' + user.permissions.map(function (p) {
            return '<li>' + U.esc(p) + '</li>';
          }).join('') + '</ul>' +
          '<p class="field__hint" style="margin-top:.75rem">' +
            'ในระบบจริง สิทธิ์จะถูกกำหนดด้วย RBAC จากฝั่งเซิร์ฟเวอร์ ' +
            'ไม่ใช่จากหน้าจอนี้ (G-11 ใน Design.md)</p>' +
        '</section>' +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('lock') + 'ความเป็นส่วนตัว (PDPA)</h2>' +
          '<p class="field__hint">' +
            'ฟอร์มขอยืมเก็บชื่อ เบอร์โทร หน่วยงาน และวัตถุประสงค์การใช้งาน ' +
            'ในต้นแบบนี้ข้อมูลถูกเก็บเฉพาะในเบราว์เซอร์ของคุณ ไม่มีการส่งออกไปที่ใด ' +
            'เมื่อพัฒนาเป็นระบบจริงต้องมี Consent Notice แยกและกำหนดระยะเวลาเก็บข้อมูล' +
          '</p>' +
        '</section>' +

        ui.notice(
          'warn',
          'สถานะการจัดเก็บข้อมูล',
          storageText + (storageOK ? '' : ' — ' + App.store.storageError())
        ) +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('info') + 'เกี่ยวกับต้นแบบนี้</h2>' +
          '<dl class="kv">' +
            '<dt>ประเภท</dt><dd>Frontend Demo (HTML/CSS/Vanilla JS)</dd>' +
            '<dt>แหล่งข้อมูล</dt><dd>ข้อมูลจำลองในไฟล์ mock-data.js</dd>' +
            '<dt>Backend</dt><dd>ไม่มี</dd>' +
            '<dt>คีย์จัดเก็บ</dt><dd style="word-break:break-all">' +
              U.esc(App.store.key) + '</dd>' +
          '</dl>' +
        '</section>' +

        '<div class="sticky-actions">' +
          '<button class="btn btn--danger btn--block" type="button" data-clear-all>' +
            ui.icon('trash') + 'ล้างข้อมูลเดโมทั้งหมด</button>' +
          '<p class="action-note">ลบแบบร่างทุกฉบับที่เก็บในเบราว์เซอร์นี้</p>' +
        '</div>' +

        '<p class="page-foot">อ้างอิงเอกสาร: supatsara-requirements.md และ ' +
          'supatsara-Design.md (Flow 5.6 ระบบยืมอุปกรณ์ — นอกขอบเขต Requirements เดิม)</p>',
      mount: mount
    };
  }

  function mount(root) {
    var btn = root.querySelector('[data-clear-all]');
    if (!btn) return;

    btn.addEventListener('click', function () {
      ui.confirm({
        title: 'ล้างข้อมูลเดโมทั้งหมด?',
        message: 'แบบร่างคำขอทุกฉบับที่เก็บในเบราว์เซอร์นี้จะถูกลบและกู้คืนไม่ได้',
        confirmText: 'ล้างข้อมูล',
        cancelText: 'ยกเลิก',
        tone: 'danger'
      }).then(function (ok) {
        if (!ok) return;
        App.store.clear();
        ui.toast('ล้างข้อมูลเดโมแล้ว');
        App.router.refresh();
      });
    });
  }

  App.views = App.views || {};
  App.views.account = { render: render };
})(window.App = window.App || {});
