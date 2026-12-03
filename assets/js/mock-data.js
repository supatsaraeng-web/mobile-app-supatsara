/* ============================================================
   mock-data.js — ข้อมูลจำลองแทนฐานข้อมูล
   ⚠️ ข้อมูลทั้งหมดในไฟล์นี้เป็นข้อมูลสมมติเพื่อสาธิตหน้าจอเท่านั้น
      ไม่ได้เชื่อมต่อฐานข้อมูล และไม่ใช่ข้อมูลจริงของหน่วยงานใด

   การจองใช้ "จำนวนวันนับจากวันนี้" (offset) เพื่อให้เดโมดูสมจริง
   ไม่ว่าจะเปิดไฟล์วันไหน — ไม่ได้หมายความว่ามีการจองจริงในระบบ
   ============================================================ */
(function (App) {
  'use strict';

  var U = App.utils;

  var CATEGORIES = [
    { id: 'scan', label: 'สแกนและบัตร' },
    { id: 'computer', label: 'คอมพิวเตอร์' },
    { id: 'av', label: 'เสียงและภาพ' },
    { id: 'network', label: 'เครือข่าย' },
    { id: 'office', label: 'สำนักงาน' }
  ];

  var EVENTS = [
    { id: 'EV-01', label: 'ปฐมนิเทศนักศึกษาใหม่' },
    { id: 'EV-02', label: 'อบรมความปลอดภัยไซเบอร์' },
    { id: 'EV-03', label: 'กิจกรรมวันสถาปนาองค์กร' },
    { id: 'EV-04', label: 'ประชุมผู้บริหารประจำเดือน' },
    { id: 'EV-99', label: 'งานอื่น / ไม่ระบุกิจกรรม' }
  ];

  var DEPARTMENTS = [
    'ฝ่ายเทคโนโลยีสารสนเทศ',
    'ฝ่ายกิจกรรมและประชาสัมพันธ์',
    'ฝ่ายวิชาการ',
    'ฝ่ายอาคารสถานที่',
    'ฝ่ายบริหารงานทั่วไป'
  ];

  var BORROW_RULES = [
    'ผู้ขอยืมต้องเป็นเจ้าหน้าที่หรือผู้จัดกิจกรรมที่ได้รับอนุมัติจากต้นสังกัด',
    'ต้องคืนอุปกรณ์ภายในวันที่ระบุในคำขอ หากเกินกำหนดต้องแจ้งผู้ดูแลล่วงหน้า',
    'ผู้ยืมรับผิดชอบความเสียหายที่เกิดจากการใช้งานผิดวิธีหรือการสูญหาย',
    'ห้ามส่งต่ออุปกรณ์ให้ผู้อื่นโดยไม่แจ้งผู้ดูแลอุปกรณ์',
    'ตรวจสอบจำนวนและสภาพอุปกรณ์ร่วมกับผู้ดูแลก่อนนำออกจากคลัง',
    'อุปกรณ์บางรายการต้องรับคู่มือและสาธิตการใช้งานก่อนนำไปใช้'
  ];

  var RAW_EQUIPMENT = [
    {
      id: 'EQ-001',
      code: 'SCN-001',
      name: 'เครื่องสแกน QR Code แบบตั้งโต๊ะ',
      category: 'scan',
      icon: 'scan',
      condition: 'ดี',
      conditionTone: 'success',
      location: 'คลังอุปกรณ์ อาคาร A ชั้น 1',
      custodian: 'ฝ่ายเทคโนโลยีสารสนเทศ',
      total: 8,
      maxDays: 3,
      requiresHandover: false,
      description:
        'ใช้สำหรับจุดเช็กชื่อหน้างาน สแกน QR ได้ทั้งแบบมีแสงและไม่มีแสง รองรับการเชื่อมต่อแบบ USB และ Wi-Fi',
      accessories: ['สาย USB-C 1 เส้น', 'อะแดปเตอร์ 5V', 'ขาตั้งแบบปรับมุมได้'],
      bookings: [
        { from: 0, to: 1, qty: 2 },
        { from: 4, to: 6, qty: 3 }
      ]
    },
    {
      id: 'EQ-002',
      code: 'CRD-002',
      name: 'เครื่องอ่านบัตรนักศึกษา/บัตรประชาชน',
      category: 'scan',
      icon: 'card',
      condition: 'ดีมาก',
      conditionTone: 'success',
      location: 'คลังอุปกรณ์ อาคาร A ชั้น 1',
      custodian: 'ฝ่ายเทคโนโลยีสารสนเทศ',
      total: 4,
      maxDays: 2,
      requiresHandover: false,
      description:
        'อ่านบัตรแบบแตะ (NFC) และแบบเสียบ เพื่อยืนยันตัวตนผู้เข้าร่วมกิจกรรม ณ จุดลงทะเบียน',
      accessories: ['สาย USB 1 เส้น', 'ซองกันฝุ่น'],
      bookings: [
        { from: 1, to: 2, qty: 1 }
      ]
    },
    {
      id: 'EQ-003',
      code: 'TAB-003',
      name: 'แท็บเล็ตสำหรับเช็กชื่อ (Android)',
      category: 'computer',
      icon: 'laptop',
      condition: 'ดี',
      conditionTone: 'success',
      location: 'ตู้เก็บอุปกรณ์ อาคาร B ชั้น 2',
      custodian: 'ฝ่ายกิจกรรมและประชาสัมพันธ์',
      total: 12,
      maxDays: 5,
      requiresHandover: false,
      description:
        'แท็บเล็ตพร้อมขาตั้งสำหรับเจ้าหน้าที่ใช้ค้นรายชื่อและสแกนบัตรหน้างาน แบตเตอรี่ใช้งานต่อเนื่องประมาณ 8 ชั่วโมง',
      accessories: ['แท่นชาร์จ 1 ชุด', 'เคสกันกระแทก', 'ปากกาสไตลัส'],
      bookings: [
        { from: 0, to: 0, qty: 6 },
        { from: 2, to: 3, qty: 4 }
      ]
    },
    {
      id: 'EQ-004',
      code: 'PRJ-004',
      name: 'เครื่องโปรเจกเตอร์แบบพกพา',
      category: 'av',
      icon: 'projector',
      condition: 'พอใช้',
      conditionTone: 'warn',
      location: 'ห้องควบคุมโสตทัศนูปกรณ์ อาคาร C',
      custodian: 'ฝ่ายโสตทัศนูปกรณ์',
      total: 5,
      maxDays: 3,
      requiresHandover: true,
      description:
        'ความสว่าง 3,000 ANSI Lumens เชื่อมต่อ HDMI และไร้สาย ต้องให้เจ้าหน้าที่สาธิตการใช้งานก่อนนำออกทุกครั้ง',
      accessories: ['รีโมท 1 ตัว', 'สาย HDMI 3 เมตร', 'กระเป๋าใส่เครื่อง'],
      bookings: [
        { from: 1, to: 2, qty: 2 }
      ]
    },
    {
      id: 'EQ-005',
      code: 'MIC-005',
      name: 'ชุดไมโครโฟนไร้สาย (2 ตัว)',
      category: 'av',
      icon: 'mic',
      condition: 'ดี',
      conditionTone: 'success',
      location: 'ห้องควบคุมโสตทัศนูปกรณ์ อาคาร C',
      custodian: 'ฝ่ายโสตทัศนูปกรณ์',
      total: 6,
      maxDays: 2,
      requiresHandover: true,
      description:
        'ชุดไมโครโฟนมือถือและหนีบเสื้อ พร้อมกล่องรับสัญญาณ ใช้กับงานบรรยายและพิธีเปิดงาน',
      accessories: ['กล่องรับสัญญาณ', 'ถ่าน AA 4 ก้อน', 'สายแจ็ค 3.5 มม.'],
      bookings: [
        { from: 0, to: 2, qty: 4 }
      ]
    },
    {
      id: 'EQ-006',
      code: 'NET-006',
      name: 'อินเทอร์เน็ตไร้สายพกพา (MiFi)',
      category: 'network',
      icon: 'wifi',
      condition: 'ดี',
      conditionTone: 'success',
      location: 'คลังอุปกรณ์ อาคาร A ชั้น 1',
      custodian: 'ฝ่ายเทคโนโลยีสารสนเทศ',
      total: 3,
      maxDays: 7,
      requiresHandover: false,
      description:
        'ปล่อยสัญญาณ Wi-Fi สำหรับจุดเช็กชื่อนอกอาคาร รองรับผู้เชื่อมต่อพร้อมกัน 10 เครื่อง แพ็กเกจรายเดือนจำกัด 30 GB',
      accessories: ['อะแดปเตอร์ USB-C', 'ซองกันน้ำ'],
      bookings: [
        { from: 0, to: 5, qty: 3 }
      ]
    },
    {
      id: 'EQ-007',
      code: 'OFF-007',
      name: 'เครื่องพิมพ์สติกเกอร์ติดหน้าอก',
      category: 'office',
      icon: 'printer',
      condition: 'ดีมาก',
      conditionTone: 'success',
      location: 'ห้องธุรการ อาคาร A ชั้น 3',
      custodian: 'ฝ่ายบริหารงานทั่วไป',
      total: 2,
      maxDays: 2,
      requiresHandover: false,
      description:
        'พิมพ์ป้ายชื่อผู้เข้าร่วมกิจกรรมขนาด 4×3 นิ้ว พร้อมม้วนสติกเกอร์เริ่มต้น 1 ม้วน',
      accessories: ['ม้วนสติกเกอร์ 100 ดวง', 'สายไฟ', 'คู่มือการใช้งาน'],
      bookings: [
        { from: 2, to: 2, qty: 1 }
      ]
    },
    {
      id: 'EQ-008',
      code: 'RAD-008',
      name: 'วิทยุสื่อสาร (Walkie-talkie) ชุด 4 เครื่อง',
      category: 'network',
      icon: 'radio',
      condition: 'พอใช้',
      conditionTone: 'warn',
      location: 'ห้องรักษาความปลอดภัย อาคาร A',
      custodian: 'ฝ่ายอาคารสถานที่',
      total: 5,
      maxDays: 4,
      requiresHandover: false,
      description:
        'ใช้ประสานงานระหว่างเจ้าหน้าที่หน้างาน ระยะรับสัญญาณประมาณ 1 กิโลเมตรในอาคาร',
      accessories: ['แท่นชาร์จ 1 ชุด', 'คลิปหนีบเข็มขัด'],
      bookings: []
    },
    {
      id: 'EQ-009',
      code: 'CAM-009',
      name: 'กล้องถ่ายภาพ DSLR พร้อมเลนส์',
      category: 'av',
      icon: 'camera',
      condition: 'ดี',
      conditionTone: 'success',
      location: 'ห้องประชาสัมพันธ์ อาคาร B',
      custodian: 'ฝ่ายกิจกรรมและประชาสัมพันธ์',
      total: 2,
      maxDays: 2,
      requiresHandover: true,
      description:
        'ใช้บันทึกภาพกิจกรรมและเก็บภาพหลักฐานการเข้าร่วม ต้องให้เจ้าหน้าที่ตรวจสอบสภาพก่อนและหลังใช้งาน',
      accessories: ['เลนส์ 18–55 มม.', 'แบตเตอรี่สำรอง', 'กระเป๋ากล้อง'],
      bookings: [
        { from: 1, to: 3, qty: 1 }
      ]
    },
    {
      id: 'EQ-010',
      code: 'PWR-010',
      name: 'รางไฟแบบพกพา (Power Strip) 6 ช่อง',
      category: 'office',
      icon: 'power',
      condition: 'ดี',
      conditionTone: 'success',
      location: 'คลังอุปกรณ์ อาคาร A ชั้น 1',
      custodian: 'ฝ่ายอาคารสถานที่',
      total: 10,
      maxDays: 7,
      requiresHandover: false,
      description:
        'จ่ายไฟสำหรับจุดเช็กชื่อและอุปกรณ์สำรองข้อมูล สายยาว 5 เมตร พร้อมเบรกเกอร์ตัดไฟ',
      accessories: [],
      bookings: []
    }
  ];

  /* ---------- แปลง offset วัน → วันที่จริง และเติมฟิลด์ช่วยคำนวณ ---------- */
  var today = U.todayISO();

  var equipment = RAW_EQUIPMENT.map(function (eq) {
    var item = Object.assign({}, eq, {
      bookings: (eq.bookings || []).map(function (b) {
        return {
          from: U.shiftISO(today, b.from),
          to: U.shiftISO(today, b.to),
          qty: b.qty
        };
      })
    });
    return item;
  });

  var byIdMap = equipment.reduce(function (map, eq) {
    map[eq.id] = eq;
    return map;
  }, {});

  function byId(id) {
    return byIdMap[id] || null;
  }

  function categoryLabel(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i].label;
    }
    return 'ไม่ระบุหมวด';
  }

  function eventLabel(id) {
    for (var i = 0; i < EVENTS.length; i++) {
      if (EVENTS[i].id === id) return EVENTS[i].label;
    }
    return '';
  }

  /* นับจำนวนที่ถูกจองทับซ้อนกับช่วงวันที่ที่ขอ (ISO string เทียบลำดับได้ตรง ๆ) */
  function bookingsInRange(eq, from, to) {
    if (!eq || !from || !to) return [];
    return eq.bookings.filter(function (b) {
      return !(b.to < from || b.from > to);
    });
  }

  function bookedQty(eq, from, to) {
    return bookingsInRange(eq, from, to).reduce(function (sum, b) {
      return sum + b.qty;
    }, 0);
  }

  function availableInRange(eq, from, to) {
    if (!eq) return 0;
    return Math.max(0, eq.total - bookedQty(eq, from, to));
  }

  function availableToday(eq) {
    var t = U.todayISO();
    return availableInRange(eq, t, t);
  }

  function upcomingBookings(eq, days) {
    var horizon = U.shiftISO(today, days || 21);
    return eq.bookings
      .filter(function (b) {
        return b.to >= today && b.from <= horizon;
      })
      .sort(function (a, b) {
        return a.from < b.from ? -1 : 1;
      });
  }

  /* ---------- ผู้ใช้จำลอง ---------- */
  var CURRENT_USER = {
    name: 'สุภัศรา พงษ์พันธ์',
    code: 'STF-2481',
    role: 'เจ้าหน้าที่หน้างาน (Staff)',
    department: 'ฝ่ายเทคโนโลยีสารสนเทศ',
    org: 'สำนักวิทยบริการ',
    email: 'supatsara.p@example.ac.th',
    phone: '0812345678',
    permissions: [
      'ขอยืมอุปกรณ์เพื่อสนับสนุนกิจกรรม',
      'ดูสถานะคำขอของตนเอง',
      'แก้ไขหรือยกเลิกแบบร่างคำขอ'
    ]
  };

  App.data = {
    CATEGORIES: CATEGORIES,
    EVENTS: EVENTS,
    DEPARTMENTS: DEPARTMENTS,
    BORROW_RULES: BORROW_RULES,
    equipment: equipment,
    currentUser: CURRENT_USER,
    byId: byId,
    categoryLabel: categoryLabel,
    eventLabel: eventLabel,
    bookingsInRange: bookingsInRange,
    bookedQty: bookedQty,
    availableInRange: availableInRange,
    availableToday: availableToday,
    upcomingBookings: upcomingBookings
  };
})(window.App = window.App || {});
