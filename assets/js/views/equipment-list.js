/* ============================================================
   views/equipment-list.js — หน้าจอ "รายการอุปกรณ์"
   หน้าที่: ค้นหา / กรองหมวดหมู่ / กรองเฉพาะที่ว่าง / แสดงจำนวนคงเหลือ
   หมายเหตุ: ค้นหาและกรองทำที่ฝั่ง client จาก mock data
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;
  var ui = App.ui;

  /* เก็บสถานะตัวกรองไว้ระหว่างเปลี่ยนหน้า (อยู่ในหน่วยความจำ session นี้) */
  var state = { q: '', cat: 'all', onlyAvailable: false };

  function availabilityInfo(eq) {
    var avail = App.data.availableToday(eq);
    var tone = 'success';
    var iconName = 'checkCircle';

    if (avail === 0) {
      tone = 'danger';
      iconName = 'x';
    } else if (avail <= Math.ceil(eq.total / 3)) {
      tone = 'warn';
      iconName = 'clock';
    }

    var label = avail === 0
      ? 'ไม่ว่างวันนี้'
      : 'ว่าง ' + avail + '/' + eq.total;

    return {
      avail: avail,
      html: ui.badge(label, tone, iconName)
    };
  }

  function matches(eq) {
    if (state.cat !== 'all' && eq.category !== state.cat) return false;
    if (state.onlyAvailable && App.data.availableToday(eq) === 0) return false;

    var q = state.q.trim().toLowerCase();
    if (!q) return true;

    var haystack = (eq.name + ' ' + eq.code + ' ' +
      App.data.categoryLabel(eq.category)).toLowerCase();

    return haystack.indexOf(q) > -1;
  }

  function card(eq) {
    var info = availabilityInfo(eq);

    return '<article class="equip-card">' +
      '<a class="equip-card__link" href="#/equipment/' + U.esc(eq.id) + '">' +
        '<span class="icon-tile" data-cat="' + U.esc(eq.category) + '">' +
          ui.icon(eq.icon) +
        '</span>' +
        '<span class="equip-card__body">' +
          '<span class="equip-card__name">' + U.esc(eq.name) + '</span>' +
          '<span class="equip-card__meta">' + U.esc(eq.code) + ' · ' +
            U.esc(App.data.categoryLabel(eq.category)) + '</span>' +
          '<span class="equip-card__foot">' +
            info.html +
            '<span class="equip-card__hint">ยืมได้สูงสุด ' + eq.maxDays + ' วัน</span>' +
          '</span>' +
        '</span>' +
        '<span class="equip-card__chev" aria-hidden="true">' +
          ui.icon('chevronRight') +
        '</span>' +
      '</a>' +
    '</article>';
  }

  function emptyHTML() {
    return '<div class="empty">' +
      '<span class="empty__icon">' + ui.icon('search') + '</span>' +
      '<p class="empty__title">ไม่พบอุปกรณ์ที่ตรงกับเงื่อนไข</p>' +
      '<p class="empty__text">ลองล้างคำค้นหา หรือเลือกหมวดหมู่อื่น</p>' +
      '<button class="btn btn--secondary" type="button" data-action="reset">' +
        'ล้างตัวกรองทั้งหมด</button>' +
    '</div>';
  }

  function metaText(count) {
    var filtered = state.q || state.cat !== 'all' || state.onlyAvailable;
    if (!count) return 'ไม่พบอุปกรณ์ที่ตรงกับเงื่อนไข';
    return filtered
      ? 'พบ ' + count + ' รายการ จากการกรอง'
      : 'อุปกรณ์ทั้งหมด ' + count + ' รายการ';
  }

  function render() {
    var cats = [{ id: 'all', label: 'ทั้งหมด' }].concat(App.data.CATEGORIES);

    return {
      title: 'ยืมอุปกรณ์',
      sub: 'คลังอุปกรณ์สนับสนุนกิจกรรม',
      tab: 'equipment',
      back: null,
      html:
        ui.notice(
          'info',
          'ต้นแบบหน้าจอ (Frontend Demo)',
          'ข้อมูลอุปกรณ์ จำนวนคงเหลือ และกำหนดการจองเป็นข้อมูลจำลองทั้งหมด ' +
          'ยังไม่เชื่อมต่อฐานข้อมูลจริง'
        ) +

        '<div class="toolbar">' +
          '<div class="search">' +
            ui.icon('search') +
            '<input class="search__input" id="q" type="search" ' +
              'placeholder="ค้นหาชื่อหรือรหัสอุปกรณ์" aria-label="ค้นหาอุปกรณ์" ' +
              'value="' + U.esc(state.q) + '" autocomplete="off" enterkeyhint="search">' +
            '<button class="search__clear" id="q-clear" type="button" ' +
              'aria-label="ล้างคำค้นหา"' + (state.q ? '' : ' hidden') + '>' +
              ui.icon('x') + '</button>' +
          '</div>' +

          '<div class="chips" role="group" aria-label="กรองตามหมวดหมู่อุปกรณ์">' +
            cats.map(function (c) {
              return '<button class="chip" type="button" data-cat="' + U.esc(c.id) + '" ' +
                'aria-pressed="' + (state.cat === c.id) + '">' +
                U.esc(c.label) + '</button>';
            }).join('') +
          '</div>' +

          '<label class="switch-line">' +
            '<input type="checkbox" id="only-avail"' +
              (state.onlyAvailable ? ' checked' : '') + '>' +
            '<span>แสดงเฉพาะที่ว่างในวันนี้</span>' +
          '</label>' +
        '</div>' +

        '<p class="results-meta" id="results-meta" aria-live="polite"></p>' +
        '<div class="equip-grid" id="results"></div>' +

        '<p class="page-foot">ต้องการความช่วยเหลือเกี่ยวกับการยืมอุปกรณ์<br>' +
          'ติดต่อฝ่ายเทคโนโลยีสารสนเทศ โทร. 0-2123-4567</p>',

      mount: mount
    };
  }

  function mount(root) {
    var input = root.querySelector('#q');
    var clearBtn = root.querySelector('#q-clear');
    var results = root.querySelector('#results');
    var meta = root.querySelector('#results-meta');
    var onlyAvail = root.querySelector('#only-avail');

    function paint() {
      var list = App.data.equipment.filter(matches);
      results.innerHTML = list.length ? list.map(card).join('') : emptyHTML();
      meta.textContent = metaText(list.length);
      if (clearBtn) clearBtn.hidden = !state.q;
    }

    var debounced = U.debounce(function () {
      state.q = input.value;
      paint();
    }, 140);

    input.addEventListener('input', function () {
      if (clearBtn) clearBtn.hidden = !input.value;
      debounced();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        state.q = '';
        clearBtn.hidden = true;
        paint();
        input.focus();
      });
    }

    root.querySelectorAll('[data-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cat = btn.getAttribute('data-cat');
        root.querySelectorAll('[data-cat]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        paint();
      });
    });

    onlyAvail.addEventListener('change', function () {
      state.onlyAvailable = onlyAvail.checked;
      paint();
    });

    /* ปุ่ม "ล้างตัวกรอง" ใน empty state — ใช้ event delegation */
    results.addEventListener('click', function (e) {
      var resetBtn = e.target.closest('[data-action="reset"]');
      if (!resetBtn) return;
      state.q = '';
      state.cat = 'all';
      state.onlyAvailable = false;
      App.router.refresh();
    });

    paint();
  }

  App.views = App.views || {};
  App.views.equipmentList = { render: render };
})(window.App = window.App || {});
