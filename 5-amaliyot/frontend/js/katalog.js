// js/katalog.js — hayvonlar o'z REST API'dan o'qiladi (GET), qo'shiladi (POST), o'chiriladi (DELETE)
const HAYVONLAR_API = API_MANZIL + "/api/hayvonlar";

const konteyner = document.querySelector("#konteyner");
const qidiruv = document.querySelector("#qidiruv");
const kategoriya = document.querySelector("#kategoriya");
const saralash = document.querySelector("#saralash");
const soni = document.querySelector("#soni");
const boshXabar = document.querySelector("#bosh-xabar");
const holat = document.querySelector("#holat");
const qaytaUrinish = document.querySelector("#qayta-urinish");
const yangiForma = document.querySelector("#yangi-forma");
const formaHolat = document.querySelector("#forma-holat");

let hayvonlar = [];      // endi serverdan keladi
let yuklandi = false;    // ma'lumot muvaffaqiyatli olinganmi

/* ---------- API bilan ishlash ---------- */
// Bitta joyda: fetch, tarmoq xatosi, response.ok tekshiruvi va server xabari
async function apiSorov(yol, sozlama) {
  let javob;
  try {
    javob = await fetch(HAYVONLAR_API + yol, sozlama);
  } catch (xato) {
    // Server o'chiq bo'lsa fetch shu yerda xato beradi (sahifa "qotib" qolmaydi)
    throw new Error("Serverga ulanib bo'lmadi. Backend ishga tushganini tekshiring (node server.js).");
  }
  const malumot = await javob.json().catch(() => ({}));
  if (!javob.ok) {
    // 404 va 400 holatlarida fetch xato tashlamaydi, shuning uchun o'zimiz tashlaymiz
    throw new Error(malumot.xato || "Server xatosi (kod " + javob.status + ")");
  }
  return malumot;
}

async function malumotlarniYukla() {
  holat.textContent = "Yuklanmoqda...";
  qaytaUrinish.hidden = true;
  try {
    hayvonlar = await apiSorov("");
    yuklandi = true;
    holat.textContent = "";
    statistikaniChiqar();
    yangila();
  } catch (xato) {
    yuklandi = false;
    hayvonlar = [];
    konteyner.innerHTML = "";
    soni.textContent = 0;
    boshXabar.hidden = true;
    statistikaniChiqar();
    holat.textContent = "Xatolik: " + xato.message;
    qaytaUrinish.hidden = false;
  }
}

/* ---------- Statistika (reduce, filter, find) ---------- */
function statistikaniChiqar() {
  const jami = hayvonlar.length;
  if (jami === 0) {
    document.querySelector("#jami").textContent = 0;
    document.querySelector("#tayyor").textContent = 0;
    document.querySelector("#ortacha-yosh").textContent = 0;
    document.querySelector("#eng-katta").textContent = "—";
    return;
  }

  const tayyor = hayvonlar.filter(h => h.mavjud).length;
  const yoshYigindisi = hayvonlar.reduce((yigindi, h) => yigindi + h.yosh, 0);
  const engKattaYosh = hayvonlar.reduce((eng, h) => (h.yosh > eng ? h.yosh : eng), 0);
  const engKatta = hayvonlar.find(h => h.yosh === engKattaYosh);

  document.querySelector("#jami").textContent = jami;
  document.querySelector("#tayyor").textContent = tayyor;
  document.querySelector("#ortacha-yosh").textContent = (yoshYigindisi / jami).toFixed(1);
  document.querySelector("#eng-katta").textContent = engKatta.nomi;
}

/* ---------- DOM orqali chiqarish ---------- */
function element(teg, matn, sinf) {
  const el = document.createElement(teg);
  if (matn) {
    el.textContent = matn;
  }
  if (sinf) {
    el.className = sinf;
  }
  return el;
}

function sevimliMatni(faolmi) {
  return faolmi ? "♥ Sevimlida" : "♡ Sevimli";
}

function chiqar(royxat) {
  konteyner.innerHTML = "";
  const sevimlilar = sevimlilarniOl();

  royxat.forEach(h => {
    const karta = element("article", "", "karta");
    karta.dataset.id = h.id;

    if (!h.mavjud) {
      karta.append(element("span", "Band", "belgi"));
    }

    const rasm = document.createElement("img");
    rasm.src = h.rasm;
    rasm.alt = h.nomi + " — " + kattaHarf(h.kategoriya);
    rasm.addEventListener("error", () => {
      rasm.hidden = true;
    });

    const teglar = element("p", "", "teglar");
    teglar.append(...h.teglar.map(t => element("span", t, "teg")));

    const faolmi = sevimlilar.includes(h.id);
    const batafsil = element("button", "Batafsil");
    batafsil.type = "button";
    batafsil.dataset.amal = "batafsil";

    const sevimli = element("button", sevimliMatni(faolmi));
    sevimli.type = "button";
    sevimli.dataset.amal = "sevimli";
    sevimli.classList.toggle("faol", faolmi);

    const ochirish = element("button", "O'chirish", "ochirish");
    ochirish.type = "button";
    ochirish.dataset.amal = "ochirish";

    const tugmalar = element("div", "", "tugmalar");
    tugmalar.append(batafsil, sevimli, ochirish);

    karta.append(
      rasm,
      element("h3", h.nomi),
      element("p", kattaHarf(h.kategoriya) + ", " + yoshMatni(h.yosh)),
      teglar,
      tugmalar
    );
    konteyner.append(karta);
  });

  soni.textContent = royxat.length;
  boshXabar.hidden = royxat.length !== 0;
}

/* ---------- Qidiruv + filtr + saralash birgalikda ---------- */
function yangila() {
  if (!yuklandi) {
    return;   // ma'lumot kelmagan bo'lsa, "Hech narsa topilmadi" ko'rsatmaymiz
  }
  const soz = qidiruv.value.trim().toLowerCase();
  const tanlangan = kategoriya.value;

  const royxat = hayvonlar.filter(h => {
    const nomMos = h.nomi.toLowerCase().includes(soz);
    const turMos = tanlangan === "hammasi" || h.kategoriya === tanlangan;
    return nomMos && turMos;
  });

  const usul = saralash.value;
  if (usul === "yosh-osish") {
    royxat.sort((a, b) => a.yosh - b.yosh);
  } else if (usul === "yosh-kamayish") {
    royxat.sort((a, b) => b.yosh - a.yosh);
  } else if (usul === "nom") {
    royxat.sort((a, b) => a.nomi.localeCompare(b.nomi, "uz"));
  } else {
    royxat.sort((a, b) => a.id - b.id);
  }

  chiqar(royxat);
}

qidiruv.addEventListener("input", yangila);
kategoriya.addEventListener("change", yangila);
saralash.addEventListener("change", yangila);
qaytaUrinish.addEventListener("click", malumotlarniYukla);

/* ---------- Event delegation: batafsil, sevimli, o'chirish ---------- */
konteyner.addEventListener("click", async e => {
  const tugma = e.target.closest("button[data-amal]");
  if (!tugma) {
    return;
  }

  const id = Number(tugma.closest(".karta").dataset.id);
  const hayvon = hayvonlar.find(h => h.id === id);

  if (tugma.dataset.amal === "batafsil") {
    modalOchish(hayvon);
  } else if (tugma.dataset.amal === "sevimli") {
    const faolmi = sevimliniAlmashtir(id);
    tugma.classList.toggle("faol", faolmi);
    tugma.textContent = sevimliMatni(faolmi);
  } else if (tugma.dataset.amal === "ochirish") {
    if (!confirm("«" + hayvon.nomi + "» ni ro'yxatdan o'chirasizmi?")) {
      return;
    }
    tugma.disabled = true;
    try {
      await apiSorov("/" + id, { method: "DELETE" });
      if (sevimlilarniOl().includes(id)) {
        sevimliniAlmashtir(id);          // o'chirilgan hayvon sevimlilarda qolmasin
      }
      await malumotlarniYukla();
    } catch (xato) {
      holat.textContent = "Xatolik: " + xato.message;
      tugma.disabled = false;
    }
  }
});

/* ---------- Yangi hayvon qo'shish (POST) ---------- */
yangiForma.addEventListener("submit", async e => {
  e.preventDefault();
  const yangi = {
    nomi: document.querySelector("#y-nomi").value,
    kategoriya: document.querySelector("#y-kategoriya").value,
    yosh: document.querySelector("#y-yosh").value,
    mavjud: document.querySelector("#y-mavjud").checked,
    teglar: document.querySelector("#y-teglar").value
      .split(",").map(t => t.trim()).filter(t => t !== ""),
    tavsif: document.querySelector("#y-tavsif").value
  };

  const tugma = yangiForma.querySelector("button[type='submit']");
  tugma.disabled = true;
  formaHolat.textContent = "Yuborilmoqda...";

  try {
    await apiSorov("", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(yangi)
    });
    yangiForma.reset();
    formaHolat.textContent = "Hayvon muvaffaqiyatli qo'shildi!";
    await malumotlarniYukla();             // ro'yxat yangilanadi
  } catch (xato) {
    formaHolat.textContent = "Xatolik: " + xato.message;   // 400 da server xabari shu yerda
  } finally {
    tugma.disabled = false;
  }
});

/* ---------- Ishga tushirish ---------- */
malumotlarniYukla();