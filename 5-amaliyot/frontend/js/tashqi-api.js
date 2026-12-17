// js/tashqi-api.js — Open-Meteo (kalitsiz ochiq API): shahar bo'yicha joriy ob-havo.
// Ikki so'rov: 1) shahar nomi -> koordinatalar, 2) koordinatalar -> ob-havo.
const GEO_MANZIL = "https://geocoding-api.open-meteo.com/v1/search";
const OBHAVO_MANZIL = "https://api.open-meteo.com/v1/forecast";

const obHavoForma = document.querySelector("#obhavo-forma");
const shaharInput = document.querySelector("#shahar");
const qidirTugma = document.querySelector("#qidir-tugma");
const apiHolat = document.querySelector("#api-holat");
const natijaJoyi = document.querySelector("#natija");

// Ob-havo kodini (WMO) matnga aylantiradi
function holatMatni(kod) {
  if (kod === 0) return "Ochiq osmon";
  if (kod <= 3) return "Qisman bulutli";
  if (kod === 45 || kod === 48) return "Tuman";
  if (kod >= 51 && kod <= 57) return "Yengil yomg'ir";
  if (kod >= 61 && kod <= 67) return "Yomg'ir";
  if (kod >= 71 && kod <= 77) return "Qor";
  if (kod >= 80 && kod <= 82) return "Jala";
  if (kod >= 95) return "Momaqaldiroq";
  return "Noma'lum";
}

// Hayvonlar bilan sayr uchun oddiy maslahat
function sayrMaslahati(harorat, shamol, kod) {
  if (kod >= 51 || shamol > 40) return "Bugun sayrni qoldirgan ma'qul";
  if (harorat > 35) return "Juda issiq: sayrni kechga qoldiring";
  if (harorat < 0) return "Sovuq: hayvonlarni issiq saqlang";
  return "Sayr uchun qulay ob-havo";
}

// fetch + async/await: har bir so'rovda response.ok tekshiriladi
async function obHavoniOl(shahar) {
  const geoJavob = await fetch(
    `${GEO_MANZIL}?name=${encodeURIComponent(shahar)}&count=1&language=en`);
  if (!geoJavob.ok) {
    throw new Error("Shahar qidirishda xatolik (kod " + geoJavob.status + ")");
  }
  const geo = await geoJavob.json();
  if (!geo.results || geo.results.length === 0) {
    throw new Error("«" + shahar + "» nomli shahar topilmadi");
  }
  const joy = geo.results[0];

  const javob = await fetch(
    `${OBHAVO_MANZIL}?latitude=${joy.latitude}&longitude=${joy.longitude}` +
    "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto");
  if (!javob.ok) {
    throw new Error("Ob-havo olishda xatolik (kod " + javob.status + ")");
  }
  const malumot = await javob.json();
  return { joy: joy, hozirgi: malumot.current, birlik: malumot.current_units };
}

// Natijani kartalar ko'rinishida chiqaradi (6 ta maydon)
function natijaniChiqar(joy, hozirgi, birlik) {
  natijaJoyi.innerHTML = "";
  const maydonlar = [
    { nom: "Shahar", qiymat: joy.name + (joy.country ? ", " + joy.country : "") },
    { nom: "Harorat", qiymat: hozirgi.temperature_2m + " " + birlik.temperature_2m },
    { nom: "Shamol tezligi", qiymat: hozirgi.wind_speed_10m + " " + birlik.wind_speed_10m },
    { nom: "Namlik", qiymat: hozirgi.relative_humidity_2m + " " + birlik.relative_humidity_2m },
    { nom: "Holat", qiymat: holatMatni(hozirgi.weather_code) },
    { nom: "Hayvonlar uchun maslahat",
      qiymat: sayrMaslahati(hozirgi.temperature_2m, hozirgi.wind_speed_10m, hozirgi.weather_code) }
  ];

  maydonlar.forEach(m => {
    const karta = document.createElement("article");
    karta.className = "karta";
    const qiymat = document.createElement("span");
    qiymat.className = "raqam";
    qiymat.textContent = m.qiymat;               // textContent — xavfsiz
    const nom = document.createElement("p");
    nom.textContent = m.nom;
    karta.append(qiymat, nom);
    natijaJoyi.append(karta);
  });
}

obHavoForma.addEventListener("submit", async e => {
  e.preventDefault();
  const shahar = shaharInput.value.trim();
  if (shahar === "") {
    apiHolat.textContent = "Shahar nomini kiriting";
    return;
  }

  qidirTugma.disabled = true;                    // so'rov ketayotganda tugma o'chiq
  apiHolat.textContent = "Yuklanmoqda...";
  natijaJoyi.innerHTML = "";

  try {
    const { joy, hozirgi, birlik } = await obHavoniOl(shahar);
    natijaniChiqar(joy, hozirgi, birlik);
    apiHolat.textContent = "";
  } catch (xato) {
    // fetch tarmoq xatosida TypeError tashlaydi; topilmagan natijada o'zimiz yozgan Error
    if (xato instanceof TypeError) {
      apiHolat.textContent = "Xatolik: internetga ulanib bo'lmadi. Ulanishni tekshiring.";
    } else {
      apiHolat.textContent = "Xatolik: " + xato.message;
    }
  } finally {
    qidirTugma.disabled = false;
  }
});