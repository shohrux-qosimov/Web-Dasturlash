// js/ui.js — umumiy komponentlar: yordamchi funksiyalar, tungi rejim,
// sevimlilar, modal oyna, forma tekshiruvi. Elementi yo'q sahifada ishlamaydi.

/* ---------- Yordamchi funksiyalar ---------- */
function kattaHarf(s) {
  return s[0].toUpperCase() + s.slice(1);
}

function yoshMatni(oy) {
  if (oy < 12) {
    return oy + " oylik";
  }
  return Math.floor(oy / 12) + " yoshda";
}

/* ---------- Tungi rejim (localStorage) ---------- */
const temaTugma = document.querySelector("#tema-tugma");

function temaniQoy(tungimi) {
  document.body.classList.toggle("tungi", tungimi);
  temaTugma.textContent = tungimi ? "Kunduzgi rejim" : "Tungi rejim";
}

temaniQoy(localStorage.getItem("tema") === "tungi");

temaTugma.addEventListener("click", () => {
  const tungimi = !document.body.classList.contains("tungi");
  temaniQoy(tungimi);
  localStorage.setItem("tema", tungimi ? "tungi" : "kunduzgi");
});

/* ---------- Sevimlilar (hisoblagich + localStorage) ---------- */
// localStorage faqat satr saqlaydi, shuning uchun massivni JSON ga aylantiramiz
function sevimlilarniOl() {
  return JSON.parse(localStorage.getItem("sevimlilar")) || [];
}

function sevimliHisobniYangila() {
  document.querySelector("#sevimli-soni").textContent = sevimlilarniOl().length;
}

// Sevimlilarda bo'lsa olib tashlaydi, bo'lmasa qo'shadi; yangi holatni qaytaradi
function sevimliniAlmashtir(id) {
  let royxat = sevimlilarniOl();
  if (royxat.includes(id)) {
    royxat = royxat.filter(x => x !== id);
  } else {
    royxat.push(id);
  }
  localStorage.setItem("sevimlilar", JSON.stringify(royxat));
  sevimliHisobniYangila();
  return royxat.includes(id);
}

sevimliHisobniYangila();

/* ---------- Modal oyna (faqat katalog.html da) ---------- */
const modal = document.querySelector("#modal");

function modalOchish(h) {
  const rasm = document.querySelector("#modal-rasm");
  rasm.hidden = false;
  rasm.src = h.rasm;
  rasm.alt = h.nomi + " — " + kattaHarf(h.kategoriya);

  document.querySelector("#modal-sarlavha").textContent = h.nomi;
  document.querySelector("#modal-tavsif").textContent = h.tavsif;

  const royxat = document.querySelector("#modal-malumot");
  royxat.innerHTML = "";
  const qatorlar = [
    "Turi: " + kattaHarf(h.kategoriya),
    "Yoshi: " + yoshMatni(h.yosh),
    "Holati: " + (h.mavjud ? "asrab olishga tayyor" : "band"),
    "Teglar: " + h.teglar.join(", ")
  ];
  qatorlar.forEach(q => {
    const li = document.createElement("li");
    li.textContent = q;
    royxat.append(li);
  });

  modal.hidden = false;
  document.querySelector("#modal-yopish").focus();
}

function modalYopish() {
  modal.hidden = true;
}

if (modal) {
  // 1) × tugmasi
  document.querySelector("#modal-yopish").addEventListener("click", modalYopish);
  // 2) fon ustiga bosish (oyna ichiga emas)
  modal.addEventListener("click", e => {
    if (e.target === modal) {
      modalYopish();
    }
  });
  // 3) Escape tugmasi
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !modal.hidden) {
      modalYopish();
    }
  });
  // Rasm topilmasa, yashiramiz
  const modalRasm = document.querySelector("#modal-rasm");
  modalRasm.addEventListener("error", () => {
    modalRasm.hidden = true;
  });
}

/* ---------- Forma tekshiruvi (faqat aloqa.html da) ---------- */
const forma = document.querySelector("#ariza-forma");

// Maydon ostiga xato matnini yozadi (bo'sh satr — xato yo'q)
function xatoYoz(maydonId, matn) {
  const xatoJoyi = document.querySelector("#" + maydonId + "-xato");
  const maydon = document.querySelector("#" + maydonId);
  if (xatoJoyi) {
    xatoJoyi.textContent = matn;
  }
  if (maydon) {
    maydon.classList.toggle("noto-gri", matn !== "");
  }
}

// Har bir qoida xato matnini yoki "" (hammasi to'g'ri) qaytaradi
function ismXatosi(ism) {
  if (ism === "") return "Ismingizni kiriting";
  if (ism.length < 3) return "Kamida 3 ta belgi kiriting";
  return "";
}

function emailXatosi(email) {
  if (email === "") return "Elektron pochtani kiriting";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Email formati noto'g'ri";
  return "";
}

function telefonXatosi(telefon) {
  if (telefon === "") return "Telefon raqamini kiriting";
  if (!/^\+998[0-9]{9}$/.test(telefon)) return "Format: +998901234567";
  return "";
}

function yoshXatosi(yosh) {
  if (yosh === "") return "";   // yosh majburiy emas
  if (Number(yosh) < 18 || Number(yosh) > 90) return "Yosh 18 dan 90 gacha bo'lsin";
  return "";
}

function tajribaXatosi(matn) {
  if (matn.length < 10) return "Kamida 10 ta belgi yozing";
  return "";
}

function formaniTekshir() {
  const natijalar = {
    ism: ismXatosi(document.querySelector("#ism").value.trim()),
    email: emailXatosi(document.querySelector("#email").value.trim()),
    telefon: telefonXatosi(document.querySelector("#telefon").value.trim()),
    yosh: yoshXatosi(document.querySelector("#yosh").value),
    tajriba: tajribaXatosi(document.querySelector("#tajriba").value.trim()),
    rozilik: document.querySelector("#rozilik").checked ? "" : "Rozilik berish shart"
  };

  let togri = true;
  for (const id in natijalar) {
    xatoYoz(id, natijalar[id]);
    if (natijalar[id] !== "") {
      togri = false;
    }
  }
  return togri;
}

if (forma) {
  const formaXabar = document.querySelector("#forma-xabar");

  forma.addEventListener("submit", e => {
    e.preventDefault();   // sahifa qayta yuklanishini to'xtatadi
    if (formaniTekshir()) {
      formaXabar.textContent = "Arizangiz qabul qilindi! Tez orada siz bilan bog'lanamiz.";
      formaXabar.hidden = false;
      forma.reset();
    } else {
      formaXabar.hidden = true;
    }
  });

  // Foydalanuvchi maydonni tuzata boshlasa, uning xatosi o'chadi
  forma.addEventListener("input", e => {
    xatoYoz(e.target.id, "");
  });
}
