# Artlume

แกลเลอรีออนไลน์สำหรับนักวาด — ลงผลงาน ติดตามนักวาด บันทึกผลงานที่ชอบ และคอมเมนต์

**Stack:** Next.js 15 (App Router, Server Actions) · React 19 · TypeScript (strict) · Prisma 6 + PostgreSQL 16 (Docker) · Tailwind CSS · sharp · zod · Vitest

## เริ่มใช้งาน

ต้องมี Node 20+ และ Docker Desktop

```bash
npm install
cp .env.example .env
npm run setup     # เปิด Postgres, migrate, seed ข้อมูลตัวอย่าง
npm run dev       # http://localhost:3000
```

บัญชีตัวอย่าง (จาก `prisma/seed.ts`): `benz`, `mintdraws`, `kaewink`, `pao.pixel`, `nunstudio`, `fernsketch`
รหัสผ่านทุกบัญชี: `artlume-demo` (ใช้สำหรับพัฒนาบนเครื่องเท่านั้น)

## คำสั่ง

| คำสั่ง | ทำอะไร |
| --- | --- |
| `npm run check` | typecheck + lint + unit tests |
| `npm run build` | production build |
| `npm run db:seed` | ล้างข้อมูลและรูปทั้งหมด แล้ว seed ใหม่ |
| `npx prisma migrate dev --name <ชื่อ>` | สร้าง migration หลังแก้ schema |
| `npx prisma studio` | ดู/แก้ข้อมูลผ่านหน้าเว็บ |

## โครงสร้าง

```
src/
  app/                 หน้าเว็บ (App Router)
    (feed)/            หน้าแรก: สำรวจ / กำลังติดตาม
    (auth)/            เข้าสู่ระบบ / สมัครสมาชิก
    p/[id]/            หน้าผลงาน + คอมเมนต์
    u/[username]/      โปรไฟล์ (ผลงาน / ที่บันทึกไว้)
    t/[tag]/  search/  new/  settings/
    api/feed/          หน้าถัดไปของ infinite scroll (GET)
    media/[key]/[size] เสิร์ฟรูป WebP (cache immutable)
  server/              โค้ดฝั่ง server เท่านั้น (import 'server-only')
    actions/           Server Actions: ตรวจสิทธิ์ + validate ทุกครั้ง
    queries/           อ่านข้อมูล คืนค่าเป็น type ที่ serialize ได้
    session.ts         session ใน DB, cookie httpOnly
    image-store.ts     แปลงรูปเป็น WebP 3 ขนาด + blur placeholder
    rate-limit.ts
  lib/                 ใช้ได้ทั้ง client/server: validation (zod), format, media URL
  components/          UI ที่ใช้ร่วมกัน
prisma/                schema, migrations, seed
```

## ความปลอดภัย

- **Session:** token สุ่ม 32 ไบต์อยู่ใน cookie `httpOnly` + `SameSite=Lax` (+ `Secure` บน production) ส่วน DB เก็บแค่ sha256 ของ token อายุ 30 วัน ต่ออายุอัตโนมัติ เปลี่ยนรหัสผ่านแล้วอุปกรณ์อื่นจะถูกออกจากระบบ
- **สิทธิ์:** ทุก action อ่านตัวตนผู้ใช้จาก session ฝั่ง server ไม่เคยเชื่อ id/username ที่ client ส่งมา ลบโพสต์ได้เฉพาะเจ้าของ ลบคอมเมนต์ได้เฉพาะคนเขียนหรือเจ้าของโพสต์ รายการที่บันทึกไว้เห็นได้เฉพาะเจ้าของ
- **Input:** validate ด้วย zod ทุกจุด รูปที่อัปโหลดถูก decode และ encode ใหม่ด้วย sharp (ตัด metadata/GPS, จำกัด 8MB และ 50 ล้านพิกเซล)
- **Rate limit:** login/register, การเขียนข้อมูล, การอัปโหลด (in-memory เหมาะกับ server เดียว ถ้าขยายหลายเครื่องให้เปลี่ยนเป็น Redis)
- **CSRF:** Server Actions ของ Next ตรวจ Origin ให้อยู่แล้ว และ cookie ใช้ `SameSite=Lax`
- **Headers:** ปิด `X-Powered-By`, ตั้ง `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` และ `Permissions-Policy`
- **Redirect:** `?next=` รับเฉพาะ path ภายในเว็บ

## ความเร็ว

- รูปแปลงเป็น WebP 3 ขนาด (480/960/1800) ใช้ `srcset` และ cache แบบ immutable
- รู้สัดส่วนรูปล่วงหน้า + มี blur placeholder จึงไม่มี layout shift
- Feed ใช้ cursor pagination + infinite scroll และมี index ตามการ query จริง (รวม GIN index ของ tags)
- หน้าเกือบทั้งหมดเป็น Server Components (JS ฝั่ง client 103–136 kB ต่อหน้า)

## ข้อจำกัดที่รู้อยู่

- รูปเก็บบนดิสก์ (`UPLOAD_DIR`) ถ้าจะรันหลายเครื่องควรย้ายไป S3/R2
- ยังไม่มีระบบยืนยันอีเมลและลืมรหัสผ่าน
