/* ============================================================
   views/borrow-sent.js — หน้าจอผลลัพธ์หลังยืนยันคำขอ
   ⚠️ จุดสำคัญที่สุดของข้อกำหนด: หน้านี้ "ห้าม" ใช้ถ้อยคำว่า
      บันทึกสำเร็จ / ส่งคำขอสำเร็จ เพราะยังไม่มี Backend
      ระบบใช้รูปแบบเดียวกับ NFR-05 "รอซิงก์" ของเอกสาร Design
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;
  var ui = App.ui;

  function render(params) {
    var req = App.store.find(params[0]);

    if (!req) {
      return {
        title: 'ไม่พบคำขอ',
        sub: 'แบบร่างอาจถูกลบไปแล้ว',
        tab: 'requests',
        back: '#/requests',
        html: ui.emptyState({
          icon: 'clipboard',
          title: 'ไม่พบแบบร่างคำขอนี้',
          text: 'แบบร่างอาจถูกลบออกจากเครื่อง หรือเปิดลิงก์ในเบราว์เซอร์อื่น',
          action: { href: '#/requests', label: 'ไปที่คำขอของฉัน' }
        })
      };
    }

    var accs = (req.accessories || []).length
      ? req.accessories.join(', ')
      : '—';

    return {
      title: 'ผลการบันทึกคำขอ',
      sub: 'สถานะ: ยังไม่ส่งเข้าระบบ',
      tab: 'requests',
      back: '#/equipment',
      html:
        '<section class="sent-hero">' +
          '<span class="sent-hero__icon">' + ui.icon('clock') + '</span>' +
          '<h2 class="sent-hero__title">บันทึกแบบร่างไว้ในเครื่องแล้ว</h2>' +
          '<p class="sent-hero__text">ข้อมูลยังไม่ถูกส่งถึงผู้ดูแลอุปกรณ์<br>' +
            'และไม่มีการจองจำนวนอุปกรณ์เกิดขึ้นจริง</p>' +
          '<div class="ref-box">' +
            '<div>' +
              '<p class="ref-box__label">เลขอ้างอิงแบบร่าง</p>' +
              '<p class="ref-box__value">' + U.esc(req.ref) + '</p>' +
            '</div>' +
            ui.badge('ยังไม่ส่งเข้าระบบ', 'warn', 'alertTriangle') +
          '</div>' +
        '</section>' +

        ui.notice(
          'danger',
          'ยังไม่มีระบบรับคำขอ',
          'ต้นแบบนี้เป็นฝั่ง Frontend เท่านั้น เมื่อปิดแท็บหรือล้างข้อมูลเบราว์เซอร์ ' +
          'รายการนี้จะหายไป และผู้ดูแลอุปกรณ์จะไม่เห็นคำขอ'
        ) +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('clipboard') + 'รายละเอียดคำขอ</h2>' +
          '<dl class="summary">' +
            ui.row('อุปกรณ์', req.equipmentName) +
            ui.row('รหัสอุปกรณ์', req.equipmentCode) +
            ui.row('จำนวน', req.qty + ' ชิ้น') +
            ui.row('ช่วงเวลา', U.range(req.startDate, req.endDate)) +
            ui.row('ระยะเวลา', U.durationLabel(req.startDate, req.endDate)) +
            ui.row('ผู้ขอยืม', req.requester) +
            ui.row('หน่วยงาน', req.department) +
            ui.row('เบอร์ติดต่อ', U.formatPhone(req.phone)) +
            ui.row('กิจกรรม', req.eventLabel || 'ไม่ระบุ') +
            ui.row('อุปกรณ์ประกอบ', accs) +
            ui.row('บันทึกเมื่อ', U.dateTime(req.createdAt)) +
          '</dl>' +
          '<div style="margin-top:1rem">' +
            '<p class="field__label">วัตถุประสงค์</p>' +
            '<p class="field__hint" style="margin-top:.25rem">' +
              U.esc(req.purpose) + '</p>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('info') + 'ต้องมีอะไรเพิ่มก่อนใช้งานจริง</h2>' +
          '<ul class="rule-list">' +
            '<li>REST API สำหรับรับคำขอและตรวจสอบสิทธิ์ผู้ยืม</li>' +
            '<li>ระบบล็อกจำนวนคงเหลือ (Transaction) เพื่อกันการจองซ้อน</li>' +
            '<li>ขั้นตอนอนุมัติของผู้ดูแลอุปกรณ์และการแจ้งเตือนผลอนุมัติ</li>' +
            '<li>Audit Log สำหรับการแก้ไข/ยกเลิกโดยเจ้าหน้าที่</li>' +
            '<li>นโยบาย PDPA และระยะเวลาเก็บข้อมูลผู้ขอยืม</li>' +
          '</ul>' +
        '</section>' +

        '<div class="sticky-actions">' +
          '<a class="btn btn--primary btn--block" href="#/requests">' +
            ui.icon('clipboard') + 'ดูคำขอของฉัน</a>' +
          '<a class="btn btn--ghost btn--block" href="#/equipment">' +
            'กลับไปรายการอุปกรณ์</a>' +
        '</div>' +

        '<p class="page-foot">ข้อมูลนี้เก็บใน localStorage ของเบราว์เซอร์คุณ<br>' +
          'คีย์: <code>' + U.esc(App.store.key) + '</code></p>'
    };
  }

  App.views = App.views || {};
  App.views.borrowSent = { render: render };
})(window.App = window.App || {});
