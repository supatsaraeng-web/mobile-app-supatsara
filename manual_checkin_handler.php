<?php
/**
 * manual_checkin_handler.php — PHP Form Handler สำหรับรับข้อมูลเช็กชื่อสำรองโดยเจ้าหน้าที่ (WF-11)
 * วิทยาลัยอาชีวศึกษานครศรีธรรมราช (VCT)
 * 
 * ข้อกำหนด:
 * 1. ใช้ Vanilla PHP
 * 2. Server-side validation อย่างรัดกุม
 * 3. ใช้ htmlspecialchars() เมื่อแสดงข้อความของผู้ใช้
 * 4. ไม่มีการอ้างว่าบันทึกฐานข้อมูลจริง (เน้นย้ำว่าเป็น Mock/RAM)
 * 5. ดีไซน์สอดคล้องกับธีมขาว-น้ำเงินเดิม 100%
 */

// 1. ตรวจสอบว่าส่งคำขอมาด้วยวิธี POST หรือไม่
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: index.php");
    exit;
}

// 2. รับค่าและทำความสะอาดข้อมูลเบื้องต้น (Data Sanitization & Cleaning)
$student_id   = isset($_POST["student_id"])   ? trim($_POST["student_id"])   : "";
$student_name = isset($_POST["student_name"]) ? trim($_POST["student_name"]) : "";
$event_name   = isset($_POST["event_name"])   ? trim($_POST["event_name"])   : "ปฐมนิเทศนักศึกษาใหม่";
$session_name = isset($_POST["session_name"]) ? trim($_POST["session_name"]) : "รอบ 1: ภาคเช้า";
$check_type   = isset($_POST["check_type"])   ? trim($_POST["check_type"])   : "in";
$reason       = isset($_POST["reason"])       ? trim($_POST["reason"])       : "";
$notes        = isset($_POST["notes"])        ? trim($_POST["notes"])        : "";

$errors = [];

// 3. รายการเหตุผลที่ได้รับอนุญาตให้ใช้ในการทำรายการสำรอง (Whitelist Validation)
$allowed_reasons = [
    "มือถือแบตหมด",
    "ไม่มีสัญญาณอินเทอร์เน็ต",
    "กล้องโทรศัพท์ขัดข้อง",
    "อยู่นอกพื้นที่ / GPS คลาดเคลื่อน",
    "ลืมนำสมาร์ตโฟนมา",
    "กรณีฉุกเฉินอื่นๆ"
];

// 4. การตรวจสอบความถูกต้องฝั่งเซิร์ฟเวอร์ (Server-Side Validation)
// 4.1 ตรวจสอบรหัสนักศึกษา
if (empty($student_id)) {
    $errors[] = "กรุณาระบุรหัสนักศึกษา";
} elseif (!ctype_digit($student_id)) {
    $errors[] = "รหัสนักศึกษาต้องเป็นตัวเลขเท่านั้น";
} elseif (strlen($student_id) !== 11) {
    $errors[] = "รหัสนักศึกษาต้องมีความยาว 11 หลัก (ตัวอย่าง: 67219100031)";
}

// 4.2 ตรวจสอบชื่อ-นามสกุล
if (empty($student_name)) {
    $errors[] = "กรุณาระบุชื่อ-นามสกุลนักศึกษา";
}

// 4.3 ตรวจสอบประเภทการเช็กชื่อ
if (!in_array($check_type, ["in", "out"], true)) {
    $errors[] = "ประเภทการเช็กชื่อไม่ถูกต้อง (ต้องเป็น 'เข้า' หรือ 'ออก')";
}

// 4.4 ตรวจสอบเหตุผลบังคับ (Mandatory Reason)
if (empty($reason)) {
    $errors[] = "กรุณาเลือกเหตุผลการทำรายการสำรอง (ข้อบังคับสำหรับ Audit Log)";
} elseif (!in_array($reason, $allowed_reasons, true)) {
    $errors[] = "เหตุผลที่เลือกไม่อยู่ในรายการที่ระบบกำหนด";
}

// 4.5 ตรวจสอบหมายเหตุเพิ่มเติม
if (mb_strlen($notes, "UTF-8") > 300) {
    $errors[] = "หมายเหตุเพิ่มเติมต้องมีความยาวไม่เกิน 300 ตัวอักษร";
}

// ข้อมูลเมทาดาทาฝั่งเซิร์ฟเวอร์
$server_timestamp = date("d/m/Y H:i:s");
$is_success       = empty($errors);
$check_type_th    = ($check_type === "in") ? "เช็กชื่อเข้า (Check-in)" : "เช็กชื่อออก (Check-out)";
$officer_name     = "นางสาวกนกวรรณ แก้วหนู (เจ้าหน้าที่หน้างาน / Staff)";
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>ผลการทำรายการเช็กชื่อสำรอง (PHP Form Handler)</title>
    <!-- ใช้ CSS เดิมเพื่อให้สไตล์กลมกลืนกับแอปพลิเคชัน 100% -->
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/components.css">
    <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

<div class="app-viewport">

    <!-- แถบแจ้งเตือนเงื่อนไข Mock Data สำคัญ -->
    <div class="mock-notice-bar" role="alert">
        <span>⚠️ โหมดจำลอง PHP Server — ข้อมูลนี้ประมวลผลใน RAM ยังไม่มีการบันทึกฐานข้อมูลจริง</span>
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
            <span>attendance.vct.ac.th/manual_checkin_handler.php</span>
        </div>
    </div>

    <main class="app-content" style="padding-bottom: 30px;">

        <?php if ($is_success): ?>
            <!-- ==========================================
                 กรณีที่ 1: ผ่านการตรวจสอบและทำรายการสำเร็จ
                 ========================================== -->
            <div style="text-align: center; margin-top: 10px;">
                <div class="seal-rosette-wrapper">
                    <span class="confetti-sparkle" style="top: 0; left: 6px;">🎉</span>
                    <span class="confetti-sparkle" style="top: 8px; right: 8px;">✨</span>
                    <div class="seal-rosette-green">✓</div>
                </div>
                <h2 style="font-size: 20px; font-weight: 800; color: #22c55e;">เช็กชื่อโดยเจ้าหน้าที่สำเร็จ</h2>
                <p style="font-size: 13px; color: #64748b; margin-top: 2px;">PHP Server บันทึกข้อมูลจำลองลงหน่วยความจำเรียบร้อย</p>
            </div>

            <!-- กล่องแสดงรายละเอียดข้อมูลที่ผู้ใช้ส่งมา (ปลอดภัยด้วย htmlspecialchars) -->
            <div class="card-vct" style="margin-top: 14px;">
                <div style="font-size: 14px; font-weight: 800; color: #0056b3; border-bottom: 1.5px solid #d4e7fc; padding-bottom: 8px; margin-bottom: 10px;">
                    📝 รายละเอียดข้อมูลที่ส่งมาจากฟอร์ม
                </div>

                <div style="font-size: 13px; color: #334155; display: flex; flex-direction: column; gap: 8px;">
                    <div>
                        🎓 <strong>นักศึกษา:</strong> 
                        <span style="font-weight: 700; color: #0f172a;">
                            <?= htmlspecialchars($student_name, ENT_QUOTES, "UTF-8") ?>
                        </span>
                    </div>
                    <div>
                        🆔 <strong>รหัสนักศึกษา:</strong> 
                        <span style="font-family: monospace; font-weight: 700; color: #0066cc;">
                            <?= htmlspecialchars($student_id, ENT_QUOTES, "UTF-8") ?>
                        </span>
                    </div>
                    <div>
                        📌 <strong>กิจกรรม / รอบ:</strong> 
                        <span><?= htmlspecialchars($event_name, ENT_QUOTES, "UTF-8") ?> (<?= htmlspecialchars($session_name, ENT_QUOTES, "UTF-8") ?>)</span>
                    </div>
                    <div>
                        🔄 <strong>ประเภทการทำรายการ:</strong> 
                        <span class="status-pill-navy"><?= htmlspecialchars($check_type_th, ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                    <div>
                        ⚠️ <strong>เหตุผลที่ระบุ (Audit Log):</strong> 
                        <span class="status-pill-orange"><?= htmlspecialchars($reason, ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                    <?php if (!empty($notes)): ?>
                    <div>
                        💬 <strong>หมายเหตุเพิ่มเติม:</strong> 
                        <span><?= htmlspecialchars($notes, ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                    <?php endif; ?>
                    <div>
                        👩‍💼 <strong>เจ้าหน้าที่ผู้ทำรายการ:</strong> 
                        <span><?= htmlspecialchars($officer_name, ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                    <div>
                        ⏰ <strong>วันเวลาบันทึก (Server Timestamp):</strong> 
                        <span><?= htmlspecialchars($server_timestamp, ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                </div>
            </div>

            <!-- กล่องชี้แจงความโปร่งใสทางเทคนิค -->
            <div class="card-vct" style="background: #f8fafc; font-size: 12px; color: #64748b;">
                <strong>ℹ️ บันทึกการตรวจสอบของระบบ:</strong>
                <ul style="margin-left: 18px; margin-top: 4px;">
                    <li>ผ่านการตรวจสอบ Method POST และ Clean Input ด้วย trim()</li>
                    <li>ตรวจสอบรูปแบบรหัส นศ. 11 หลัก และเหตุผล Whitelist สำเร็จ</li>
                    <li>ข้อมูลทุกค่าผ่านฟังก์ชัน htmlspecialchars() ก่อนแสดงผลเพื่อความปลอดภัย</li>
                </ul>
            </div>

            <div style="margin-top: 14px;">
                <a href="index.php" class="btn btn-blue btn-block">
                    ‹ กลับสู่แอปพลิเคชันหลัก (index.php)
                </a>
            </div>

        <?php else: ?>
            <!-- ==========================================
                 กรณีที่ 2: ตรวจสอบข้อมูลไม่ผ่าน (Errors)
                 ========================================== -->
            <div style="text-align: center; margin-top: 10px;">
                <div class="seal-rosette-wrapper">
                    <div class="seal-rosette-red">!</div>
                </div>
                <h2 style="font-size: 20px; font-weight: 800; color: #ef4444;">ตรวจสอบข้อมูลไม่ผ่าน</h2>
                <p style="font-size: 13px; color: #64748b; margin-top: 2px;">กรุณาตรวจสอบข้อมูลที่กรอกในฟอร์มอีกครั้ง</p>
            </div>

            <div class="card-vct" style="border-color: #fca5a5; background: #fffafb; margin-top: 14px;">
                <div style="font-size: 14px; font-weight: 800; color: #dc2626; margin-bottom: 8px;">
                    ⚠️ รายการข้อผิดพลาดที่พบจาก Server-side Validation:
                </div>
                <ul style="margin-left: 20px; font-size: 13px; color: #991b1b; display: flex; flex-direction: column; gap: 4px;">
                    <?php foreach ($errors as $err): ?>
                        <li><?= htmlspecialchars($err, ENT_QUOTES, "UTF-8") ?></li>
                    <?php endforeach; ?>
                </ul>
            </div>

            <div style="margin-top: 14px;">
                <a href="index.php" class="btn btn-blue btn-block">
                    ‹ กลับไปแก้ไขข้อมูลที่ฟอร์ม
                </a>
            </div>

        <?php endif; ?>

    </main>

</div>

</body>
</html>
