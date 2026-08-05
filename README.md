# J-TECH Website

เว็บไซต์องค์กร J-TECH / JT Absolute — IT Outsource, Network, CCTV, Access Control, Gate Barrier

## Tech Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- MongoDB Atlas + Mongoose
- NextAuth.js (Credentials) สำหรับ Admin
- sharp สำหรับบีบอัดรูปตอนอัปโหลด

## Setup

1. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ `MONGODB_URI`
2. ติดตั้ง dependencies:

```bash
npm install
```

3. Seed ข้อมูลเริ่มต้น (admin + ผลงาน 3 โครงการ + บทความตัวอย่าง):

```bash
npm run seed
```

4. รันพัฒนา:

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

## Admin

- URL: `/admin/login`
- ค่าเริ่มต้นจาก `.env.local`: `ADMIN_EMAIL` / `ADMIN_PASSWORD`

## หน้าหลัก

- `/` Home
- `/services` บริการ
- `/blog` บทความ
- `/contact` ติดต่อ
- `/admin` หลังบ้าน
