/* ============================================================
   views/borrow-form.js — หน้าจอ "ฟอร์มขอยืมอุปกรณ์"
   - ตรวจสอบข้อมูล 2 ชั้น: รายฟิลด์ + สรุปข้อผิดพลาดด้านบน
   - ตรวจช่วงเวลาทับซ้อนกับกำหนดการจอง (mock) และจำนวนคงเหลือ
   - เมื่อผ่าน validation → ยืนยันใน dialog → บันทึกเป็น "แบบร่างในเครื่อง"
     ⚠️ ไม่มีการเรียก API และไม่แสดงว่าส่งถึงผู้ดูแลสำเร็จ
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;
  var ui = App.ui;

  var LABELS = {
    requester: 'ชื่อ-นามสกุล',
    department: 'หน่วยงาน/แผนก',
    phone: 'เบอร์โทรติดต่อ',
    qty: 'จำนวนที่ขอยืม',
    startDate: 'วันที่เริ่มยืม',
    endDate: 'วันที่คืน',
    purpose: 'วัตถุประสงค์',
    consent: 'การยอมรับข้อกำหนด'
  };

  function field(opts) {
    return '<div class="field" data-field="' + opts.name + '">' +
      '<label class="field__label" for="' + opts.name + '">' + opts.label +
        (opts.required
          ? ' <span class="field__req" aria-hidden="true">*</span>' +
            '<span class="sr-only">(จำเป็น)</span>'
          : '') +
      '</label>' +
      opts.control +
      (opts.hint ? '<p class="field__hint" id="hint-' + opts.name + '">' + opts.hint + '</p>' : '') +
      '<p class="field__error" id="err-' + opts.name + '" hidden></p>' +
    '</div>';
  }

  function render(params) {
    var eq = App.data.byId(params[0]);

    if (!eq) {
      return {
        title: 'ไม่พบอุปกรณ์',
        sub: 'ไม่สามารถเปิดฟอร์มขอยืมได้',
        tab: 'equipment',
        back: '#/equipment',
        html: ui.emptyState({
          icon: 'box',
          title: 'ไม่พบอุปกรณ์รหัสนี้',
          text: 'กรุณากลับไปเลือกรายการอุปกรณ์ใหม่',
          action: { href: '#/equipment', label: 'กลับไปรายการอุปกรณ์' }
        })
      };
    }

    var today = U.todayISO();
    var user = App.data.currentUser;
    var availNow = App.data.availableToday(eq);

    var deptOptions = App.data.DEPARTMENTS.map(function (d) {
      return '<option value="' + U.esc(d) + '"' +
        (d === user.department ? ' selected' : '') + '>' + U.esc(d) + '</option>';
    }).join('');

    var eventOptions = App.data.EVENTS.map(function (ev) {
      return '<option value="' + U.esc(ev.id) + '">' + U.esc(ev.label) + '</option>';
    }).join('');

    var accessories = eq.accessories.length
      ? '<fieldset class="fieldset">' +
          '<legend class="field__label">อุปกรณ์ประกอบ (ถ้าต้องการ)</legend>' +
          '<div class="check-list">' +
            eq.accessories.map(function (a, i) {
              return '<label class="check">' +
                '<input type="checkbox" name="acc" value="' + U.esc(a) + '" id="acc-' + i + '">' +
                '<span>' + U.esc(a) + '</span></label>';
            }).join('') +
          '</div>' +
        '</fieldset>'
      : '';

    return {
      title: 'ขอยืมอุปกรณ์',
      sub: eq.name,
      tab: 'equipment',
      back: '#/equipment/' + eq.id,
      html:
        '<div class="card" style="display:flex;gap:.75rem;align-items:flex-start">' +
          '<span class="icon-tile" data-cat="' + U.esc(eq.category) + '">' +
            ui.icon(eq.icon) + '</span>' +
          '<div style="min-width:0">' +
            '<p style="font-weight:800;font-size:.9375rem;line-height:1.35">' +
              U.esc(eq.name) + '</p>' +
            '<p class="field__hint">รหัส ' + U.esc(eq.code) + ' · ว่างวันนี้ ' +
              availNow + '/' + eq.total + ' ชิ้น · ยืมได้สูงสุด ' + eq.maxDays + ' วัน</p>' +
          '</div>' +
        '</div>' +

        '<form id="borrow-form" novalidate>' +

          '<div class="error-summary" id="error-summary" role="alert" tabindex="-1" hidden>' +
            '<strong>ยังบันทึกคำขอไม่ได้ กรุณาแก้ไขข้อมูลต่อไปนี้</strong>' +
            '<ul id="error-list"></ul>' +
          '</div>' +

          '<section class="form-section">' +
            '<h2 class="section-title"><span class="section-title__num">1</span>' +
              'ข้อมูลผู้ขอยืม</h2>' +

            field({
              name: 'requester',
              label: 'ชื่อ-นามสกุลผู้ขอยืม',
              required: true,
              control: '<input class="input" id="requester" name="requester" type="text" ' +
                'autocomplete="name" value="' + U.esc(user.name) + '" ' +
                'aria-describedby="hint-requester err-requester">',
              hint: 'ระบุชื่อผู้รับผิดชอบอุปกรณ์ตลอดระยะเวลาที่ยืม'
            }) +

            field({
              name: 'department',
              label: 'หน่วยงาน/แผนก',
              required: true,
              control: '<select class="select" id="department" name="department" ' +
                'aria-describedby="err-department">' +
                '<option value="">— เลือกหน่วยงาน —</option>' + deptOptions + '</select>'
            }) +

            field({
              name: 'phone',
              label: 'เบอร์โทรติดต่อ',
              required: true,
              control: '<input class="input" id="phone" name="phone" type="tel" ' +
                'inputmode="numeric" autocomplete="tel" maxlength="12" ' +
                'placeholder="0812345678" aria-describedby="hint-phone err-phone" ' +
                'value="' + U.esc(user.phone) + '">',
              hint: 'ใช้ติดต่อกรณีต้องเลื่อนวันรับหรือคืนอุปกรณ์'
            }) +
          '</section>' +

          '<section class="form-section">' +
            '<h2 class="section-title"><span class="section-title__num">2</span>' +
              'รายละเอียดการยืม</h2>' +

            field({
              name: 'qty',
              label: 'จำนวนที่ขอยืม (ชิ้น)',
              required: true,
              control: '<input class="input" id="qty" name="qty" type="number" ' +
                'inputmode="numeric" min="1" max="' + eq.total + '" step="1" value="1" ' +
                'aria-describedby="hint-qty err-qty">',
              hint: 'ว่างวันนี้ ' + availNow + ' ชิ้น — จำนวนที่ว่างจริงจะถูกคำนวณตามวันที่เลือก'
            }) +

            '<div class="grid-2">' +
              field({
                name: 'startDate',
                label: 'วันที่เริ่มยืม',
                required: true,
                control: '<input class="input" id="startDate" name="startDate" type="date" ' +
                  'min="' + today + '" value="' + today + '" ' +
                  'aria-describedby="err-startDate">',
                hint: ''
              }) +
              field({
                name: 'endDate',
                label: 'วันที่คืน',
                required: true,
                control: '<input class="input" id="endDate" name="endDate" type="date" ' +
                  'min="' + today + '" value="' + today + '" ' +
                  'aria-describedby="err-endDate">',
                hint: ''
              }) +
            '</div>' +

            field({
              name: 'event',
              label: 'กิจกรรมที่เกี่ยวข้อง',
              required: false,
              control: '<select class="select" id="event" name="event">' +
                '<option value="">— ไม่ระบุกิจกรรม —</option>' + eventOptions + '</select>',
              hint: 'ช่วยให้ผู้ดูแลอุปกรณ์จัดลำดับความสำคัญได้ (ไม่บังคับ)'
            }) +

            field({
              name: 'purpose',
              label: 'วัตถุประสงค์การใช้งาน',
              required: true,
              control: '<textarea class="textarea" id="purpose" name="purpose" ' +
                'maxlength="300" rows="4" placeholder="เช่น ใช้สแกนเช็กชื่อ ณ จุดลงทะเบียน ' +
                'กิจกรรมปฐมนิเทศ จำนวน 6 จุด" aria-describedby="hint-purpose err-purpose">' +
                '</textarea>',
              hint: '<span id="purpose-count">0</span>/300 ตัวอักษร (อย่างน้อย 15 ตัวอักษร)'
            }) +

            accessories +
          '</section>' +

          '<section class="form-section">' +
            '<h2 class="section-title"><span class="section-title__num">3</span>' +
              'ตรวจสอบและยอมรับ</h2>' +

            '<dl class="summary" id="summary"></dl>' +

            '<div style="margin-top:1rem">' +
              ui.notice(
                'warn',
                'ยังไม่มีระบบส่งคำขอ',
                'ต้นแบบนี้ไม่มี Backend — เมื่อกดบันทึก คำขอจะถูกเก็บไว้ในเบราว์เซอร์ ' +
                'ของคุณเท่านั้น และจะไม่ถูกส่งถึงผู้ดูแลอุปกรณ์'
              ) +
            '</div>' +

            '<div class="field" data-field="consent" style="margin-top:.25rem">' +
              '<label class="check" for="consent">' +
                '<input type="checkbox" id="consent" name="consent" ' +
                  'aria-describedby="err-consent">' +
                '<span>ข้าพเจ้ายอมรับข้อกำหนดการยืม และรับผิดชอบอุปกรณ์ตลอดระยะเวลา' +
                  'ที่ยืม รวมถึงความเสียหายจากการใช้งานผิดวิธี</span>' +
              '</label>' +
              '<p class="field__error" id="err-consent" hidden></p>' +
            '</div>' +
          '</section>' +

          '<div class="sticky-actions">' +
            '<button class="btn btn--primary btn--block" type="submit">' +
              ui.icon('checkCircle') + 'ตรวจสอบและบันทึกคำขอ</button>' +
            '<p class="action-note">ขั้นตอนถัดไป: ยืนยันในหน้าต่างสรุป — ' +
              'ระบบจะบันทึกเป็นแบบร่างในเครื่องนี้</p>' +
          '</div>' +
        '</form>',

      mount: mount
    };
  }

  function mount(root) {
    /* อ่านรหัสอุปกรณ์จาก hash โดยตรง เพื่อไม่ต้องพึ่งพา attribute เสริม */
    var eq = App.data.byId(
      (window.location.hash.match(/^#\/borrow\/([A-Za-z0-9_-]+)/) || [])[1]
    );

    if (!eq) return;

    var form = root.querySelector('#borrow-form');
    var summaryEl = root.querySelector('#summary');
    var errorSummary = root.querySelector('#error-summary');
    var errorList = root.querySelector('#error-list');
    var purposeInput = form.elements.purpose;
    var purposeCount = root.querySelector('#purpose-count');
    var startInput = form.elements.startDate;
    var endInput = form.elements.endDate;
    var qtyInput = form.elements.qty;

    form.noValidate = true;

    /* ---------- อ่านค่าจากฟอร์ม ---------- */
    function values() {
      var accs = Array.prototype.slice
        .call(form.querySelectorAll('input[name="acc"]:checked'))
        .map(function (el) { return el.value; });

      return {
        requester: form.elements.requester.value.trim(),
        department: form.elements.department.value,
        phone: form.elements.phone.value.trim(),
        qty: String(form.elements.qty.value).trim(),
        startDate: form.elements.startDate.value,
        endDate: form.elements.endDate.value,
        event: form.elements.event.value,
        purpose: form.elements.purpose.value.trim(),
        consent: form.elements.consent.checked,
        accessories: accs
      };
    }

    function maxAvailable(v) {
      if (!v.startDate || !v.endDate || v.endDate < v.startDate) return null;
      return App.data.availableInRange(eq, v.startDate, v.endDate);
    }

    /* ---------- Validation ---------- */
    function validate(v) {
      var errs = {};
      var today = U.todayISO();
      var avail = maxAvailable(v);

      if (!v.requester) {
        errs.requester = 'กรุณากรอกชื่อ-นามสกุลผู้ขอยืม';
      } else if (v.requester.length < 3) {
        errs.requester = 'ชื่อผู้ขอยืมสั้นเกินไป';
      }

      if (!v.department) {
        errs.department = 'กรุณาเลือกหน่วยงาน/แผนก';
      }

      var phone = U.digits(v.phone);
      if (!phone) {
        errs.phone = 'กรุณากรอกเบอร์โทรติดต่อ';
      } else if (!/^0[0-9]{8,9}$/.test(phone)) {
        errs.phone = 'เบอร์โทรไม่ถูกต้อง ตัวอย่าง 0812345678';
      }

      if (!v.startDate) {
        errs.startDate = 'กรุณาเลือกวันที่เริ่มยืม';
      } else if (v.startDate < today) {
        errs.startDate = 'วันที่เริ่มยืมต้องไม่เป็นวันในอดีต';
      }

      if (!v.endDate) {
        errs.endDate = 'กรุณาเลือกวันที่คืน';
      } else if (v.startDate && v.endDate < v.startDate) {
        errs.endDate = 'วันที่คืนต้องไม่ก่อนวันที่เริ่มยืม';
      } else if (v.startDate && (U.diffDays(v.startDate, v.endDate) + 1) > eq.maxDays) {
        errs.endDate = 'อุปกรณ์นี้ยืมได้สูงสุด ' + eq.maxDays + ' วัน';
      }

      var qty = Number(v.qty);
      if (!v.qty || !isFinite(qty)) {
        errs.qty = 'กรุณากรอกจำนวนเป็นตัวเลข';
      } else if (!Number.isInteger(qty) || qty < 1) {
        errs.qty = 'จำนวนต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป';
      } else if (qty > eq.total) {
        errs.qty = 'อุปกรณ์นี้มีทั้งหมด ' + eq.total + ' ชิ้น';
      } else if (avail !== null && qty > avail) {
        errs.qty = avail === 0
          ? 'ไม่เหลืออุปกรณ์ว่างในช่วงวันที่เลือก กรุณาเปลี่ยนช่วงวันที่'
          : 'ในช่วงวันที่เลือก ว่างเพียง ' + avail + ' ชิ้น';
      }

      if (!v.purpose) {
        errs.purpose = 'กรุณาระบุวัตถุประสงค์การใช้งาน';
      } else if (v.purpose.length < 15) {
        errs.purpose = 'ระบุวัตถุประสงค์อย่างน้อย 15 ตัวอักษร';
      }

      if (!v.consent) {
        errs.consent = 'กรุณายอมรับข้อกำหนดการยืมก่อนบันทึกคำขอ';
      }

      return errs;
    }

    /* ---------- แสดง/ลบข้อผิดพลาดรายฟิลด์ ---------- */
    var FIELDS = Object.keys(LABELS);

    function paintErrors(errs) {
      FIELDS.forEach(function (name) {
        var box = root.querySelector('#err-' + name);
        var wrap = form.querySelector('[data-field="' + name + '"]');
        var el = form.elements[name];
        var msg = errs[name];

        if (box) {
          box.textContent = msg || '';
          box.hidden = !msg;
        }

        if (wrap) wrap.classList.toggle('is-invalid', !!msg);

        if (el && el.setAttribute) {
          if (msg) {
            el.setAttribute('aria-invalid', 'true');
          } else {
            el.removeAttribute('aria-invalid');
          }
        }
      });

      var names = Object.keys(errs);

      if (!names.length) {
        errorSummary.hidden = true;
        errorList.innerHTML = '';
        return;
      }

      errorList.innerHTML = names.map(function (name) {
        return '<li><button type="button" data-focus="' + name + '">' +
          U.esc(LABELS[name]) + ': ' + U.esc(errs[name]) + '</button></li>';
      }).join('');

      errorSummary.hidden = false;
    }

    /* ---------- สรุปข้อมูลสด ---------- */
    function paintSummary() {
      var v = values();
      var avail = maxAvailable(v);

      summaryEl.innerHTML =
        ui.row('อุปกรณ์', eq.name) +
        ui.row('จำนวน', v.qty ? v.qty + ' ชิ้น' : '—') +
        ui.row('ช่วงเวลา', U.range(v.startDate, v.endDate)) +
        ui.row('ระยะเวลา', U.durationLabel(v.startDate, v.endDate)) +
        ui.row('ผู้ขอยืม', v.requester) +
        ui.row('หน่วยงาน', v.department) +
        ui.row('ว่างในช่วงนี้', avail === null ? '—' : avail + ' ชิ้น');

      /* hint ของจำนวนอัปเดตตามช่วงวันที่ */
      var hintQty = root.querySelector('#hint-qty');
      if (hintQty) {
        hintQty.textContent = avail === null
          ? 'ว่างวันนี้ ' + App.data.availableToday(eq) + ' ชิ้น'
          : 'ในช่วงวันที่เลือก ว่าง ' + avail + ' ชิ้น จากทั้งหมด ' + eq.total + ' ชิ้น';
      }

      if (qtyInput) qtyInput.max = String(avail === null ? eq.total : Math.max(1, avail));
    }

    /* ---------- ผูก event ---------- */
    form.addEventListener('input', function (e) {
      if (e.target === purposeInput) {
        purposeCount.textContent = String(purposeInput.value.length);
      }
      paintSummary();
    });

    form.addEventListener('change', function (e) {
      if (e.target === startInput) {
        endInput.min = startInput.value || U.todayISO();
        if (endInput.value && endInput.value < startInput.value) {
          endInput.value = startInput.value;
        }
      }
      paintSummary();
    });

    /* จัดรูปแบบเบอร์โทรเมื่อออกจากช่อง (ไม่บังคับ) */
    form.elements.phone.addEventListener('blur', function () {
      var d = U.digits(this.value);
      if (d.length >= 9) this.value = U.formatPhone(d);
    });

    /* คลิกจากสรุปข้อผิดพลาด → โฟกัสฟิลด์นั้น */
    errorList.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-focus]');
      if (!btn) return;
      var name = btn.getAttribute('data-focus');
      var el = form.elements[name];
      if (el && el.focus) {
        el.focus();
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    });

    /* ---------- ส่งฟอร์ม ---------- */
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var v = values();
      var errs = validate(v);
      var names = Object.keys(errs);

      paintErrors(errs);

      if (names.length) {
        errorSummary.focus({ preventScroll: true });
        errorSummary.scrollIntoView({ block: 'center', behavior: 'smooth' });
        ui.toast('ยังบันทึกไม่ได้ — มี ' + names.length + ' จุดที่ต้องแก้ไข', 'warn');
        return;
      }

      var html = '<p>ระบบจะบันทึกคำขอต่อไปนี้เป็น ' +
        '<strong>แบบร่างในเครื่องของคุณ</strong> ' +
        'ยังไม่ถูกส่งถึงผู้ดูแลอุปกรณ์</p>' +
        '<dl class="summary summary--dialog">' +
          ui.row('อุปกรณ์', eq.name) +
          ui.row('จำนวน', v.qty + ' ชิ้น') +
          ui.row('ช่วงเวลา', U.range(v.startDate, v.endDate)) +
          ui.row('ผู้ขอยืม', v.requester) +
          ui.row('หน่วยงาน', v.department) +
          ui.row('ติดต่อ', U.formatPhone(v.phone)) +
        '</dl>';

      ui.confirm({
        title: 'ยืนยันการบันทึกแบบร่าง',
        html: html,
        confirmText: 'บันทึกแบบร่างในเครื่อง',
        cancelText: 'กลับไปแก้ไข'
      }).then(function (ok) {
        if (!ok) return;

        var result = App.store.add({
          equipmentId: eq.id,
          equipmentName: eq.name,
          equipmentCode: eq.code,
          equipmentIcon: eq.icon,
          equipmentCategory: eq.category,
          custodian: eq.custodian,
          qty: Number(v.qty),
          startDate: v.startDate,
          endDate: v.endDate,
          requester: v.requester,
          department: v.department,
          phone: U.digits(v.phone),
          eventId: v.event,
          eventLabel: v.event ? App.data.eventLabel(v.event) : '',
          purpose: v.purpose,
          accessories: v.accessories
        });

        if (!result.stored) {
          ui.toast('บันทึกได้ชั่วคราวในหน่วยความจำเท่านั้น (ปิดแท็บแล้วข้อมูลจะหาย)', 'warn');
        }

        App.router.go('#/sent/' + result.draft.id);
      });
    });

    /* ---------- เริ่มต้น ---------- */
    purposeCount.textContent = '0';
    endInput.min = startInput.value || U.todayISO();
    paintSummary();
  }

  App.views = App.views || {};
  App.views.borrowForm = { render: render };
})(window.App = window.App || {});
