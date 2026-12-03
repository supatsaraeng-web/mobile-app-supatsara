<?php
/**
 * login_handler.php — PHP Form Handler สำหรับรับและตรวจสอบข้อมูลฟอร์มเข้าสู่ระบบ (WF-01)
 * วิทยาลัยอาชีวศึกษานครศรีธรรมราช (VCT)
 * 
 * ข้อกำหนด:
 * 1. ใช้ Vanilla PHP ไม่ใช้ Framework
 * 2. ตรวจสอบข้อมูลฝั่ง Server (Server-side validation)
 * 3. ใช้ htmlspecialchars() ป้องกัน XSS
 * 4. ไม่มีการเชื่อมต่อ Database จริง (ใช้ Mock Data ใน RAM)
 * 5. คงดีไซน์โทนสีขาว-น้ำเงินเดิม 100%
 */

// 1. ตรวจสอบว่าคำขอถูกส่งมาด้วย HTTP POST หรือไม่
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: index.php");
    exit;
}

// 2. รับค่าและตัดช่องว่างส่วนเกิน (Data Sanitization & Cleaning)
$raw_username = isset($_POST["username"]) ? trim($_POST["username"]) : "";
$raw_password = isset($_POST["password"]) ? trim($_POST["password"]) : "";

// ตัวแปรสำหรับเก็บข้อความแจ้งเตือนข้อผิดพลาด
$errors = [];

// 3. การตรวจสอบข้อมูลฝั่งเซิร์ฟเวอร์ (Server-Side Validation)
if (empty($raw_username)) {
    $errors[] = "กรุณากรอกชื่อผู้ใช้ หรือรหัสนักศึกษา";
} elseif (mb_strlen($raw_username, "UTF-8") < 3) {
    $errors[] = "ชื่อผู้ใช้ต้องมีความยาวอย่างน้อย 3 ตัวอักษร";
}

if (empty($raw_password)) {
    $errors[] = "กรุณากรอกรหัสผ่าน";
} elseif (strlen($raw_password) < 4) {
    $errors[] = "รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร";
}

// 4. ข้อมูลจำลองสำหรับตรวจสอบสิทธิ์ (Mock Users Array แทน Database)
$mock_users = [
    [
        "username"  => "สุภัสสรา",
        "alt_id"    => "67219100031",
        "password"  => "password123",
        "full_name" => "นางสาวสุภัสสรา เกลี้ยงดำ",
        "role"      => "ผู้เข้าร่วมกิจกรรม (Participant)",
        "dept"      => "แผนกวิชาคอมพิวเตอร์ธุรกิจ"
    ],
    [
        "username"  => "staff",
        "alt_id"    => "STF-102",
        "password"  => "password123",
        "full_name" => "นางสาวกนกวรรณ แก้วหนู",
        "role"      => "เจ้าหน้าที่หน้างาน (Staff)",
        "dept"      => "งานกิจกรรมนักเรียนนักศึกษา"
    ],
    [
        "username"  => "organizer",
        "alt_id"    => "ORG-001",
        "password"  => "password123",
        "full_name" => "อ.ดร.สมชาย วิจิตรศิลป์",
        "role"      => "ผู้จัดกิจกรรม (Organizer)",
        "dept"      => "คณะกรรมการดำเนินงานกิจกรรม"
    ]
];

// 5. ตรวจสอบความถูกต้องของผู้ใช้ (Authentication Logic)
$authenticated_user = null;
if (empty($errors)) {
    foreach ($mock_users as $u) {
        if (($u["username"] === $raw_username || $u["alt_id"] === $raw_username) && $u["password"] === $raw_password) {
            $authenticated_user = $u;
            break;
        }
    }

    if (!$authenticated_user) {
        $errors[] = "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (ทดสอบด้วย: สุภัสสรา / password123)";
    }
}

// ข้อมูลสถานะการส่งข้อมูล
$server_time = date("d/m/Y H:i:s");
$client_ip   = $_SERVER["REMOTE_ADDR"] ?? "127.0.0.1";
$is_success  = empty($errors);
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>ผลการประมวลผลฟอร์มเข้าสู่ระบบ (PHP Form Handler)</title>
    <!-- ใช้ CSS เดิมทั้งหมดเพื่อความสอดคล้องของ UI -->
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
            <span>attendance.vct.ac.th/login_handler.php</span>
        </div>
    </div>

    <main class="app-content" style="padding-bottom: 30px;">

        <?php if ($is_success): ?>
            <!-- ==========================================
                 กรณีที่ 1: ผ่านการตรวจสอบและเข้าสู่ระบบสำเร็จ
                 ========================================== -->
            <div style="text-align: center; margin-top: 10px;">
                <div class="seal-rosette-wrapper">
                    <span class="confetti-sparkle" style="top: 0; left: 6px;">🎉</span>
                    <span class="confetti-sparkle" style="top: 8px; right: 8px;">✨</span>
                    <div class="seal-rosette-green">✓</div>
                </div>
                <h2 style="font-size: 20px; font-weight: 800; color: #22c55e;">เข้าสู่ระบบสำเร็จ</h2>
                <p style="font-size: 13px; color: #64748b; margin-top: 2px;">PHP Server ตรวจสอบข้อมูลฟอร์มเรียบร้อย</p>
            </div>

            <!-- กล่องสรุปข้อมูลที่ผู้ใช้ส่งมา (ปลอดภัยด้วย htmlspecialchars) -->
            <div class="card-vct" style="margin-top: 14px;">
                <div style="font-size: 14px; font-weight: 800; color: #0056b3; border-bottom: 1.5px solid #d4e7fc; padding-bottom: 8px; margin-bottom: 10px;">
                    📋 สรุปข้อมูลที่ส่งมาจากฟอร์ม (Form Submission Data)
                </div>

                <div style="font-size: 13px; color: #334155; display: flex; flex-direction: column; gap: 8px;">
                    <div>
                        👤 <strong>ชื่อผู้ใช้ที่ส่งมา:</strong> 
                        <span style="color: #0066cc; font-weight: 700;">
                            <?= htmlspecialchars($raw_username, ENT_QUOTES, "UTF-8") ?>
                        </span>
                    </div>
                    <div>
                        🔒 <strong>รหัสผ่าน:</strong> 
                        <span style="color: #64748b; font-family: monospace;">•••••••• (เข้ารหัสปลอดภัย)</span>
                    </div>
                    <div>
                        🎓 <strong>ชื่อ-สกุลที่ตรวจพบ:</strong> 
                        <strong><?= htmlspecialchars($authenticated_user["full_name"], ENT_QUOTES, "UTF-8") ?></strong>
                    </div>
                    <div>
                        🏷️ <strong>บทบาทและสิทธิ์:</strong> 
                        <span class="status-pill-green"><?= htmlspecialchars($authenticated_user["role"], ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                    <div>
                        🏢 <strong>สังกัด:</strong> 
                        <span><?= htmlspecialchars($authenticated_user["dept"], ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                    <div>
                        🌐 <strong>วิธีการส่ง:</strong> 
                        <span class="status-pill-navy">HTTP POST</span>
                    </div>
                    <div>
                        ⏰ <strong>เวลาประมวลผลฝั่งเซิร์ฟเวอร์:</strong> 
                        <span><?= htmlspecialchars($server_time, ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                    <div>
                        💻 <strong>IP Address ผู้ส่ง:</strong> 
                        <span><?= htmlspecialchars($client_ip, ENT_QUOTES, "UTF-8") ?></span>
                    </div>
                </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 14px;">
                <a href="index.php" class="btn btn-blue btn-block">
                    ➔ เข้าสู่หน้าหลักของระบบ (Participant Home)
                </a>
                <a href="index.php" class="btn btn-outline-blue btn-block">
                    ‹ ออกจากระบบ / กลับหน้าล็อกอิน
                </a>
            </div>

        <?php else: ?>
            <!-- ==========================================
                 กรณีที่ 2: ข้อมูลไม่ผ่านการตรวจสอบ (Errors)
                 ========================================== -->
            <div style="text-align: center; margin-top: 10px;">
                <div class="seal-rosette-wrapper">
                    <div class="seal-rosette-red">!</div>
                </div>
                <h2 style="font-size: 20px; font-weight: 800; color: #ef4444;">ตรวจสอบข้อมูลไม่ผ่าน</h2>
                <p style="font-size: 13px; color: #64748b; margin-top: 2px;">PHP Server ปฏิเสธการประมวลผลข้อมูล</p>
            </div>

            <!-- กล่องแสดงรายการ Error -->
            <div class="card-vct" style="border-color: #fca5a5; background: #fffafb; margin-top: 14px;">
                <div style="font-size: 14px; font-weight: 800; color: #dc2626; margin-bottom: 8px;">
                    ⚠️ พบข้อผิดพลาดต่อไปนี้:
                </div>
                <ul style="margin-left: 20px; font-size: 13px; color: #991b1b; display: flex; flex-direction: column; gap: 4px;">
                    <?php foreach ($errors as $err): ?>
                        <li><?= htmlspecialchars($err, ENT_QUOTES, "UTF-8") ?></li>
                    <?php endforeach; ?>
                </ul>
            </div>

            <div class="card-vct" style="font-size: 12px; color: #64748b;">
                <div><strong>ข้อมูลเดิมที่พยายามส่งมา:</strong></div>
                <div style="margin-top: 4px;">
                    ชื่อผู้ใช้: <strong><?= htmlspecialchars($raw_username, ENT_QUOTES, "UTF-8") ?></strong>
                </div>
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
