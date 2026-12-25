# คลิปโปรโมท

คลิป 60 วินาที ตัดจากภาพที่อัดจากเกมจริง มีแนวนอน 1920×1080 และแนวตั้ง 1080×1920

ตัวอย่างที่เล่นในเกมเป็นฉบับ 57 วินาที 1280×720 ไม่มีการ์ดลิงก์ท้ายคลิป มีไทยและอังกฤษ อยู่ที่ `public/assets/video/`

| ไฟล์ | หน้าที่ |
|---|---|
| `timeline.js` | ลำดับภาพ ข้อความ แสงและการสั่น เป็นวินาที ภาพกับเสียงใช้ไฟล์นี้ร่วมกัน |
| `capture.mjs` | เล่นเกมทีละเฟรมแล้วเก็บภาพ |
| `film.js` `render.mjs` | วาดทุกเฟรมของคลิป |
| `sound.js` `sound.mjs` | ผสมเสียงของเกมกับเสียงที่สังเคราะห์ใหม่ ปรับความดังที่ -14 LUFS |
| `join.py` `make.sh` | รวมภาพกับเสียงเป็น MP4 ด้วย Blender |

ทำใหม่ทั้งหมด (ผลลัพธ์อยู่ใน `promo/out/` ซึ่งไม่ขึ้น Git):

```
npx vite --port 5310 --strictPort --host 127.0.0.1     เปิดค้างไว้
node promo/capture.mjs
node promo/sound.mjs
sh promo/make.sh wide
sh promo/make.sh tall

node promo/sound.mjs game_th && sh promo/make.sh game_th     ตัวอย่างในเกม
node promo/sound.mjs game_en && sh promo/make.sh game_en
```
