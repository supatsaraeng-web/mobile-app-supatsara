/* ============================================================
   app.js — จุดเริ่มต้นของแอป
   - ประกาศ view สำหรับกรณีไม่พบเส้นทาง
   - เริ่ม hash router เมื่อ DOM พร้อมใช้งาน
   ============================================================ */
(function (App) {
  'use strict';

  /* ---- view สำรองเมื่อ path ไม่ตรงกับ route ใด ๆ ---- */
  App.views = App.views || {};
  App.views.notFound = {
    render: function () {
      return {
        title: 'ไม่พบหน้าที่ต้องการ',
        sub: 'ลิงก์อาจไม่ถูกต้อง',
        tab: null,
        back: '#/equipment',
        html: App.ui.emptyState({
          icon: 'search',
          title: 'ไม่พบหน้าที่ต้องการ',
          text: 'ลิงก์ที่เปิดมาอาจไม่ถูกต้อง หรือหน้านี้ถูกย้ายไปแล้ว',
          action: { href: '#/equipment', label: 'กลับไปรายการอุปกรณ์' }
        })
      };
    }
  };

  function start() {
    App.router.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window.App = window.App || {});
