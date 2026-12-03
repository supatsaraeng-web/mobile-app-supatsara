/* ============================================================
   store.js — ที่พักข้อมูลชั่วคราวของ "แบบร่างคำขอ"
   ⚠️ สำคัญ: ไม่มี Backend อยู่เบื้องหลัง
      - เก็บได้เฉพาะใน localStorage ของเบราว์เซอร์ผู้ใช้
      - ทุก record ถูกตรึงสถานะเป็น "ยังไม่ส่งเข้าระบบ"
      - ถ้าเบราว์เซอร์บล็อก localStorage จะถอยไปใช้หน่วยความจำ
        (ปิดแท็บแล้วข้อมูลหาย) โดยไม่แจ้งว่า "สำเร็จ"
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;
  var KEY = 'supatsara.borrow.drafts.v1';

  var drafts = [];
  var persistent = true;
  var storageError = '';

  function hydrate() {
    try {
      var raw = window.localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      drafts = Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      persistent = false;
      storageError = 'เบราว์เซอร์ไม่อนุญาตให้ใช้ localStorage';
      drafts = [];
    }
  }

  function persist() {
    if (!persistent) return false;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(drafts));
      return true;
    } catch (err) {
      persistent = false;
      storageError = 'พื้นที่จัดเก็บของเบราว์เซอร์เต็มหรือถูกบล็อก';
      return false;
    }
  }

  hydrate();

  function nextRef() {
    var d = new Date();
    var stamp = d.getFullYear() + U.pad(d.getMonth() + 1) + U.pad(d.getDate());
    var seq = drafts.length + 1;
    var ref;
    do {
      ref = 'BR-' + stamp + '-' + String(seq).padStart(3, '0');
      seq += 1;
    } while (drafts.some(function (x) { return x.ref === ref; }));
    return ref;
  }

  App.store = {
    list: function () {
      return drafts.slice().sort(function (a, b) {
        return a.createdAt < b.createdAt ? 1 : -1;
      });
    },

    count: function () {
      return drafts.length;
    },

    find: function (id) {
      for (var i = 0; i < drafts.length; i++) {
        if (drafts[i].id === id) return drafts[i];
      }
      return null;
    },

    /* บันทึกแบบร่างลงเครื่อง — คืนค่า record ที่มีสถานะ "ยังไม่ส่ง" เสมอ */
    add: function (payload) {
      var draft = Object.assign({}, payload, {
        id: U.uid('req'),
        ref: nextRef(),
        status: 'draft',
        statusLabel: 'ยังไม่ส่งเข้าระบบ',
        sentToServer: false,
        createdAt: new Date().toISOString()
      });
      drafts.push(draft);
      var saved = persist();
      return { draft: draft, stored: saved };
    },

    remove: function (id) {
      var before = drafts.length;
      drafts = drafts.filter(function (d) {
        return d.id !== id;
      });
      persist();
      return drafts.length < before;
    },

    clear: function () {
      drafts = [];
      persist();
    },

    isPersistent: function () {
      return persistent;
    },

    storageError: function () {
      return storageError;
    },

    key: KEY
  };
})(window.App = window.App || {});
