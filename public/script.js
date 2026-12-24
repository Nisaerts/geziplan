const mekanListesi = document.getElementById("mekanListesi");
const rotaTabloGovde = document.getElementById("rotaTabloGovde");
const aramaKutusu = document.getElementById("aramaKutusu");
const kategoriFiltre = document.getElementById("kategoriFiltre");
const sadeceUcretsiz = document.getElementById("sadeceUcretsiz");
const butceLimiti = document.getElementById("butceLimiti");
const butceDurum = document.getElementById("butceDurum");
const mekanFormu = document.getElementById("mekanFormu");
const formMesaj = document.getElementById("formMesaj");
const haritaFrame = document.getElementById("haritaFrame");
const haritaBaslik = document.getElementById("haritaBaslik");
const temaBtn = document.getElementById("temaBtn");
const menuBtn = document.getElementById("menuBtn");
const menu = document.getElementById("menu");
const kediKutu = document.getElementById("kediKutu");
const kediMesaj = document.getElementById("kediMesaj");
const profilKart = document.querySelector(".profil-kart");

let tumMekanlar = [];
let secilenRota = [];
let seciliAy = "May";
let aktifDurak = { ad: "Galata & Karaköy", sehir: "İstanbul" };

// Sol üst karttaki 6 PNG fotoğrafın geçişli slayt döngüsü
const slaytFotolar = ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"];
let fotoIndex = 0;

setInterval(function() {
    fotoIndex = (fotoIndex + 1) % slaytFotolar.length;
    profilKart.style.backgroundImage =
        'linear-gradient(rgba(15, 23, 42, 0.45), rgba(15, 23, 42, 0.72)), url("' + slaytFotolar[fotoIndex] + '")';
}, 4000);

// Köşedeki kedi maskotu mesajları
const kediSozleri = [
    "Miyav! Ücretsiz durakları filtreleyerek bütçe koruyabilirsin.",
    "Pati ipucu: Sağ üstteki kategori etiketlerine basarak hızlı filtre yap!",
    "81 ilin tamamı listede! Harita butonuna basıp konuma bak.",
    "Sezon Planlaması kartından istediğin ayı seçebilirsin!"
];
let sozSirasi = 0;

kediKutu.addEventListener("click", function() {
    kediMesaj.textContent = kediSozleri[sozSirasi];
    sozSirasi = (sozSirasi + 1) % kediSozleri.length;
});

function mekanlariGetir() {
    fetch("/mekanlar")
        .then(function(yanit) { return yanit.json(); })
        .then(function(veriler) {
            tumMekanlar = veriler;
            kartlariCiz();
        });
}

function kartlariCiz() {
    mekanListesi.innerHTML = "";
    const aranan = aramaKutusu.value.toLowerCase();
    const seciliKat = kategoriFiltre.value;
    const ucretsizMi = sadeceUcretsiz.checked;

    for (let i = 0; i < tumMekanlar.length; i++) {
        const m = tumMekanlar[i];

        const isimUyuyor = m.ad.toLowerCase().includes(aranan) || m.sehir.toLowerCase().includes(aranan);
        const katUyuyor = (seciliKat === "Hepsi") || (m.kategori === seciliKat);
        const ucretUyuyor = (!ucretsizMi) || (m.ucret === 0);

        if (isimUyuyor && katUyuyor && ucretUyuyor) {
            const kart = document.createElement("div");
            kart.classList.add("durak-oge");

            const ucretYazisi = m.ucret === 0 ? "Ücretsiz" : m.ucret + " ₺";

            kart.innerHTML =
                "<div>" +
                    "<h3>" + m.ad + "</h3>" +
                    "<small>" + m.sehir + " • " + m.kategori + " • " + ucretYazisi + " • " + m.sure + " sa</small>" +
                "</div>";

            const butonAlani = document.createElement("div");
            butonAlani.classList.add("oge-butonlar");

            const gun1Btn = document.createElement("button");
            gun1Btn.textContent = "+1. Gün";
            gun1Btn.classList.add("mini-btn");
            gun1Btn.addEventListener("click", function() {
                rotayaEkle(m, "1. Gün");
                sagUstKartiGuncelle(m);
            });

            const gun2Btn = document.createElement("button");
            gun2Btn.textContent = "+2. Gün";
            gun2Btn.classList.add("mini-btn");
            gun2Btn.addEventListener("click", function() {
                rotayaEkle(m, "2. Gün");
                sagUstKartiGuncelle(m);
            });

            const haritaBtn = document.createElement("button");
            haritaBtn.textContent = "Harita";
            haritaBtn.classList.add("mini-btn");
            haritaBtn.addEventListener("click", function() {
                haritayiGuncelle(m.sehir, m.ad);
                sagUstKartiGuncelle(m);
            });

            const silBtn = document.createElement("button");
            silBtn.textContent = "Sil";
            silBtn.classList.add("sil-btn");
            silBtn.addEventListener("click", function() {
                mekanSil(m.id);
            });

            butonAlani.appendChild(gun1Btn);
            butonAlani.appendChild(gun2Btn);
            butonAlani.appendChild(haritaBtn);
            butonAlani.appendChild(silBtn);
            kart.appendChild(butonAlani);
            mekanListesi.appendChild(kart);
        }
    }
}

function sagUstKartiGuncelle(m) {
    aktifDurak = m;
    document.getElementById("seciliBaslik").textContent = (m.ad + ", " + m.sehir).toUpperCase();
    const ucretText = m.ucret === 0 ? "Ücretsiz" : m.ucret + " ₺";
    document.getElementById("seciliAltBilgi").textContent = m.kategori + " • " + m.sure + " saat • " + ucretText;
}

function haritayiGuncelle(sehir, mekanAdi) {
    haritaBaslik.textContent = mekanAdi + " (" + sehir + ")";
    const aramaMetni = encodeURIComponent(mekanAdi + " " + sehir + " Türkiye");
    haritaFrame.src = "https://maps.google.com/maps?q=" + aramaMetni + "&t=&z=12&ie=UTF8&iwloc=&output=embed";
    kediMesaj.textContent = "Haritada " + sehir + " konumuna odaklandık!";
}

function rotayaEkle(mekan, gun) {
    secilenRota.push({
        gun: gun,
        ad: mekan.ad,
        sehir: mekan.sehir,
        sure: mekan.sure,
        ucret: mekan.ucret
    });
    rotaTablosunuGuncelle();
}

function rotaTablosunuGuncelle() {
    rotaTabloGovde.innerHTML = "";
    let toplamSure = 0;
    let toplamUcret = 0;

    if (secilenRota.length === 0) {
        rotaTabloGovde.innerHTML = "<tr><td colspan='6'>Henüz çizelgeye durak eklemediniz.</td></tr>";
    } else {
        for (let i = 0; i < secilenRota.length; i++) {
            const r = secilenRota[i];
            toplamSure += r.sure;
            toplamUcret += r.ucret;

            const satir = document.createElement("tr");
            satir.innerHTML =
                "<td><strong>" + r.gun + "</strong></td>" +
                "<td>" + r.ad + "</td>" +
                "<td>" + r.sehir + "</td>" +
                "<td>" + r.sure + " saat</td>" +
                "<td>" + r.ucret + " ₺</td>";

            const islemHucre = document.createElement("td");
            const cikarBtn = document.createElement("button");
            cikarBtn.textContent = "Çıkar";
            cikarBtn.classList.add("sil-btn");
            cikarBtn.addEventListener("click", function() {
                secilenRota.splice(i, 1);
                rotaTablosunuGuncelle();
            });

            islemHucre.appendChild(cikarBtn);
            satir.appendChild(islemHucre);
            rotaTabloGovde.appendChild(satir);
        }
    }

    document.getElementById("ozetAdet").textContent = secilenRota.length;
    document.getElementById("ozetSure").textContent = toplamSure;
    document.getElementById("ozetTutar").textContent = toplamUcret;

    document.getElementById("statSure").textContent = toplamSure;
    document.getElementById("statDurak").textContent = secilenRota.length;
    document.getElementById("statUcret").textContent = toplamUcret + " ₺";

    document.getElementById("tabloToplamSure").innerHTML = "<strong>" + toplamSure + " saat</strong>";
    document.getElementById("tabloToplamUcret").innerHTML = "<strong>" + toplamUcret + " ₺</strong>";

    const limit = Number(butceLimiti.value);
    if (toplamUcret > limit) {
        butceDurum.textContent = "Limit Aşıldı! (+" + (toplamUcret - limit) + " ₺)";
        kediMesaj.textContent = "Miyav! Bütçe limitini " + (toplamUcret - limit) + " ₺ aştık!";
    } else {
        butceDurum.textContent = "Bütçe Uygun";
        if (secilenRota.length > 0) {
            kediMesaj.textContent = "Harika rota! Şu an bütçe sınırındayız.";
        }
    }

    sezonPlaniniGuncelle();
}

// Ay butonlarına tıklanınca sezonu güncelle
document.querySelectorAll(".ay-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
        document.querySelectorAll(".ay-btn").forEach(function(b) { b.classList.remove("aktif-ay"); });
        btn.classList.add("aktif-ay");
        seciliAy = btn.getAttribute("data-ay");
        sezonPlaniniGuncelle();
    });
});

// Seçilen rotaya göre Sezon Planlaması çubuklarını dinamik çiz
function sezonPlaniniGuncelle() {
    const sezonIzgara = document.getElementById("sezonIzgara");
    sezonIzgara.innerHTML = "";

    if (secilenRota.length === 0) {
        sezonIzgara.innerHTML =
            '<div class="takvim-cubuk cubuk-1">' +
                '<strong>Henüz rota seçilmedi (Soldan durak ekleyin)</strong>' +
                '<small>01 - 02 ' + seciliAy + '</small>' +
            '</div>';
        return;
    }

    const gunler = {};
    secilenRota.forEach(function(r) {
        if (!gunler[r.gun]) gunler[r.gun] = [];
        if (!gunler[r.gun].includes(r.sehir)) gunler[r.gun].push(r.sehir);
    });

    const gunAnahtarlari = Object.keys(gunler);
    for (let i = 0; i < gunAnahtarlari.length && i < 3; i++) {
        const gunAdi = gunAnahtarlari[i];
        const sehirMetni = gunler[gunAdi].join(" & ");
        const baslangicGun = String(i * 2 + 1).padStart(2, "0");
        const bitisGun = String(i * 2 + 2).padStart(2, "0");

        const cubuk = document.createElement("div");
        cubuk.className = "takvim-cubuk cubuk-" + (i + 1);
        cubuk.innerHTML =
            "<strong>" + gunAdi + ": " + sehirMetni + "</strong>" +
            "<small>" + baslangicGun + " - " + bitisGun + " " + seciliAy + "</small>";
        sezonIzgara.appendChild(cubuk);
    }
}

// Sağ üstteki kategori etiketlerine tıklanınca rehberi filtrele
document.querySelectorAll("#hizliEtiketler .hap-etiket").forEach(function(etiket) {
    etiket.addEventListener("click", function() {
        document.querySelectorAll("#hizliEtiketler .hap-etiket").forEach(function(e) { e.classList.remove("aktif-etiket"); });
        etiket.classList.add("aktif-etiket");

        const secilenKat = etiket.getAttribute("data-kat");
        kategoriFiltre.value = secilenKat;
        kartlariCiz();
    });
});

// Sağ üstteki ↗ butonuna tıklanınca seçili durağı haritada aç
document.getElementById("seciliHaritaGitBtn").addEventListener("click", function() {
    haritayiGuncelle(aktifDurak.sehir, aktifDurak.ad);
    document.querySelector(".harita-kart").scrollIntoView({ behavior: "smooth" });
});

mekanFormu.addEventListener("submit", function(e) {
    e.preventDefault();

    const ulasim = document.querySelector('input[name="ulasim"]:checked').value;
    const kisi = document.getElementById("onerenKisi").value.trim() || "Anonim";

    fetch("/mekanlar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            ad: document.getElementById("mekanAd").value,
            sehir: document.getElementById("mekanSehir").value,
            kategori: document.getElementById("mekanKategori").value,
            ucret: document.getElementById("mekanUcret").value,
            sure: document.getElementById("mekanSure").value,
            oneren: kisi + " (" + ulasim + ")"
        })
    })
    .then(function(yanit) { return yanit.json(); })
    .then(function() {
        formMesaj.style.color = "#15803d";
        formMesaj.textContent = "Yeni durak MySQL veritabanına eklendi!";
        kediMesaj.textContent = "Yeni durak eklendi! Hadi listeye bakalım.";
        mekanFormu.reset();
        mekanlariGetir();
    });
});

function mekanSil(id) {
    fetch("/mekanlar/" + id, { method: "DELETE" })
        .then(function() { mekanlariGetir(); });
}

aramaKutusu.addEventListener("input", kartlariCiz);
kategoriFiltre.addEventListener("change", kartlariCiz);
sadeceUcretsiz.addEventListener("change", kartlariCiz);
butceLimiti.addEventListener("input", rotaTablosunuGuncelle);

document.getElementById("rotayiTemizleBtn").addEventListener("click", function() {
    secilenRota = [];
    rotaTablosunuGuncelle();
    kediMesaj.textContent = "Çizelge temizlendi, yeni rotaya hazırız!";
});

temaBtn.addEventListener("click", function() {
    document.body.classList.toggle("dark");
});

menuBtn.addEventListener("click", function() {
    menu.classList.toggle("acik");
});

mekanlariGetir();