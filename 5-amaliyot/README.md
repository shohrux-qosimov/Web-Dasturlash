# 5-amaliy ish — Tashqi API va o'z REST API'im (Mehr Boshpana)

## Ishga tushirish
​```bash
cd backend
npm install
node server.js        # http://localhost:3000
​```
Keyin `frontend/katalog.html` ni brauzerda oching (Live Server yoki oddiy fayl sifatida).
Server o'chiq bo'lsa, sahifada xato xabari va «Qayta urinish» tugmasi chiqadi.

## Tashqi API
`frontend/api-sahifa.html` — Open-Meteo (kalitsiz): shahar nomi bo'yicha joriy ob-havo
(shahar, harorat, shamol, namlik, holat, maslahat).

## Endpointlar (resurs: hayvonlar)
| Metod | URL | Tavsif | Javob kodi |
|---|---|---|---|
| GET | /api/hayvonlar | Ro'yxat, `?q=matn` bo'yicha qidiruv | 200 |
| GET | /api/hayvonlar/:id | Bitta hayvon | 200, 404 |
| POST | /api/hayvonlar | Yangi hayvon qo'shish | 201, 400 |
| PUT | /api/hayvonlar/:id | Hayvonni to'liq yangilash | 200, 400, 404 |
| DELETE | /api/hayvonlar/:id | O'chirish | 200, 404 |

Majburiy maydonlar: `nomi` (matn), `kategoriya` (mushuk, it, quyon, tutiqush, toshbaqa),
`yosh` (0 yoki undan katta butun son, oylarda). Ma'lumotlar `backend/data.json` da saqlanadi.