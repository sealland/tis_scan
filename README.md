# QR Tag Inspection System

ระบบตรวจสอบ QR Code บนป้ายห้อยผลิตภัณฑ์ — Phase 1

## Technology

- **Frontend:** Vue 3, Vite, Tailwind CSS, vue-qrcode-reader
- **Backend:** Node.js, Express, JWT
- **Database:** Microsoft SQL Server (แยก HR DB และ App DB)

## Phase 1 Features

- Login ด้วย `emp_code` (ตรวจจาก `tbl_hr_org` ใน HR DB)
- สร้างรอบตรวจ (วันที่, ZONE: CD1/CD2/CD3)
- สแกน QR และตรวจ URL `https://appdb.tisi.go.th`
- บันทึก PASS/FAIL, Manual FAIL, รูปหลักฐาน (บังคับถ่ายรูปเมื่อ PASS)
- ดูรายการในรอบตรวจ, จบรอบตรวจ

## Prerequisites

- Node.js 18+
- Microsoft SQL Server
- เข้าถึง HR database (`INFO.dbo.tbl_hr_org`)

## Setup

### 1. สร้าง App Database

รัน SQL scripts บน database ที่จะใช้เก็บข้อมูล inspection:

```sql
CREATE DATABASE InspectorApp;
GO
USE InspectorApp;
GO
```

จากนั้นรันไฟล์ตามลำดับ:

1. `database/001_create_tables.sql`
2. `database/002_create_indexes.sql`
3. `database/003_create_member_table.sql`

### 2. Backend

```bash
cd backend
cp .env.example .env
# แก้ไข .env ให้ครบ HR_DB_* และ APP_DB_*
npm install
npm run dev
```

API จะรันที่ `http://localhost:5057`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Dev server ใช้ **HTTPS** อัตโนมัติ (self-signed certificate)

เปิดจากมือถือในเครือข่ายเดียวกัน:

```text
https://<IP-เครื่อง-dev>:5058
```

**ครั้งแรกบนมือถือ** จะมีคำเตือน certificate ไม่น่าเชื่อถือ — กด "Advanced" / "ดำเนินการต่อ" เพื่อยอมรับ (ปกติสำหรับ dev)

> API ยัง proxy ไป backend HTTP (`localhost:5057`) บนเครื่อง dev — ไม่ต้องตั้ง HTTPS ที่ backend

## Environment Variables

ดูตัวอย่างใน `backend/.env.example`

| Variable | Description |
|----------|-------------|
| `HR_DB_*` | เชื่อมต่อ HR database สำหรับ lookup พนักงาน |
| `APP_DB_*` | เชื่อมต่อ database เก็บข้อมูล inspection |
| `JWT_SECRET` | Secret key สำหรับ JWT |
| `CORS_ORIGIN` | URL ของ frontend |
| `UPLOAD_DIR` | โฟลเดอร์เก็บรูปภาพ |

## API Endpoints (Phase 1)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login ด้วย emp_code |
| GET | `/api/auth/me` | ข้อมูลผู้ใช้ปัจจุบัน |
| GET | `/api/inspections/meta` | ZONE และสาเหตุ FAIL |
| GET | `/api/employees?search=` | ค้นหาพนักงาน (สำหรับเลือกผู้ตรวจร่วม) |
| POST | `/api/inspections` | สร้างรอบตรวจ (รองรับ `coInspectorCodes[]`) |
| GET | `/api/inspections` | รายการรอบตรวจ |
| POST | `/api/inspections/:id/scans/validate` | ตรวจ URL |
| POST | `/api/inspections/:id/scans` | บันทึกผลสแกน |
| POST | `/api/inspections/:id/scans/:detailId/image` | อัปโหลดรูป |
| POST | `/api/inspections/:id/complete` | จบรอบตรวจ |

## PASS Criteria

URL ต้องมี:

- `protocol` = `https:`
- `hostname` = `appdb.tisi.go.th` (เท่านั้น ไม่รวม www)

## Deployment (IIS + Node.js)

### แบบฝังใต้ site เดิม (แนะนำ) — `https://wh.zubbsteel.com/tis-scan/`

ใช้เมื่อ `wh.zubbsteel.com` มี HTTPS อยู่แล้ว ไม่ต้องสร้าง subdomain/DNS ใหม่

1. Build frontend (default ใช้ base path `/tis-scan/`):

```powershell
cd frontend
npm install
npm run build
# หรือ npm run build:subpath
```

2. บน IIS site **`wh`** (binding `wh.zubbsteel.com`) → **Add Application**:
   - Alias: `tis-scan`
   - Physical path: `D:\httpdoc\wh\tis-scan\frontend\dist` (ต้องชี้ไปที่ `dist` โดยตรง)
   - Application pool: `wh` (หรือ pool เดียวกับ site)

   ตรวจด้วย:

```powershell
C:\Windows\System32\inetsrv\appcmd.exe list vdir "wh/tis-scan" /text:physicalPath
```

3. ตรวจว่า `dist\web.config` อยู่ครบ แล้ว recycle app pool:

```powershell
C:\Windows\System32\inetsrv\appcmd.exe recycle apppool /apppool.name:wh
```

4. เปิด **ARR → Enable proxy** (ระดับ server) + ติดตั้ง **URL Rewrite** ถ้ายังไม่มี

5. ถ้า `/tis-scan/api/health` ยัง 404 (Handler: StaticFile) → เพิ่ม rule ใน **`D:\httpdoc\wh\web.config`** ดู `deploy/wh-parent-rewrite.rules.xml`

5. Backend `.env` บน server:

```env
NODE_ENV=production
HOST=127.0.0.1
CORS_ORIGIN=https://wh.zubbsteel.com
PUBLIC_BASE_PATH=/tis-scan
```

6. รัน backend ด้วย PM2:

```powershell
cd backend
npm install --omit=dev
npm run pm2:start
pm2 save
```

7. ทดสอบ:

```powershell
curl.exe http://127.0.0.1:5057/api/health
curl.exe -k https://wh.zubbsteel.com/tis-scan/api/health
```

เปิดเว็บ: `https://wh.zubbsteel.com/tis-scan/`

> **สำคัญ:** ต้องสร้างเป็น **IIS Application** ชื่อ `tis-scan` ไม่ใช่แค่ copy โฟลเดอร์ — `web.config` จะทำงาน relative กับ application root

### แบบ root domain แยก (เช่น `https://tis-scan.zubbsteel.com`)

1. Build: `npm run build:root`
2. Deploy `frontend/dist` เป็น IIS site ใหม่ + binding + SSL
3. `.env`: `CORS_ORIGIN=https://tis-scan.zubbsteel.com`, `PUBLIC_BASE_PATH=` (ว่าง)

### Backend

> Backend ใช้ port **5057 คงที่ในโค้ด** — ค่า `PORT` ใน `.env` ไม่มีผล

## Security Note

Phase 1 ใช้ login โดยไม่มี password — เหมาะสำหรับเครือข่ายภายในเท่านั้น
