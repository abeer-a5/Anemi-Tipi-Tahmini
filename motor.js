// motor.js — Random Forest çıkarım motoru (bağımlılık yok, internetsiz çalışır)
// model.json içindeki ağaçları dolaşıp sınıf olasılıklarını hesaplar.

/**
 * @param {Object} model  model.json içeriği ({meta, trees})
 * @param {Array<number|null>} girdi  meta.features sırasıyla değerler (boş = null/NaN)
 * @returns {{olasiliklar:number[], sinifIndex:number, sinif:string, guven:number, guvenilir:boolean}}
 */
function tahminEt(model, girdi) {
  const meta = model.meta;
  const n = meta.features.length;

  // 1) Eksik değerleri medyan ile doldur
  const x = new Float32Array(n);                  // Float32Array: değerler float32'ye yuvarlanır (scikit-learn gibi)
  for (let i = 0; i < n; i++) {
    let v = girdi[i];
    if (v === null || v === undefined || Number.isNaN(v)) v = meta.imputer_median[i];
    x[i] = v;
  }

  // 2) Her ağaçta yaprağa in, olasılıkları topla
  const toplam = new Float64Array(meta.classes.length);
  for (const agac of model.trees) {
    let d = 0;
    while (agac.l[d] !== -1) {                    // -1 = yaprak
      d = (x[agac.f[d]] <= agac.t[d]) ? agac.l[d] : agac.r[d];
    }
    const v = agac.v[d];
    for (let k = 0; k < toplam.length; k++) toplam[k] += v[k];
  }

  // 3) Ortalama = sonuç
  const olasiliklar = Array.from(toplam, s => s / model.trees.length);
  let en = 0;
  for (let k = 1; k < olasiliklar.length; k++) if (olasiliklar[k] > olasiliklar[en]) en = k;

  return {
    olasiliklar,
    sinifIndex: en,
    sinif: meta.classes[en],
    guven: olasiliklar[en],
    guvenilir: olasiliklar[en] >= meta.reliable_threshold,
  };
}

if (typeof module !== "undefined") module.exports = { tahminEt };   // Node testi için
