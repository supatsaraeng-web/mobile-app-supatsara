<?php
/**
 * search_participants.php — ระบบค้นหารายชื่อผู้เข้าร่วมกิจกรรมจาก PHP Array (ไม่ใช้ฐานข้อมูล)
 * วิทยาลัยอาชีวศึกษานครศรีธรรมราช (VCT)
 *
 * คุณสมบัติ:
 * 1. ใช้ Vanilla PHP ไม่ใช้ Framework และไม่เชื่อมต่อ Database
 * 2. เก็บข้อมูลผู้เข้าร่วมใน PHP Array ($participants)
 * 3. รองรับการค้นหาจากชื่อ-นามสกุลแบบบางส่วน (Partial Name Search) ไม่ต้องพิมพ์ครบทั้งคำ
 * 4. ป้องกัน XSS ด้วย htmlspecialchars() และคง Mobile-first UI โทนขาว-น้ำเงินเดิม 100%
 */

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
    [
        "id"            => "67219100055",
        "name"          => "นายธนภัทร ใจดี",
        "department"    => "แผนกวิชาช่างไฟฟ้ากำลัง",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "checked_in",
        "status_label"  => "✓ เช็กชื่อแล้ว",
        "check_in_time" => "08:25:10 น."
    ],
    [
        "id"            => "67219100067",
        "name"          => "นายณัฐวุฒิ สดใส",
        "department"    => "แผนกวิชาการตลาด",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "late",
        "status_label"  => "⚠️ มาสาย",
        "check_in_time" => "08:48:30 น."
    ],
    [
        "id"            => "67219100074",
        "name"          => "นางสาวสุธิดา รักเรียน",
        "department"    => "แผนกวิชาคอมพิวเตอร์ธุรกิจ",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "checked_in",
        "status_label"  => "✓ เช็กชื่อแล้ว",
        "check_in_time" => "08:28:40 น."
    ],
    [
        "id"            => "67219100081",
        "name"          => "นายณัฐพงษ์ วงศ์สุวรรณ",
        "department"    => "แผนกวิชาเทคโนโลยีสารสนเทศ",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "checked_in",
        "status_label"  => "✓ เช็กชื่อแล้ว",
        "check_in_time" => "08:30:05 น."
    ],
    [
        "id"            => "67219100093",
        "name"          => "นางสาวพิมพ์ชนก สุขสำราญ",
        "department"    => "แผนกวิชาการโรงแรม",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "late",
        "status_label"  => "⚠️ มาสาย",
        "check_in_time" => "08:52:12 น."
    ],
    [
        "id"            => "67219100105",
        "name"          => "นายกิตติศักดิ์ มั่นคง",
        "department"    => "แผนกวิชาช่างยนต์",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "not_checked_in",
        "status_label"  => "○ ยังไม่มา",
        "check_in_time" => "-"
    ],
    [
        "id"            => "67219100112",
        "name"          => "นางสาวปิยะธิดา แก้วมณี",
        "department"    => "แผนกวิชาการบัญชี",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "checked_in",
        "status_label"  => "✓ เช็กชื่อแล้ว",
        "check_in_time" => "08:19:50 น."
    ],
    [
        "id"            => "67219100128",
        "name"          => "นายอภิสิทธิ์ พงศ์ไพบูลย์",
        "department"    => "แผนกวิชาคอมพิวเตอร์ธุรกิจ",
        "event_name"    => "ปฐมนิเทศนักศึกษาใหม่",
        "session_name"  => "รอบ 1: ภาคเช้า",
        "status"        => "checked_in",
        "status_label"  => "✓ เช็กชื่อแล้ว",
        "check_in_time" => "08:34:22 น."
    ]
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

$total_count = count($participants);
$found_count = count($filtered_participants);
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>ค้นหารายชื่อผู้เข้าร่วมกิจกรรม (PHP Array) — วิทยาลัยอาชีวศึกษานครศรีธรรมราช</title>
    <!-- ใช้ CSS เดิมทั้งหมดเพื่อรักษา Mobile-first UI โทนขาว-น้ำเงิน -->
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/components.css">
    <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

<div class="app-viewport">

    <!-- แถบแจ้งเตือนโหมดจำลอง PHP Array -->
    <div class="mock-notice-bar" role="alert">
        <span>⚠️ โหมดจำลอง PHP Server — ค้นหาข้อมูลจาก PHP Array ในหน่วยความจำ (ยังไม่ใช้ฐานข้อมูล)</span>
    </div>

    <!-- Status Bar -->
    <div class="ios-status-bar">
        <span>07:00</span>
        <div class="ios-status-icons">
            <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><rect x="0" y="8" width="2.5" height="3" rx="0.5"/><rect x="4" y="5" width="2.5" height="6" rx="0.5"/><rect x="8" y="2.5" width="2.5" height="8.5" rx="0.5"/><rect x="12" y="0" width="2.5" height="11" rx="0.5"/></svg>
            <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><path d="M7.5 2C9.8 2 11.9 2.9 13.5 4.4L14.7 3.2C12.8 1.4 10.3 0.3 7.5 0.3C4.7 0.3 2.2 1.4 0.3 3.2L1.5 4.4C3.1 2.9 5.2 2 7.5 2ZM7.5 5.5C8.9 5.5 10.2 6.1 11.2 7L12.4 5.8C11.1 4.6 9.4 3.8 7.5 3.8C5.6 3.8 3.9 4.6 2.6 5.8L3.8 7C4.8 6.1 6.1 5.5 7.5 5.5ZM7.5 9C8.3 9 9 9.7 9 10.5C9 10.8 8.8 11 8.5 11H6.5C6.2 11 6 10.8 6 10.5C6 9.7 6.7 9 7.5 9Z"/></svg>
            <svg width="22" height="11" viewBox="0 0 22 11" fill="none" stroke="currentColor" stroke-width="1"><rect x="0.5" y="0.5" width="18" height="10" rx="2.5"/><rect x="2" y="2" width="13" height="7" rx="1.5" fill="currentColor"/><path d="M20 3.5V7.5" stroke-linecap="round"/></svg>
        </div>
    </div>

    <!-- Browser Bar -->
    <div class="ios-browser-bar">
        <div class="ios-url-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span>attendance.vct.ac.th/search_participants.php</span>
        </div>
    </div>

    <main class="app-content" style="padding-bottom: 30px;">

        <!-- ปุ่มกลับหน้าหลักและหัวข้อ -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <a href="index.php" class="btn-header-back" style="text-decoration: none;">
                <span>‹ กลับหน้าหลัก</span>
            </a>
            <span class="pill-tag-blue">PHP Array Search</span>
        </div>

        <h1 style="font-size: 19px; font-weight: 800; color: #0f172a; margin-bottom: 4px;">
            ค้นหารายชื่อผู้เข้าร่วมกิจกรรม
        </h1>
        <p style="font-size: 12px; color: #64748b; margin-bottom: 12px;">
            กิจกรรม: ปฐมนิเทศนักศึกษาใหม่ (รอบ 1: ภาคเช้า)
        </p>

        <!-- กล่องฟอร์มค้นหา (ส่งค่าผ่าน HTTP GET) -->
        <div class="card-vct card-vct-tint" style="padding: 14px;">
            <form method="GET" action="search_participants.php">
                <label for="searchNameInput" style="display: block; font-size: 13px; font-weight: 700; color: #0056b3; margin-bottom: 6px;">
                    🔍 ค้นหาจากชื่อ-สกุล (ไม่ต้องพิมพ์ครบทั้งคำ)
                </label>
                <div style="display: flex; gap: 6px; margin-bottom: 8px;">
                    <input
                        type="text"
                        id="searchNameInput"
                        name="q"
                        class="vct-input"
                        placeholder="เช่น สุภัส, แก้ว, ณัฐ, ใจดี..."
                        value="<?= htmlspecialchars($raw_query, ENT_QUOTES, "UTF-8") ?>"
                        autocomplete="off"
                    >
                </div>
                <div style="display: flex; gap: 8px;">
                    <button type="submit" class="btn btn-blue btn-sm btn-block">
                        🔍 ค้นหารายชื่อ
                    </button>
                    <?php if ($raw_query !== ""): ?>
                        <a href="search_participants.php" class="btn btn-outline-blue btn-sm" style="white-space: nowrap;">
                            ล้างคำค้น
                        </a>
                    <?php endif; ?>
                </div>
            </form>

            <!-- ตัวอย่างคำค้นสำหรับทดสอบอย่างรวดเร็ว -->
            <div style="margin-top: 10px; font-size: 11px; color: #64748b; display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                <span>ทดลองค้น:</span>
                <a href="search_participants.php?q=<?= urlencode("สุภัส") ?>" class="status-pill-gray" style="text-decoration: none;">สุภัส</a>
                <a href="search_participants.php?q=<?= urlencode("แก้ว") ?>" class="status-pill-gray" style="text-decoration: none;">แก้ว</a>
                <a href="search_participants.php?q=<?= urlencode("ณัฐ") ?>" class="status-pill-gray" style="text-decoration: none;">ณัฐ</a>
            </div>
        </div>

        <!-- แถบสรุปผลการค้นหา -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 0 2px;">
            <div style="font-size: 13px; font-weight: 800; color: #0f172a;">
                พบ <?= $found_count ?> รายการ
                <span style="font-weight: 600; color: #64748b;">(จากทั้งหมด <?= $total_count ?> รายการ)</span>
            </div>
            <?php if ($raw_query !== ""): ?>
                <span class="status-pill-navy">
                    คำค้น: "<?= htmlspecialchars($raw_query, ENT_QUOTES, "UTF-8") ?>"
                </span>
            <?php endif; ?>
        </div>

        <!-- รายการผลลัพธ์ -->
        <?php if ($found_count > 0): ?>
            <div class="attendee-list">
                <?php foreach ($filtered_participants as $person): ?>
                    <?php
                        $pill_class = "status-pill-gray";
                        if ($person["status"] === "checked_in") {
                            $pill_class = "status-pill-green";
                        } elseif ($person["status"] === "late") {
                            $pill_class = "status-pill-orange";
                        }
                    ?>
                    <div class="attendee-row-card" style="align-items: flex-start; gap: 8px;">
                        <div class="attendee-left-col" style="align-items: flex-start;">
                            <div class="attendee-avatar-img" style="background: #e8f3ff; color: #0056b3; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14px;">
                                <?= htmlspecialchars(mb_substr($person["id"], -2, 2, "UTF-8"), ENT_QUOTES, "UTF-8") ?>
                            </div>
                            <div>
                                <div class="attendee-name" style="font-size: 14px;">
                                    <?= highlightMatchedName($person["name"], $raw_query) ?>
                                </div>
                                <div class="attendee-sub">
                                    รหัส: <strong><?= htmlspecialchars($person["id"], ENT_QUOTES, "UTF-8") ?></strong>
                                </div>
                                <div class="attendee-sub">
                                    <?= htmlspecialchars($person["department"], ENT_QUOTES, "UTF-8") ?>
                                </div>
                                <div class="attendee-sub" style="margin-top: 2px; color: #475569;">
                                    ⏰ เวลาเช็กชื่อ: <?= htmlspecialchars($person["check_in_time"], ENT_QUOTES, "UTF-8") ?>
                                </div>
                            </div>
                        </div>
                        <div style="flex-shrink: 0;">
                            <span class="<?= $pill_class ?>">
                                <?= htmlspecialchars($person["status_label"], ENT_QUOTES, "UTF-8") ?>
                            </span>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php else: ?>
            <!-- กรณีไม่พบรายชื่อที่ตรงกับคำค้น -->
            <div class="card-vct" style="text-align: center; border-color: #fca5a5; background: #fffafb; padding: 22px 16px;">
                <div style="font-size: 32px; margin-bottom: 6px;">🔎</div>
                <div style="font-size: 15px; font-weight: 800; color: #dc2626; margin-bottom: 4px;">
                    ไม่พบรายชื่อที่ตรงกับ "<?= htmlspecialchars($raw_query, ENT_QUOTES, "UTF-8") ?>"
                </div>
                <p style="font-size: 12px; color: #64748b; margin-bottom: 12px;">
                    ลองค้นหาด้วยชื่อหรือนามสกุลบางส่วน เช่น "สุภัส", "กนก", หรือ "ใจดี"
                </p>
                <a href="search_participants.php" class="btn btn-outline-blue btn-sm">
                    แสดงรายชื่อทั้งหมด (<?= $total_count ?> รายการ)
                </a>
            </div>
        <?php endif; ?>

    </main>

</div>

</body>
</html>
