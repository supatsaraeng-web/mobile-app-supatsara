/**
 * app.js — Main Application Controller (Vanilla JavaScript)
 * ปรับปรุงให้สอดคล้องกับภาพร่าง UI/UX โทนขาว-น้ำเงิน
 * วิทยาลัยอาชีวศึกษานครศรีธรรมราช (VCT)
 */

document.addEventListener("DOMContentLoaded", function () {
    // =========================================================================
    // 1. DOM References
    // =========================================================================
    const viewport = document.getElementById("appViewport");
    const rolePills = document.querySelectorAll(".role-pill-btn");
    const bottomNav = document.getElementById("bottomNav");
    const navItems = document.querySelectorAll(".bottom-nav .nav-item");
    const iosBrowserBar = document.getElementById("iosBrowserBar");

    // Dynamic QR & Timer References
    let dynamicQrTimer = null;
    let qrTimeLeft = 12; // 12 วินาทีตามภาพ Image 2

    // =========================================================================
    // 2. Navigation & Screen Router
    // =========================================================================
    function showScreen(screenId, params = {}) {
        AppState.setCurrentScreen(screenId, params);

        // ซ่อนทุกหน้าจอ และแสดงหน้าจอเป้าหมาย
        document.querySelectorAll(".screen-view").forEach(screen => {
            screen.classList.remove("active");
        });

        const targetScreen = document.getElementById("screen_" + screenId);
        if (targetScreen) {
            targetScreen.classList.add("active");
            document.getElementById("mainContent").scrollTop = 0;
        }

        // ปรับแต่ง UI & Bottom Nav
        updateHeaderAndNav(screenId);

        // จัดการ Dynamic QR Timer
        if (screenId !== "wf10_dynamic_qr" && dynamicQrTimer) {
            clearInterval(dynamicQrTimer);
            dynamicQrTimer = null;
        }

        renderScreenContent(screenId, params);
    }

    function updateHeaderAndNav(screenId) {
        const state = AppState.getState();
        const role = state.currentUser.role;

        // ซ่อน Bottom Nav ในหน้า Login
        if (screenId === "wf01_login") {
            bottomNav.style.display = "none";
            if (iosBrowserBar) iosBrowserBar.style.display = "none";
        } else {
            bottomNav.style.display = "flex";
            if (iosBrowserBar) iosBrowserBar.style.display = "flex";
        }

        // ปรับชื่อแท็บด้านล่างตามบทบาทในภาพต้นแบบ
        const label1 = document.getElementById("navLabel1");
        const label2 = document.getElementById("navLabel2");
        const label3 = document.getElementById("navLabel3");
        const label4 = document.getElementById("navLabel4");

        if (role === "participant") {
            label1.textContent = "หน้าแรก";
            label2.textContent = "ประวัติ";
            label3.textContent = "เกียรติบัตร";
            label4.textContent = "บัญชี";
        } else if (role === "staff") {
            label1.textContent = "ภาพรวม";
            label2.textContent = "สแกนบัตร";
            label3.textContent = "รายชื่อ";
            label4.textContent = "ซิงก์";
        } else { // organizer or admin
            label1.textContent = "ภาพรวม";
            label2.textContent = "สแกนบัตร";
            label3.textContent = "รายชื่อ";
            label4.textContent = "บัญชี";
        }

        // Active State บน Bottom Nav
        navItems.forEach(item => {
            const target = item.getAttribute("data-screen");
            if (target === screenId) {
                item.classList.add("active");
            } else if (target === "role_dashboard" && ["wf09_dashboard", "wf11_manual_checkin", "wf12_offline_sync"].includes(screenId)) {
                item.classList.add("active");
            } else {
                item.classList.remove("active");
            }
        });
    }

    // =========================================================================
    // 3. Render Handlers สำหรับแต่ละหน้าจอ
    // =========================================================================
    function renderScreenContent(screenId, params) {
        const state = AppState.getState();
        const currentEvent = AppState.getSelectedEvent();

        switch (screenId) {
            case "wf02_participant_home":
                document.getElementById("homeEventTitle").textContent = currentEvent.title;
                const pInfo = state.participants.find(p => p.id === state.currentUser.id);
                const statusText = document.getElementById("homeCheckInStatusText");
                if (pInfo && pInfo.status === "checked_in") {
                    statusText.textContent = `สถานะ: เช็กชื่อแล้ว (${pInfo.checkInTime || "08:32 น."})`;
                    statusText.style.color = "#16a34a";
                } else {
                    statusText.textContent = "สถานะ: ยังไม่เช็กชื่อ";
                    statusText.style.color = "#d97706";
                }
                break;

            case "wf04_camera_scanner":
                // หน้ากล้องพร้อมใช้
                break;

            case "wf05_checkin_success":
                const res = params.checkInResult || state.lastCheckInResult || {
                    eventTitle: "ปฐมนิเทศนักศึกษาใหม่",
                    sessionTitle: "ภาคเช้า",
                    date: "8 พ.ย. 2569",
                    time: "08:32:15 น.",
                    status: "ตรงเวลา"
                };
                document.getElementById("successEventTitle").textContent = res.eventTitle;
                document.getElementById("successSessionTitle").textContent = res.sessionTitle;
                document.getElementById("successDateLabel").textContent = res.date;
                document.getElementById("successTimeLabel").textContent = res.time.includes("น.") ? res.time : res.time + " น.";
                break;

            case "wf06_checkin_error":
                const err = params.errorDetail || state.lastErrorDetail || {
                    title: "! ไม่สามารถเช็กชื่อได้",
                    subtitle: "QR Code หมดอายุแล้ว",
                    message: "กรุณาสแกน QR Code ใหม่บนจอที่จุดเช็กชื่อหน้างาน"
                };
                document.getElementById("errorTitle").textContent = err.title || "! ไม่สามารถเช็กชื่อได้";
                document.getElementById("errorSubtitle").textContent = err.subtitle || "QR Code หมดอายุแล้ว";
                document.getElementById("errorMessage").textContent = err.message;
                break;

            case "wf07_history":
                renderHistoryScreen();
                break;

            case "wf08_digital_pass":
                renderPersonalDigitalPass();
                break;

            case "wf09_dashboard":
                renderDashboardScreen();
                break;

            case "wf10_dynamic_qr":
                startDynamicQrScreen();
                break;

            case "wf11_manual_checkin":
                populateManualCheckInForm();
                break;

            case "wf12_offline_sync":
                renderOfflineSyncScreen();
                break;
        }
    }

    // =========================================================================
    // 4. รายละเอียดการเรนเดอร์ในแต่ละหน้าจอตามภาพต้นแบบ
    // =========================================================================

    // WF-07: History (ตรงตาม Image 3, Screen 11)
    function renderHistoryScreen() {
        const state = AppState.getState();
        const container = document.getElementById("historyListContainer");
        container.innerHTML = "";

        state.participantHistory.forEach(item => {
            const card = document.createElement("div");
            card.className = "card-vct";

            let pillHtml = "";
            let btnHtml = "";

            if (item.passed && item.hasCertificate) {
                pillHtml = `<span class="status-pill-green">🟢 ผ่านเกณฑ์</span>`;
                btnHtml = `<button type="button" class="btn btn-blue btn-block btn-sm btn-open-cert" data-title="${item.eventTitle}">📥 ดาวน์โหลดเกียรติบัตร</button>`;
            } else if (item.passed && !item.surveyCompleted) {
                pillHtml = `<span class="status-pill-orange">🟡 รอแบบประเมิน</span>`;
                btnHtml = `<button type="button" class="btn btn-block btn-sm btn-do-survey" style="background: #0284c7; color: #ffffff;" data-id="${item.id}">📝 ทำแบบประเมิน</button>`;
            } else {
                pillHtml = `<span class="status-pill-gray" style="color: #ef4444;">🔴 ยังไม่ผ่านเกณฑ์</span>`;
                btnHtml = `<button type="button" class="btn btn-outline-blue btn-block btn-sm">👁️ ดูรายละเอียด</button>`;
            }

            card.innerHTML = `
                <div style="font-weight: 800; font-size: 15px; color: #0f172a; margin-bottom: 2px;">${item.eventTitle}</div>
                <div style="font-size: 12px; color: #64748b; margin-bottom: 6px;">เข้า ${item.checkInTime} | ออก ${item.checkOutTime}</div>
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
                    <span style="font-size: 12px; font-weight: 700; color: #334155;">เข้าร่วม: ${item.attendancePercentage}%</span>
                    ${pillHtml}
                </div>
                ${btnHtml}
            `;
            container.appendChild(card);
        });

        // Event listener ดูเกียรติบัตร
        container.querySelectorAll(".btn-open-cert").forEach(btn => {
            btn.addEventListener("click", function () {
                const title = this.getAttribute("data-title");
                document.getElementById("certTitleDisplay").textContent = title;
                document.getElementById("modalCertificate").classList.add("active");
            });
        });

        container.querySelectorAll(".btn-do-survey").forEach(btn => {
            btn.addEventListener("click", function () {
                const id = this.getAttribute("data-id");
                AppState.completeSurvey(id);
                alert("ทำแบบประเมินเรียบร้อยแล้ว! ปลดล็อกเกียรติบัตรพร้อมให้ดาวน์โหลด");
                renderHistoryScreen();
            });
        });
    }

    // WF-08: Digital Pass (ตรงตาม Image 3, Screen 12)
    function renderPersonalDigitalPass() {
        const holder = document.getElementById("personalQrHolder");
        holder.innerHTML = "";
        QRCode(holder, {
            text: "VCT-STUDENT-67219100031-PASS",
            width: 170,
            height: 170,
            colorDark: "#003d7a",
            colorLight: "#ffffff"
        });
    }

    // WF-09: Dashboard (ตรงตาม Image 2, Screen 5)
    function renderDashboardScreen() {
        renderDashboardAttendeeList();
    }

    function renderDashboardAttendeeList() {
        const state = AppState.getState();
        const searchVal = document.getElementById("dashSearchInput").value.trim().toLowerCase();
        const container = document.getElementById("dashAttendeeListContainer");
        container.innerHTML = "";

        const filtered = state.participants.filter(p => {
            return p.name.toLowerCase().includes(searchVal) || p.id.includes(searchVal);
        });

        filtered.forEach(p => {
            const item = document.createElement("div");
            item.className = "attendee-row-card";

            let badgeHtml = "";
            if (p.status === "checked_in") {
                badgeHtml = `<span class="status-pill-navy">✓ เช็กชื่อแล้ว</span>`;
            } else if (p.status === "late") {
                badgeHtml = `<span class="status-pill-orange">⚠️ มาสาย</span>`;
            } else {
                badgeHtml = `<span class="status-pill-gray">○ ยังไม่มา</span>`;
            }

            item.innerHTML = `
                <div class="attendee-left-col">
                    <img src="${p.avatarUrl}" alt="Avatar" class="attendee-avatar-img">
                    <div>
                        <div class="attendee-name">${p.name}</div>
                        <div class="attendee-sub">${p.department}</div>
                    </div>
                </div>
                <div>${badgeHtml}</div>
            `;
            container.appendChild(item);
        });
    }

    // WF-10: Dynamic QR Screen (ตรงตาม Image 2, Screen 6)
    function startDynamicQrScreen() {
        qrTimeLeft = 12;

        function updateQr() {
            const token = AppState.refreshDynamicQrToken();
            const holder = document.getElementById("dynamicQrCanvasHolder");
            holder.innerHTML = "";
            QRCode(holder, {
                text: token,
                width: 190,
                height: 190,
                colorDark: "#002855",
                colorLight: "#ffffff"
            });
            qrTimeLeft = 12;
            updateCountdownUI();
        }

        function updateCountdownUI() {
            const secStr = qrTimeLeft < 10 ? "0" + qrTimeLeft : qrTimeLeft;
            document.getElementById("qrCountdownPill").innerHTML = `<span>⏱️ เปลี่ยนรหัสใหม่ใน 00:${secStr} วินาที</span>`;
        }

        updateQr();

        if (dynamicQrTimer) clearInterval(dynamicQrTimer);
        dynamicQrTimer = setInterval(() => {
            qrTimeLeft--;
            if (qrTimeLeft <= 0) {
                updateQr();
            } else {
                updateCountdownUI();
            }
        }, 1000);
    }

    // WF-11: Manual Check-in Form Populate (ตรงตาม Image 2, Screen 7)
    function populateManualCheckInForm() {
        // Form is cleanly initialized
    }

    // WF-12: Offline Sync Screen (ตรงตาม Image 2, Screen 8)
    function renderOfflineSyncScreen() {
        const state = AppState.getState();
        const container = document.getElementById("offlineQueueContainer");
        container.innerHTML = "";

        state.offlineQueue.forEach(item => {
            const row = document.createElement("div");
            row.style.display = "flex";
            row.style.justifyContent = "space-between";
            row.style.alignItems = "center";
            row.style.padding = "8px 0";
            row.style.borderBottom = "1px dashed #e2e8f0";
            row.style.fontSize = "13px";

            row.innerHTML = `
                <div style="font-weight: 700; color: #0f172a;">
                    [${item.timestamp}] ${item.participantName}
                </div>
                <div>
                    <span class="status-pill-orange">รอซิงก์</span>
                </div>
            `;
            container.appendChild(row);
        });
    }

    // =========================================================================
    // 5. Global Event Listeners & Actions
    // =========================================================================

    // สลับบทบาทผ่าน Role Pill Group (Simulator Bar)
    rolePills.forEach(pill => {
        pill.addEventListener("click", function () {
            rolePills.forEach(p => p.classList.remove("active"));
            this.classList.add("active");
            const role = this.getAttribute("data-role");
            AppState.setCurrentUserByRole(role);
            const state = AppState.getState();
            showScreen(state.currentScreen);
        });
    });

    // สลับโหมดออฟไลน์
    document.getElementById("btnToggleOffline").addEventListener("click", function () {
        const state = AppState.getState();
        const nextOffline = !state.simulationSettings.isOffline;
        AppState.setSimulationSetting("isOffline", nextOffline);
        this.classList.toggle("active", nextOffline);
        this.textContent = nextOffline ? "📡 โหมดออฟไลน์" : "🌐 ออนไลน์";
    });

    // สลับ GPS Geofence
    document.getElementById("btnToggleGps").addEventListener("click", function () {
        const state = AppState.getState();
        const nextPass = !state.simulationSettings.simulateGeofencePass;
        AppState.setSimulationSetting("simulateGeofencePass", nextPass);
        this.classList.toggle("active", !nextPass);
        this.textContent = nextPass ? "📍 GPS ในพื้นที่" : "🚫 GPS นอกพื้นที่";
    });

    // ขยายหน้าจอ Desktop View
    document.getElementById("btnToggleExpand").addEventListener("click", function () {
        viewport.classList.toggle("expanded-desktop-view");
        const isExp = viewport.classList.contains("expanded-desktop-view");
        this.textContent = isExp ? "📱 จอมือถือ" : "🖥️ ขยายจอ";
    });

    // ปิด Modals
    document.querySelectorAll(".close-modal-btn").forEach(btn => {
        btn.addEventListener("click", function () {
            this.closest(".modal-overlay").classList.remove("active");
        });
    });

    // Bottom Navigation Clicks
    navItems.forEach(item => {
        item.addEventListener("click", function () {
            const targetScreen = this.getAttribute("data-screen");
            const state = AppState.getState();

            if (targetScreen === "role_dashboard") {
                if (state.currentUser.role === "participant") {
                    showScreen("wf07_history");
                } else if (state.currentUser.role === "staff") {
                    showScreen("wf12_offline_sync");
                } else {
                    showScreen("wf09_dashboard");
                }
            } else {
                showScreen(targetScreen);
            }
        });
    });

    // =========================================================================
    // 6. Action Listeners: WF-01 Login
    // =========================================================================
    document.getElementById("btnLoginSubmit").addEventListener("click", function (e) {
        if (window.ENABLE_PHP_SUBMISSION) {
            // โหมด PHP: ปล่อยให้ฟอร์มส่งข้อมูลผ่าน HTTP POST ไปยัง login_handler.php
            return;
        }
        e.preventDefault();
        showScreen("wf02_participant_home");
    });

    document.getElementById("btnTogglePasswordView").addEventListener("click", function () {
        const passInput = document.getElementById("inputPassword");
        if (passInput.type === "password") {
            passInput.type = "text";
            this.textContent = "🙈";
        } else {
            passInput.type = "password";
            this.textContent = "👁️";
        }
    });

    // =========================================================================
    // 7. Action Listeners: WF-02 Participant Home
    // =========================================================================
    document.getElementById("btnHomeScanPrimary").addEventListener("click", () => {
        showScreen("wf04_camera_scanner");
    });

    document.getElementById("btnHomeGoToDetailLink").addEventListener("click", () => {
        showScreen("wf03_event_detail");
    });

    document.getElementById("btnHomeHoursCard").addEventListener("click", () => {
        showScreen("wf07_history");
    });

    // =========================================================================
    // 8. Action Listeners: WF-03 Event Detail
    // =========================================================================
    document.getElementById("btnBackFromDetail").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    document.getElementById("btnDetailScanOut").addEventListener("click", () => {
        showScreen("wf04_camera_scanner");
    });

    document.getElementById("btnDetailShowPass").addEventListener("click", () => {
        showScreen("wf08_digital_pass");
    });

    // =========================================================================
    // 9. Action Listeners: WF-04 Camera Scanner
    // =========================================================================
    document.getElementById("btnBackFromScanner").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    // จำลองสแกนสำเร็จ
    document.getElementById("btnSimulateScanSuccess").addEventListener("click", () => {
        AppState.setSimulationSetting("simulateQrExpired", false);
        AppState.setSimulationSetting("simulateDuplicate", false);
        AppState.refreshDynamicQrToken();
        const result = AppState.performSimulatedCheckIn("in");
        if (result.success) {
            showScreen("wf05_checkin_success", { checkInResult: result });
        } else {
            showScreen("wf06_checkin_error", { errorDetail: result });
        }
    });

    // จำลอง QR หมดอายุ
    document.getElementById("btnSimulateScanExpired").addEventListener("click", () => {
        AppState.setSimulationSetting("simulateQrExpired", true);
        const result = AppState.performSimulatedCheckIn("in");
        showScreen("wf06_checkin_error", {
            errorDetail: {
                title: "! ไม่สามารถเช็กชื่อได้",
                subtitle: "QR Code หมดอายุแล้ว",
                message: "กรุณาสแกน QR Code ใหม่บนจอที่จุดเช็กชื่อหน้างาน"
            }
        });
        AppState.setSimulationSetting("simulateQrExpired", false);
    });

    // จำลองสแกนซ้ำ
    document.getElementById("btnSimulateScanDuplicate").addEventListener("click", () => {
        AppState.setSimulationSetting("simulateDuplicate", true);
        const result = AppState.performSimulatedCheckIn("in");
        showScreen("wf06_checkin_error", {
            errorDetail: {
                title: "! ไม่สามารถเช็กชื่อได้",
                subtitle: "คุณได้เช็กชื่อในรอบนี้แล้ว",
                message: "ระบบบันทึกการเช็กชื่อของคุณเรียบร้อยแล้ว กรุณาอย่าสแกนซ้ำ"
            }
        });
        AppState.setSimulationSetting("simulateDuplicate", false);
    });

    document.getElementById("btnScannerEmergencyContact").addEventListener("click", () => {
        alert("กรุณาติดต่อเจ้าหน้าที่หน้างาน เจ้าหน้าที่จะทำการเช็กชื่อสำรอง (Manual Override) ให้ท่าน");
    });

    // =========================================================================
    // 10. Action Listeners: WF-05 & WF-06 Success / Error
    // =========================================================================
    document.getElementById("btnBackFromSuccess").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    document.getElementById("btnSuccessBackHome").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    document.getElementById("btnSuccessViewHistory").addEventListener("click", () => {
        showScreen("wf07_history");
    });

    document.getElementById("btnBackFromError").addEventListener("click", () => {
        showScreen("wf04_camera_scanner");
    });

    document.getElementById("btnErrorRetry").addEventListener("click", () => {
        showScreen("wf04_camera_scanner");
    });

    document.getElementById("btnErrorContactStaff").addEventListener("click", () => {
        AppState.setCurrentUserByRole("staff");
        showScreen("wf11_manual_checkin");
    });

    // =========================================================================
    // 11. Action Listeners: WF-07 History & WF-08 Pass
    // =========================================================================
    document.getElementById("btnBackFromHistory").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    document.getElementById("btnBackFromPass").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    document.getElementById("btnPassBackHome").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    // =========================================================================
    // 12. Action Listeners: WF-09 Dashboard
    // =========================================================================
    document.getElementById("btnBackFromDash").addEventListener("click", () => {
        showScreen("wf02_participant_home");
    });

    document.getElementById("btnDashRefresh").addEventListener("click", () => {
        renderDashboardAttendeeList();
        alert("รีเฟรชข้อมูลเรียลไทม์เรียบร้อย");
    });

    document.getElementById("dashSearchInput").addEventListener("input", renderDashboardAttendeeList);
    document.getElementById("dashFilterStatus").addEventListener("change", renderDashboardAttendeeList);
    document.getElementById("dashFilterDept").addEventListener("change", renderDashboardAttendeeList);

    document.getElementById("btnDashOpenDynamicQr").addEventListener("click", () => {
        showScreen("wf10_dynamic_qr");
    });

    document.getElementById("btnDashGoManual").addEventListener("click", () => {
        showScreen("wf11_manual_checkin");
    });

    // =========================================================================
    // 13. Action Listeners: WF-10 Dynamic QR
    // =========================================================================
    document.getElementById("btnBackFromQrScreen").addEventListener("click", () => {
        showScreen("wf09_dashboard");
    });

    document.getElementById("btnQrGoDashboard").addEventListener("click", () => {
        showScreen("wf09_dashboard");
    });

    document.getElementById("btnQrCloseSession").addEventListener("click", () => {
        if (confirm("ต้องการปิดการเช็กชื่อรอบนี้ใช่หรือไม่?")) {
            showScreen("wf09_dashboard");
        }
    });

    // =========================================================================
    // 14. Action Listeners: WF-11 Manual Check-in
    // =========================================================================
    document.getElementById("btnBackFromManual").addEventListener("click", () => {
        showScreen("wf09_dashboard");
    });

    document.getElementById("formManualCheckIn").addEventListener("submit", function (e) {
        if (window.ENABLE_PHP_SUBMISSION) {
            // โหมด PHP: ปล่อยให้ฟอร์มส่งข้อมูลผ่าน HTTP POST ไปยัง manual_checkin_handler.php
            return;
        }
        e.preventDefault();
        const reason = this.querySelector("[name='reason']").value;
        const notes = this.querySelector("[name='notes']").value;
        const checkTypeEl = this.querySelector("input[name='check_type']:checked") || this.querySelector("input[name='checkType']:checked");
        const checkType = checkTypeEl ? checkTypeEl.value : "in";

        const res = AppState.performManualOverride({
            participantId: "67219100031",
            checkType: checkType,
            reason: reason,
            notes: notes
        });

        alert(`[บันทึกเรียบร้อย] ทำรายการเช็กชื่อสำรองสำหรับ นางสาวสุภัสสรา เกลี้ยงดำ สำเร็จ`);
        showScreen("wf09_dashboard");
    });

    // =========================================================================
    // 15. Action Listeners: WF-12 Offline Sync
    // =========================================================================
    document.getElementById("btnBackFromSync").addEventListener("click", () => {
        showScreen("wf11_manual_checkin");
    });

    document.getElementById("btnTriggerSyncNow").addEventListener("click", () => {
        const res = AppState.syncOfflineQueue();
        alert(res.message);
        renderOfflineSyncScreen();
    });

    // =========================================================================
    // 16. Initialize Application
    // =========================================================================
    showScreen("wf01_login");
});
