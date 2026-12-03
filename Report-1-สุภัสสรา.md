# Report-1: การเพิ่มช่องค้นหารายการจาก PHP Array (ไม่ใช้ฐานข้อมูล)

**โปรเจกต์:** ระบบเช็กชื่อเข้าร่วมกิจกรรม — วิทยาลัยอาชีวศึกษานครศรีธรรมราช (VCT)  
**สภาพแวดล้อม:** Vanilla PHP, HTML, CSS, Vanilla JavaScript บน XAMPP (ไม่ใช้ Framework และไม่ใช้ Database)  
**วันที่จัดทำรายงาน:** 26 พฤศจิกายน 2026  

---

## 1. ผลการตรวจสอบโค้ดเดิมและข้อเสนอแนะ

จากการตรวจสอบไฟล์ทั้งหมดในโปรเจกต์ก่อนเริ่มแก้ไข พบรายละเอียดดังนี้:
1. โปรเจกต์มีไฟล์ PHP หลักอยู่ 3 ไฟล์ ได้แก่ `index.php`, `login_handler.php` และ `manual_checkin_handler.php` โดยใช้โทนสีขาว–น้ำเงินแบบ Mobile-first UI (`.app-viewport`, `css/style.css`, `css/components.css`, `css/responsive.css`)
2. ในหน้า `WF-09` (Dashboard หน้างาน) ของ `index.php` มีช่องค้นหา `#dashSearchInput` แต่ทำงานด้วย JavaScript ฝั่งเบราว์เซอร์จากข้อมูลใน `js/mock-data.js` และใน `WF-11` มีช่อง `#manualSearchInput` ที่ยังไม่มีการค้นหาจากฝั่ง PHP Server
3. **ข้อเสนอแนะที่เลือกพัฒนา:** เพิ่มหน้า **`search_participants.php`** สำหรับ **ค้นหารายชื่อผู้เข้าร่วมกิจกรรมจาก PHP Array ฝั่งเซิร์ฟเวอร์** โดยรองรับการค้นหาจากชื่อ–นามสกุลแบบ **ไม่ต้องพิมพ์ครบทั้งคำ (Partial Name Search)** ผ่าน `HTTP GET` (`?q=...`), ไฮไลต์คำที่ตรงกัน, ป้องกัน XSS ด้วย `htmlspecialchars()`, และคง Mobile-first UI เดิมของระบบทุกประการ พร้อมเพิ่มปุ่มเชื่อมต่อไปยังหน้าค้นหาใน `index.php`

---

## 2. รายชื่อไฟล์ที่เปลี่ยนแปลงและเพิ่มใหม่

| ลำดับ | ชื่อไฟล์ | สถานะ | รายละเอียดการเปลี่ยนแปลง |
| :---: | :--- | :--- | :--- |
| 1 | `search_participants.php` | **เพิ่มใหม่** | หน้าค้นหารายชื่อผู้เข้าร่วมกิจกรรม 10 รายการจาก PHP Array (`$participants`) รองรับการค้นจากชื่อแบบบางส่วนด้วย `mb_stripos()` และแสดงผลใน Mobile-first UI เดิม |
| 2 | `index.php` | **แก้ไข** | เพิ่มลิงก์/ปุ่มเชื่อมต่อไปยัง `search_participants.php` ในแถบ `.simulator-control-panel`, หน้า `WF-09` (Dashboard หน้างาน), และหน้า `WF-11` (เช็กชื่อโดยเจ้าหน้าที่) |

> **หมายเหตุตามข้อจำกัด:** ไม่มีการลบไฟล์ใดๆ และไม่ได้แก้ไขไฟล์ที่ไม่เกี่ยวข้อง (`index.html`, `login_handler.php`, `manual_checkin_handler.php`, `css/*`, `js/*`, `docs/*` คงเดิม 100%)

---

## 3. โค้ดที่เพิ่มใหม่และแก้ไข

### 3.1 ไฟล์ใหม่: `search_participants.php` (ส่วน PHP Array และตรรกะการค้นหา)

```php
<?php
// 1. ข้อมูลผู้เข้าร่วมกิจกรรมจำลองในรูปแบบ PHP Array (Mock Data ในหน่วยความจำ)
$participants = [
    [
        "id"            => "67219100031",
        "name"          => "นางสาวสุภัสสรา เกลี้ยงดำ",
        "department"    => "แผนกวิชาคอมพิวเตอร์ธุรกิจ",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "checked_in",
        "status_label"  => "✓ เช็กชื่อแล้ว",
        "check_in_time" => "08:32:15 น."
    ],
    [
        "id"            => "67219100042",
        "name"          => "นางสาวกนกวรรณ แก้วหนู",
        "department"    => "แผนกวิชาการบัญชี",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "not_checked_in",
        "status_label"  => "○ ยังไม่มา",
        "check_in_time" => "-"
    ],
    // ... รวมทั้งหมด 10 รายการในไฟล์จริง
];

// 2. รับคำค้นหาจาก Query String (HTTP GET) และตัดช่องว่างหัว-ท้าย
$raw_query = isset($_GET["q"]) ? trim($_GET["q"]) : "";

/**
 * ตรวจสอบว่ามีคำค้นหาอยู่ในข้อความหรือไม่ (รองรับภาษาไทย UTF-8 และไม่สนตัวพิมพ์เล็ก-ใหญ่)
 */
function containsPartialText(string $haystack, string $needle): bool
{
    if ($needle === "") {
        return true;
    }
    if (function_exists("mb_stripos")) {
        return mb_stripos($haystack, $needle, 0, "UTF-8") !== false;
    }
    return stripos($haystack, $needle) !== false;
}

/**
 * ไฮไลต์คำค้นหาในชื่ออย่างปลอดภัยต่อ XSS
 */
function highlightMatchedName(string $text, string $needle): string
{
    if ($needle === "") {
        return htmlspecialchars($text, ENT_QUOTES, "UTF-8");
    }

    $pattern = "/(" . preg_quote($needle, "/") . ")/ui";
    $parts = preg_split($pattern, $text, -1, PREG_SPLIT_DELIM_CAPTURE);

    if (!is_array($parts)) {
        return htmlspecialchars($text, ENT_QUOTES, "UTF-8");
    }

    $output = "";
    foreach ($parts as $index => $part) {
        $escaped = htmlspecialchars($part, ENT_QUOTES, "UTF-8");
        if ($index % 2 === 1) {
            $output .= '<mark style="background:#fef08a; color:#0f172a; padding:0 2px; border-radius:4px;">' . $escaped . "</mark>";
        } else {
            $output .= $escaped;
        }
    }
    return $output;
}

// 3. กรองข้อมูลจาก PHP Array ด้วยการค้นหาชื่อแบบไม่ต้องพิมพ์ครบทั้งคำ
$filtered_participants = array_values(array_filter($participants, function ($person) use ($raw_query) {
    return containsPartialText($person["name"], $raw_query);
}));
```

### 3.2 ไฟล์ที่แก้ไข: `index.php`

เพิ่มทางเข้าสู่หน้าค้นหา `search_participants.php` ใน 3 จุดของ `index.php`:

1. **แถบเครื่องมือด้านบน (`.simulator-control-panel`)**
```html
<div class="sim-row">
    <span style="color: #94a3b8;">จำลองเงื่อนไข:</span>
    <div style="display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end;">
        <button type="button" class="sim-toggle-btn" id="btnToggleOffline">🌐 ออนไลน์</button>
        <button type="button" class="sim-toggle-btn" id="btnToggleGps">📍 GPS ในพื้นที่</button>
        <button type="button" class="sim-toggle-btn" id="btnToggleExpand">🖥️ ขยายจอ</button>
        <a href="search_participants.php" class="sim-toggle-btn" style="text-decoration: none; background: #0066cc; border-color: #38bdf8; color: #ffffff; font-weight: 700;">🔍 ค้นหารายชื่อ (PHP)</a>
    </div>
</div>
```

2. **หน้า `WF-09: Dashboard หน้างาน`**
```html
<div style="margin-top: 8px;">
    <a href="search_participants.php" class="btn btn-outline-blue btn-block btn-sm">🔍 ค้นหารายชื่อจาก PHP Array (Server)</a>
</div>
```

3. **หน้า `WF-11: เช็กชื่อโดยเจ้าหน้าที่`**
```html
<div style="margin-top: 6px; text-align: right;">
    <a href="search_participants.php" style="font-size: 12px; font-weight: 700; color: #0066cc; text-decoration: none;">
        🔍 เปิดหน้าค้นหารายชื่อจาก PHP Array ›
    </a>
</div>
```

---

## 4. ขั้นตอนการทดสอบบน XAMPP (5 กรณี)

### ขั้นตอนเตรียมการก่อนทดสอบ
1. เปิดโปรแกรม **XAMPP Control Panel** แล้วกด **Start** ที่โมดูล **Apache** (ไม่ต้องเปิด MySQL เพราะไม่ได้ใช้ฐานข้อมูล)
2. ตรวจสอบให้แน่ใจว่าโฟลเดอร์โปรเจกต์อยู่ใน `C:\xampp\htdocs\SupatsaraMobileApp` (หรือโฟลเดอร์ภายใต้ `htdocs`)
3. เปิดเว็บเบราว์เซอร์แล้วเข้าไปที่ `http://localhost/SupatsaraMobileApp/index.php` จากนั้นคลิกปุ่ม **`🔍 ค้นหารายชื่อ (PHP)`** ที่แถบด้านบน (หรือเข้าตรงที่ `http://localhost/SupatsaraMobileApp/search_participants.php`)

---

### กรณีทดสอบที่ 1: แสดงรายการทั้งหมดเมื่อยังไม่กรอกคำค้น
* **วิธีการทดสอบ:** เปิดหน้า `search_participants.php` โดยไม่พิมพ์คำค้นหา (หรือกดปุ่ม **"ล้างคำค้น"**)
* **ผลลัพธ์ที่คาดหวัง:**
  * URL คือ `.../search_participants.php`
  * แสดงข้อความสรุป `พบ 10 รายการ (จากทั้งหมด 10 รายการ)`
  * แสดงรายชื่อผู้เข้าร่วมทั้งหมด 10 คนจาก PHP Array พร้อมรหัสนักศึกษา แผนกวิชา เวลา และป้ายสถานะครบถ้วนในกรอบ Mobile-first UI

### กรณีทดสอบที่ 2: ค้นหาจากชื่อบางส่วน (ไม่ต้องพิมพ์ครบทั้งคำ)
* **วิธีการทดสอบ:** พิมพ์คำว่า **`สุภัส`** ลงในช่องค้นหาแล้วกดปุ่ม **`🔍 ค้นหารายชื่อ`** (และทดลองพิมพ์ **`สุ`**)
* **ผลลัพธ์ที่คาดหวัง:**
  * เมื่อค้นหา `"สุภัส"`: แสดงผล `พบ 1 รายการ (จากทั้งหมด 10 รายการ)` คือ `นางสาวสุภัสสรา เกลี้ยงดำ` พร้อมไฮไลต์สีเหลืองตรงคำว่า `สุภัส`
  * เมื่อค้นหา `"สุ"`: แสดงผล `พบ 4 รายการ` ที่มีคำว่า `สุ` อยู่ในชื่อหรือนามสกุล (`สุภัสสรา`, `สุธิดา`, `วงศ์สุวรรณ`, `สุขสำราญ`)

### กรณีทดสอบที่ 3: ค้นหาจากนามสกุลบางส่วน และกรณีมีช่องว่างเกิน
* **วิธีการทดสอบ:**
  1. พิมพ์คำว่า **`แก้ว`** แล้วกดค้นหา
  2. พิมพ์คำว่า **`  สุภัส  `** (มีช่องว่างหน้า–หลัง) แล้วกดค้นหา
* **ผลลัพธ์ที่คาดหวัง:**
  * คำค้น `"แก้ว"`: แสดงผล `พบ 2 รายการ` ได้แก่ `นางสาวกนกวรรณ แก้วหนู` และ `นางสาวปิยะธิดา แก้วมณี` พร้อมไฮไลต์คำว่า `แก้ว`
  * คำค้น `"  สุภัส  "`: ระบบใช้ `trim()` ตัดช่องว่างส่วนเกินออกและค้นพบ `นางสาวสุภัสสรา เกลี้ยงดำ` (`1 รายการ`)

### กรณีทดสอบที่ 4: ค้นหาชื่อที่ไม่มีอยู่ใน PHP Array
* **วิธีการทดสอบ:** พิมพ์คำว่า **`ไม่มีชื่อนี้`** (หรือชื่อที่ไม่อยู่ในชุดข้อมูล เช่น `สมศักดิ์`) แล้วกดปุ่มค้นหา
* **ผลลัพธ์ที่คาดหวัง:**
  * แสดงข้อความสรุป `พบ 0 รายการ (จากทั้งหมด 10 รายการ)`
  * แสดงการ์ดแจ้งเตือน `ไม่พบรายชื่อที่ตรงกับ "ไม่มีชื่อนี้"` พร้อมปุ่ม **`แสดงรายชื่อทั้งหมด (10 รายการ)`** เพื่อกดกลับมาดูรายการทั้งหมดได้ทันที

### กรณีทดสอบที่ 5: ทดสอบความปลอดภัย (XSS Prevention) และการนำทางจาก `index.php`
* **วิธีการทดสอบ:**
  1. พิมพ์ `<script>alert(1)</script>` ในช่องค้นหาแล้วกดค้นหา
  2. กดปุ่ม **`‹ กลับหน้าหลัก`** เพื่อกลับไป `index.php` แล้วทดลองสลับบทบาทเป็น **ผู้จัดงาน** (`WF-09`) และ **เจ้าหน้าที่** (`WF-11`) เพื่อกดลิงก์เข้าสู่ `search_participants.php`
* **ผลลัพธ์ที่คาดหวัง:**
  * เบราว์เซอร์ต้อง **ไม่แสดง Alert Popup** และแสดงข้อความ `<script>alert(1)</script>` เป็นตัวอักษรธรรมดาอย่างปลอดภัยด้วย `htmlspecialchars()`
  * ปุ่ม/ลิงก์จาก `index.php` ทั้งจากแถบด้านบน, `WF-09`, และ `WF-11` สามารถเปิดหน้า `search_participants.php` และกลับมา `index.php` ได้ถูกต้อง

---

## 5. ผลการตรวจสอบ Syntax และทดสอบผ่าน PHP CLI (`C:\xampp\php\php.exe`)

* `php -l index.php` → `No syntax errors detected`
* `php -l search_participants.php` → `No syntax errors detected`
* `php -l login_handler.php` → `No syntax errors detected`
* `php -l manual_checkin_handler.php` → `No syntax errors detected`
* ทดสอบประมวลผล `search_participants.php` ด้วย PHP CLI (`C:\xampp\php\php.exe`):
  * `q=""` → `10` รายการ
  * `q="สุภัส"` → `1` รายการ (มี `<mark>` ไฮไลต์)
  * `q="  สุภัส  "` → `1` รายการ (มี `<mark>` ไฮไลต์)
  * `q="สุ"` → `4` รายการ (มี `<mark>` ไฮไลต์)
  * `q="แก้ว"` → `2` รายการ (มี `<mark>` ไฮไลต์)
  * `q="ณัฐ"` → `2` รายการ (มี `<mark>` ไฮไลต์)
  * `q="ไม่มีชื่อนี้"` → `0` รายการ
  * `q="<script>alert(1)</script>"` → `0` รายการ (ปลอดภัยจาก XSS)
