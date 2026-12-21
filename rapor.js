// rapor.js — PDF laboratuvar raporundan (ör. e-Nabız) CBC değerlerini okur.
// Her şey cihazda yapılır; dosya hiçbir yere gönderilmez.
// Kütüphane: Mozilla PDF.js (Apache-2.0) — pdf.lib.js / pdf.worker.js

// Raporlarda geçen ad  ->  modelin özellik adı
const RAPOR_ADLARI = {
  "HGB":"HGB","HB":"HGB","HEMOGLOBIN":"HGB",
  "HCT":"HCT","HEMATOKRIT":"HCT",
  "RBC":"RBC","ERITROSIT":"RBC",
  "MCV":"MCV","MCH":"MCH","MCHC":"MCHC",
  "RDW-CV":"RDW","RDW":"RDW",
  "WBC":"WBC","LOKOSIT":"WBC",
  "NEU#":"NE#","NE#":"NE#","NEUT#":"NE#",
  "LYM#":"LY#","LY#":"LY#","LYMPH#":"LY#",
  "MONO#":"MO#","MO#":"MO#",
  "EOS#":"EO#","EO#":"EO#",
  "BASO#":"BA#","BA#":"BA#",
  "PLT":"PLT","TROMBOSIT":"PLT",
  "MPV":"MPV","PCT":"PCT","PDW":"PDW",
};
const SAYI_ANAHTARLARI = ["WBC","NE#","LY#","MO#","EO#","BA#","PLT"];   // ×10³/µL olanlar
const SAYI_BIRIM   = /10\s*[\^*e]?\s*[39]|10[³⁹]|\bk\s*\/|x\s*10|\bbin\s*\//i;      // 10^3/µL, 10^9/L, K/µL
const MUTLAK_BIRIM = /^\/\s*(?:[µμu]l|mm[3³])$/i;                                    // "/µL", "/mm3"

function adiCoz(ad){
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i")
                     .toUpperCase().replace(/\s*-\s*/g, "-").replace(/\s+/g, " ").trim();
  const t = norm(ad);
  if (RAPOR_ADLARI[t]) return RAPOR_ADLARI[t];
  const p = t.match(/\(([^)]+)\)\s*$/);                 // "Hemoglobin (HGB)" -> HGB
  if (p && RAPOR_ADLARI[p[1].trim()]) return RAPOR_ADLARI[p[1].trim()];
  return null;
}

// Satır metinlerinden değerleri çıkarır (PDF'den bağımsız, test edilebilir).
function raporMetniCoz(satirlar){
  const degerler = {}, notlar = [], cakisan = new Set();
  let cinsiyet = null;

  const cm = satirlar.join("\n").match(/Cinsiyet\s*:?\s*(Kad[ıi]n|Erkek|Female|Male)/i);
  if (cm) { const c = cm[1].toLocaleLowerCase("tr"); cinsiyet = (c === "erkek" || c === "male") ? 1 : 0; }

  const refRe = /(?:^|\s)(\d+(?:[.,]\d+)?\s*-\s*\d+(?:[.,]\d+)?)\s*$/;       // "11 - 17" gibi referans aralığı

  for (const satir of satirlar){
    const m = satir.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)(?:\s+(.*))?$/);       // ad  değer  birim  referans
    if (!m) continue;
    const key = adiCoz(m[1]); if (!key) continue;

    const ham = m[2];
    let sayi = parseFloat(ham.replace(",", "."));
    const birim = (m[3] || "").replace(refRe, "").trim();
    let metin = ham, uyari = null;

    if (key === "PCT" && !/%/.test(birim)) continue;                         // prokalsitonin (ng/mL) ile karışmasın

    if (degerler[key]) { if (degerler[key].sayi !== sayi) cakisan.add(key); continue; }

    if (key === "HGB" || key === "MCHC"){
      if (/g\s*\/\s*l\b/i.test(birim)) { sayi /= 10; metin = String(+sayi.toFixed(3)); notlar.push(`${key}: g/L → g/dL'ye çevrildi`); }
      else if (birim && !/g\s*\/\s*d\s*l/i.test(birim)) uyari = `Raporda birim: ${birim} (beklenen g/dL)`;
    } else if (key === "HCT"){
      if (/l\s*\/\s*l/i.test(birim)) { sayi *= 100; metin = String(+sayi.toFixed(3)); notlar.push("HCT: L/L → % çevrildi"); }
      else if (birim && !/%/.test(birim)) uyari = `Raporda birim: ${birim} (beklenen %)`;
    } else if (key === "RBC"){
      if (birim && !/10\s*[\^*e]?\s*(6|12)|10⁶|\bm\s*\/|milyon/i.test(birim)) uyari = `Raporda birim: ${birim} (beklenen ×10⁶/µL)`;
    } else if (key === "MCV" || key === "MPV"){
      if (birim && !/f\s*l/i.test(birim)) uyari = `Raporda birim: ${birim} (beklenen fL)`;
    } else if (key === "MCH"){
      if (birim && !/pg/i.test(birim)) uyari = `Raporda birim: ${birim} (beklenen pg)`;
    } else if (key === "RDW" || key === "PCT"){
      if (birim && !/%/.test(birim)) uyari = `Raporda birim: ${birim} (beklenen %)`;
    } else if (SAYI_ANAHTARLARI.includes(key)){
      if (MUTLAK_BIRIM.test(birim)) { sayi /= 1000; metin = String(+sayi.toFixed(3)); notlar.push(`${key}: /µL → ×10³/µL çevrildi`); }
      else if (birim && !SAYI_BIRIM.test(birim)) uyari = `Raporda birim: ${birim} (beklenen ×10³/µL)`;
    }
    degerler[key] = { sayi, metin, birim, uyari };
  }
  cakisan.forEach(k => notlar.push(`${k}: raporda birden fazla sonuç var; ilk bulunan alındı, kontrol edin`));
  return { degerler, cinsiyet, notlar };
}

// PDF'in her sayfasındaki metin parçalarını y konumuna göre satırlara dizer.
function sayfaSatirlari(items){
  const o = items.filter(it => it.str && it.str.trim())
                 .map(it => ({ s: it.str.trim(), x: it.transform[4], y: it.transform[5] }))
                 .sort((a, b) => (b.y - a.y) || (a.x - b.x));
  const satirlar = []; let cur = null;
  for (const e of o){
    if (cur && Math.abs(cur.y - e.y) <= 3) cur.p.push(e);
    else { cur = { y: e.y, p: [e] }; satirlar.push(cur); }
  }
  return satirlar.map(s => s.p.sort((a, b) => a.x - b.x).map(e => e.s).join(" "));
}

async function raporOku(arrayBuffer){
  if (typeof pdfjsLib === "undefined") throw new Error("PDF okuyucu yüklenemedi.");
  let pdf;
  try { pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise; }
  catch (e) { throw new Error("PDF açılamadı (bozuk veya şifreli olabilir)."); }
  const satirlar = [];
  for (let i = 1; i <= pdf.numPages && i <= 20; i++){
    const pg = await pdf.getPage(i);
    const tc = await pg.getTextContent();
    satirlar.push(...sayfaSatirlari(tc.items));
  }
  if (satirlar.join("").length < 20)
    throw new Error("PDF içinde okunabilir metin bulunamadı (taranmış veya fotoğraf olabilir). Değerleri elle girin.");
  return raporMetniCoz(satirlar);
}

if (typeof module !== "undefined") module.exports = { raporMetniCoz, sayfaSatirlari, adiCoz };
