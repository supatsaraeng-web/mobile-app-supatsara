/* ============================================================
   views/my-requests.js — หน้าจอ "คำขอของฉัน"
   แสดงเฉพาะแบบร่างที่เก็บในเครื่อง สถานะเป็น "ยังไม่ส่ง" เสมอ
   ผู้ใช้ลบแบบร่างได้ (ไม่ใช่การยกเลิกคำขอจริง เพราะยังไม่มีระบบ)
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;
  var ui = App.ui;

  function card(req) {
    var accs = (req.accessories || []).length ? req.accessories.join(', ') : '—';

    return '<details class="req">' +
      '<summary class="req__summary">' +
        '<span class="icon-tile" data-cat="' + U.esc(req.equipmentCategory || '') + '">' +
          ui.icon(req.equipmentIcon || 'box') +
        '</span>' +
        '<span class="equip-card__body">' +
          '<span class="equip-card__name">' + U.esc(req.equipmentName) + '</span>' +
          '<span class="equip-card__meta">' + U.esc(req.ref) + ' · ' +
            U.esc(req.qty) + ' ชิ้น</span>' +
          '<span class="equip-card__meta">' + U.esc(U.range(req.startDate, req.endDate)) +
            '</span>' +
          '<span class="equip-card__foot">' +
            ui.badge('ยังไม่ส่งเข้าระบบ', 'warn', 'alertTriangle') +
          '</span>' +
        '</span>' +
        '<span class="req__chev" aria-hidden="true">' + ui.icon('chevronDown') + '</span>' +
      '</summary>' +

      '<div class="req__body">' +
        '<dl class="summary">' +
          ui.row('ผู้ขอยืม', req.requester) +
          ui.row('หน่วยงาน', req.department) +
          ui.row('เบอร์ติดต่อ', U.formatPhone(req.phone)) +
          ui.row('กิจกรรม', req.eventLabel || 'ไม่ระบุ') +
          ui.row('อุปกรณ์ประกอบ', accs) +
          ui.row('บันทึกเมื่อ', U.dateTime(req.createdAt)) +
        '</dl>' +
        '<p class="field__label" style="margin-top:.9rem">วัตถุประสงค์</p>' +
        '<p class="field__hint" style="margin-top:.25rem">' + U.esc(req.purpose) + '</p>' +
        '<div class="req__actions">' +
          '<a class="btn btn--secondary btn--sm" href="#/equipment/' +
            U.esc(req.equipmentId) + '">ดูอุปกรณ์</a>' +
          '<button class="btn btn--danger btn--sm" type="button" ' +
            'data-delete="' + U.esc(req.id) + '" data-ref="' + U.esc(req.ref) + '">' +
            ui.icon('trash') + 'ลบแบบร่าง</button>' +
        '</div>' +
      '</div>' +
    '</details>';
  }

  function render() {
    var list = App.store.list();

    var body = list.length
      ? list.map(card).join('')
      : ui.emptyState({
        icon: 'clipboard',
        title: 'ยังไม่มีคำขอในเครื่องนี้',
        text: 'เมื่อคุณขอยืมอุปกรณ์และยืนยัน แบบร่างจะแสดงที่นี่ ' +
          'พร้อมสถานะ "ยังไม่ส่งเข้าระบบ"',
        action: { href: '#/equipment', label: 'ไปที่รายการอุปกรณ์' }
      });

    var toolbar = list.length > 1
      ? '<div style="margin-bottom:.75rem;display:flex;justify-content:flex-end">' +
          '<button class="btn btn--ghost btn--sm" type="button" data-clear>' +
            ui.icon('trash') + 'ล้างแบบร่างทั้งหมด (' + list.length + ')</button>' +
        '</div>'
      : '';

    var storageNote = App.store.isPersistent()
      ? 'แบบร่างถูกเก็บใน localStorage ของเบราว์เซอร์นี้'
      : 'เบราว์เซอร์บล็อก localStorage — แบบร่างจะหายเมื่อปิดแท็บ (' +
        U.esc(App.store.storageError()) + ')';

    return {
      title: 'คำขอของฉัน',
      sub: list.length ? 'ทั้งหมด ' + list.length + ' รายการ' : 'ยังไม่มีรายการ',
      tab: 'requests',
      back: null,
      html:
        ui.notice(
          'info',
          'รายการเหล่านี้ยังไม่ถูกส่ง',
          'เป็นแบบร่างที่เก็บไว้ในเครื่องของคุณเท่านั้น ผู้ดูแลอุปกรณ์ไม่เห็นรายการนี้ ' +
          'และไม่มีการจองจำนวนอุปกรณ์จริง'
        ) +
        toolbar +
        body +
        (list.length
          ? '<p class="page-foot">' + storageNote + '</p>'
          : ''),
      mount: mount
    };
  }

  function mount(root) {
    root.addEventListener('click', function (e) {
      var delBtn = e.target.closest('[data-delete]');
      if (delBtn) {
        var id = delBtn.getAttribute('data-delete');
        var ref = delBtn.getAttribute('data-ref');

        ui.confirm({
          title: 'ลบแบบร่างนี้?',
          html: '<p>แบบร่าง <strong>' + U.esc(ref) + '</strong> จะถูกลบออกจากเครื่อง ' +
            'และกู้คืนไม่ได้</p>',
          confirmText: 'ลบแบบร่าง',
          cancelText: 'ยกเลิก',
          tone: 'danger'
        }).then(function (ok) {
          if (!ok) return;
          App.store.remove(id);
          ui.toast('ลบแบบร่างแล้ว');
          App.router.refresh();
        });
        return;
      }

      var clearBtn = e.target.closest('[data-clear]');
      if (clearBtn) {
        ui.confirm({
          title: 'ล้างแบบร่างทั้งหมด?',
          message: 'แบบร่างทุกฉบับที่เก็บในเครื่องนี้จะถูกลบและกู้คืนไม่ได้',
          confirmText: 'ล้างทั้งหมด',
          cancelText: 'ยกเลิก',
          tone: 'danger'
        }).then(function (ok) {
          if (!ok) return;
          App.store.clear();
          ui.toast('ล้างแบบร่างทั้งหมดแล้ว');
          App.router.refresh();
        });
      }
    });
  }

  App.views = App.views || {};
  App.views.myRequests = { render: render };
})(window.App = window.App || {});
