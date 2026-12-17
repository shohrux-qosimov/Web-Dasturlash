# 6-amaliy ish — Mehr Boshpana: MySQL, API va internetga chiqarish

**Jonli sayt (frontend):** https://shohrux-qosimov.github.io/Web-Dasturlash/6-amaliyot/frontend

## Baza tuzilmasi
```
turlar (id PK, nomi)
   1 ──< N  hayvonlar (id PK, nomi, tur_id FK, yosh, mavjud, rasm, teglar, tavsif, yaratilgan)
   1 ──< N  arizalar (id PK, ism, email, telefon, yosh, tashrif_sanasi, tur_id FK,
                      yashash_joyi, tajriba, yaratilgan)
```

## Ishga tushirish
1. MySQL/MariaDB ni ishga tushiring (XAMPP'da MySQL → Start; Linux'da `sudo systemctl start mariadb`).
2. Bazani yarating:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```
3. Backend:
```bash
cd backend
cp .env.example .env      # .env ichida DB_USER va DB_PASS ni o'zingizniki qiling
npm install
node server.js            # http://localhost:3000
```
4. `frontend/katalog.html` ni brauzerda oching.

## Endpointlar
| Metod | URL | Tavsif | Javob kodi |
|---|---|---|---|
| GET | /api/hayvonlar | Ro'yxat (tur nomi bilan), `?q=` — qidiruv | 200 |
| GET | /api/hayvonlar/:id | Bitta hayvon | 200, 404 |
| POST | /api/hayvonlar | Yangi hayvon | 201, 400 |
| PUT | /api/hayvonlar/:id | Yangilash | 200, 400, 404 |
| DELETE | /api/hayvonlar/:id | O'chirish | 200, 404 |
| GET | /api/turlar | Turlar va ulardagi hayvonlar soni | 200 |
| POST | /api/arizalar | Asrab olish arizasi | 201, 400 |

## Xavfsizlik
Barcha so'rovlar `?` parametrli, baza sozlamalari `.env` da, xatolar try/catch bilan
ushlanadi (foydalanuvchiga 500 va umumiy xabar, tafsilot faqat server konsolida).