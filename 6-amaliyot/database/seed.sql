-- Boshlang'ich ma'lumotlar: 5 ta tur, 16 ta hayvon, 3 ta ariza
USE boshpana;

INSERT INTO turlar (nomi) VALUES
  ('Mushuk'), ('It'), ('Quyon'), ('Tutiqush'), ('Toshbaqa');

INSERT INTO hayvonlar (nomi, tur_id, yosh, mavjud, rasm, teglar, tavsif) VALUES
  ('Mosh',    1, 24, TRUE,  'rasmlar/1.jpg',  'emlangan,tinch',
   'Kulrang, odamga o''rgangan tinch mushuk. Divan ustida yotishni yaxshi ko''radi.'),
  ('Qora',    2, 5,  TRUE,  'rasmlar/2.jpg',  'kuchukcha,o''ynoqi',
   'Quvnoq kuchukcha. Hovlisi bor oilaga mos keladi.'),
  ('Oqbosh',  1, 8,  TRUE,  'rasmlar/3.jpg',  'mushukcha,emlangan',
   'Boshi oq, o''zi mehribon mushukcha. Bolalar bilan yaxshi chiqishadi.'),
  ('Sariq',   2, 36, FALSE, 'rasmlar/4.jpg',  'himoyachi,sodiq',
   'Sodiq va jasur it. Hozir yangi oila bilan tanishuv jarayonida.'),
  ('Lola',    1, 12, TRUE,  'rasmlar/5.jpg',  'o''ynoqi,mehribon',
   'Bir yoshli, harakatchan mushuk. To''p bilan o''ynashni yaxshi ko''radi.'),
  ('Bobo',    2, 60, TRUE,  'rasmlar/6.jpg',  'keksa,tinch',
   'Besh yoshli, osoyishta it. Uzoq sayr emas, tinch hayot kerak.'),
  ('Zebo',    1, 3,  FALSE, 'rasmlar/7.jpg',  'mushukcha,karantinda',
   'Hozir karantinda, ikki haftadan keyin asrab olish mumkin.'),
  ('Tulki',   2, 18, TRUE,  'rasmlar/8.jpg',  'baquvvat,o''rgatilgan',
   'Oddiy buyruqlarni biladi. Faol sayr qilishni yoqtiradi.'),
  ('Dumbul',  1, 48, TRUE,  'rasmlar/9.jpg',  'sterilizatsiya qilingan,tinch',
   'To''rt yoshli, dumi yo''g''on mushuk. Kvartirada yashashga o''rgangan.'),
  ('Rayhon',  2, 10, TRUE,  'rasmlar/10.jpg', 'kuchukcha,emlangan',
   'O''n oylik, aqlli it. Tarbiyaga oson beriladi.'),
  ('Momiq',   3, 14, TRUE,  'rasmlar/11.jpg', 'yumshoq,tinch',
   'Momiq tukli, tinch quyon. Maysa va sabzini yaxshi ko''radi.'),
  ('Pushti',  3, 6,  TRUE,  'rasmlar/12.jpg', 'yosh,o''ynoqi',
   'Olti oylik, quvnoq quyon. Keng qafas yoki hovli kerak.'),
  ('Kakku',   4, 30, TRUE,  'rasmlar/13.jpg', 'gapiradi,rangdor',
   'Bir necha so''zni takrorlay oladigan rangdor tutiqush.'),
  ('Zumrad',  4, 20, TRUE,  'rasmlar/14.jpg', 'yashil,tinch',
   'Yashil patli, odamga o''rgangan tutiqush.'),
  ('Bahodir', 2, 72, TRUE,  'rasmlar/15.jpg', 'keksa,sodiq',
   'Olti yoshli, sodiq it. Tinch va g''amxo''r oila kerak.'),
  ('Tillo',   1, 15, TRUE,  'rasmlar/16.jpg', 'sariq,o''ynoqi',
   'Sariq tusli, o''ynoqi mushuk. Bolalar bilan yaxshi chiqishadi.');

INSERT INTO arizalar (ism, email, telefon, yosh, tashrif_sanasi, tur_id, yashash_joyi, tajriba) VALUES
  ('Aziz Karimov', 'aziz@example.com', '+998901234567', 25, '2026-12-20', 1, 'hovli',
   'Uyda ilgari ikkita mushuk boqqanman.'),
  ('Dilnoza Ismoilova', 'dilnoza@example.com', '+998931112233', NULL, NULL, 2, 'kvartira',
   'Birinchi marta it asrab olmoqchiman, ma''lumot kerak.'),
  ('Jasur Rahimov', 'jasur@example.com', '+998977778899', 32, '2026-12-22', 1, 'kvartira',
   'Mushuklarni yaxshi ko''raman, uyda bolalar bor.');