// Umumiy qismlar: yordamchi funksiyalar, tungi rejim, sevimlilar, modal oyna, forma tekshiruvi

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

/* ---------- Tungi rejim ---------- */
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

/* ---------- Sevimlilar ---------- */
function sevimlilarniOl() {
  return JSON.parse(localStorage.getItem("sevimlilar")) || [];
}

function sevimliHisobniYangila() {
  document.querySelector("#sevimli-soni").textContent = sevimlilarniOl().length;
}

// Sevimlilarda bo'lsa olib tashlaydi, bo'lmasa qo'shadi. Yangi holatni qaytaradi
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

/* ---------- Modal oyna (faqat katalog.html da bor) ---------- */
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
  // × tugmasi bilan yopish
  document.querySelector("#modal-yopish").addEventListener("click", modalYopish);
  // Fon ustiga bosib yopish
  modal.addEventListener("click", e => {
    if (e.target === modal) {
      modalYopish();
    }
  });
  // Escape tugmasi bilan yopish
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !modal.hidden) {
      modalYopish();
    }
  });
  // Rasm topilmasa, uni yashiramiz
  const modalRasm = document.querySelector("#modal-rasm");
  modalRasm.addEventListener("error", () => {
    modalRasm.hidden = true;
  });
}

/* ---------- Forma tekshiruvi (faqat aloqa.html da bor) ---------- */
const forma = document.querySelector("#ariza-forma");

// Maydon ostiga xato matnini yozadi (bo'sh matn — xato yo'q)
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

// Har bir funksiya xato matnini yoki "" (to'g'ri) qaytaradi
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

  // Forma yuborilganda: tekshiradi, to'g'ri bo'lsa serverga jo'natadi
  forma.addEventListener("submit", async e => {
    e.preventDefault();
    if (!formaniTekshir()) {
      formaXabar.hidden = true;
      return;
    }

    const tugma = forma.querySelector("button[type='submit']");
    tugma.disabled = true;
    formaXabar.textContent = "Yuborilmoqda...";
    formaXabar.hidden = false;

    try {
      const javob = await fetch(API_MANZIL + "/api/arizalar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(forma)))
      });
      const malumot = await javob.json().catch(() => ({}));
      if (!javob.ok) {
        throw new Error(malumot.xato || "Server xatosi (kod " + javob.status + ")");
      }
      formaXabar.textContent = "Arizangiz qabul qilindi! Tez orada siz bilan bog'lanamiz.";
      forma.reset();
    } catch (xato) {
      if (xato instanceof TypeError) {
        formaXabar.textContent = "Serverga ulanib bo'lmadi. Keyinroq urinib ko'ring.";
      } else {
        formaXabar.textContent = xato.message;
      }
    } finally {
      tugma.disabled = false;
    }
  });

  // Maydonni tuzata boshlasangiz, uning xatosi o'chadi
  forma.addEventListener("input", e => {
    xatoYoz(e.target.id, "");
  });
}