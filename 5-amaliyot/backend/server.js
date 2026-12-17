// server.js — Mehr Boshpana REST API (Node.js + Express). Ma'lumotlar data.json faylida.
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const FAYL = path.join(__dirname, "data.json");
const KATEGORIYALAR = ["mushuk", "it", "quyon", "tutiqush", "toshbaqa"];

app.use(cors());           // boshqa manzildan (frontend) kelgan so'rovlarga ruxsat beradi
app.use(express.json());   // so'rov tanasidagi JSON ni req.body obyektiga aylantiradi

// Faylni o'qish va yozish: har so'rovda qayta o'qiladi, shuning uchun server qayta
// ishga tushganda ham o'zgarishlar yo'qolmaydi
const oqi = () => JSON.parse(fs.readFileSync(FAYL, "utf8"));
const yoz = d => fs.writeFileSync(FAYL, JSON.stringify(d, null, 2));

// POST va PUT uchun tekshiruv: { xato } yoki { malumot } qaytaradi
function tekshir(b) {
  if (typeof b.nomi !== "string" || b.nomi.trim() === "") {
    return { xato: "nomi majburiy (bo'sh bo'lmagan matn)" };
  }
  if (!KATEGORIYALAR.includes(b.kategoriya)) {
    return { xato: "kategoriya quyidagilardan biri bo'lsin: " + KATEGORIYALAR.join(", ") };
  }
  const yoshTuri = typeof b.yosh;
  const yosh = Number(b.yosh);
  if ((yoshTuri !== "number" && yoshTuri !== "string") || b.yosh === "" ||
      !Number.isInteger(yosh) || yosh < 0) {
    return { xato: "yosh (oylarda) 0 yoki undan katta butun son bo'lsin" };
  }
  if (b.mavjud !== undefined && typeof b.mavjud !== "boolean") {
    return { xato: "mavjud true yoki false bo'lsin" };
  }
  const teglar = b.teglar === undefined ? [] : b.teglar;
  if (!Array.isArray(teglar) || teglar.some(t => typeof t !== "string")) {
    return { xato: "teglar matnlar massivi bo'lsin" };
  }
  return {
    malumot: {
      nomi: b.nomi.trim(),
      kategoriya: b.kategoriya,
      yosh: yosh,
      mavjud: b.mavjud === undefined ? true : b.mavjud,
      rasm: typeof b.rasm === "string" && b.rasm.trim() !== "" ? b.rasm.trim() : "rasmlar/default.jpg",
      teglar: teglar,
      tavsif: typeof b.tavsif === "string" ? b.tavsif.trim() : ""
    }
  };
}

// 1) GET /api/hayvonlar — ro'yxat, ?q=matn bo'yicha qidiruv (ism bo'yicha)
app.get("/api/hayvonlar", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const royxat = oqi().filter(h => h.nomi.toLowerCase().includes(q));
  res.json(royxat);                                    // 200
});

// 2) GET /api/hayvonlar/:id — bitta hayvon
app.get("/api/hayvonlar/:id", (req, res) => {
  const h = oqi().find(x => x.id === Number(req.params.id));
  if (!h) return res.status(404).json({ xato: "Hayvon topilmadi" });
  res.json(h);                                         // 200
});

// 3) POST /api/hayvonlar — yangi hayvon qo'shish
app.post("/api/hayvonlar", (req, res) => {
  const t = tekshir(req.body || {});
  if (t.xato) return res.status(400).json({ xato: t.xato });

  const d = oqi();
  const yangiId = d.reduce((eng, x) => Math.max(eng, x.id), 0) + 1;
  const yangi = { id: yangiId, ...t.malumot };
  d.push(yangi);
  yoz(d);
  res.status(201).json(yangi);                         // 201 — yaratildi
});

// 4) PUT /api/hayvonlar/:id — hayvonni to'liq yangilash
app.put("/api/hayvonlar/:id", (req, res) => {
  const d = oqi();
  const i = d.findIndex(x => x.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ xato: "Hayvon topilmadi" });

  const t = tekshir(req.body || {});
  if (t.xato) return res.status(400).json({ xato: t.xato });

  d[i] = { id: d[i].id, ...t.malumot };
  yoz(d);
  res.json(d[i]);                                      // 200
});

// 5) DELETE /api/hayvonlar/:id — o'chirish
app.delete("/api/hayvonlar/:id", (req, res) => {
  const d = oqi();
  const i = d.findIndex(x => x.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ xato: "Hayvon topilmadi" });

  d.splice(i, 1);
  yoz(d);
  res.json({ xabar: "O'chirildi" });                   // 200
});

// Xatolarni ushlovchi: noto'g'ri JSON — 400, boshqa kutilmagan xato — 500
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ xato: "JSON formati noto'g'ri" });
  }
  console.error(err);
  res.status(500).json({ xato: "Server xatosi" });
});

app.listen(PORT, () => console.log("Server ishga tushdi: http://localhost:" + PORT));