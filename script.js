// รอให้หน้าเว็บ (DOM) โหลดสำเร็จก่อนเริ่มรันโค้ด
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('studentForm');
    
    // ดักจับเหตุการณ์เมื่อผู้ใช้คลิกปุ่มส่งฟอร์ม (Submit)
    form.addEventListener('submit', function(e) {
        e.preventDefault(); // ป้องกันไม่ให้หน้าเว็บ Refresh เปล่าๆ

        // ดึงค่าข้อมูลจากฟิลด์ต่างๆ มารวมใน Object
        const formData = {
            studentID: document.getElementById('studentID').value,
            fullname: document.getElementById('fullname').value,
            email: document.getElementById('email').value,
            department: document.getElementById('department').value
        };

        // ขั้นตอนที่ 6: ตรวจสอบความถูกต้องของข้อมูล (Validation)
        if (validateForm(formData)) {
            // แสดงผลลัพธ์ความสำเร็จเบื้องต้นบนหน้าจอ
            displayResult(formData, 'success');
            
            // ขั้นตอนที่ 8: ยิงข้อมูลข้ามไปยังระบบหลังบ้านด้วยฟังก์ชัน Fetch
            sendToBackend(formData);
        } else {
            displayResult(null, 'error');
        }
    });
});

// ฟังก์ชันตรวจสอบความถูกต้องของข้อมูล
function validateForm(data) {
    // กำหนด Regular Expression: รหัสนักศึกษาต้องเป็นตัวเลข 10 หลักถ้วน
    const studentIDPattern = /^\d{10}$/;
    if (!studentIDPattern.test(data.studentID)) {
        alert('รหัสนักศึกษาต้องเป็นตัวเลข 10 หลัก');
        return false;
    }

    // กำหนดโครงสร้างตรวจสอบความถูกต้องของรูปแบบอีเมล
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(data.email)) {
        alert('รูปแบบอีเมลไม่ถูกต้อง');
        return false;
    }

    return true;
}

// ฟังก์ชันเปิดแสดงผลกล่องข้อความความสำเร็จหรือผิดพลาดบนหน้าเว็บ
function displayResult(data, status) {
    const resultDiv = document.getElementById('result');

    if (status === 'success') {
        resultDiv.className = 'success';
        resultDiv.innerHTML = `
            <h3> ✅ ลงทะเบียนสำเร็จ!</h3>
            <p><strong>รหัส:</strong> ${data.studentID}</p>
            <p><strong>ชื่อ:</strong> ${data.fullname}</p>
            <p><strong>อีเมล:</strong> ${data.email}</p>
            <p><strong>สาขา:</strong> ${getDepartmentName(data.department)}</p>
        `;
    } else {
        resultDiv.className = 'error';
        resultDiv.innerHTML = '<h3> ❌ เกิดข้อผิดพลาด กรุณาตรวจสอบข้อมูล</h3>';
    }
}

// ฟังก์ชันแปลงค่า Value ภาษาอังกฤษเป็นคำไทยสวยๆ
function getDepartmentName(code) {
    const departments = {
        'computer': 'คอมพิวเตอร์',
        'business': 'บริหารธุรกิจ',
        'accounting': 'การบัญชี'
    };
    return departments[code] || code;
}

// ขั้นตอนที่ 8: ฟังก์ชันส่งข้อมูลด้วย Fetch API ไปประมวลผลที่ระบบ PHP หลังบ้าน
function sendToBackend(data) {
    // สร้างวัตถุ FormData เพื่อแพ็กส่งข้อมูลเสมือนการส่งฟอร์มจริง
    const formData = new FormData();
    formData.append('studentID', data.studentID);
    formData.append('fullname', data.fullname);
    formData.append('email', data.email);
    formData.append('department', data.department);

    // ยิง HTTP POST Request ไปที่ไฟล์ register.php
    fetch('register.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json()) // แปลงการตอบรับกลับให้กลายเป็นวัตถุ JSON
    .then(result => {
        console.log('ผลลัพธ์จาก Backend:', result);

        if (result.status === 'success') {
            alert(' ✅ บันทึกข้อมูลลงเซิร์ฟเวอร์สำเร็จ!');
        } else {
            alert(' ❌ เกิดข้อผิดพลาด: ' + result.message);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert(' ❌ ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
    });
}