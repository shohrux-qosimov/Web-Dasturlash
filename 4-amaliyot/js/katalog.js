// js/katalog.js — hayvonlarni chiqarish, qidiruv, filtr, saralash, statistika, delegation
const konteyner = document.querySelector("#konteyner");
const qidiruv = document.querySelector("#qidiruv");
const kategoriya = document.querySelector("#kategoriya");
const saralash = document.querySelector("#saralash");
const soni = document.querySelector("#soni");
const boshXabar = document.querySelector("#bosh-xabar");

/* ---------- A: statistika (reduce, filter, find) ---------- */
function statistikaniChiqar() {
  const jami = hayvonlar.length;
  const tayyor = hayvonlar.filter(h => h.mavjud).length;

  const yoshYigindisi = hayvonlar.reduce((yigindi, h) => yigindi + h.yosh, 0);
  const ortachaYosh = yoshYigindisi / jami;

  const engKattaYosh = hayvonlar.reduce((eng, h) => (h.yosh > eng ? h.yosh : eng), 0);
  const engKatta = hayvonlar.find(h => h.yosh === engKattaYosh);

  document.querySelector("#jami").textContent = jami;
  document.querySelector("#tayyor").textContent = tayyor;
  document.querySelector("#ortacha-yosh").textContent = ortachaYosh.toFixed(1);
  document.querySelector("#eng-katta").textContent = engKatta.nomi;
}

/* ---------- B: DOM orqali chiqarish ---------- */
// Yordamchi: element yaratib, matnni textContent bilan qo'yadi (XSS dan xavfsiz)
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

    const tugmalar = element("div", "", "tugmalar");
    tugmalar.append(batafsil, sevimli);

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
  const soz = qidiruv.value.trim().toLowerCase();
  const tanlangan = kategoriya.value;

  // filter yangi massiv qaytaradi, shuning uchun asl "hayvonlar" o'zgarmaydi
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

/* ---------- C: event delegation (bitta tinglovchi, ota konteynerda) ---------- */
konteyner.addEventListener("click", e => {
  const tugma = e.target.closest("button[data-amal]");
  if (!tugma) {
    return;   // tugma emas, boshqa joy bosildi
  }

  const id = Number(tugma.closest(".karta").dataset.id);

  if (tugma.dataset.amal === "batafsil") {
    modalOchish(hayvonlar.find(h => h.id === id));
  } else if (tugma.dataset.amal === "sevimli") {
    const faolmi = sevimliniAlmashtir(id);
    tugma.classList.toggle("faol", faolmi);
    tugma.textContent = sevimliMatni(faolmi);
  }
});

/* ---------- Ishga tushirish ---------- */
statistikaniChiqar();
yangila();
