# QR Tag Inspection System

ระบบตรวจสอบความพร้อมใช้งานของ QR Code บนป้ายห้อยผลิตภัณฑ์ผ่านโทรศัพท์มือถือ

---

## 1. Project Overview

พัฒนา Mobile Web Application สำหรับให้เจ้าหน้าที่เดินตรวจสอบ QR Code บนป้ายห้อยผลิตภัณฑ์ในพื้นที่จริง

ผู้ตรวจใช้โทรศัพท์มือถือเปิดเว็บไซต์ จากนั้นสแกน QR Code บนป้ายผลิตภัณฑ์ ระบบจะตรวจสอบว่าค่าที่อ่านได้เป็น URL ของระบบสำนักงานมาตรฐานผลิตภัณฑ์อุตสาหกรรม หรือ สมอ. ที่ Domain:

```text
https://appdb.tisi.go.th
```

เมื่อสแกนสำเร็จ ระบบจะบันทึกผลการตรวจ วันที่ เวลา ผู้ตรวจหลัก ผู้ตรวจสอบร่วม พื้นที่ตรวจ และ URL ที่อ่านได้

---

## 2. Objective

วัตถุประสงค์ของระบบ:

1. ตรวจสอบว่า QR Code บนป้ายผลิตภัณฑ์สามารถสแกนได้จริง
2. ตรวจสอบว่า QR Code เชื่อมโยงไปยัง Domain ของ สมอ. อย่างถูกต้อง
3. บันทึกหลักฐานการตรวจสอบย้อนหลัง
4. ระบุผู้ตรวจหลักและผู้ตรวจสอบร่วม
5. สรุปผล PASS และ FAIL ตามพื้นที่หรือรอบตรวจ
6. ลดความเสี่ยงจากป้าย QR Code ชำรุด จาง หรือเชื่อมโยงผิดเว็บไซต์

---

## 3. Target Users

### ผู้ตรวจหลัก

เจ้าหน้าที่ที่นำโทรศัพท์มือถือเข้าไปสแกน QR Code บนป้ายผลิตภัณฑ์

### ผู้ตรวจสอบร่วม

เจ้าหน้าที่ที่ร่วมตรวจสอบในรอบเดียวกัน สามารถมีได้ 1 คนหรือหลายคนตามการออกแบบระบบ

### ผู้ดูแลระบบ

ผู้ดูแลข้อมูลพนักงาน พื้นที่ตรวจ รายงาน และสิทธิ์การใช้งาน

### หัวหน้างาน

ผู้ดู Dashboard และรายงานสรุปผลการตรวจ

---

## 4. Recommended Technology Stack

### Frontend

- Vue 3
- Vite
- JavaScript หรือ TypeScript
- Tailwind CSS
- Vue Router
- Axios
- `vue-qrcode-reader` หรือ ZXing
- รองรับ Mobile Responsive
- สามารถพัฒนาเป็น PWA ได้

### Backend

- Node.js
- Express.js
- REST API
- JWT หรือ Session Authentication

### Database

- Microsoft SQL Server

### Deployment

- Frontend ติดตั้งบน IIS
- Backend Node.js ทำงานผ่าน PM2 หรือ Windows Service
- ใช้ IIS Reverse Proxy ไปยัง Backend API
- เว็บไซต์ต้องใช้ HTTPS เพื่อให้ Browser บนมือถือสามารถเปิดกล้องได้

---

## 5. Main Workflow

```mermaid
flowchart TD
    A[ผู้ตรวจเข้าสู่ระบบ] --> B[เลือกรอบตรวจหรือพื้นที่ตรวจ]
    B --> C[เลือกผู้ตรวจสอบร่วม]
    C --> D[เปิดกล้องสแกน QR Code]
    D --> E{อ่าน QR Code ได้หรือไม่}
    E -- ไม่ได้ --> F[บันทึก FAIL]
    F --> G[เลือกสาเหตุและถ่ายรูป]
    E -- ได้ --> H[ตรวจสอบ URL]
    H --> I{Protocol เป็น HTTPS และ Hostname คือ appdb.tisi.go.th หรือไม่}
    I -- ใช่ --> J[บันทึก PASS]
    I -- ไม่ใช่ --> K[บันทึก FAIL]
    J --> L[แสดงผลและสแกนรายการถัดไป]
    K --> L
    G --> L
```

---

## 6. PASS / FAIL Criteria

## 6.1 PASS

ให้ผลเป็น `PASS` เมื่อค่าที่อ่านได้จาก QR Code มีเงื่อนไขครบทุกข้อ:

1. เป็น URL ที่ถูกต้อง
2. Protocol เป็น `https:`
3. Hostname เท่ากับ `appdb.tisi.go.th`
4. สามารถมี Path หรือ Query String ต่อท้ายได้

ตัวอย่างที่เป็น PASS:

```text
https://appdb.tisi.go.th
https://appdb.tisi.go.th/Q/i.php?d=123456
https://appdb.tisi.go.th/tis_dev/p4_license_report/ABC123
```

---

## 6.2 FAIL

ให้ผลเป็น `FAIL` เมื่อเกิดกรณีใดกรณีหนึ่ง:

- สแกน QR Code ไม่ได้
- QR Code ไม่มีข้อมูล
- ข้อมูลไม่ใช่ URL
- Protocol ไม่ใช่ HTTPS
- Hostname ไม่ใช่ `appdb.tisi.go.th`
- QR Code เชื่อมโยงไปยังเว็บไซต์อื่น
- QR Code ชำรุด จาง พับ เปียก หรือถูกบัง
- Domain มีชื่อคล้ายกันแต่ไม่ใช่ Domain จริง

ตัวอย่างที่เป็น FAIL:

```text
http://appdb.tisi.go.th
https://google.com
https://appdb-tisi.go.th
https://appdb.tisi.go.th.example.com
appdb.tisi.go.th
ข้อความทั่วไป
```

---

## 7. URL Validation Logic

ห้ามตรวจด้วย `includes()` หรือค้นหาเฉพาะข้อความ `appdb.tisi.go.th` เพราะอาจทำให้ URL ปลอมผ่านได้

ให้ใช้ JavaScript `URL` Object แล้วตรวจสอบ `protocol` และ `hostname`

```javascript
export function validateTisiQrCode(rawValue) {
  const scannedValue = String(rawValue || "").trim();

  if (!scannedValue) {
    return {
      result: "FAIL",
      scannedValue,
      reason: "QR Code ไม่มีข้อมูล",
    };
  }

  try {
    const url = new URL(scannedValue);

    const isValidProtocol = url.protocol === "https:";
    const isValidHostname =
      url.hostname.toLowerCase() === "appdb.tisi.go.th";

    const isPass = isValidProtocol && isValidHostname;

    return {
      result: isPass ? "PASS" : "FAIL",
      scannedValue,
      protocol: url.protocol,
      hostname: url.hostname.toLowerCase(),
      reason: isPass
        ? "QR Code เชื่อมโยงไปยังระบบ สมอ. ถูกต้อง"
        : "URL ไม่ได้เชื่อมโยงไปยัง https://appdb.tisi.go.th",
    };
  } catch (error) {
    return {
      result: "FAIL",
      scannedValue,
      reason: "ข้อมูลใน QR Code ไม่ใช่ URL ที่ถูกต้อง",
    };
  }
}
```

---

## 8. Duplicate Scan Prevention

ระบบต้องตรวจสอบ QR Code ซ้ำภายในรอบตรวจเดียวกัน

กรณีพบว่ามี URL เดิมถูกสแกนแล้ว ให้แสดงข้อความ:

```text
QR Code นี้ได้รับการตรวจแล้ว
ตรวจเมื่อ: 25/06/2026 10:35:42
ผู้ตรวจ: นาย ก
ผลการตรวจ: PASS
```

ผู้ใช้งานสามารถเลือก:

- ดูผลการตรวจเดิม
- ยกเลิกและสแกนป้ายอื่น
- บันทึกเป็นการตรวจซ้ำ โดยต้องระบุเหตุผล

---

## 9. Main Screens

## 9.1 Login Page

ข้อมูลที่ใช้:

- รหัสพนักงาน
- รหัสผ่าน
- ปุ่มเข้าสู่ระบบ

ทางเลือกในอนาคต:

- Microsoft 365 Login
- Active Directory
- QR Code บัตรพนักงาน

---

## 9.2 Start Inspection Page

ข้อมูลที่ต้องเลือก:

- วันที่ตรวจ
- โรงงาน
- พื้นที่ตรวจ
- คลังสินค้า
- โซน
- กะ
- ผู้ตรวจหลัก
- ผู้ตรวจสอบร่วม
- หมายเหตุรอบตรวจ

ปุ่ม:

- เริ่มตรวจสอบ
- ยกเลิก

---

## 9.3 QR Scanner Page

หน้าจอควรแสดง:

- กล้องสำหรับสแกน
- กรอบกำหนดตำแหน่ง QR Code
- ชื่อผู้ตรวจ
- ชื่อผู้ตรวจสอบร่วม
- พื้นที่ตรวจ
- จำนวนที่ตรวจแล้ว
- จำนวน PASS
- จำนวน FAIL
- ผลการสแกนล่าสุด

ปุ่ม:

- เปิดกล้อง
- ปิดกล้อง
- เปิดไฟฉาย
- บันทึกกรณีสแกนไม่ได้
- ดูรายการที่ตรวจแล้ว
- จบรอบตรวจ

---

## 9.4 Scan Result Page

### เมื่อ PASS

```text
PASS
QR Code ถูกต้อง

URL:
https://appdb.tisi.go.th/...

วันที่ตรวจ:
25/06/2026 10:35:42
```

ปุ่ม:

- เปิดเว็บไซต์ สมอ.
- สแกนป้ายถัดไป
- รายงานปัญหาเพิ่มเติม

### เมื่อ FAIL

```text
FAIL
QR Code ไม่ผ่านการตรวจสอบ

สาเหตุ:
URL ไม่ได้เชื่อมโยงไปยังระบบ สมอ.
```

ปุ่ม:

- เลือกสาเหตุ
- ถ่ายรูปป้าย
- เพิ่มหมายเหตุ
- บันทึกผล
- สแกนใหม่

---

## 9.5 Inspection History Page

สามารถค้นหาตาม:

- วันที่
- ผู้ตรวจ
- ผู้ตรวจสอบร่วม
- โรงงาน
- พื้นที่
- URL
- ผล PASS หรือ FAIL
- สาเหตุไม่ผ่าน

---

## 9.6 Dashboard

ข้อมูลสรุปที่ควรมี:

- จำนวนที่ตรวจทั้งหมด
- จำนวน PASS
- จำนวน FAIL
- PASS Percentage
- FAIL Percentage
- พื้นที่ที่พบ FAIL มากที่สุด
- สาเหตุ FAIL ที่พบมากที่สุด
- จำนวนป้ายที่ต้องแก้ไข
- แนวโน้มผลตรวจรายวันและรายเดือน

สูตร:

```text
PASS Percentage = PASS / จำนวนที่ตรวจทั้งหมด × 100
FAIL Percentage = FAIL / จำนวนที่ตรวจทั้งหมด × 100
```

---

## 10. Failure Reasons

รายการสาเหตุที่แนะนำ:

| Code | รายละเอียด |
|---|---|
| QR_UNREADABLE | สแกน QR Code ไม่ได้ |
| QR_EMPTY | QR Code ไม่มีข้อมูล |
| INVALID_URL | ข้อมูลไม่ใช่ URL |
| INVALID_PROTOCOL | URL ไม่ใช่ HTTPS |
| INVALID_DOMAIN | Domain ไม่ใช่ appdb.tisi.go.th |
| QR_FADED | QR Code จาง |
| QR_DAMAGED | QR Code ชำรุดหรือฉีกขาด |
| QR_DIRTY | QR Code สกปรก |
| QR_WET | ป้ายเปียก |
| QR_FOLDED | ป้ายพับหรือยับ |
| QR_BLOCKED | QR Code ถูกปิดบัง |
| LABEL_MISSING | ไม่พบป้าย |
| OTHER | อื่น ๆ |

---

## 11. Database Design

## 11.1 Table: `tbl_qr_inspection_header`

เก็บข้อมูลรอบตรวจ

```sql
CREATE TABLE dbo.tbl_qr_inspection_header (
    inspection_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    inspection_no VARCHAR(30) NOT NULL UNIQUE,
    inspection_date DATE NOT NULL,
    plant NVARCHAR(100) NULL,
    warehouse NVARCHAR(100) NULL,
    location NVARCHAR(100) NULL,
    zone NVARCHAR(100) NULL,
    shift_code NVARCHAR(20) NULL,
    inspector_code VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
    start_datetime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    end_datetime DATETIME2 NULL,
    remark NVARCHAR(500) NULL,
    created_by VARCHAR(30) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    updated_by VARCHAR(30) NULL,
    updated_at DATETIME2 NULL
);
```

สถานะที่ใช้:

```text
IN_PROGRESS
COMPLETED
CANCELLED
```

---

## 11.2 Table: `tbl_qr_inspection_member`

เก็บผู้ตรวจหลักและผู้ตรวจสอบร่วม

```sql
CREATE TABLE dbo.tbl_qr_inspection_member (
    member_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    inspection_id BIGINT NOT NULL,
    emp_code VARCHAR(30) NOT NULL,
    member_role VARCHAR(20) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT FK_qr_inspection_member_header
        FOREIGN KEY (inspection_id)
        REFERENCES dbo.tbl_qr_inspection_header(inspection_id)
);
```

ค่า `member_role`:

```text
INSPECTOR
CO_INSPECTOR
```

---

## 11.3 Table: `tbl_qr_inspection_detail`

เก็บผลการสแกนแต่ละรายการ

```sql
CREATE TABLE dbo.tbl_qr_inspection_detail (
    detail_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    inspection_id BIGINT NOT NULL,
    qr_raw_value NVARCHAR(2000) NULL,
    qr_protocol VARCHAR(20) NULL,
    qr_hostname VARCHAR(255) NULL,
    scan_result VARCHAR(10) NOT NULL,
    failure_reason_code VARCHAR(50) NULL,
    failure_reason_text NVARCHAR(500) NULL,
    scan_datetime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    scan_duration_ms INT NULL,
    attempt_count INT NOT NULL DEFAULT 1,
    image_path NVARCHAR(1000) NULL,
    remark NVARCHAR(1000) NULL,
    device_info NVARCHAR(500) NULL,
    is_duplicate BIT NOT NULL DEFAULT 0,
    duplicate_of_detail_id BIGINT NULL,
    created_by VARCHAR(30) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT FK_qr_inspection_detail_header
        FOREIGN KEY (inspection_id)
        REFERENCES dbo.tbl_qr_inspection_header(inspection_id),

    CONSTRAINT FK_qr_inspection_detail_duplicate
        FOREIGN KEY (duplicate_of_detail_id)
        REFERENCES dbo.tbl_qr_inspection_detail(detail_id)
);
```

ค่า `scan_result`:

```text
PASS
FAIL
```

---

## 11.4 Recommended Indexes

```sql
CREATE INDEX IX_qr_inspection_header_date
ON dbo.tbl_qr_inspection_header(inspection_date);

CREATE INDEX IX_qr_inspection_detail_inspection
ON dbo.tbl_qr_inspection_detail(inspection_id);

CREATE INDEX IX_qr_inspection_detail_result
ON dbo.tbl_qr_inspection_detail(scan_result);

CREATE INDEX IX_qr_inspection_detail_hostname
ON dbo.tbl_qr_inspection_detail(qr_hostname);

CREATE INDEX IX_qr_inspection_detail_scan_datetime
ON dbo.tbl_qr_inspection_detail(scan_datetime);
```

---

## 12. Suggested API Endpoints

Base URL:

```text
/api
```

### Authentication

```http
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

### Employee

```http
GET /api/employees
GET /api/employees/:empCode
```

### Inspection Header

```http
POST /api/inspections
GET  /api/inspections
GET  /api/inspections/:inspectionId
PUT  /api/inspections/:inspectionId
POST /api/inspections/:inspectionId/complete
POST /api/inspections/:inspectionId/cancel
```

### Inspection Member

```http
POST   /api/inspections/:inspectionId/members
GET    /api/inspections/:inspectionId/members
DELETE /api/inspections/:inspectionId/members/:memberId
```

### QR Scan

```http
POST /api/inspections/:inspectionId/scans/validate
POST /api/inspections/:inspectionId/scans
GET  /api/inspections/:inspectionId/scans
GET  /api/inspections/:inspectionId/scans/:detailId
```

### Dashboard

```http
GET /api/dashboard/summary
GET /api/dashboard/failure-reasons
GET /api/dashboard/trend
```

### Export

```http
GET /api/reports/inspections/export
```

---

## 13. Example Validate API

### Request

```http
POST /api/inspections/1001/scans/validate
Content-Type: application/json
```

```json
{
  "qrRawValue": "https://appdb.tisi.go.th/Q/i.php?d=123456"
}
```

### Response: PASS

```json
{
  "success": true,
  "data": {
    "result": "PASS",
    "qrRawValue": "https://appdb.tisi.go.th/Q/i.php?d=123456",
    "protocol": "https:",
    "hostname": "appdb.tisi.go.th",
    "reason": "QR Code เชื่อมโยงไปยังระบบ สมอ. ถูกต้อง"
  }
}
```

### Response: FAIL

```json
{
  "success": true,
  "data": {
    "result": "FAIL",
    "qrRawValue": "https://google.com",
    "protocol": "https:",
    "hostname": "google.com",
    "reason": "Domain ไม่ใช่ appdb.tisi.go.th"
  }
}
```

---

## 14. Backend Validation Example

ควรตรวจสอบซ้ำที่ Backend เสมอ แม้ Frontend จะตรวจแล้ว เพื่อป้องกันข้อมูลผิดหรือการเรียก API โดยตรง

```javascript
export function validateTisiUrl(rawValue) {
  const scannedValue = String(rawValue || "").trim();

  if (!scannedValue) {
    return {
      result: "FAIL",
      scannedValue,
      protocol: null,
      hostname: null,
      failureReasonCode: "QR_EMPTY",
      reason: "QR Code ไม่มีข้อมูล",
    };
  }

  try {
    const url = new URL(scannedValue);

    if (url.protocol !== "https:") {
      return {
        result: "FAIL",
        scannedValue,
        protocol: url.protocol,
        hostname: url.hostname.toLowerCase(),
        failureReasonCode: "INVALID_PROTOCOL",
        reason: "URL ต้องใช้ HTTPS",
      };
    }

    if (url.hostname.toLowerCase() !== "appdb.tisi.go.th") {
      return {
        result: "FAIL",
        scannedValue,
        protocol: url.protocol,
        hostname: url.hostname.toLowerCase(),
        failureReasonCode: "INVALID_DOMAIN",
        reason: "Domain ไม่ใช่ appdb.tisi.go.th",
      };
    }

    return {
      result: "PASS",
      scannedValue,
      protocol: url.protocol,
      hostname: url.hostname.toLowerCase(),
      failureReasonCode: null,
      reason: "QR Code เชื่อมโยงไปยังระบบ สมอ. ถูกต้อง",
    };
  } catch (error) {
    return {
      result: "FAIL",
      scannedValue,
      protocol: null,
      hostname: null,
      failureReasonCode: "INVALID_URL",
      reason: "ข้อมูลใน QR Code ไม่ใช่ URL ที่ถูกต้อง",
    };
  }
}
```

---

## 15. Security Requirements

1. ใช้ HTTPS เท่านั้น
2. ตรวจสิทธิ์การใช้งานทุก API
3. บันทึกผู้สร้างและผู้แก้ไขข้อมูล
4. ห้ามเชื่อถือผล PASS จาก Frontend เพียงอย่างเดียว
5. Backend ต้อง Validate URL ซ้ำ
6. ป้องกัน SQL Injection ด้วย Parameterized Query
7. จำกัดประเภทและขนาดไฟล์รูปภาพ
8. เปลี่ยนชื่อไฟล์รูปภาพก่อนบันทึก
9. ห้ามเปิด URL จาก QR Code อัตโนมัติทันที
10. ให้ผู้ใช้กดปุ่มเปิดเว็บไซต์เอง
11. เปิด URL ใน Tab ใหม่พร้อม `noopener,noreferrer`
12. มี Audit Log สำหรับการแก้ไขผลการตรวจ

---

## 16. Image Storage

กรณี FAIL ผู้ตรวจสามารถถ่ายรูปป้ายเป็นหลักฐาน

แนวทางจัดเก็บ:

```text
/uploads/qr-inspection/{yyyy}/{MM}/{dd}/{inspection_no}/{detail_id}.jpg
```

ตัวอย่าง:

```text
/uploads/qr-inspection/2026/06/25/INS-20260625-0001/15001.jpg
```

ใน SQL Server ให้เก็บเฉพาะ Path หรือ URL ไม่ควรเก็บ Binary Image ในตารางหลัก

---

## 17. Inspection Number Format

รูปแบบเลขที่รอบตรวจ:

```text
INS-YYYYMMDD-XXXX
```

ตัวอย่าง:

```text
INS-20260625-0001
INS-20260625-0002
```

ควรสร้างเลขที่จาก Backend ภายใน Transaction เพื่อป้องกันเลขซ้ำ

---

## 18. Functional Requirements

### FR-001 Login

ระบบต้องให้ผู้ใช้งานเข้าสู่ระบบก่อนเริ่มตรวจ

### FR-002 Create Inspection

ผู้ใช้ต้องสามารถสร้างรอบตรวจใหม่ได้

### FR-003 Select Co-Inspector

ผู้ใช้ต้องสามารถเลือกผู้ตรวจสอบร่วมจากรายชื่อพนักงานได้

### FR-004 Open Mobile Camera

ระบบต้องสามารถเปิดกล้องหลังของโทรศัพท์มือถือได้

### FR-005 Scan QR Code

ระบบต้องสามารถอ่านข้อมูลจาก QR Code ได้

### FR-006 Validate URL

ระบบต้องตรวจว่า URL เป็น HTTPS และ Hostname คือ `appdb.tisi.go.th`

### FR-007 Show Result

ระบบต้องแสดง PASS หรือ FAIL ทันทีหลังสแกน

### FR-008 Save Result

ระบบต้องบันทึกผล วันที่ เวลา ผู้ตรวจ ผู้ตรวจสอบร่วม และค่าที่อ่านได้

### FR-009 Manual FAIL

กรณีสแกนไม่ได้ ผู้ใช้ต้องสามารถบันทึก FAIL ด้วยตนเองได้

### FR-010 Capture Evidence

กรณี FAIL ผู้ใช้ต้องสามารถถ่ายรูปและใส่หมายเหตุได้

### FR-011 Duplicate Check

ระบบต้องแจ้งเตือนเมื่อสแกน QR Code ซ้ำในรอบเดียวกัน

### FR-012 Inspection Summary

ระบบต้องแสดงจำนวนตรวจทั้งหมด PASS และ FAIL

### FR-013 Inspection History

ผู้ใช้ต้องสามารถดูประวัติการตรวจได้

### FR-014 Export Excel

ผู้มีสิทธิ์ต้องสามารถ Export รายงานเป็น Excel ได้

### FR-015 Complete Inspection

ผู้ตรวจต้องสามารถจบรอบตรวจได้ และระบบต้องบันทึกเวลาสิ้นสุด

---

## 19. Non-Functional Requirements

### NFR-001 Mobile Support

รองรับ Android และ iOS Browser รุ่นปัจจุบัน

### NFR-002 Responsive Design

หน้าจอต้องใช้งานง่ายในแนวตั้งบนโทรศัพท์มือถือ

### NFR-003 Performance

ผลการตรวจควรแสดงภายใน 2 วินาทีหลังอ่าน QR Code ได้

### NFR-004 Reliability

เมื่อบันทึกข้อมูลไม่สำเร็จ ต้องแสดงข้อความและสามารถลองใหม่ได้

### NFR-005 Offline Handling

ถ้า Internet หลุดระหว่างตรวจ ระบบควรแจ้งสถานะชัดเจน

Phase ถัดไปสามารถเพิ่ม Offline Queue ด้วย PWA และ IndexedDB ได้

### NFR-006 Date Time

วันที่และเวลาที่เป็นข้อมูลอ้างอิงต้องใช้ค่าจาก Server

### NFR-007 Auditability

ต้องตรวจสอบย้อนหลังได้ว่าใครสร้าง แก้ไข หรือยกเลิกข้อมูล

---

## 20. Acceptance Criteria

### AC-001 PASS Correct Domain

เมื่อสแกน:

```text
https://appdb.tisi.go.th/Q/i.php?d=123
```

ระบบต้องแสดง `PASS`

### AC-002 FAIL HTTP

เมื่อสแกน:

```text
http://appdb.tisi.go.th
```

ระบบต้องแสดง `FAIL`

### AC-003 FAIL Other Domain

เมื่อสแกน:

```text
https://google.com
```

ระบบต้องแสดง `FAIL`

### AC-004 FAIL Fake Subdomain

เมื่อสแกน:

```text
https://appdb.tisi.go.th.example.com
```

ระบบต้องแสดง `FAIL`

### AC-005 FAIL Invalid Text

เมื่อสแกน:

```text
ABC123456
```

ระบบต้องแสดง `FAIL`

### AC-006 Save Audit Data

เมื่อบันทึกผล ระบบต้องเก็บ:

- วันที่และเวลา
- ผู้ตรวจหลัก
- ผู้ตรวจสอบร่วม
- พื้นที่ตรวจ
- QR Raw Value
- Protocol
- Hostname
- ผล PASS หรือ FAIL
- สาเหตุ
- ผู้บันทึก

### AC-007 Duplicate Alert

เมื่อสแกน URL เดิมซ้ำในรอบตรวจเดียวกัน ระบบต้องแจ้งเตือนก่อนบันทึก

### AC-008 Manual Failure

กรณีสแกนไม่ได้ ผู้ใช้ต้องสามารถเลือกสาเหตุ ถ่ายรูป และบันทึก FAIL ได้

---

## 21. MVP Scope

เวอร์ชันแรกให้พัฒนาเฉพาะ:

1. Login
2. สร้างรอบตรวจ
3. เลือกผู้ตรวจสอบร่วม
4. เปิดกล้องและสแกน QR Code
5. Validate Domain
6. แสดง PASS หรือ FAIL
7. บันทึกผลการตรวจ
8. บันทึก FAIL กรณีสแกนไม่ได้
9. ถ่ายรูปหลักฐาน
10. ดูรายการในรอบตรวจ
11. จบรอบตรวจ
12. ดูประวัติ
13. Export Excel
14. Dashboard พื้นฐาน

---

## 22. Future Enhancements

ฟังก์ชันสำหรับ Phase ถัดไป:

- Microsoft 365 Login
- เชื่อม Active Directory
- PWA Offline Mode
- IndexedDB Offline Queue
- แจ้งเตือนผ่าน Email หรือ Microsoft Teams
- Workflow ติดตามการแก้ไขป้าย
- รองรับหลายโรงงาน
- รองรับหลาย Domain ตามประเภทผลิตภัณฑ์
- ตรวจสอบ HTTP Status ของเว็บไซต์ปลายทาง
- ตรวจสอบเนื้อหาหน้าเว็บไซต์ สมอ.
- เชื่อม SAP หรือฐานข้อมูลสินค้า
- Dashboard ใน Power BI หรือ Tableau
- GPS Location ภายใต้นโยบายความเป็นส่วนตัวขององค์กร

---

## 23. Suggested Project Structure

```text
qr-tag-inspection/
├─ frontend/
│  ├─ src/
│  │  ├─ assets/
│  │  ├─ components/
│  │  │  ├─ QrScanner.vue
│  │  │  ├─ ScanResultCard.vue
│  │  │  ├─ InspectionSummary.vue
│  │  │  └─ EmployeeSelector.vue
│  │  ├─ views/
│  │  │  ├─ LoginView.vue
│  │  │  ├─ StartInspectionView.vue
│  │  │  ├─ ScannerView.vue
│  │  │  ├─ InspectionDetailView.vue
│  │  │  ├─ HistoryView.vue
│  │  │  └─ DashboardView.vue
│  │  ├─ services/
│  │  │  ├─ api.js
│  │  │  ├─ auth.service.js
│  │  │  └─ inspection.service.js
│  │  ├─ utils/
│  │  │  └─ validateTisiQrCode.js
│  │  ├─ router/
│  │  ├─ stores/
│  │  ├─ App.vue
│  │  └─ main.js
│  ├─ package.json
│  └─ vite.config.js
│
├─ backend/
│  ├─ src/
│  │  ├─ config/
│  │  │  └─ database.js
│  │  ├─ controllers/
│  │  │  ├─ auth.controller.js
│  │  │  └─ inspection.controller.js
│  │  ├─ routes/
│  │  │  ├─ auth.routes.js
│  │  │  └─ inspection.routes.js
│  │  ├─ services/
│  │  │  └─ inspection.service.js
│  │  ├─ repositories/
│  │  │  └─ inspection.repository.js
│  │  ├─ middleware/
│  │  │  ├─ auth.middleware.js
│  │  │  ├─ error.middleware.js
│  │  │  └─ upload.middleware.js
│  │  ├─ utils/
│  │  │  └─ validateTisiUrl.js
│  │  ├─ app.js
│  │  └─ server.js
│  ├─ uploads/
│  ├─ package.json
│  └─ .env.example
│
├─ database/
│  ├─ 001_create_tables.sql
│  ├─ 002_create_indexes.sql
│  └─ 003_seed_failure_reasons.sql
│
├─ docs/
│  └─ API.md
│
├─ .gitignore
└─ README.md
```

---

## 24. Cursor Implementation Instruction

ใช้ข้อความด้านล่างเป็น Prompt เริ่มต้นใน Cursor:

```text
สร้างระบบ QR Tag Inspection ตาม Requirement ในไฟล์นี้

Technology:
- Frontend: Vue 3, Vite, JavaScript, Tailwind CSS, Vue Router, Axios
- QR Scanner: vue-qrcode-reader
- Backend: Node.js, Express.js
- Database: Microsoft SQL Server
- Deployment target: IIS + Node.js
- UI language: Thai
- Mobile-first responsive design

เงื่อนไขสำคัญ:
1. PASS เฉพาะ URL ที่ protocol เป็น https: และ hostname เท่ากับ appdb.tisi.go.th
2. ต้อง Validate ทั้ง Frontend และ Backend
3. ห้ามใช้ includes() ตรวจ Domain
4. ต้องเก็บ QR Raw Value
5. วันที่และเวลาบันทึกใช้จาก Server
6. ต้องตรวจ QR ซ้ำในรอบเดียวกัน
7. กรณีสแกนไม่ได้ ต้องสามารถบันทึก FAIL พร้อมสาเหตุ รูปภาพ และหมายเหตุ
8. รองรับผู้ตรวจหลักและผู้ตรวจสอบร่วม
9. ใช้ Parameterized Query กับ SQL Server
10. แยก Controller, Service และ Repository

เริ่มจาก:
1. สร้างโครงสร้างโปรเจกต์
2. สร้าง SQL Script
3. สร้าง Backend REST API
4. สร้าง Frontend Mobile UI
5. สร้าง QR Validation Utility
6. สร้างหน้า Login, Start Inspection, Scanner, History และ Dashboard
7. เพิ่ม Error Handling และ Loading State
8. เขียน README วิธีติดตั้งและ Deploy
```

---

## 25. Definition of Done

ระบบถือว่าพร้อมใช้งาน MVP เมื่อ:

- ผู้ใช้เข้าสู่ระบบได้
- สร้างรอบตรวจได้
- เลือกผู้ตรวจสอบร่วมได้
- เปิดกล้องบนมือถือได้
- สแกน QR Code ได้
- ตรวจ URL ได้ตามเงื่อนไข
- แสดง PASS หรือ FAIL ได้ถูกต้อง
- บันทึกข้อมูลลง SQL Server ได้
- บันทึกกรณีสแกนไม่ได้ได้
- แนบรูปภาพได้
- แจ้งเตือนรายการซ้ำได้
- จบรอบตรวจได้
- ดูประวัติและรายงานได้
- Export Excel ได้
- ใช้งานผ่าน HTTPS บนมือถือได้
