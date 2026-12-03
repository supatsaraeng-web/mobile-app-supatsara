/* ============================================================
   views/equipment-detail.js — หน้าจอ "รายละเอียดอุปกรณ์"
   แสดงจำนวนคงเหลือ ณ วันนี้ กำหนดการที่ถูกจอง อุปกรณ์ประกอบ
   และข้อกำหนดการยืม ก่อนพาผู้ใช้ไปยังฟอร์มขอยืม
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;
  var ui = App.ui;

  function bookingRow(b) {
    return '<div class="booking">' +
      '<span class="booking__range">' + U.esc(U.range(b.from, b.to)) + '</span>' +
      '<span class="booking__qty">จองไว้ ' + b.qty + ' ชิ้น</span>' +
    '</div>';
  }

  function render(params) {
    var eq = App.data.byId(params[0]);

    if (!eq) {
      return {
        title: 'ไม่พบอุปกรณ์',
        sub: 'รหัสอุปกรณ์อาจไม่ถูกต้อง',
        tab: 'equipment',
        back: '#/equipment',
        html: ui.emptyState({
          icon: 'box',
          title: 'ไม่พบอุปกรณ์รหัสนี้',
          text: 'อุปกรณ์อาจถูกลบออกจากคลัง หรือลิงก์ที่เปิดมาไม่ถูกต้อง',
          action: { href: '#/equipment', label: 'กลับไปรายการอุปกรณ์' }
        })
      };
    }

    var avail = App.data.availableToday(eq);
    var pct = Math.round((avail / eq.total) * 100);
    var accent = avail === 0 ? 'var(--c-danger)'
      : avail <= Math.ceil(eq.total / 3) ? 'var(--c-warn)'
        : 'var(--c-success)';
    var bookings = App.data.upcomingBookings(eq, 21);

    var badges = ui.badge(App.data.categoryLabel(eq.category), 'neutral', 'box') +
      ui.badge('สภาพ: ' + eq.condition, eq.conditionTone || 'success', 'checkCircle');

    if (eq.requiresHandover) {
      badges += ui.badge('ต้องสาธิตก่อนใช้งาน', 'warn', 'alertTriangle');
    }

    var bookingsHTML = bookings.length
      ? bookings.map(bookingRow).join('')
      : '<p class="field__hint">ยังไม่มีการจองในช่วง 21 วันข้างหน้า — ' +
        'ช่วงเวลานี้จึงน่าจะว่าง</p>';

    var accessoriesHTML = eq.accessories.length
      ? '<ul class="tick-list">' + eq.accessories.map(function (a) {
        return '<li>' + ui.icon('check') + '<span>' + U.esc(a) + '</span></li>';
      }).join('') + '</ul>'
      : '<p class="field__hint">อุปกรณ์นี้ไม่มีอุปกรณ์ประกอบเพิ่มเติม</p>';

    var rulesHTML = '<ol class="rule-list">' + App.data.BORROW_RULES.map(function (r) {
      return '<li>' + U.esc(r) + '</li>';
    }).join('') + '</ol>';

    var availabilityNotice = avail === 0
      ? ui.notice(
        'warn',
        'ไม่ว่างในวันนี้',
        'อุปกรณ์ถูกจองครบจำนวนแล้ว — ยังส่งคำขอได้โดยเลือกช่วงวันที่อื่นในฟอร์ม ' +
        'แต่ระบบจะแจ้งเตือนหากช่วงวันที่เลือกไม่เหลืออุปกรณ์ว่าง'
      )
      : '';

    return {
      title: 'รายละเอียดอุปกรณ์',
      sub: eq.code + ' · ' + App.data.categoryLabel(eq.category),
      tab: 'equipment',
      back: '#/equipment',
      html:
        '<section class="detail-hero">' +
          '<div class="detail-hero__top">' +
            '<span class="icon-tile icon-tile--lg" data-cat="' + U.esc(eq.category) + '">' +
              ui.icon(eq.icon) +
            '</span>' +
            '<div>' +
              '<h2 class="detail-hero__name">' + U.esc(eq.name) + '</h2>' +
              '<p class="detail-hero__meta">รหัส ' + U.esc(eq.code) + '</p>' +
              '<div class="detail-hero__badges">' + badges + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="avail">' +
            '<span class="avail__num" style="color:' + accent + '">' + avail + '</span>' +
            '<span class="avail__of">/ ' + eq.total + ' ชิ้น ว่างในวันนี้</span>' +
          '</div>' +
          '<div class="bar"><span class="bar__fill" style="width:' + pct +
            '%;background:' + accent + '"></span></div>' +
        '</section>' +

        availabilityNotice +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('info') + 'ข้อมูลอุปกรณ์</h2>' +
          '<dl class="kv">' +
            '<dt>หมวดหมู่</dt><dd>' + U.esc(App.data.categoryLabel(eq.category)) + '</dd>' +
            '<dt>สภาพ</dt><dd>' + U.esc(eq.condition) + '</dd>' +
            '<dt>จำนวนทั้งหมด</dt><dd>' + eq.total + ' ชิ้น</dd>' +
            '<dt>ยืมได้สูงสุด</dt><dd>' + eq.maxDays + ' วัน</dd>' +
            '<dt>ที่เก็บ</dt><dd>' + U.esc(eq.location) + '</dd>' +
            '<dt>ผู้ดูแล</dt><dd>' + U.esc(eq.custodian) + '</dd>' +
          '</dl>' +
          '<p class="field__hint" style="margin-top:.85rem">' + U.esc(eq.description) + '</p>' +
        '</section>' +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('calendar') + 'กำหนดการที่ถูกจองแล้ว</h2>' +
          bookingsHTML +
          '<p class="field__hint" style="margin-top:.75rem">' +
            'แสดงเฉพาะช่วง 21 วันข้างหน้า · เป็นข้อมูลจำลองเพื่อสาธิตการตรวจช่วงเวลาทับซ้อน</p>' +
        '</section>' +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('box') + 'อุปกรณ์ประกอบ</h2>' +
          accessoriesHTML +
        '</section>' +

        '<section class="card">' +
          '<h2 class="card__title">' + ui.icon('shield') + 'ข้อกำหนดการยืม</h2>' +
          rulesHTML +
        '</section>' +

        ui.notice(
          'warn',
          'ยังไม่มีการอนุมัติในระบบนี้',
          'ปุ่มด้านล่างจะพาไปยังฟอร์มขอยืม เมื่อยืนยันแล้วระบบจะบันทึกเป็น ' +
          '"แบบร่างในเครื่อง" เท่านั้น ยังไม่ถูกส่งถึงผู้ดูแลอุปกรณ์'
        ) +

        '<div class="sticky-actions">' +
          '<a class="btn btn--primary btn--block" href="#/borrow/' + U.esc(eq.id) + '">' +
            ui.icon('arrowRight') + 'ขอยืมอุปกรณ์นี้</a>' +
          '<p class="action-note">คำขอทุกฉบับต้องได้รับการอนุมัติจาก ' +
            U.esc(eq.custodian) + '</p>' +
        '</div>'
    };
  }

  App.views = App.views || {};
  App.views.equipmentDetail = { render: render };
})(window.App = window.App || {});
