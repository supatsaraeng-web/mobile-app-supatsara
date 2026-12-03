/**
 * validation.js — ระบบตรวจสอบความถูกต้องของฟอร์ม (Form Validation)
 * รองรับ:
 * 1. ตรวจสอบฟอร์มเข้าสู่ระบบ (เบอร์โทร OTP / SSO)
 * 2. ตรวจสอบฟอร์มสร้าง/แก้ไขกิจกรรม (WF-13)
 * 3. ตรวจสอบฟอร์มเช็กชื่อโดยเจ้าหน้าที่ (WF-11)
 * 4. ตรวจสอบฟอร์มแบบประเมินกิจกรรม
 */

const FormValidator = (function () {
    // Helper แสดงข้อความแจ้งเตือนความผิดพลาดใต้ Input
    function showError(inputElement, errorMessage) {
        inputElement.classList.add("input-error");
        let errorSpan = inputElement.parentElement.querySelector(".field-error-message");
        if (!errorSpan) {
            errorSpan = document.createElement("span");
            errorSpan.className = "field-error-message";
            inputElement.parentElement.appendChild(errorSpan);
        }
        errorSpan.textContent = errorMessage;
        errorSpan.style.display = "block";
    }

    // Helper ล้างข้อความแจ้งเตือนความผิดพลาด
    function clearError(inputElement) {
        inputElement.classList.remove("input-error");
        const errorSpan = inputElement.parentElement.querySelector(".field-error-message");
        if (errorSpan) {
            errorSpan.textContent = "";
            errorSpan.style.display = "none";
        }
    }

    return {
        // ตรวจสอบฟอร์มเบอร์โทรศัพท์สำหรับขอรับรหัส OTP
        validatePhoneForOtp: function (phoneInput) {
            clearError(phoneInput);
            const val = phoneInput.value.trim().replace(/[-\s]/g, "");
            if (!val) {
                showError(phoneInput, "กรุณากรอกเบอร์โทรศัพท์เพื่อรับรหัส OTP");
                return false;
            }
            const phoneRegex = /^0[689]\d{8}$/;
            if (!phoneRegex.test(val)) {
                showError(phoneInput, "รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง (ต้องเป็นเบอร์มือถือ 10 หลัก เช่น 0812345678)");
                return false;
            }
            return true;
        },

        // ตรวจสอบรหัส OTP 6 หลัก
        validateOtpCode: function (otpInput) {
            clearError(otpInput);
            const val = otpInput.value.trim();
            if (!val) {
                showError(otpInput, "กรุณากรอกรหัส OTP 6 หลัก");
                return false;
            }
            if (!/^\d{6}$/.test(val)) {
                showError(otpInput, "รหัส OTP ต้องเป็นตัวเลข 6 หลัก");
                return false;
            }
            return true;
        },

        // ตรวจสอบฟอร์มสร้างกิจกรรม (WF-13)
        validateCreateEventForm: function (form) {
            let isValid = true;

            const title = form.querySelector("[name='title']");
            const location = form.querySelector("[name='location']");
            const startDate = form.querySelector("[name='startDate']");
            const endDate = form.querySelector("[name='endDate']");
            const startTime = form.querySelector("[name='startTime']");
            const endTime = form.querySelector("[name='endTime']");
            const maxCapacity = form.querySelector("[name='maxCapacity']");
            const radiusMeters = form.querySelector("[name='radiusMeters']");

            // ล้างข้อผิดพลาดเดิม
            [title, location, startDate, endDate, startTime, endTime, maxCapacity, radiusMeters].forEach(el => {
                if (el) clearError(el);
            });

            // 1. ตรวจสอบชื่อกิจกรรม
            if (!title.value.trim()) {
                showError(title, "กรุณากรอกชื่อกิจกรรม");
                isValid = false;
            } else if (title.value.trim().length < 5) {
                showError(title, "ชื่อกิจกรรมต้องมีความยาวอย่างน้อย 5 ตัวอักษร");
                isValid = false;
            }

            // 2. ตรวจสอบสถานที่จัดงาน
            if (!location.value.trim()) {
                showError(location, "กรุณากรอกสถานที่จัดกิจกรรม");
                isValid = false;
            }

            // 3. ตรวจสอบวันเริ่มและวันสิ้นสุด
            if (!startDate.value) {
                showError(startDate, "กรุณาเลือกวันที่เริ่มกิจกรรม");
                isValid = false;
            }
            if (!endDate.value) {
                showError(endDate, "กรุณาเลือกวันที่สิ้นสุดกิจกรรม");
                isValid = false;
            }
            if (startDate.value && endDate.value && startDate.value > endDate.value) {
                showError(endDate, "วันที่สิ้นสุดต้องไม่เกิดขึ้นก่อนวันที่เริ่มต้น");
                isValid = false;
            }

            // 4. ตรวจสอบเวลาเริ่มและเวลาจบ
            if (!startTime.value) {
                showError(startTime, "กรุณาระบุเวลาเริ่มต้น");
                isValid = false;
            }
            if (!endTime.value) {
                showError(endTime, "กรุณาระบุเวลาสิ้นสุด");
                isValid = false;
            }
            if (startDate.value === endDate.value && startTime.value && endTime.value && startTime.value >= endTime.value) {
                showError(endTime, "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้นสำหรับกิจกรรมวันเดียวกัน");
                isValid = false;
            }

            // 5. ตรวจสอบจำนวนความจุสูงสุด
            if (!maxCapacity.value) {
                showError(maxCapacity, "กรุณากรอกจำนวนความจุสูงสุด");
                isValid = false;
            } else {
                const capNum = parseInt(maxCapacity.value, 10);
                if (isNaN(capNum) || capNum <= 0) {
                    showError(maxCapacity, "ความจุต้องเป็นตัวเลขจำนวนเต็มบวกมากกว่า 0");
                    isValid = false;
                }
            }

            // 6. ตรวจสอบรัศมี Geofencing
            if (radiusMeters && radiusMeters.value) {
                const radNum = parseInt(radiusMeters.value, 10);
                if (isNaN(radNum) || radNum < 10 || radNum > 1000) {
                    showError(radiusMeters, "รัศมี Geofence ต้องอยู่ระหว่าง 10 ถึง 1,000 เมตร");
                    isValid = false;
                }
            }

            return isValid;
        },

        // ตรวจสอบฟอร์มการเช็กชื่อสำรองโดยเจ้าหน้าที่ (WF-11)
        validateManualCheckInForm: function (form) {
            let isValid = true;
            const participantSelect = form.querySelector("[name='participantId']");
            const reasonSelect = form.querySelector("[name='reason']");
            const notesInput = form.querySelector("[name='notes']");

            if (participantSelect) clearError(participantSelect);
            if (reasonSelect) clearError(reasonSelect);
            if (notesInput) clearError(notesInput);

            if (!participantSelect || !participantSelect.value) {
                showError(participantSelect, "กรุณาเลือกรหัสหรือรายชื่อผู้เข้าร่วมกิจกรรม");
                isValid = false;
            }

            if (!reasonSelect || !reasonSelect.value) {
                showError(reasonSelect, "กรุณาระบุเหตุผลการทำรายการสำรอง (ข้อบังคับสำหรับ Audit Log)");
                isValid = false;
            }

            if (reasonSelect && reasonSelect.value.includes("อื่นๆ") && notesInput && !notesInput.value.trim()) {
                showError(notesInput, "เมื่อเลือก 'กรณีฉุกเฉินอื่นๆ' กรุณาระบุรายละเอียดเพิ่มเติมในหมายเหตุ");
                isValid = false;
            }

            return isValid;
        },

        // ตรวจสอบแบบประเมินหลังกิจกรรม (Survey Form)
        validateSurveyForm: function (form) {
            let isValid = true;
            const ratingRadios = form.querySelectorAll("input[name='survey_rating']");
            const errorContainer = form.querySelector(".survey-rating-error");

            let isRatingSelected = false;
            ratingRadios.forEach(radio => {
                if (radio.checked) isRatingSelected = true;
            });

            if (!isRatingSelected) {
                if (errorContainer) {
                    errorContainer.textContent = "กรุณาให้คะแนนความพึงพอใจต่อกิจกรรม";
                    errorContainer.style.display = "block";
                }
                isValid = false;
            } else if (errorContainer) {
                errorContainer.style.display = "none";
            }

            return isValid;
        },

        clearAllErrors: function (form) {
            form.querySelectorAll(".input-error").forEach(el => el.classList.remove("input-error"));
            form.querySelectorAll(".field-error-message").forEach(el => {
                el.textContent = "";
                el.style.display = "none";
            });
        }
    };
})();
