/* ============================================================
   utils.js — ฟังก์ชันช่วยเหลือกลาง (ไม่พึ่ง library ภายนอก)
   - escape HTML กัน XSS เวลาต่อ string เป็น markup
   - จัดการวันที่แบบ YYYY-MM-DD (เทียบลำดับได้ด้วย string ตรง ๆ)
   - แสดงวันที่แบบไทย/พ.ศ. ด้วย Intl
   ============================================================ */
(function (App) {
  'use strict';

  var U = {};

  /* ---------- ความปลอดภัย: escape ก่อนแทรกลง innerHTML ---------- */
  U.esc = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  U.pad = function (n) {
    return String(n).padStart(2, '0');
  };

  /* ---------- วันที่ ---------- */
  U.toISO = function (date) {
    return date.getFullYear() + '-' + U.pad(date.getMonth() + 1) + '-' +
      U.pad(date.getDate());
  };

  // แปลง 'YYYY-MM-DD' เป็น Date เวลาเที่ยงคืนครึ่งวัน (เลี่ยงปัญหา timezone)
  U.parseISO = function (iso) {
    var p = String(iso).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
  };

  U.todayISO = function () {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    return U.toISO(d);
  };

  U.shiftISO = function (iso, days) {
    var d = U.parseISO(iso);
    d.setDate(d.getDate() + days);
    return U.toISO(d);
  };

  U.diffDays = function (fromISO, toISO) {
    return Math.round((U.parseISO(toISO) - U.parseISO(fromISO)) / 86400000);
  };

  /* ---------- แสดงวันที่ภาษาไทย (พ.ศ. อัตโนมัติจาก Intl) ---------- */
  var fmtCache = {};

  function fmt(iso, options, key) {
    if (!iso) return '—';
    var f = fmtCache[key];
    if (!f) {
      f = fmtCache[key] = new Intl.DateTimeFormat('th-TH', options);
    }
    return f.format(U.parseISO(iso));
  }

  U.dateShort = function (iso) {
    if (!iso) return '—';
    return fmt(iso, { day: 'numeric', month: 'short', year: 'numeric' }, 'short');
  };

  U.dateLong = function (iso) {
    if (!iso) return '—';
    return fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'long');
  };

  U.range = function (from, to) {
    if (!from) return '—';
    if (!to || to === from) return U.dateShort(from);
    return U.dateShort(from) + ' – ' + U.dateShort(to);
  };

  U.durationLabel = function (from, to) {
    if (!from || !to) return '—';
    var days = U.diffDays(from, to) + 1;
    if (days < 1) return '—';
    return days + ' วัน';
  };

  U.dateTime = function (isoString) {
    if (!isoString) return '—';
    var d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(d);
  };

  /* ---------- เบอร์โทร ---------- */
  U.digits = function (value) {
    return String(value == null ? '' : value).replace(/\D/g, '');
  };

  U.formatPhone = function (value) {
    var d = U.digits(value).slice(0, 10);
    if (d.length <= 3) return d;
    if (d.length <= 6) return d.slice(0, 3) + '-' + d.slice(3);
    return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
  };

  /* ---------- อื่น ๆ ---------- */
  U.debounce = function (fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      var self = this;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(self, args);
      }, wait);
    };
  };

  U.uid = function (prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' +
      Math.random().toString(36).slice(2, 7);
  };

  App.utils = U;
})(window.App = window.App || {});
