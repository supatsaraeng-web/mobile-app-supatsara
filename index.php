<?php
/**
 * index.php — หน้าหลัก Web Application รองรับการเชื่อมต่อกับ PHP Form Handlers
 * วิทยาลัยอาชีวศึกษานครศรีธรรมราช (VCT)
 */
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>ระบบเช็กชื่อเข้าร่วมกิจกรรม (PHP Version) — วิทยาลัยอาชีวศึกษานครศรีธรรมราช</title>
    <!-- CSS Stylesheets (คงดีไซน์เดิมโทนขาว-น้ำเงิน 100%) -->
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/components.css">
    <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

<!-- ภาชนะจำลองหน้าจอมือถือ iPhone ตามภาพต้นแบบ -->
<div class="app-viewport" id="appViewport">

    <!-- 1. แถบแจ้งเตือน Mock Data สำคัญ -->
    <div class="mock-notice-bar" role="alert">
        <span>⚠️ โหมดจำลอง PHP Server (Vanilla PHP) — ยังไม่มีการเชื่อมต่อ MySQL Database</span>
    </div>

    <!-- 2. แถบสลับบทบาทและจำลองสถานการณ์สำหรับผู้ประเมิน -->
    <div class="simulator-control-panel">
        <div class="sim-row">
            <span style="font-weight: 700; color: #94a3b8;">สลับบทบาท:</span>
            <div class="role-pill-group" id="rolePillGroup">
                <button type="button" class="role-pill-btn active" data-role="participant">ผู้เข้าร่วม</button>
                <button type="button" class="role-pill-btn" data-role="staff">เจ้าหน้าที่</button>
                <button type="button" class="role-pill-btn" data-role="organizer">ผู้จัดงาน</button>
                <button type="button" class="role-pill-btn" data-role="admin">แอดมิน</button>
            </div>
        </div>
        <div class="sim-row">
            <span style="color: #94a3b8;">จำลองเงื่อนไข:</span>
            <div style="display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end;">
                <button type="button" class="sim-toggle-btn" id="btnToggleOffline">🌐 ออนไลน์</button>
                <button type="button" class="sim-toggle-btn" id="btnToggleGps">📍 GPS ในพื้นที่</button>
                <button type="button" class="sim-toggle-btn" id="btnToggleExpand">🖥️ ขยายจอ</button>
                <a href="search_participants.php" class="sim-toggle-btn" style="text-decoration: none; background: #0066cc; border-color: #38bdf8; color: #ffffff; font-weight: 700;">🔍 ค้นหารายชื่อ (PHP)</a>
            </div>
        </div>
    </div>

    <!-- 3. แถบจำลอง Status Bar (07:00, Wifi, Battery) -->
    <div class="ios-status-bar">
        <span>07:00</span>
        <div class="ios-status-icons">
            <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
                <rect x="0" y="8" width="2.5" height="3" rx="0.5"/>
                <rect x="4" y="5" width="2.5" height="6" rx="0.5"/>
                <rect x="8" y="2.5" width="2.5" height="8.5" rx="0.5"/>
                <rect x="12" y="0" width="2.5" height="11" rx="0.5"/>
            </svg>
            <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
                <path d="M7.5 2C9.8 2 11.9 2.9 13.5 4.4L14.7 3.2C12.8 1.4 10.3 0.3 7.5 0.3C4.7 0.3 2.2 1.4 0.3 3.2L1.5 4.4C3.1 2.9 5.2 2 7.5 2ZM7.5 5.5C8.9 5.5 10.2 6.1 11.2 7L12.4 5.8C11.1 4.6 9.4 3.8 7.5 3.8C5.6 3.8 3.9 4.6 2.6 5.8L3.8 7C4.8 6.1 6.1 5.5 7.5 5.5ZM7.5 9C8.3 9 9 9.7 9 10.5C9 10.8 8.8 11 8.5 11H6.5C6.2 11 6 10.8 6 10.5C6 9.7 6.7 9 7.5 9Z"/>
            </svg>
            <svg width="22" height="11" viewBox="0 0 22 11" fill="none" stroke="currentColor" stroke-width="1">
                <rect x="0.5" y="0.5" width="18" height="10" rx="2.5"/>
                <rect x="2" y="2" width="13" height="7" rx="1.5" fill="currentColor"/>
                <path d="M20 3.5V7.5" stroke-linecap="round"/>
            </svg>
        </div>
    </div>

    <!-- 4. แถบจำลอง URL Web Browser (attendance.vct.ac.th) -->
    <div class="ios-browser-bar" id="iosBrowserBar">
        <div class="ios-url-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <span>attendance.vct.ac.th</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: auto;">
                <polyline points="23 4 23 10 17 10"/>
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
        </div>
    </div>

    <!-- 5. พื้นที่เนื้อหาหลัก (App Content) -->
    <main class="app-content" id="mainContent">

        <!-- ========================================================
             WF-01: หน้าเข้าสู่ระบบ (Login) — เชื่อมต่อ PHP Form Handler
             ======================================================== -->
        <section id="screen_wf01_login" class="screen-view active">
            <div class="login-page-wrapper">
                <div class="login-top-hero">
                    <!-- ภาพประกอบ Clipboard + Calendar + QR Code + Sparkles -->
                    <svg class="login-hero-illustration" viewBox="0 0 180 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M24 38 L27 28 L30 38 L40 41 L30 44 L27 54 L24 44 L14 41 Z" fill="#ffc107"/>
                        <path d="M152 42 L154 34 L156 42 L164 44 L156 46 L154 54 L152 46 L144 44 Z" fill="#ffc107"/>
                        <rect x="18" y="58" width="52" height="52" rx="10" fill="#ffffff" stroke="#0066cc" stroke-width="2.5"/>
                        <rect x="18" y="58" width="52" height="16" rx="8" fill="#0066cc"/>
                        <circle cx="28" cy="66" r="2.5" fill="#ffffff"/>
                        <circle cx="60" cy="66" r="2.5" fill="#ffffff"/>
                        <rect x="25" y="80" width="8" height="8" fill="#0066cc"/>
                        <rect x="25" y="94" width="8" height="8" fill="#0066cc"/>
                        <rect x="39" y="80" width="8" height="8" fill="#0066cc"/>
                        <rect x="37" y="92" width="12" height="12" fill="#0066cc"/>
                        <rect x="53" y="80" width="8" height="8" fill="#0066cc"/>
                        <rect x="53" y="94" width="8" height="8" fill="#0066cc"/>
                        <rect x="52" y="34" width="84" height="106" rx="14" fill="#ffffff" stroke="#0056b3" stroke-width="3"/>
                        <rect x="68" y="24" width="52" height="18" rx="8" fill="#0056b3"/>
                        <circle cx="94" cy="33" r="4.5" fill="#ffffff"/>
                        <rect x="66" y="52" width="56" height="56" rx="12" fill="#e8f3ff" stroke="#bcdcff" stroke-width="2"/>
                        <path d="M78 80 L88 90 L110 68" stroke="#0066cc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                        <rect x="118" y="60" width="48" height="52" rx="10" fill="#ffffff" stroke="#0066cc" stroke-width="2.5"/>
                        <rect x="118" y="60" width="48" height="14" rx="8" fill="#0066cc"/>
                        <circle cx="142" cy="90" r="12" fill="#e8f3ff" stroke="#0066cc" stroke-width="2"/>
                        <path d="M142 83 V90 L147 94" stroke="#0066cc" stroke-width="2" stroke-linecap="round"/>
                    </svg>

                    <h1 class="login-system-title">ระบบเช็กชื่อเข้าร่วมกิจกรรม</h1>
                    <div class="login-college-ribbon">วิทยาลัยอาชีวศึกษานครศรีธรรมราช</div>
                </div>

                <!-- กล่องฟอร์มเข้าสู่ระบบ (ส่งข้อมูลด้วย HTTP POST เข้าสู่ login_handler.php) -->
                <div class="login-box-card">
                    <div class="login-grad-cap-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                            <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                        </svg>
                    </div>

                    <h2 class="login-box-title">เข้าสู่ระบบ</h2>
                    <p class="login-box-subtitle">กรุณากรอกข้อมูลเพื่อเข้าสู่ระบบ (PHP Form)</p>

                    <form id="formMainLogin" action="login_handler.php" method="POST">
                        <!-- ช่องชื่อผู้ใช้ (name="username") -->
                        <div class="login-input-wrapper">
                            <span class="login-input-icon">👤</span>
                            <input type="text" id="inputUsername" name="username" class="login-input" placeholder="ชื่อผู้ใช้" value="สุภัสสรา" required>
                        </div>
                        <!-- ช่องรหัสผ่าน (name="password") -->
                        <div class="login-input-wrapper">
                            <span class="login-input-icon">🔒</span>
                            <input type="password" id="inputPassword" name="password" class="login-input" placeholder="รหัสผ่าน" value="password123" required>
                            <button type="button" class="login-eye-icon" id="btnTogglePasswordView">👁️</button>
                        </div>

                        <!-- ปุ่มส่งข้อมูลผ่าน PHP -->
                        <button type="submit" class="btn btn-blue btn-block" id="btnLoginSubmit" style="margin-top: 8px;">
                            ➔ เข้าสู่ระบบ
                        </button>
                    </form>

                    <div class="login-divider-text">หรือ</div>

                    <div class="login-footer-links">
                        <a href="javascript:void(0)" id="linkForgotPass">? ลืมรหัสผ่าน</a>
                        <span style="color: #cbd5e1; margin: 0 6px;">|</span>
                        <a href="javascript:void(0)" id="linkContactAdmin">ติดต่อผู้ดูแล</a>
                    </div>
                </div>

                <!-- ภาพประกอบอาคารวิทยาลัยด้านล่าง -->
                <div class="login-bottom-building-art">
                    <svg viewBox="0 0 400 100" fill="none" preserveAspectRatio="none" style="width: 100%; height: 100%;">
                        <path d="M0 60 C80 40 160 70 240 50 C320 30 360 55 400 45 L400 100 L0 100 Z" fill="#d2e8ff"/>
                        <path d="M0 72 C100 55 200 80 300 62 C350 52 380 65 400 58 L400 100 L0 100 Z" fill="#b0d6ff"/>
                        <rect x="70" y="32" width="260" height="48" rx="4" fill="#ffffff" stroke="#7bb7fa" stroke-width="1.5"/>
                        <rect x="180" y="24" width="40" height="12" rx="2" fill="#ffffff" stroke="#7bb7fa" stroke-width="1.5"/>
                        <rect x="85" y="40" width="16" height="16" rx="2" fill="#b8daff"/>
                        <rect x="115" y="40" width="16" height="16" rx="2" fill="#b8daff"/>
                        <rect x="145" y="40" width="16" height="16" rx="2" fill="#b8daff"/>
                        <rect x="190" y="40" width="20" height="28" rx="2" fill="#0056b3"/>
                        <rect x="235" y="40" width="16" height="16" rx="2" fill="#b8daff"/>
                        <rect x="265" y="40" width="16" height="16" rx="2" fill="#b8daff"/>
                        <rect x="295" y="40" width="16" height="16" rx="2" fill="#b8daff"/>
                    </svg>
                </div>
            </div>
        </section>

        <!-- ========================================================
             WF-02: หน้าแรก Participant (Home)
             ======================================================== -->
        <section id="screen_wf02_participant_home" class="screen-view">
            <div class="header-top-pills">
                <span class="pill-tag-blue">เช็กชื่อกิจกรรม</span>
                <span class="pill-tag-notify" id="btnHomeNotifyPill">
                    <span>แจ้งเตือน</span>
                    <span>🔔</span>
                </span>
            </div>

            <h2 class="home-greeting-text">สวัสดี, นางสาวสุภัสสรา เกลี้ยงดำ</h2>

            <div class="card-vct card-vct-tint">
                <span class="event-today-header-pill">กิจกรรมวันนี้</span>
                <h3 class="event-today-title" id="homeEventTitle">ปฐมนิเทศนักศึกษาใหม่</h3>
                <div class="event-today-meta">
                    <span>🕒 08:30-16:00</span>
                    <span>|</span>
                    <span>📍 อาคาร 1 หอประชุมใหญ่</span>
                </div>
                <div class="event-today-status-amber" id="homeCheckInStatusText">สถานะ: ยังไม่เช็กชื่อ</div>

                <button type="button" class="btn btn-blue btn-block" id="btnHomeScanPrimary">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                        <circle cx="12" cy="13" r="4"/>
                    </svg>
                    <span>สแกนเพื่อเช็กชื่อ</span>
                </button>
            </div>

            <div class="section-subhead-arrow" id="btnHomeGoToDetailLink" style="cursor: pointer;">
                <span>กิจกรรม/รอบของฉัน &gt;</span>
            </div>

            <div class="horizontal-scroll-container">
                <div class="mini-event-card">
                    <div class="mini-event-title">สัมมนาเตรียมความพร้อม</div>
                    <div class="mini-event-time">วันพรุ่งนี้, 09:00</div>
                </div>
                <div class="mini-event-card">
                    <div class="mini-event-title">สัมมนาวิชาชีพดิจิทัล</div>
                    <div class="mini-event-time">วันพรุ่งนี้, 13:00</div>
                </div>
                <div class="mini-event-card">
                    <div class="mini-event-title">กิจกรรมจิตอาสา</div>
                    <div class="mini-event-time">15 พ.ย. 69, 08:30</div>
                </div>
            </div>

            <div class="accumulated-hours-card" id="btnHomeHoursCard" style="cursor: pointer;">
                <div class="accumulated-medal-icon">🎖️</div>
                <div class="accumulated-hours-text">ชั่วโมงกิจกรรมสะสม : 24 ชม.</div>
            </div>
        </section>

        <!-- ========================================================
             WF-03: หน้ารายละเอียดกิจกรรม
             ======================================================== -->
        <section id="screen_wf03_event_detail" class="screen-view">
            <div style="margin-bottom: 10px;">
                <button type="button" class="btn-header-back" id="btnBackFromDetail">
                    <span>‹ กลับ</span>
                </button>
                <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin-top: 4px;">รายละเอียดกิจกรรม</h2>
            </div>

            <div class="card-vct">
                <span class="event-today-header-pill">กิจกรรมปฐมนิเทศ</span>
                <h3 style="font-size: 18px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">ปฐมนิเทศนักศึกษาใหม่</h3>
                <div style="font-size: 13px; color: #475569; display: flex; flex-direction: column; gap: 5px;">
                    <div>📍 <strong>สถานที่:</strong> อาคาร 1 หอประชุมใหญ่</div>
                    <div>📅 <strong>วันที่:</strong> 8 พฤศจิกายน 2569</div>
                    <div>⏰ <strong>เวลา:</strong> 08:30–16:00 น.</div>
                </div>
            </div>

            <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 12px 0 8px 0;">รอบกิจกรรม</div>
            <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1.5px solid #d4e7fc; border-radius: 14px; padding: 10px 14px;">
                    <div style="font-weight: 700; font-size: 14px;">● รอบ 1: ภาคเช้า</div>
                    <span class="status-pill-green">เช็กชื่อแล้ว</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 10px 14px;">
                    <div style="font-weight: 700; font-size: 14px; color: #64748b;">○ รอบ 2: ภาคบ่าย</div>
                    <span class="status-pill-gray">ยังไม่เริ่ม</span>
                </div>
            </div>

            <div class="card-vct" style="padding: 14px;">
                <div style="font-weight: 800; font-size: 14px; color: #0f172a;">รอบที่เลือก: ภาคเช้า</div>
                <div style="font-size: 13px; color: #16a34a; font-weight: 700; margin-top: 4px;">สถานะ: เช็กชื่อแล้ว</div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
                <button type="button" class="btn btn-blue btn-block" id="btnDetailScanOut">
                    <span>📷 สแกนเพื่อเช็กชื่อออก</span>
                </button>
                <button type="button" class="btn btn-outline-blue btn-block" id="btnDetailShowPass">
                    <span>🪪 แสดง Digital Pass ของฉัน</span>
                </button>
            </div>
        </section>

        <!-- ========================================================
             WF-04: หน้าสแกน QR Code
             ======================================================== -->
        <section id="screen_wf04_camera_scanner" class="screen-view">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <button type="button" class="btn-header-back" id="btnBackFromScanner">
                    <span>‹ กลับ</span>
                </button>
                <span style="font-size: 20px;">📋</span>
            </div>
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 4px 0 2px 0;">สแกนเพื่อเช็กชื่อเข้า</h2>
            <div style="font-size: 12px; color: #64748b; margin-bottom: 12px;">กิจกรรม: ปฐมนิเทศ / รอบ: ภาคเช้า</div>

            <div class="camera-scanner-frame-box">
                <div class="scanner-corner-brackets">
                    <div class="scanner-extra-corner-1"></div>
                    <div class="scanner-extra-corner-2"></div>
                    <div class="scanner-laser-cyan"></div>
                    <div style="width: 110px; height: 110px; margin: 30px auto; background: #ffffff; border-radius: 8px; padding: 6px; display: flex; align-items: center; justify-content: center;">
                        <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                            <rect width="100" height="100" fill="#ffffff"/>
                            <rect x="10" y="10" width="25" height="25" fill="#000000"/>
                            <rect x="15" y="15" width="15" height="15" fill="#ffffff"/>
                            <rect x="65" y="10" width="25" height="25" fill="#000000"/>
                            <rect x="70" y="15" width="15" height="15" fill="#ffffff"/>
                            <rect x="10" y="65" width="25" height="25" fill="#000000"/>
                            <rect x="15" y="70" width="15" height="15" fill="#ffffff"/>
                            <rect x="42" y="42" width="16" height="16" fill="#000000"/>
                            <rect x="42" y="15" width="10" height="20" fill="#000000"/>
                            <rect x="65" y="55" width="25" height="35" fill="#000000"/>
                        </svg>
                    </div>
                </div>
            </div>

            <div style="text-align: center; margin-bottom: 12px;">
                <div style="font-size: 13px; font-weight: 700; color: #16a34a; margin-bottom: 4px;">🟢 กล้องพร้อมใช้</div>
                <div style="font-size: 12px; color: #475569;">📍 ตรวจสอบตำแหน่งเฉพาะตอนเช็กชื่อ</div>
                <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 10px;">เล็งกล้องไปที่ QR บนจอหน้างาน</div>
            </div>

            <button type="button" class="btn btn-outline-blue btn-block btn-sm" id="btnScannerEmergencyContact" style="margin-bottom: 14px;">
                [ ใช้กล้องไม่ได้? ติดต่อเจ้าหน้าที่ ]
            </button>

            <div class="card-vct" style="background: #f8fafc; padding: 12px;">
                <div style="font-size: 11px; font-weight: 700; color: #64748b; margin-bottom: 6px;">🧪 จำลองการสแกน:</div>
                <div style="display: flex; gap: 6px;">
                    <button type="button" class="btn btn-blue btn-sm btn-block" id="btnSimulateScanSuccess">✓ สำเร็จ</button>
                    <button type="button" class="btn btn-outline-blue btn-sm btn-block" id="btnSimulateScanExpired">⚠️ QR หมดอายุ</button>
                    <button type="button" class="btn btn-outline-blue btn-sm btn-block" id="btnSimulateScanDuplicate">⚠️ สแกนซ้ำ</button>
                </div>
            </div>
        </section>

        <!-- ========================================================
             WF-05: ผลการเช็กชื่อสำเร็จ
             ======================================================== -->
        <section id="screen_wf05_checkin_success" class="screen-view">
            <button type="button" class="btn-header-back" id="btnBackFromSuccess">
                <span>‹ กลับ</span>
            </button>
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; text-align: center; margin-bottom: 6px;">ผลการเช็กชื่อ</h2>

            <div class="seal-rosette-wrapper">
                <span class="confetti-sparkle" style="top: 0; left: 6px;">🎉</span>
                <span class="confetti-sparkle" style="top: 8px; right: 8px;">✨</span>
                <span class="confetti-sparkle" style="bottom: 4px; left: 12px;">🎊</span>
                <span class="confetti-sparkle" style="bottom: 2px; right: 10px;">⭐</span>
                <div class="seal-rosette-green">✓</div>
            </div>

            <div style="text-align: center; margin-bottom: 18px;">
                <div style="font-size: 22px; font-weight: 900; color: #22c55e;">✓ สำเร็จ</div>
                <div style="font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 2px;">เช็กชื่อเข้ากิจกรรมแล้ว</div>
            </div>

            <div class="card-vct" style="font-size: 13px; color: #334155; display: flex; flex-direction: column; gap: 8px;">
                <div>👤 <strong>กิจกรรม:</strong> <span id="successEventTitle">ปฐมนิเทศนักศึกษาใหม่</span></div>
                <div>⚙️ <strong>รอบ:</strong> <span id="successSessionTitle">ภาคเช้า</span></div>
                <div>📅 <strong>วันที่:</strong> <span id="successDateLabel">8 พ.ย. 2569</span></div>
                <div>⏰ <strong>เวลาเช็กชื่อ:</strong> <span id="successTimeLabel" style="font-weight: 800; color: #0066cc;">08:32:15 น.</span></div>
                <div>ℹ️ <strong>สถานะ:</strong> <span class="status-pill-green" id="successStatusBadge">🟢 ตรงเวลา</span></div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 14px;">
                <button type="button" class="btn btn-blue btn-block" id="btnSuccessBackHome">กลับหน้าแรก</button>
                <button type="button" class="btn btn-outline-blue btn-block" id="btnSuccessViewHistory">ดูประวัติการเข้าร่วม</button>
            </div>
        </section>

        <!-- ========================================================
             WF-06: แจ้งเตือนปัญหา
             ======================================================== -->
        <section id="screen_wf06_checkin_error" class="screen-view">
            <button type="button" class="btn-header-back" id="btnBackFromError">
                <span>‹ กลับ</span>
            </button>
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; text-align: center; margin-bottom: 6px;">แจ้งเตือนปัญหา</h2>

            <div class="seal-rosette-wrapper">
                <span class="confetti-sparkle" style="top: 0; left: 6px;">💥</span>
                <span class="confetti-sparkle" style="top: 8px; right: 8px;">⚠️</span>
                <div class="seal-rosette-red">!</div>
            </div>

            <div style="text-align: center; margin-bottom: 14px;">
                <div style="font-size: 20px; font-weight: 900; color: #ef4444;" id="errorTitle">! ไม่สามารถเช็กชื่อได้</div>
                <div style="font-size: 15px; font-weight: 800; color: #ef4444; margin-top: 4px;" id="errorSubtitle">QR Code หมดอายุแล้ว</div>
            </div>

            <div style="text-align: center; font-size: 14px; color: #0f172a; font-weight: 700; margin-bottom: 10px;" id="errorMessage">
                กรุณาสแกน QR Code ใหม่บนจอที่จุดเช็กชื่อหน้างาน
            </div>

            <div style="text-align: center; font-size: 12px; color: #64748b; line-height: 1.5; margin-bottom: 20px;">
                ลองใหม่อีกครั้งเมื่อเข้าสู่จุดสแกน หรือติดต่อผู้ดูแลเพื่อสแกน QR Code ใหม่อีกครั้ง
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
                <button type="button" class="btn btn-blue btn-block" id="btnErrorRetry">สแกนใหม่</button>
                <button type="button" class="btn btn-outline-blue btn-block" id="btnErrorContactStaff">ติดต่อเจ้าหน้าที่</button>
            </div>
        </section>

        <!-- ========================================================
             WF-07: ประวัติของฉัน
             ======================================================== -->
        <section id="screen_wf07_history" class="screen-view">
            <button type="button" class="btn-header-back" id="btnBackFromHistory">
                <span>‹ กลับ</span>
            </button>
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 4px 0 12px 0;">ประวัติของฉัน</h2>

            <div style="background: #0265d2; color: #ffffff; border-radius: 16px; padding: 14px 18px; display: flex; align-items: center; gap: 12px; margin-bottom: 14px; box-shadow: 0 4px 12px rgba(2, 101, 210, 0.25);">
                <span style="font-size: 24px;">🎖️</span>
                <span style="font-size: 16px; font-weight: 800;">ชั่วโมงสะสมทั้งหมด: 24 ชม.</span>
            </div>

            <div id="historyListContainer" style="display: flex; flex-direction: column; gap: 12px;"></div>
        </section>

        <!-- ========================================================
             WF-08: บัตรเข้าร่วมของฉัน (Digital Pass)
             ======================================================== -->
        <section id="screen_wf08_digital_pass" class="screen-view">
            <button type="button" class="btn-header-back" id="btnBackFromPass">
                <span>‹ กลับ</span>
            </button>
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 4px 0 12px 0;">บัตรเข้าร่วมของฉัน</h2>

            <div class="card-vct" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px;">
                <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23e0f2fe'/><circle cx='50' cy='36' r='18' fill='%23fbcfe8'/><path d='M32 32 C32 18 68 18 68 32 C68 38 64 42 64 42 C64 42 62 30 50 30 C38 30 36 42 36 42 Z' fill='%231e293b'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%23ffffff'/><path d='M42 56 L50 68 L58 56 Z' fill='%230284c7'/></svg>"
                     alt="Student Avatar" class="attendee-avatar-img" style="width: 52px; height: 52px;">
                <div>
                    <div style="font-size: 14px; font-weight: 800; color: #0f172a;">นางสาวสุภัสสรา เกลี้ยงดำ</div>
                    <div style="font-size: 12px; color: #64748b;">รหัสประจำตัว: <strong>67219100031</strong></div>
                    <div style="font-size: 11px; color: #0066cc;">กิจกรรม: ปฐมนิเทศนักศึกษาใหม่</div>
                </div>
            </div>

            <div class="card-vct" style="text-align: center; padding: 20px 14px;">
                <div class="scanner-corner-brackets" style="width: 200px; height: 200px; margin: 0 auto 10px auto;">
                    <div class="scanner-extra-corner-1"></div>
                    <div class="scanner-extra-corner-2"></div>
                    <div class="scanner-laser-cyan" style="height: 2px;"></div>
                    <div id="personalQrHolder" style="width: 170px; height: 170px; margin: 15px auto; display: flex; align-items: center; justify-content: center;"></div>
                </div>
                <div style="font-size: 12px; color: #64748b; margin-top: 8px;">
                    แสดงบัตรนี้ให้เจ้าหน้าที่สแกน<br>(รหัสอัปเดตทุก 30 วินาที)
                </div>
            </div>

            <button type="button" class="btn btn-blue btn-block" id="btnPassBackHome">กลับไปหน้ากิจกรรม</button>
        </section>

        <!-- ========================================================
             WF-09: Dashboard หน้างาน
             ======================================================== -->
        <section id="screen_wf09_dashboard" class="screen-view">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <button type="button" class="btn-header-back" id="btnBackFromDash">
                    <span>‹ กลับ</span>
                </button>
                <h2 style="font-size: 18px; font-weight: 800; color: #0f172a;">Dashboard หน้างาน</h2>
                <div style="display: flex; gap: 8px;">
                    <span style="cursor: pointer;" id="btnDashRefresh">🔄</span>
                    <span style="cursor: pointer;">🔔</span>
                </div>
            </div>

            <div style="background: #ffffff; border: 1.5px solid #d4e7fc; border-radius: var(--radius-pill); padding: 6px 14px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-weight: 700; font-size: 13px;">ปฐมนิเทศนักศึกษาใหม่</span>
                <span style="font-size: 10px;">▼</span>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding: 0 4px;">
                <span style="font-size: 12px; color: #475569;">รอบ: ภาคเช้า</span>
                <span class="status-pill-green">🟢 กำลังเช็กชื่อ</span>
            </div>

            <div class="dashboard-4stats-grid">
                <div class="dash-stat-solid-card dash-stat-blue">
                    <div class="dash-stat-title">ลงทะเบียน</div>
                    <div class="dash-stat-count">[500] คน</div>
                </div>
                <div class="dash-stat-solid-card dash-stat-green">
                    <div class="dash-stat-title">เช็กชื่อแล้ว</div>
                    <div class="dash-stat-count" id="dashCheckedInCount">[360] คน</div>
                </div>
                <div class="dash-stat-solid-card dash-stat-orange">
                    <div class="dash-stat-title">มาสาย</div>
                    <div class="dash-stat-count">[28] คน</div>
                </div>
                <div class="dash-stat-solid-card dash-stat-gray">
                    <div class="dash-stat-title">ยังไม่มา</div>
                    <div class="dash-stat-count">[140] คน</div>
                </div>
            </div>

            <div style="margin-bottom: 10px;">
                <input type="text" id="dashSearchInput" class="vct-input" placeholder="🔍 ค้นหารหัสหรือชื่อ-สกุล..." style="margin-bottom: 8px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <select id="dashFilterStatus" class="vct-select">
                        <option value="all">สถานะทั้งหมด ▼</option>
                        <option value="checked_in">เช็กชื่อแล้ว</option>
                        <option value="not_checked_in">ยังไม่มา</option>
                    </select>
                    <select id="dashFilterDept" class="vct-select">
                        <option value="all">แผนก/แผนกวิชา ▼</option>
                        <option value="แผนกวิชาคอมพิวเตอร์ธุรกิจ">คอมพิวเตอร์ธุรกิจ</option>
                        <option value="แผนกวิชาการบัญชี">การบัญชี</option>
                    </select>
                </div>
            </div>

            <div style="font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">รายชื่อล่าสุด (เรียลไทม์)</div>
            <div class="attendee-list" id="dashAttendeeListContainer"></div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px;">
                <button type="button" class="btn btn-blue" id="btnDashOpenDynamicQr">📺 เปิดจอ QR หน้างาน</button>
                <button type="button" class="btn btn-outline-blue" id="btnDashGoManual">✍️ เช็กชื่อสำรอง</button>
            </div>
            <div style="margin-top: 8px;">
                <a href="search_participants.php" class="btn btn-outline-blue btn-block btn-sm">🔍 ค้นหารายชื่อจาก PHP Array (Server)</a>
            </div>
        </section>

        <!-- ========================================================
             WF-10: QR สำหรับหน้างาน
             ======================================================== -->
        <section id="screen_wf10_dynamic_qr" class="screen-view">
            <button type="button" class="btn-header-back" id="btnBackFromQrScreen">
                <span>‹ กลับ</span>
            </button>
            <h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 4px 0;">QR สำหรับหน้างาน</h2>
            <div style="font-size: 13px; color: #475569; font-weight: 700;">ปฐมนิเทศนักศึกษาใหม่ / ภาคเช้า</div>

            <div style="display: flex; gap: 16px; margin: 10px 0;">
                <label style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; cursor: pointer;">
                    <input type="radio" name="qrModeRadio" value="in" checked> เช็กชื่อเข้า
                </label>
                <label style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; cursor: pointer;">
                    <input type="radio" name="qrModeRadio" value="out"> เช็กชื่อออก
                </label>
            </div>

            <div class="dynamic-qr-stage-card">
                <div class="qr-bracket-holder" id="dynamicQrCanvasHolder"></div>
                <div class="qr-timer-pill" id="qrCountdownPill">
                    <span>⏱️ เปลี่ยนรหัสใหม่ใน 00:12 วินาที</span>
                </div>
                <div style="font-size: 13px; font-weight: 700; color: #16a34a; margin-top: 4px;">🟢 จุดเช็กชื่อกำลังเปิด</div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; margin-bottom: 12px; padding: 0 4px;">
                <span>เช็กชื่อแล้ว [360] คน</span>
                <span style="color: #64748b;">สถิติเรียลไทม์</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
                <button type="button" class="btn btn-blue btn-block" id="btnQrGoDashboard">[ 💻 ดู Dashboard ]</button>
                <button type="button" class="btn btn-outline-blue btn-block" id="btnQrCloseSession">[ 🚪 ปิดการเช็กชื่อรอบนี้ ]</button>
            </div>
        </section>

        <!-- ========================================================
             WF-11: เช็กชื่อโดยเจ้าหน้าที่ — เชื่อมต่อ manual_checkin_handler.php
             ======================================================== -->
        <section id="screen_wf11_manual_checkin" class="screen-view">
            <button type="button" class="btn-header-back" id="btnBackFromManual">
                <span>‹ กลับ</span>
            </button>
            <h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 4px 0 10px 0;">เช็กชื่อโดยเจ้าหน้าที่</h2>

            <!-- ฟอร์มส่งข้อมูลไปยัง PHP Server Handler -->
            <form id="formManualCheckIn" action="manual_checkin_handler.php" method="POST">
                <!-- ข้อมูลอ้างอิงที่จำเป็นสำหรับ Server-side PHP -->
                <input type="hidden" name="student_id" value="67219100031">
                <input type="hidden" name="student_name" value="นางสาวสุภัสสรา เกลี้ยงดำ">

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px;">
                    <select class="vct-select" id="manualEventSelect" name="event_name">
                        <option value="ปฐมนิเทศนักศึกษาใหม่">กิจกรรม: ปฐมนิเทศ ▼</option>
                    </select>
                    <select class="vct-select" name="session_name">
                        <option value="รอบ 1: ภาคเช้า">รอบ: ภาคเช้า ▼</option>
                        <option value="รอบ 2: ภาคบ่าย">รอบ: ภาคบ่าย ▼</option>
                    </select>
                </div>

                <div style="margin-bottom: 12px;">
                    <input type="text" id="manualSearchInput" class="vct-input" placeholder="ค้นหารหัสหรือชื่อ-สกุล... 🔍" value="67219100031">
                    <div style="margin-top: 6px; text-align: right;">
                        <a href="search_participants.php" style="font-size: 12px; font-weight: 700; color: #0066cc; text-decoration: none;">
                            🔍 เปิดหน้าค้นหารายชื่อจาก PHP Array ›
                        </a>
                    </div>
                </div>

                <!-- ข้อมูลนักศึกษาที่เลือก -->
                <div class="card-vct" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; margin-bottom: 12px;">
                    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23e0f2fe'/><circle cx='50' cy='36' r='18' fill='%23fbcfe8'/><path d='M32 32 C32 18 68 18 68 32 C68 38 64 42 64 42 C64 42 62 30 50 30 C38 30 36 42 36 42 Z' fill='%231e293b'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%23ffffff'/><path d='M42 56 L50 68 L58 56 Z' fill='%230284c7'/></svg>"
                         alt="Student" class="attendee-avatar-img" style="width: 48px; height: 48px;">
                    <div>
                        <div style="font-size: 14px; font-weight: 800; color: #0f172a;">นางสาวสุภัสสรา เกลี้ยงดำ</div>
                        <div style="font-size: 12px; color: #64748b;">รหัส: 67219100031</div>
                    </div>
                </div>

                <div style="display: flex; gap: 16px; margin-bottom: 10px;">
                    <span style="font-size: 13px; font-weight: 700;">ประเภท:</span>
                    <label style="display: flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; cursor: pointer;">
                        <input type="radio" name="check_type" value="in" checked> เข้า
                    </label>
                    <label style="display: flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 700; cursor: pointer;">
                        <input type="radio" name="check_type" value="out"> ออก
                    </label>
                </div>

                <div style="margin-bottom: 10px;">
                    <label style="display: block; font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">เหตุผล *</label>
                    <select id="manualReasonSelect" name="reason" class="vct-select" required>
                        <option value="มือถือแบตหมด">มือถือแบตหมด</option>
                        <option value="ไม่มีสัญญาณอินเทอร์เน็ต">ไม่มีสัญญาณอินเทอร์เน็ต</option>
                        <option value="กล้องโทรศัพท์ขัดข้อง">กล้องโทรศัพท์ขัดข้อง</option>
                        <option value="อยู่นอกพื้นที่ / GPS คลาดเคลื่อน">อยู่นอกพื้นที่ / GPS คลาดเคลื่อน</option>
                    </select>
                </div>

                <div style="margin-bottom: 14px;">
                    <label style="display: block; font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">หมายเหตุเพิ่มเติม</label>
                    <textarea id="manualNotesInput" name="notes" class="vct-textarea" placeholder="ระบุหลักฐานที่ตรวจสอบ เช่น บัตรประจำตัวนักศึกษา"></textarea>
                </div>

                <button type="submit" class="btn btn-blue btn-block">
                    [ ตรวจสอบและยืนยันการเช็กชื่อ (PHP) ]
                </button>
            </form>
        </section>

        <!-- ========================================================
             WF-12: สถานะการซิงก์
             ======================================================== -->
        <section id="screen_wf12_offline_sync" class="screen-view">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <button type="button" class="btn-header-back" id="btnBackFromSync">
                    <span>‹ กลับ</span>
                </button>
                <h2 style="font-size: 18px; font-weight: 800; color: #0f172a;">สถานะการซิงก์</h2>
                <span style="background: #fee2e2; color: #dc2626; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: var(--radius-pill);">
                    🔴 ออฟไลน์
                </span>
            </div>

            <div class="card-vct">
                <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-bottom: 10px;">
                    รอส่งข้อมูล: 3 รายการ
                </div>
                <div id="offlineQueueContainer" style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px;"></div>
                <div style="font-size: 12px; color: #64748b; text-align: center; line-height: 1.4; margin-bottom: 14px;">
                    เมื่อออนไลน์ ระบบจะส่งข้อมูล<br>และตรวจสอบรายการซ้ำอีกครั้ง
                </div>
                <button type="button" class="btn btn-blue btn-block" id="btnTriggerSyncNow">
                    [ ดูรายละเอียด/ข้อผิดพลาด ]
                </button>
            </div>

            <div style="text-align: center; font-size: 13px; font-weight: 700; color: #475569; margin-top: 14px;">
                ส่งสำเร็จ: 45 รายการ <span style="color: #16a34a;">🟢</span>
            </div>
        </section>

    </main>

    <!-- 6. เมนูนำทางด้านล่าง (Bottom Navigation Bar) -->
    <nav class="bottom-nav" id="bottomNav">
        <button type="button" class="nav-item active" data-screen="wf02_participant_home" id="navItemHome">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            <span id="navLabel1">หน้าแรก</span>
        </button>
        <button type="button" class="nav-item" data-screen="wf07_history" id="navItemHistory">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span id="navLabel2">ประวัติ</span>
        </button>
        <button type="button" class="nav-item" data-screen="wf08_digital_pass" id="navItemPass">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="8" r="6"/>
                <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
            </svg>
            <span id="navLabel3">เกียรติบัตร</span>
        </button>
        <button type="button" class="nav-item" data-screen="role_dashboard" id="navItemAccount">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
            </svg>
            <span id="navLabel4">บัญชี</span>
        </button>
    </nav>

</div> <!-- สิ้นสุด .app-viewport -->

<!-- Modals -->
<div class="modal-overlay" id="modalCertificate">
    <div class="modal-container" style="max-width: 440px;">
        <div class="modal-header">
            <h3>🎓 เกียรติบัตรอิเล็กทรอนิกส์</h3>
            <button type="button" class="btn-icon close-modal-btn">&times;</button>
        </div>
        <div class="modal-body" style="background: #ffffff; text-align: center; padding: 20px;">
            <div style="border: 3px double #0066cc; border-radius: 12px; padding: 20px;">
                <div style="font-size: 32px;">🏆</div>
                <div style="font-size: 12px; color: #64748b; font-weight: 700;">วิทยาลัยอาชีวศึกษานครศรีธรรมราช</div>
                <div style="font-size: 18px; font-weight: 800; color: #0066cc; margin: 6px 0;">เกียรติบัตรฉบับนี้ให้ไว้เพื่อแสดงว่า</div>
                <div style="font-size: 16px; font-weight: 800; color: #0f172a; text-decoration: underline; margin: 8px 0;">
                    นางสาวสุภัสสรา เกลี้ยงดำ
                </div>
                <div style="font-size: 13px; color: #475569;">ได้เข้าร่วมโครงการ</div>
                <div style="font-size: 15px; font-weight: 800; color: #0066cc;" id="certTitleDisplay">สัมมนาวิชาการดิจิทัล</div>
                <div style="font-size: 11px; color: #94a3b8; margin-top: 10px;">รหัสอ้างอิง: CERT-2026-92811</div>
            </div>
        </div>
        <div class="modal-footer">
            <button type="button" class="btn btn-blue btn-block" onclick="window.print()">🖨️ พิมพ์ / บันทึก PDF</button>
        </div>
    </div>
</div>

<script>
    // สลับให้ Form ทำงานผ่าน PHP POST แท้จริงเมื่ออยู่ใน index.php
    window.ENABLE_PHP_SUBMISSION = true;
</script>
<!-- JavaScript Files -->
<script src="js/mock-data.js"></script>
<script src="js/qrcode.js"></script>
<script src="js/state.js"></script>
<script src="js/validation.js"></script>
<script src="js/app.js"></script>

</body>
</html>
