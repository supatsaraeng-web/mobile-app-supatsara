/**
 * mock-data.js — ข้อมูลจำลองสำหรับระบบเช็กชื่อเข้าร่วมกิจกรรม (Frontend Prototype)
 * วิทยาลัยอาชีวศึกษานครศรีธรรมราช (VCT)
 * ปรับปรุงข้อมูลตามภาพร่าง UI/UX ต้นแบบ
 */

const INITIAL_MOCK_DATA = {
    // ผู้ใช้งานจำลองตามบทบาท (Roles)
    users: [
        {
            id: "67219100031",
            name: "นางสาวสุภัสสรา เกลี้ยงดำ",
            role: "participant",
            roleLabel: "ผู้เข้าร่วม (Participant)",
            college: "วิทยาลัยอาชีวศึกษานครศรีธรรมราช",
            department: "แผนกวิชาคอมพิวเตอร์ธุรกิจ",
            major: "เทคโนโลยีธุรกิจดิจิทัล",
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23e0f2fe'/><circle cx='50' cy='36' r='18' fill='%23fbcfe8'/><path d='M32 32 C32 18 68 18 68 32 C68 38 64 42 64 42 C64 42 62 30 50 30 C38 30 36 42 36 42 Z' fill='%231e293b'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%23ffffff'/><path d='M42 56 L50 68 L58 56 Z' fill='%230284c7'/><circle cx='50' cy='38' r='2' fill='%2394a3b8'/></svg>",
            totalHours: 24
        },
        {
            id: "STF-102",
            name: "นางสาวกนกวรรณ แก้วหนู",
            role: "staff",
            roleLabel: "เจ้าหน้าที่หน้างาน (Staff)",
            department: "งานกิจกรรมนักเรียนนักศึกษา",
            college: "วิทยาลัยอาชีวศึกษานครศรีธรรมราช",
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23dcfce7'/><circle cx='50' cy='36' r='18' fill='%23fed7aa'/><path d='M30 30 C30 16 70 16 70 30 C70 42 30 42 30 30 Z' fill='%23334155'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%231e40af'/></svg>"
        },
        {
            id: "ORG-001",
            name: "อ.ดร.สมชาย วิจิตรศิลป์",
            role: "organizer",
            roleLabel: "ผู้จัดกิจกรรม (Organizer)",
            department: "คณะกรรมการดำเนินงานกิจกรรม",
            college: "วิทยาลัยอาชีวศึกษานครศรีธรรมราช",
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23eff6ff'/><circle cx='50' cy='36' r='18' fill='%23fed7aa'/><path d='M32 28 C32 16 68 16 68 28 Z' fill='%23475569'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%230f172a'/></svg>"
        },
        {
            id: "ADM-999",
            name: "ผู้ดูแลระบบกลาง (System Admin)",
            role: "admin",
            roleLabel: "ผู้ดูแลระบบ (Admin)",
            department: "ศูนย์ข้อมูลสารสนเทศ",
            college: "วิทยาลัยอาชีวศึกษานครศรีธรรมราช",
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23f1f5f9'/><circle cx='50' cy='36' r='18' fill='%23cbd5e1'/><path d='M22 84 C22 60 78 60 78 84 Z' fill='%23475569'/></svg>"
        }
    ],

    // กิจกรรม (Events)
    events: [
        {
            id: "EVT-2026-001",
            title: "ปฐมนิเทศนักศึกษาใหม่",
            category: "กิจกรรมปฐมนิเทศ",
            description: "กิจกรรมต้อนรับและชี้แจงระเบียบการศึกษาสำหรับนักศึกษาใหม่ วิทยาลัยอาชีวศึกษานครศรีธรรมราช",
            location: "อาคาร 1 หอประชุมใหญ่",
            startDate: "2026-11-08",
            endDate: "2026-11-08",
            startTime: "08:30",
            endTime: "16:00",
            maxCapacity: 500,
            checkInMode: "both",
            requireGeofence: true,
            geofence: {
                lat: 8.4325,
                lng: 99.9631,
                radiusMeters: 150,
                locationName: "อาคาร 1 หอประชุมใหญ่ (รัศมี 150 เมตร)"
            },
            status: "open",
            organizerName: "ฝ่ายพัฒนากิจการนักเรียนนักศึกษา",
            sessions: [
                {
                    id: "SES-01",
                    title: "รอบ 1: ภาคเช้า",
                    timeLabel: "08:30–12:00 น.",
                    startTime: "08:30",
                    endTime: "12:00",
                    checkInStatus: "checked_in",
                    mode: "both",
                    isCurrent: true
                },
                {
                    id: "SES-02",
                    title: "รอบ 2: ภาคบ่าย",
                    timeLabel: "13:00–16:00 น.",
                    startTime: "13:00",
                    endTime: "16:00",
                    checkInStatus: "upcoming",
                    mode: "both",
                    isCurrent: false
                }
            ],
            stats: {
                registered: 500,
                checkedIn: 360,
                late: 28,
                absent: 140
            }
        },
        {
            id: "EVT-2026-002",
            title: "สัมมนาเตรียมความพร้อมสู่การทำงาน",
            category: "กิจกรรมวิชาชีพ",
            description: "เตรียมความพร้อมด้านบุคลิกภาพและการสมัครงาน",
            location: "ห้องประชุมสารสนเทศ ชั้น 2",
            startDate: "2026-11-09",
            endDate: "2026-11-09",
            startTime: "09:00",
            endTime: "12:00",
            maxCapacity: 120,
            checkInMode: "single",
            status: "upcoming",
            organizerName: "แผนกวิชาคอมพิวเตอร์ธุรกิจ",
            sessions: [
                {
                    id: "SES-03",
                    title: "การเตรียมความพร้อม (รอบเช้า)",
                    timeLabel: "09:00–12:00 น.",
                    startTime: "09:00",
                    endTime: "12:00",
                    checkInStatus: "upcoming",
                    mode: "in",
                    isCurrent: false
                }
            ],
            stats: { registered: 120, checkedIn: 0, late: 0, absent: 120 }
        }
    ],

    // รายชื่อผู้เข้าร่วมสำหรับ Dashboard / เช็กชื่อสำรอง (WF-09, WF-11)
    participants: [
        {
            id: "67219100031",
            name: "นางสาวสุภัสสรา เกลี้ยงดำ",
            department: "แผนกวิชาคอมพิวเตอร์ธุรกิจ",
            faculty: "เทคโนโลยีธุรกิจดิจิทัล",
            status: "checked_in",
            checkInTime: "08:32:15",
            checkOutTime: null,
            method: "qr",
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23e0f2fe'/><circle cx='50' cy='36' r='18' fill='%23fbcfe8'/><path d='M32 32 C32 18 68 18 68 32 C68 38 64 42 64 42 C64 42 62 30 50 30 C38 30 36 42 36 42 Z' fill='%231e293b'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%23ffffff'/><path d='M42 56 L50 68 L58 56 Z' fill='%230284c7'/></svg>",
            attendancePercentage: 92
        },
        {
            id: "67219100042",
            name: "นางสาวกนกวรรณ แก้วหนู",
            department: "แผนกวิชาการบัญชี",
            faculty: "การบัญชีบัณฑิต",
            status: "not_checked_in",
            checkInTime: null,
            checkOutTime: null,
            method: null,
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23fef3c7'/><circle cx='50' cy='36' r='18' fill='%23fed7aa'/><path d='M30 30 C30 16 70 16 70 30 C70 42 30 42 30 30 Z' fill='%23475569'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%23ffffff'/></svg>",
            attendancePercentage: 0
        },
        {
            id: "67219100055",
            name: "นายธนภัทร ใจดี",
            department: "แผนกวิชาช่างไฟฟ้ากำลัง",
            faculty: "ช่างอุตสาหกรรม",
            status: "checked_in",
            checkInTime: "08:25:10",
            checkOutTime: null,
            method: "qr",
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23eff6ff'/><circle cx='50' cy='36' r='18' fill='%23fed7aa'/><path d='M32 28 C32 16 68 16 68 28 Z' fill='%231e293b'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%23ffffff'/></svg>",
            attendancePercentage: 88
        },
        {
            id: "67219100067",
            name: "นายณัฐวุฒิ สดใส",
            department: "แผนกวิชาการตลาด",
            faculty: "บริหารธุรกิจ",
            status: "late",
            checkInTime: "08:48:30",
            checkOutTime: null,
            method: "qr",
            avatarUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='50' fill='%23fee2e2'/><circle cx='50' cy='36' r='18' fill='%23fed7aa'/><path d='M32 28 C32 16 68 16 68 28 Z' fill='%23334155'/><path d='M22 84 C22 62 36 56 50 56 C64 56 78 62 78 84 Z' fill='%23ffffff'/></svg>",
            attendancePercentage: 80
        }
    ],

    // ประวัติการเข้าร่วมของ Participant ปัจจุบัน (ตรงตาม Image 3, Screen 11)
    participantHistory: [
        {
            id: "HIST-01",
            eventId: "EVT-PAST-01",
            eventTitle: "สัมมนาวิชาการดิจิทัล",
            checkInTime: "08:31",
            checkOutTime: "15:55",
            attendancePercentage: 92,
            passed: true,
            statusLabel: "ผ่านเกณฑ์",
            surveyCompleted: true,
            hasCertificate: true,
            certificateId: "CERT-2026-92811",
            hoursEarned: 8.0
        },
        {
            id: "HIST-02",
            eventId: "EVT-PAST-02",
            eventTitle: "กิจกรรมจิตอาสาพัฒนา",
            checkInTime: "08:45",
            checkOutTime: "16:00",
            attendancePercentage: 85,
            passed: true,
            statusLabel: "รอแบบประเมิน",
            surveyCompleted: false,
            hasCertificate: false,
            certificateId: null,
            hoursEarned: 8.0
        },
        {
            id: "HIST-03",
            eventId: "EVT-PAST-03",
            eventTitle: "อบรมทักษะภาษาอังกฤษ",
            checkInTime: "09:20",
            checkOutTime: "12:00",
            attendancePercentage: 60,
            passed: false,
            statusLabel: "ยังไม่ผ่านเกณฑ์",
            surveyCompleted: true,
            hasCertificate: false,
            certificateId: null,
            hoursEarned: 4.0
        }
    ],

    // บันทึก Audit Log (WF-11, WF-15)
    auditLogs: [
        {
            id: "LOG-001",
            timestamp: "2026-11-08 08:32:15",
            actorName: "นางสาวกนกวรรณ แก้วหนู (Staff)",
            targetId: "67219100031",
            targetName: "นางสาวสุภัสสรา เกลี้ยงดำ",
            action: "Manual Check-in (เข้า)",
            reason: "มือถือแบตหมด",
            notes: "ตรวจสอบบัตรนักศึกษาตัวจริงเรียบร้อย",
            syncStatus: "synced"
        }
    ],

    // รายการรอซิงก์ออฟไลน์ (ตรงตาม Image 2, Screen 8)
    offlineQueue: [
        {
            queueId: "OFF-001",
            timestamp: "08:31",
            participantId: "67219100088",
            participantName: "ผู้เข้าร่วม A",
            action: "เช็กชื่อเข้า (Manual)",
            reason: "มือถือแบตหมด",
            localStatus: "waiting_sync",
            notes: "รอซิงก์ข้อมูลเมื่อมีสัญญาณอินเทอร์เน็ต"
        },
        {
            queueId: "OFF-002",
            timestamp: "08:32",
            participantId: "67219100089",
            participantName: "ผู้เข้าร่วม B",
            action: "เช็กชื่อเข้า (Manual)",
            reason: "ไม่มีสัญญาณอินเทอร์เน็ต",
            localStatus: "waiting_sync",
            notes: "รอซิงก์ข้อมูลเมื่อมีสัญญาณอินเทอร์เน็ต"
        },
        {
            queueId: "OFF-003",
            timestamp: "08:33",
            participantId: "67219100090",
            participantName: "ผู้เข้าร่วม C",
            action: "เช็กชื่อเข้า (Manual)",
            reason: "กล้องสแกนไม่ติด",
            localStatus: "waiting_sync",
            notes: "รอซิงก์ข้อมูลเมื่อมีสัญญาณอินเทอร์เน็ต"
        }
    ],

    // เหตุผลสำหรับ Manual Override
    manualReasons: [
        "มือถือแบตหมด",
        "ไม่มีสัญญาณอินเทอร์เน็ต",
        "กล้องโทรศัพท์ขัดข้อง",
        "ลืมนำสมาร์ตโฟนมา",
        "อยู่นอกพื้นที่ / GPS คลาดเคลื่อน",
        "อื่นๆ (ระบุในหมายเหตุ)"
    ]
};
