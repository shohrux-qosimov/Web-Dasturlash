# 4-amaliy ish — Mehr Boshpana: JavaScript bilan jonlantirish

**Loyiha mavzusi:** Uy hayvonlari boshpanasi (Urganch)
**Talaba:** [Ism Familiyangizni yozing]
**Guruh:** [Guruhingiz]

## Fayl tuzilmasi
```
amaliy-04/
├── index.html, batafsil.html     (2-amaliy ishdan, menyu va skript yangilandi)
├── katalog.html                  (hayvonlar katalogi — JS orqali)
├── aloqa.html                    (JS bilan tekshiriladigan forma)
├── css/style.css
├── js/data.js, katalog.js, ui.js
├── rasmlar/
└── README.md
```

## Qo'shilgan imkoniyatlar
- Hayvonlar katalogi (10 ta obyekt, `js/data.js`), kartalar JS orqali yaratiladi
- Statistika: jami, asrab olishga tayyorlari, o'rtacha yosh, eng katta yoshli hayvon
- Qidiruv (ism bo'yicha), tur filtri va saralash (yosh, ism) birgalikda ishlaydi
- Natija bo'lmasa «Hech narsa topilmadi» xabari, ko'rsatilayotgan hayvonlar soni yangilanib turadi
- Modal oyna: «Batafsil» tugmasi; ×, fon ustiga bosish va Escape bilan yopiladi
- Event delegation: karta tugmalari uchun bitta tinglovchi (`katalog.js`)
- Aloqa formasi tekshiruvi: har maydon ostida xato matni, muvaffaqiyat xabari
- Tungi rejim va Sevimlilar hisoblagichi (localStorage da saqlanadi)

## Ishlatilgan massiv metodlari qayerda
| Metod | Fayl | Vazifasi |
|---|---|---|
| map | katalog.js (`chiqar`) | teglardan span elementlar yaratish |
| filter | katalog.js (`yangila`, `statistikaniChiqar`), ui.js | qidiruv va filtr; tayyor hayvonlar soni; sevimlidan olib tashlash |
| reduce | katalog.js (`statistikaniChiqar`) | yosh yig'indisi, eng katta yosh |
| sort | katalog.js (`yangila`) | yosh va ism bo'yicha saralash |
| find | katalog.js | eng katta yoshli hayvon; id bo'yicha topish |
| forEach | katalog.js (`chiqar`), ui.js | kartalar va modal ro'yxatini chiqarish |

## Ishga tushirish
`index.html` yoki `katalog.html` ni brauzerda oching, natijalarni F12 → Console da tekshiring.
