-- 11 ta SQL so'rov
USE boshpana;

-- 1. Asrab olishga tayyor eng yosh 5 ta hayvonni qaytaradi (WHERE, ORDER BY, LIMIT)
SELECT id, nomi, yosh FROM hayvonlar WHERE mavjud = TRUE ORDER BY yosh ASC LIMIT 5;

-- 2. Tavsifida «tinch» so'zi bor hayvonlarni qaytaradi (LIKE)
SELECT id, nomi, tavsif FROM hayvonlar WHERE tavsif LIKE '%tinch%';

-- 3. Har bir turda nechta hayvon borligini qaytaradi (COUNT, GROUP BY)
SELECT tur_id, COUNT(*) AS soni FROM hayvonlar GROUP BY tur_id;

-- 4. Har bir tur bo'yicha o'rtacha yoshni qaytaradi (AVG, INNER JOIN, GROUP BY)
SELECT t.nomi AS tur, ROUND(AVG(h.yosh), 1) AS ortacha_yosh
FROM hayvonlar h
INNER JOIN turlar t ON h.tur_id = t.id
GROUP BY t.nomi
ORDER BY ortacha_yosh DESC;

-- 5. Eng katta va eng kichik yoshni qaytaradi (MAX, MIN)
SELECT MAX(yosh) AS eng_katta, MIN(yosh) AS eng_kichik FROM hayvonlar;

-- 6. Asrab olishga tayyor hayvonlar sonini va jami sonni qaytaradi (SUM, COUNT)
SELECT SUM(mavjud) AS tayyor_soni, COUNT(*) AS jami FROM hayvonlar;

-- 7. Hayvonlar ro'yxatini tur nomi bilan qaytaradi (INNER JOIN)
SELECT h.id, h.nomi, t.nomi AS tur, h.yosh
FROM hayvonlar h
INNER JOIN turlar t ON h.tur_id = t.id
ORDER BY t.nomi, h.nomi;

-- 8. Barcha turlarni qaytaradi, hayvoni yo'q turlar uchun 0 chiqadi (LEFT JOIN)
SELECT t.nomi AS tur, COUNT(h.id) AS hayvonlar_soni
FROM turlar t
LEFT JOIN hayvonlar h ON h.tur_id = t.id
GROUP BY t.id, t.nomi
ORDER BY hayvonlar_soni DESC;

-- 9. 3 tadan ko'p hayvoni bor turlarni qaytaradi (GROUP BY, HAVING)
SELECT t.nomi AS tur, COUNT(*) AS soni
FROM hayvonlar h
INNER JOIN turlar t ON h.tur_id = t.id
GROUP BY t.nomi
HAVING COUNT(*) > 3;

-- 10. Oqbosh (id = 3) asrab olingan deb belgilaydi (UPDATE, WHERE bilan)
UPDATE hayvonlar SET mavjud = FALSE WHERE id = 3;

-- 11. 2020-yildan oldingi eski arizalarni o'chiradi (DELETE, WHERE bilan)
DELETE FROM arizalar WHERE yaratilgan < '2020-01-01';