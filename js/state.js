/**
 * state.js — จัดการสถานะในหน่วยความจำ (In-Memory State Management)
 * ข้อกำหนดสำคัญ:
 * - ข้อมูลทั้งหมดถูกเก็บใน RAM / Local State เท่านั้น
 * - ยังไม่มีการเชื่อมต่อกับ Database หรือ Backend จริง
 * - มีการแจ้งเตือนชัดเจนว่าเป็น Mock State
 */

const AppState = (function () {
    // โหลดข้อมูลเริ่มต้นจาก INITIAL_MOCK_DATA
    let state = {
        currentUser: INITIAL_MOCK_DATA.users[0], // ค่าเริ่มต้น: Participant
        users: JSON.parse(JSON.stringify(INITIAL_MOCK_DATA.users)),
        events: JSON.parse(JSON.stringify(INITIAL_MOCK_DATA.events)),
        participants: JSON.parse(JSON.stringify(INITIAL_MOCK_DATA.participants)),
        participantHistory: JSON.parse(JSON.stringify(INITIAL_MOCK_DATA.participantHistory)),
        auditLogs: JSON.parse(JSON.stringify(INITIAL_MOCK_DATA.auditLogs)),
        offlineQueue: JSON.parse(JSON.stringify(INITIAL_MOCK_DATA.offlineQueue)),
        manualReasons: INITIAL_MOCK_DATA.manualReasons,
        
        // สถานะการนำทางและหน้าจอปัจจุบัน
        currentScreen: "wf01_login",
        selectedEventId: "EVT-2026-001",
        selectedSessionId: "SES-01",
        
        // ข้อมูลชั่วคราวของการทำรายการเช็กชื่อปัจจุบัน
        lastCheckInResult: null,
        lastErrorDetail: null,

        // ตัวแปรจำลองระบบเพื่อการทดสอบ (Simulation Controls)
        simulationSettings: {
            isOffline: false,
            simulateGeofencePass: true,
            simulateQrExpired: false,
            simulateDuplicate: false,
            dynamicQrRefreshInterval: 15, // วินาที
            currentDynamicToken: "QR-" + Math.floor(100000 + Math.random() * 900000),
            tokenExpiryTime: Date.now() + 15000
        }
    };

    // Listeners สำหรับ Reactivity เมื่อสถานะเปลี่ยน
    const listeners = [];

    function notify() {
        listeners.forEach(fn => fn(state));
    }

    return {
        getState: function () {
            return state;
        },

        subscribe: function (fn) {
            listeners.push(fn);
        },

        setCurrentUserByRole: function (role) {
            const user = state.users.find(u => u.role === role);
            if (user) {
                state.currentUser = user;
                // ปรับหน้าจอเริ่มต้นตามบทบาท
                if (role === "participant") state.currentScreen = "wf02_participant_home";
                else if (role === "organizer") state.currentScreen = "wf09_dashboard";
                else if (role === "staff") state.currentScreen = "wf11_manual_checkin";
                else if (role === "admin") state.currentScreen = "wf15_admin_roles";
                notify();
            }
        },

        setCurrentScreen: function (screenId, params = {}) {
            state.currentScreen = screenId;
            if (params.eventId) state.selectedEventId = params.eventId;
            if (params.sessionId) state.selectedSessionId = params.sessionId;
            if (params.errorDetail) state.lastErrorDetail = params.errorDetail;
            if (params.checkInResult) state.lastCheckInResult = params.checkInResult;
            notify();
        },

        getSelectedEvent: function () {
            return state.events.find(e => e.id === state.selectedEventId) || state.events[0];
        },

        getSelectedSession: function () {
            const event = this.getSelectedEvent();
            if (!event || !event.sessions) return null;
            return event.sessions.find(s => s.id === state.selectedSessionId) || event.sessions[0];
        },

        // สร้างรหัส Dynamic QR ใหม่ทุก 15 วินาที
        refreshDynamicQrToken: function () {
            const randomCode = Math.floor(100000 + Math.random() * 900000);
            state.simulationSettings.currentDynamicToken = `AGY-${state.selectedEventId}-${state.selectedSessionId}-${randomCode}`;
            state.simulationSettings.tokenExpiryTime = Date.now() + (state.simulationSettings.dynamicQrRefreshInterval * 1000);
            notify();
            return state.simulationSettings.currentDynamicToken;
        },

        // ดำเนินการเช็กชื่อแบบจำลอง (Participant Scan)
        performSimulatedCheckIn: function (checkInType = "in") {
            const currentEvent = this.getSelectedEvent();
            const currentSession = this.getSelectedSession();

            // 1. ตรวจสอบสถานะจำลองออฟไลน์
            if (state.simulationSettings.isOffline) {
                return {
                    success: false,
                    errorType: "offline",
                    title: "ไม่สามารถเชื่อมต่ออินเทอร์เน็ตได้",
                    message: "กรุณาตรวจสอบสัญญาณเครือข่าย หรือติดต่อเจ้าหน้าที่หน้างานเพื่อทำการเช็กชื่อสำรอง"
                };
            }

            // 2. ตรวจสอบเงื่อนไข Dynamic QR หมดอายุ (จำลอง)
            if (state.simulationSettings.simulateQrExpired || Date.now() > state.simulationSettings.tokenExpiryTime) {
                return {
                    success: false,
                    errorType: "qr_expired",
                    title: "QR Code หมดอายุแล้ว",
                    message: "รหัส QR Code หน้างานถูกเปลี่ยนใหม่ทุก 15 วินาที กรุณาเล็งกล้องสแกนรหัสใหม่บนจอหน้างาน"
                };
            }

            // 3. ตรวจสอบการเช็กชื่อซ้ำ (จำลอง)
            const currentParticipant = state.participants.find(p => p.id === state.currentUser.id);
            if (state.simulationSettings.simulateDuplicate || (currentParticipant && currentParticipant.status === "checked_in" && checkInType === "in")) {
                return {
                    success: false,
                    errorType: "duplicate",
                    title: "คุณได้เช็กชื่อในรอบนี้แล้ว",
                    message: `ระบบบันทึกการเช็กชื่อของคุณเรียบร้อยแล้วเมื่อเวลา ${currentParticipant ? currentParticipant.checkInTime || "08:32 น." : "ก่อนหน้า"}`
                };
            }

            // 4. ตรวจสอบพิกัด Geofencing (จำลอง)
            if (!state.simulationSettings.simulateGeofencePass) {
                return {
                    success: false,
                    errorType: "geofence_failed",
                    title: "อยู่นอกพื้นที่จัดกิจกรรม",
                    message: `ระบบไม่พบพิกัดของคุณในรัศมีที่กำหนด (${currentEvent.geofence ? currentEvent.geofence.locationName : 'พื้นที่จัดงาน'}) กรุณาเข้าสู่พื้นที่และลองใหม่อีกครั้ง หรือติดต่อเจ้าหน้าที่`
                };
            }

            // หากผ่านเงื่อนไขทั้งหมด: จำลองผลสำเร็จ
            const now = new Date();
            const timeStr = now.toTimeString().split(" ")[0]; // "HH:MM:SS"
            
            // ประเมินสถานะ "ตรงเวลา" หรือ "มาสาย" (เกณฑ์จำลอง: เกิน 08:45 ถือว่าสาย)
            const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 45);
            const statusLabel = isLate ? "มาสาย" : "ตรงเวลา";

            // อัปเดตข้อมูลในหน่วยความจำ (Local State เท่านั้น)
            if (currentParticipant) {
                currentParticipant.status = isLate ? "late" : "checked_in";
                currentParticipant.checkInTime = timeStr;
                currentParticipant.method = "qr";
            }

            // อัปเดตยอดสถิติใน Event
            if (currentEvent && currentEvent.stats) {
                currentEvent.stats.checkedIn += 1;
                if (currentEvent.stats.absent > 0) currentEvent.stats.absent -= 1;
                if (isLate) currentEvent.stats.late += 1;
            }

            const result = {
                success: true,
                eventTitle: currentEvent.title,
                sessionTitle: currentSession ? currentSession.title : "รอบกิจกรรมหลัก",
                date: now.toLocaleDateString("th-TH", { year: "numeric", month: "long", day: "numeric" }),
                time: timeStr,
                status: statusLabel,
                checkInType: checkInType === "in" ? "เช็กชื่อเข้า" : "เช็กชื่อออก",
                isSimulated: true
            };

            state.lastCheckInResult = result;
            notify();
            return result;
        },

        // ดำเนินการเช็กชื่อสำรองโดยเจ้าหน้าที่ (Staff Manual Override)
        performManualOverride: function ({ participantId, checkType, reason, notes }) {
            const participant = state.participants.find(p => p.id === participantId);
            const event = this.getSelectedEvent();
            const now = new Date();
            const timeStr = now.toTimeString().split(" ")[0];

            if (!participant) {
                return { success: false, message: "ไม่พบรหัสผู้เข้าร่วมนี้ในระบบ" };
            }

            // หากเปิดโหมดจำลองออฟไลน์ ให้เพิ่มเข้า Offline Queue
            if (state.simulationSettings.isOffline) {
                const queueItem = {
                    queueId: "OFF-" + Date.now().toString().slice(-6),
                    timestamp: timeStr,
                    participantId: participant.id,
                    participantName: participant.name,
                    action: `เช็กชื่อ${checkType === "in" ? "เข้า" : "ออก"} (Manual)`,
                    reason: reason,
                    localStatus: "waiting_sync",
                    notes: "บันทึกในเครื่องชั่วคราว ยังไม่ส่งเซิร์ฟเวอร์"
                };
                state.offlineQueue.unshift(queueItem);
                notify();
                return {
                    success: true,
                    isOfflineQueue: true,
                    message: "บันทึกข้อมูลในเครื่องเรียบร้อยแล้ว (รอการซิงก์เมื่อเชื่อมต่อเครือข่าย)"
                };
            }

            // อัปเดตสถานะในหน่วยความจำ
            participant.status = "checked_in";
            participant.checkInTime = timeStr;
            participant.method = "manual";

            // บันทึกลง Audit Log
            const logEntry = {
                id: "LOG-" + Date.now().toString().slice(-5),
                timestamp: now.toISOString().replace("T", " ").slice(0, 19),
                actorName: state.currentUser.name + " (" + state.currentUser.roleLabel + ")",
                targetId: participant.id,
                targetName: participant.name,
                action: `Manual Check-in (${checkType === "in" ? "เข้า" : "ออก"})`,
                reason: reason,
                notes: notes || "ทำรายการหน้างาน",
                syncStatus: "synced"
            };
            state.auditLogs.unshift(logEntry);

            // ปรับตัวเลขสถิติ
            if (event && event.stats) {
                event.stats.checkedIn += 1;
                if (event.stats.absent > 0) event.stats.absent -= 1;
            }

            notify();
            return {
                success: true,
                isOfflineQueue: false,
                message: `บันทึกรายการสำหรับ ${participant.name} สำเร็จในหน่วยความจำแล้ว`
            };
        },

        // ดำเนินการซิงก์รายการออฟไลน์ (Offline Sync Simulator)
        syncOfflineQueue: function () {
            if (state.simulationSettings.isOffline) {
                return { success: false, message: "ยังอยู่ในสถานะออฟไลน์ ไม่สามารถซิงก์ข้อมูลได้" };
            }

            const count = state.offlineQueue.filter(i => i.localStatus === "waiting_sync").length;
            if (count === 0) {
                return { success: true, count: 0, message: "ไม่มีรายการค้างซิงก์" };
            }

            // จำลองการซิงก์สำเร็จในหน่วยความจำ
            state.offlineQueue.forEach(item => {
                item.localStatus = "synced";
                item.notes = "ซิงก์เข้าสู่หน่วยความจำจำลองเรียบร้อย";
            });

            notify();
            return {
                success: true,
                count: count,
                message: `จำลองการส่งข้อมูล ${count} รายการขึ้นระบบเรียบร้อยแล้ว`
            };
        },

        // เพิ่มกิจกรรมใหม่ (Organizer) - เฉพาะในหน่วยความจำ
        createEvent: function (eventData) {
            const newId = "EVT-" + (state.events.length + 1).toString().padStart(3, "0");
            const newEvent = {
                id: newId,
                title: eventData.title,
                description: eventData.description || "",
                location: eventData.location,
                startDate: eventData.startDate,
                endDate: eventData.endDate,
                startTime: eventData.startTime,
                endTime: eventData.endTime,
                maxCapacity: parseInt(eventData.maxCapacity, 10) || 100,
                checkInMode: eventData.checkInMode || "both",
                requireGeofence: eventData.requireGeofence || false,
                geofence: {
                    lat: 13.736717,
                    lng: 100.523186,
                    radiusMeters: parseInt(eventData.radiusMeters, 10) || 100,
                    locationName: `${eventData.location} (รัศมี ${eventData.radiusMeters || 100} ม.)`
                },
                status: "upcoming",
                organizerName: state.currentUser.name,
                sessions: [
                    {
                        id: `SES-${newId}-01`,
                        title: "รอบหลัก: " + eventData.title,
                        startTime: eventData.startTime,
                        endTime: eventData.endTime,
                        checkInStatus: "upcoming",
                        mode: eventData.checkInMode || "both",
                        isCurrent: true
                    }
                ],
                stats: {
                    registered: parseInt(eventData.maxCapacity, 10) || 100,
                    checkedIn: 0,
                    late: 0,
                    absent: parseInt(eventData.maxCapacity, 10) || 100
                }
            };

            state.events.unshift(newEvent);
            notify();
            return newEvent;
        },

        // ส่งแบบประเมินและปลดล็อกเกียรติบัตร (WF-07 E-Certificate Unlock)
        completeSurvey: function (historyId, answers) {
            const historyItem = state.participantHistory.find(h => h.id === historyId);
            if (historyItem) {
                historyItem.surveyCompleted = true;
                if (historyItem.passed) {
                    historyItem.hasCertificate = true;
                    historyItem.certificateId = "CERT-2026-" + Math.floor(10000 + Math.random() * 90000);
                }
                notify();
                return { success: true, certificateId: historyItem.certificateId };
            }
            return { success: false, message: "ไม่พบรายการกิจกรรม" };
        },

        // เปลี่ยนแปลงสิทธิ์ผู้ใช้ (Admin WF-15)
        updateUserRole: function (userId, newRole) {
            const user = state.users.find(u => u.id === userId);
            if (user) {
                const oldRole = user.role;
                user.role = newRole;
                user.roleLabel = newRole === "admin" ? "ผู้ดูแลระบบ (Admin)" :
                                 newRole === "organizer" ? "ผู้จัดกิจกรรม (Organizer)" :
                                 newRole === "staff" ? "เจ้าหน้าที่หน้างาน (Staff)" : "ผู้เข้าร่วม (Participant)";
                
                // บันทึกการเปลี่ยนสิทธิ์ลงใน Audit Log
                state.auditLogs.unshift({
                    id: "LOG-" + Date.now().toString().slice(-5),
                    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
                    actorName: state.currentUser.name + " (Admin)",
                    targetId: user.id,
                    targetName: user.name,
                    action: `เปลี่ยนสิทธิ์ (${oldRole} -> ${newRole})`,
                    reason: "การปรับปรุงโครงสร้างสิทธิ์การใช้งาน",
                    notes: "บันทึกการดำเนินการโดยผู้ดูแลระบบ",
                    syncStatus: "synced"
                });

                notify();
                return true;
            }
            return false;
        },

        // สลับโหมดจำลอง (Simulator Toggles)
        setSimulationSetting: function (key, value) {
            if (key in state.simulationSettings) {
                state.simulationSettings[key] = value;
                notify();
            }
        }
    };
})();
