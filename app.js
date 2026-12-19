const STORAGE_KEY = "kapyaMusteriVerileri_v4";

const VARSAYILAN_VERI = {
    musteriler: [
        {
            id: "1001",
            ad: "Mustafa Kaya",
            islemler: [
                {
                    id: "2001",
                    tarih: new Date().toISOString().split("T")[0],
                    tur: "Kapya Biber Alımı",
                    kg: 1200,
                    kgFiyat: 35,
                    oran: 5,
                    tutar: 39900,
                    odemeYontemi: "",
                    kime: ""
                },
                {
                    id: "2002",
                    tarih: new Date().toISOString().split("T")[0],
                    tur: "Ödeme Yapıldı",
                    kg: 0,
                    kgFiyat: 0,
                    oran: 0,
                    tutar: 15000,
                    odemeYontemi: "Havale",
                    kime: "Ahmet Yılmaz"
                }
            ]
        },
        {
            id: "1002",
            ad: "Hüseyin Arslan",
            islemler: [
                {
                    id: "2003",
                    tarih: new Date().toISOString().split("T")[0],
                    tur: "Kapya Biber Alımı",
                    kg: 850,
                    kgFiyat: 36,
                    oran: 0,
                    tutar: 30600,
                    odemeYontemi: "",
                    kime: ""
                },
                {
                    id: "2004",
                    tarih: new Date().toISOString().split("T")[0],
                    tur: "Ödeme Yapıldı",
                    kg: 0,
                    kgFiyat: 0,
                    oran: 0,
                    tutar: 20000,
                    odemeYontemi: "Nakit",
                    kime: "Mehmet Demir"
                }
            ]
        },
        {
            id: "1003",
            ad: "Fatma Şahin",
            islemler: [
                {
                    id: "2005",
                    tarih: new Date().toISOString().split("T")[0],
                    tur: "Kapya Biber Alımı",
                    kg: 640,
                    kgFiyat: 34,
                    oran: 0,
                    tutar: 21760,
                    odemeYontemi: "",
                    kime: ""
                },
                {
                    id: "2006",
                    tarih: new Date().toISOString().split("T")[0],
                    tur: "Ödeme Yapıldı",
                    kg: 0,
                    kgFiyat: 0,
                    oran: 0,
                    tutar: 10000,
                    odemeYontemi: "Havale",
                    kime: "Emine Çelik"
                }
            ]
        }
    ],
    aktifMusteriId: "1001"
};

let veriler = JSON.parse(localStorage.getItem(STORAGE_KEY)) || JSON.parse(JSON.stringify(VARSAYILAN_VERI));

function kaydet() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(veriler));
}

function sayiOku(deger) {
    if (typeof deger === "number") return deger;
    if (!deger) return NaN;

    let temiz = String(deger).trim().replace(/\s+/g, "");
    if (/^\d{1,3}(\.\d{3})+$/.test(temiz)) {
        temiz = temiz.replace(/\./g, "");
    } else if (temiz.includes(".") && temiz.includes(",")) {
        temiz = temiz.replace(/\./g, "").replace(",", ".");
    } else if (temiz.includes(",")) {
        temiz = temiz.replace(",", ".");
    } else if ((temiz.match(/\./g) || []).length > 1) {
        temiz = temiz.replace(/\./g, "");
    }
    return parseFloat(temiz);
}

function netTl(sayi) {
    return `${Math.round(Number(sayi) || 0).toLocaleString("tr-TR")} TL`;
}

function bugunTarih() {
    return new Date().toISOString().split("T")[0];
}

function tumIslemleriGetir() {
    const sonuc = [];
    veriler.musteriler.forEach(m => {
        m.islemler.forEach(isl => {
            sonuc.push({ ...isl, musteriId: m.id, musteriAd: m.ad });
        });
    });
    return sonuc.sort((a, b) => b.tarih.localeCompare(a.tarih) || b.id.localeCompare(a.id));
}

function genelOzetHesapla() {
    let toplamKg = 0;
    let toplamAlimTutari = 0;
    let toplamOdeme = 0;

    veriler.musteriler.forEach(m => {
        m.islemler.forEach(isl => {
            if (isl.tur === "Kapya Biber Alımı") {
                toplamKg += isl.kg;
                toplamAlimTutari += Math.round(isl.tutar);
            } else if (isl.tur === "Ödeme Yapıldı") {
                toplamOdeme += Math.round(isl.tutar);
            }
        });
    });

    return {
        musteriSayisi: veriler.musteriler.length,
        toplamKg,
        toplamAlimTutari,
        toplamOdeme,
        kalanBorc: toplamAlimTutari - toplamOdeme
    };
}

function musteriOzetListesi() {
    return veriler.musteriler.map(m => {
        let alim = 0, odeme = 0, kg = 0;
        m.islemler.forEach(isl => {
            if (isl.tur === "Kapya Biber Alımı") {
                alim += Math.round(isl.tutar);
                kg += isl.kg;
            } else if (isl.tur === "Ödeme Yapıldı") {
                odeme += Math.round(isl.tutar);
            }
        });
        return { id: m.id, ad: m.ad, kg, alim, odeme, kalan: alim - odeme };
    });
}

function csvIndir(satirlar, dosyaAdi) {
    const icerik = "\uFEFF" + satirlar.map(s => s.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    const blob = new Blob([icerik], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = dosyaAdi;
    a.click();
    URL.revokeObjectURL(url);
}