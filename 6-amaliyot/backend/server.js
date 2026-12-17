// Mehr Boshpana REST API (Express + MySQL)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Hayvonni turi nomi bilan olish uchun umumiy so'rov
const HAYVON_SELECT = `
  SELECT h.id, h.nomi, LOWER(t.nomi) AS kategoriya, h.yosh, h.mavjud,
         h.rasm, h.teglar, h.tavsif
  FROM hayvonlar h
  INNER JOIN turlar t ON h.tur_id = t.id`;

// Bazadagi qatorni frontend kutadigan shaklga o'tkazadi
function hayvonObyekti(q) {
  return {
    id: q.id,
    nomi: q.nomi,
    kategoriya: q.kategoriya,
    yosh: q.yosh,
    mavjud: Boolean(q.mavjud),
    rasm: q.rasm,
    teglar: q.teglar ? q.teglar.split(",") : [],
    tavsif: q.tavsif || ""
  };
}

// Foydalanuvchiga umumiy xabar, xatoning o'zi faqat konsolda
function serverXatosi(res, e) {
  console.error(e);
  res.status(500).json({ xato: "Server xatosi" });
}

// Tur nomi bo'yicha turlar.id ni topadi (topilmasa null)
async function turIdniTop(nom) {
  const [qatorlar] = await db.query(
    "SELECT id FROM turlar WHERE LOWER(nomi) = ?", [String(nom).toLowerCase()]);
  return qatorlar.length > 0 ? qatorlar[0].id : null;
}

// Hayvon ma'lumotini tekshiradi: { xato } yoki { malumot } qaytaradi
function tekshir(b) {
  if (typeof b.nomi !== "string" || b.nomi.trim() === "") {
    return { xato: "nomi majburiy (bo'sh bo'lmagan matn)" };
  }
  if (typeof b.kategoriya !== "string" || b.kategoriya.trim() === "") {
    return { xato: "kategoriya majburiy" };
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
      kategoriya: b.kategoriya.trim(),
      yosh: yosh,
      mavjud: b.mavjud === undefined ? true : b.mavjud,
      rasm: typeof b.rasm === "string" && b.rasm.trim() !== "" ? b.rasm.trim() : "rasmlar/default.jpg",
      teglar: teglar.map(t => t.replace(/,/g, " ").trim()).filter(t => t !== ""),
      tavsif: typeof b.tavsif === "string" ? b.tavsif.trim() : ""
    }
  };
}

/* ---------- Hayvonlar ---------- */

// Ro'yxat; ?q=matn bo'yicha ism qidiruvi
app.get("/api/hayvonlar", async (req, res) => {
  try {
    const q = `%${req.query.q || ""}%`;
    const [qatorlar] = await db.query(
      HAYVON_SELECT + " WHERE h.nomi LIKE ? ORDER BY h.id", [q]);
    res.json(qatorlar.map(hayvonObyekti));
  } catch (e) {
    serverXatosi(res, e);
  }
});

// Bitta hayvon
app.get("/api/hayvonlar/:id", async (req, res) => {
  try {
    const [qatorlar] = await db.query(HAYVON_SELECT + " WHERE h.id = ?", [req.params.id]);
    if (qatorlar.length === 0) {
      return res.status(404).json({ xato: "Hayvon topilmadi" });
    }
    res.json(hayvonObyekti(qatorlar[0]));
  } catch (e) {
    serverXatosi(res, e);
  }
});

// Yangi hayvon qo'shish
app.post("/api/hayvonlar", async (req, res) => {
  try {
    const t = tekshir(req.body || {});
    if (t.xato) {
      return res.status(400).json({ xato: t.xato });
    }
    const m = t.malumot;
    const turId = await turIdniTop(m.kategoriya);
    if (turId === null) {
      return res.status(400).json({ xato: "Bunday kategoriya yo'q: " + m.kategoriya });
    }

    const [natija] = await db.query(
      `INSERT INTO hayvonlar (nomi, tur_id, yosh, mavjud, rasm, teglar, tavsif)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [m.nomi, turId, m.yosh, m.mavjud, m.rasm, m.teglar.join(","), m.tavsif]);

    const [qatorlar] = await db.query(HAYVON_SELECT + " WHERE h.id = ?", [natija.insertId]);
    res.status(201).json(hayvonObyekti(qatorlar[0]));
  } catch (e) {
    serverXatosi(res, e);
  }
});

// Hayvonni to'liq yangilash
app.put("/api/hayvonlar/:id", async (req, res) => {
  try {
    const [bor] = await db.query("SELECT id FROM hayvonlar WHERE id = ?", [req.params.id]);
    if (bor.length === 0) {
      return res.status(404).json({ xato: "Hayvon topilmadi" });
    }

    const t = tekshir(req.body || {});
    if (t.xato) {
      return res.status(400).json({ xato: t.xato });
    }
    const m = t.malumot;
    const turId = await turIdniTop(m.kategoriya);
    if (turId === null) {
      return res.status(400).json({ xato: "Bunday kategoriya yo'q: " + m.kategoriya });
    }

    await db.query(
      `UPDATE hayvonlar
       SET nomi = ?, tur_id = ?, yosh = ?, mavjud = ?, rasm = ?, teglar = ?, tavsif = ?
       WHERE id = ?`,
      [m.nomi, turId, m.yosh, m.mavjud, m.rasm, m.teglar.join(","), m.tavsif, req.params.id]);

    const [qatorlar] = await db.query(HAYVON_SELECT + " WHERE h.id = ?", [req.params.id]);
    res.json(hayvonObyekti(qatorlar[0]));
  } catch (e) {
    serverXatosi(res, e);
  }
});

// Hayvonni o'chirish
app.delete("/api/hayvonlar/:id", async (req, res) => {
  try {
    const [natija] = await db.query("DELETE FROM hayvonlar WHERE id = ?", [req.params.id]);
    if (natija.affectedRows === 0) {
      return res.status(404).json({ xato: "Hayvon topilmadi" });
    }
    res.json({ xabar: "O'chirildi" });
  } catch (e) {
    serverXatosi(res, e);
  }
});

/* ---------- Turlar ---------- */

// Turlar va ulardagi hayvonlar soni (hayvoni yo'q turlar ham chiqadi)
app.get("/api/turlar", async (req, res) => {
  try {
    const [qatorlar] = await db.query(
      `SELECT t.id, t.nomi, COUNT(h.id) AS hayvonlar_soni
       FROM turlar t
       LEFT JOIN hayvonlar h ON h.tur_id = t.id
       GROUP BY t.id, t.nomi
       ORDER BY t.id`);
    res.json(qatorlar);
  } catch (e) {
    serverXatosi(res, e);
  }
});

/* ---------- Arizalar ---------- */

// Ariza ma'lumotini tekshiradi: { xato } yoki { malumot } qaytaradi
function arizaniTekshir(b) {
  const ism = typeof b.ism === "string" ? b.ism.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim() : "";
  const telefon = typeof b.telefon === "string" ? b.telefon.trim() : "";
  const tajriba = typeof b.tajriba === "string" ? b.tajriba.trim() : "";
  const yosh = b.yosh === undefined || b.yosh === null || b.yosh === "" ? null : Number(b.yosh);
  const sana = b.sana ? String(b.sana) : null;

  if (ism.length < 3) return { xato: "ism kamida 3 ta belgi bo'lsin" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { xato: "email formati noto'g'ri" };
  if (!/^\+998[0-9]{9}$/.test(telefon)) return { xato: "telefon +998XXXXXXXXX ko'rinishida bo'lsin" };
  if (yosh !== null && (!Number.isInteger(yosh) || yosh < 18 || yosh > 90)) {
    return { xato: "yosh 18 dan 90 gacha bo'lsin" };
  }
  if (sana !== null && !/^\d{4}-\d{2}-\d{2}$/.test(sana)) return { xato: "sana formati noto'g'ri" };
  if (tajriba.length < 10) return { xato: "tajriba kamida 10 ta belgi bo'lsin" };
  if (!b.rozilik) return { xato: "uy sharoitini tekshirishga rozilik shart" };
  const uy = b.uy === "kvartira" ? "kvartira" : "hovli";

  return { malumot: { ism, email, telefon, yosh, sana, uy, tajriba, hayvon: b.hayvon } };
}

// Yangi ariza qo'shish (ariza egalarining ma'lumoti ochiq ko'rinmasligi uchun GET yo'q)
app.post("/api/arizalar", async (req, res) => {
  try {
    const t = arizaniTekshir(req.body || {});
    if (t.xato) {
      return res.status(400).json({ xato: t.xato });
    }
    const m = t.malumot;
    const turId = await turIdniTop(m.hayvon || "");
    if (turId === null) {
      return res.status(400).json({ xato: "Hayvon turi noto'g'ri" });
    }

    const [natija] = await db.query(
      `INSERT INTO arizalar (ism, email, telefon, yosh, tashrif_sanasi, tur_id, yashash_joyi, tajriba)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [m.ism, m.email, m.telefon, m.yosh, m.sana, turId, m.uy, m.tajriba]);
    res.status(201).json({ id: natija.insertId, xabar: "Ariza qabul qilindi" });
  } catch (e) {
    serverXatosi(res, e);
  }
});

// Noto'g'ri JSON kelsa 400, boshqa kutilmagan xatoda 500
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ xato: "JSON formati noto'g'ri" });
  }
  serverXatosi(res, err);
});

app.listen(PORT, () => console.log("Server ishga tushdi: http://localhost:" + PORT));