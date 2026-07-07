<?php
// กำหนด Header ให้ส่งข้อมูลผลลัพธ์กลับไปหาหน้าบ้านในรูปแบบข้อความ JSON
header('Content-Type: application/json; charset=utf-8');

// เปิดระบบแจ้งเตือน Error ของระบบหลังบ้าน (ช่วยให้แก้ไขโค้ดได้ง่ายขึ้นตอนพัฒนา)
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ตรวจสอบเช็กว่าข้อมูลที่ส่งมาเป็นระเบียบประเภท POST หรือไม่
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    // รับค่าจากแผงหน้าบ้าน และใช้ trim() เพื่อตัดช่องว่างที่ติดมาตรงหัวและท้ายข้อความออก
    $studentID = isset($_POST['studentID']) ? trim($_POST['studentID']) : '';
    $fullname  = isset($_POST['fullname'])  ? trim($_POST['fullname'])  : '';
    $email     = isset($_POST['email'])     ? trim($_POST['email'])     : '';
    $department = isset($_POST['department']) ? trim($_POST['department']) : '';

    // 1. ตรวจสอบข้อมูลความว่างเปล่าฝั่งเซิร์ฟเวอร์ (Server-side Validation)
    if (empty($studentID) || empty($fullname) || empty($email) || empty($department)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'กรุณากรอกข้อมูลให้ครบถ้วน'
        ]);
        exit; // สั่งให้หยุดการทำงานทันที
    }

    // 2. ตรวจสอบรูปแบบรหัสนักศึกษา (ต้องมีเพียงตัวเลข 10 ตัว)
    if (!preg_match('/^\d{10}$/', $studentID)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'รหัสนักศึกษาต้องเป็นตัวเลข 10 หลัก'
        ]);
        exit;
    }

    // 3. ตรวจสอบรูปแบบความถูกต้องของอีเมลทางฝั่งหลังบ้าน
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'รูปแบบอีเมลไม่ถูกต้อง'
        ]);
        exit;
    }

    // 4. มาตรการความปลอดภัย: ป้องกันการโจมตีประเภทฝังโค้ดอันตราย (XSS Attack)
    $studentID  = htmlspecialchars($studentID, ENT_QUOTES, 'UTF-8');
    $fullname   = htmlspecialchars($fullname, ENT_QUOTES, 'UTF-8');
    $email      = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
    $department = htmlspecialchars($department, ENT_QUOTES, 'UTF-8');

    // จัดระเบียบข้อมูลเตรียมบันทึก พร้อมแปะตราเวลาบันทึกปัจจุบัน (Timestamp)
    $data = [
        'studentID'  => $studentID,
        'fullname'   => $fullname,
        'email'      => $email,
        'department' => $department,
        'timestamp'  => date('Y-m-d H:i:s')
    ];

    // เขียนส่งข้อมูลไปเรียงบันทึกไว้ในไฟล์ข้อความทั่วไป แยกข้อมูลแต่ละตัวด้วยสัญลักษณ์เครื่องหมาย pipe |
    $filename = 'students.txt';
    $line = implode('|', $data) . "\n";
    file_put_contents($filename, $line, FILE_APPEND); // FILE_APPEND หมายถึง เขียนต่อท้ายบรรทัดถัดไปเรื่อยๆ โดยไม่ลบข้อมูลเก่า

    // ส่งชุดข้อมูลสถานะตอบกลับอย่างเป็นทางการหา JavaScript
    echo json_encode([
        'status'  => 'success',
        'message' => 'ลงทะเบียนสำเร็จ',
        'data'    => $data
    ]);

} else {
    // กรณีมีคนพยายามเปิดไฟล์นี้ตรงๆ โดยไม่ผ่านการยิงฟอร์ม
    echo json_encode([
        'status'  => 'error',
        'message' => 'Method not allowed'
    ]);
}
?>