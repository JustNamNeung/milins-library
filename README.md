# Milin's Library

Fan-made website for Namneung Milin — Actress · Artist · iAM48
Not an official account.

---

## Project Structure

```
milins-library/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── data.js       ← ⭐ edit content here
│   └── app.js
└── images/
    └── (work photos, posters, product photos, ad/rating images ...)
```

---

## Editing Content

Everything is managed in `js/data.js` — one file, no build tools needed.

| Section | What to edit |
|---|---|
| Profile & Bio | `name_th`, `bio_th`, `bio_en` |
| Social links | `social` → handle & URL |
| Works | `works` array |
| แนะนำ (Recommended) | `upcoming` array — card types: `video`, `product`, `placeholder`, `event`, `show` |
| Show hub / Event gallery | `show_hub`, `event_gallery` |
| The Fire hub | `thefire_hub` → `ost`, `content`, `reactions`, `spots`, `posters`, `promo`, `ratingads` |
| Fun Facts | `facts` array |
| Contact | `booking`, `collab` |

### แนะนำ (เดิมชื่อ Upcoming)

รายการใน `upcoming` แต่ละอันต้องมี `type` กำกับ:
- `video` — การ์ดคลิป YouTube ปกติ (ใช้ `youtube_id`)
- `product` — การ์ดสินค้า (ใช้ `image`, `price`, `platform`, `buy_url`)
- `placeholder` — การ์ดรอประกาศ (ใช้ `desc_th` / `desc_en` เท่านั้น ไม่มีลิงก์)

จะซ่อนรายการไหนชั่วคราว ให้ comment ทั้งอ็อบเจกต์ด้วย `//` แทนการลบทิ้ง จะได้เอากลับมาใช้ง่ายทีหลัง

### The Fire content hub

การ์ดผลงาน "โซ่รักอัคนี" ในหมวดผลงาน มีปุ่ม **"ดูคอนเทนต์ดีเทลทั้งหมดเกี่ยวกับซีรีย์"** กดแล้ว hub จะเลื่อนโผล่ขึ้นมาใต้กริดผลงาน (ไม่โชว์อัตโนมัติ เพราะซีรีย์จบแล้ว)

รูปในแท็บ **โปสเตอร์** และ **เรตติงและโฆษณา** คลิกแล้วจะเด้งเป็นรูปขยาย (lightbox) — แค่ใส่ `image` ในแต่ละรายการตามปกติ ระบบ lightbox ทำงานอัตโนมัติ ไม่ต้องตั้งค่าเพิ่ม

### ฮับรายการ (Show hub) — น้ำหนึ่งเป็นพิธีกร

ซ่อนอยู่จนกว่าจะเปิดใช้ แก้ใน `js/data.js`:

1. ตั้ง `show_hub.enabled: true`
2. เอา comment ของการ์ด `type:"show"` ท้าย `upcoming` ออก (หมวด `content`) → การ์ดจะมีปุ่ม **"ไปที่ฮับรายการ"**
3. วางรูปประกาศใหญ่ที่ `images/host-announce.jpg` (แก้ path/คำบรรยายได้ที่ `show_hub.announce`)
4. ใส่ลิงก์ดูใน `show_hub.watch` (url ว่าง = ปุ่มนั้นไม่แสดง)
5. เติมข้อมูลใน `episodes` (รายการเต็ม), `highlights`, `promo`, `social` (รูปลิงก์ไปโพสต์ Facebook/X) — ทุกรายการใส่ `ep` เป็นเลขตอน ระบบสร้างปุ่มเลือกตอนเองและเรียงล่าสุดก่อน ถ้าไม่ใส่ `image` ของคลิป YouTube จะดึงปกให้อัตโนมัติ

### ตารางงาน

แก้ใน `js/data.js` → `schedule` แล้วเปลี่ยน `updated` ทุกครั้ง

- `posts` — ลิงก์โพสต์ตารางงานรายเดือนของค่าย เช่น `"2026-12": "https://x.com/..."`
- `weekly` — งานประจำ (On Pop) ใส่แขกที่ `guests`, สัปดาห์ที่งดใส่ `skip`
- `events` — งานอื่น ๆ มีตัวอย่างให้ก๊อปในไฟล์ · `album` ตรงกับ `id` ใน `event_gallery`

งานที่เลยวันแล้วเป็นสีเทาอัตโนมัติ

### ตัวอย่าง On Pop / โซ่รักอัคนี (ใต้ส่วน "รายการ" ในหมวดผลงาน)

- On Pop แสดง 3 ตอนล่าสุดจาก `show_hub.episodes` · โซ่รักอัคนีแสดง 3 รายการแรกจาก `thefire_hub.ost` ต่อด้วย `content`
- ปุ่ม "ดูตอนทั้งหมด →" / "ดูคอนเทนต์ทั้งหมดของซีรีย์ →" เปิดฮับเต็มด้านล่าง (ไม่ต้องตั้งค่าเพิ่ม)
- ข้อความอธิบายใต้หัวข้ออยู่ใน `renderOnpopPreview()` / `renderThefirePreview()` ท้าย `app.js`
- ภาพประกาศพิธีกรในฮับ On Pop ย่อเป็นแถบเล็กได้ กด "ดูรูปเต็ม" / "ซ่อนรูป"

### การ์ดงานหลายรูป (type:"event")

ใส่ `images: ["images/a.jpg", "images/b.jpg"]` แทน `image` → การ์ดเป็นสไลด์ (ลูกศร จุด ตัวเลข 1/2 ปัดนิ้วได้) · รูปเดียวใช้ `image` เหมือนเดิม · ฟิลด์ที่ไม่ใส่ (วันที่ สถานที่ ราคา ลิงก์บัตร) การ์ดจะซ่อนแถวนั้นเอง

### ภาพจากอีเว้นท์

ใส่ใน `event_gallery` (แสดงใต้การ์ดแนะนำ, ว่าง = ซ่อน) เป็นอีเว้นท์ละหนึ่งก้อน มี `photos:[{src,alt}]` — มีปุ่มเลือกอีเว้นท์ ลูกศรเลื่อน และกดดูภาพขยายได้ (ซ้าย/ขวาได้ทั้งปุ่ม คีย์บอร์ด และปัดนิ้ว) แนะนำเก็บรูปไว้ที่ `images/events/`

### On Pop (รายการที่น้ำหนึ่งเป็นพิธีกร)

ทุกอย่างซ่อนอยู่จนกว่าจะเติมข้อมูลใน `js/data.js`:

- **การ์ดในแนะนำ:** เอา `//` ออกจากการ์ด `type:"show"` ท้าย `upcoming` มีวัน-เวลา-สถานี, กล่อง "ตอนถัดไป" (`next_th` — แก้ทุกสัปดาห์: วันออนแอร์ + แขกรับเชิญ), ปุ่มดู Ch7ON / YouTube, ปุ่ม "ไปที่ฮับรายการ" และแถบโหลดแอป (`app: {ios, android, web}`)
- **ปุ่ม "On Pop" ในรายการช่วงนักแสดง:** เพิ่มตอนใน `variety` ด้วย `type:"on_pop"` + `ep` + `guest_th` (ชื่อการ์ดสร้างเอง: "On Pop EP.X | แขกรับเชิญ: ชื่อแขก") และ `watch_platforms` (ปุ่ม Ch7ON / YouTube ของตอนนั้น) — ไม่มีตอนเลย = ปุ่มไม่ขึ้น
- **ฮับ:** ตั้ง `show_hub.enabled: true` ฮับอยู่ใต้กริดผลงาน เปิดได้จากการ์ดในแนะนำ หรือข้อความ "ไปที่ฮับ On Pop →" ตอนเลือกปุ่ม On Pop

---

## Deployment

Deployed via Netlify with auto-deploy on every GitHub push.

```
git add .
git commit -m "update content"
git push
```

→ Live in ~1 minute ✨

---

Made with ♥ by fans, for fans
