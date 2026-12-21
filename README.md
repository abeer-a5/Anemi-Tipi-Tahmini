# Anemi Tipi Tahmini

Makine öğrenmesi ile CBC (tam kan sayımı) değerlerinden anemi tipi tahmini ve çevrimdışı Android uygulaması.

## 1. Projenin Amacı

Bu projenin amacı, tam kan sayımı değerlerini kullanarak makine öğrenmesi yöntemleriyle anemi tipini tahmin eden bir sistem geliştirmektir.

Model, 17 CBC parametresi ve cinsiyet bilgisi olmak üzere toplam 18 giriş özelliği kullanmaktadır.

Tahmin sonuçları üç sınıfta değerlendirilmektedir:

- Sağlıklı
- Demir eksikliği
- Diğer anemi

## 2. Kullanılan Teknolojiler

- Python
- Google Colab ve Jupyter Notebook
- Pandas ve NumPy
- Scikit-learn
- Matplotlib
- HTML, CSS ve JavaScript
- JSON ve Joblib
- Mozilla PDF.js

## 3. Makine Öğrenmesi Aşamaları

| Dosya | Açıklama |
|---|---|
| `adim1_veri_hazirlama.ipynb` | Veri temizleme, sınıflandırma ve eğitim-test ayrımı |
| `adim2_eda.ipynb` | Keşifsel veri analizi ve görselleştirme |
| `adim3_model_egitimi.ipynb` | Model eğitimi, karşılaştırma ve hiperparametre optimizasyonu |
| `adim4_test_degerlendirme.ipynb` | Test verileri üzerinde performans değerlendirmesi |
| `adim5_model_aktarma.ipynb` | Eğitilen modelin uygulamaya aktarılması |
| `adim6_rapor_ek_analizler.ipynb` | Ek performans ve hata analizleri |
| `adim7_dogrulama_deneyleri.ipynb` | Model doğrulama ve karşılaştırma deneyleri |

## 4. Model ve Değerlendirme

Proje kapsamında Dummy Classifier, Logistic Regression ve Random Forest modelleri karşılaştırılmıştır.

Nihai model olarak Random Forest kullanılmıştır. Model değerlendirmesinde çapraz doğrulama, Macro F1, doğruluk, precision, recall ve karmaşıklık matrisi gibi yöntemlerden yararlanılmıştır.

Tahmin olasılığı için 0,60 eşik değeri kullanılmaktadır. Bu eşik klinik güvenilirlik garantisi değildir.

## 5. Uygulamanın Özellikleri

- CBC değerlerinin manuel olarak girilmesi
- Metin içeren PDF laboratuvar raporlarından CBC değerlerinin okunması
- Tahmin işleminin cihaz üzerinde gerçekleştirilmesi
- İnternet bağlantısı olmadan modelin çalıştırılması
- Sınıf olasılıklarının görüntülenmesi
- Düşük tahmin olasılığı durumunda uyarı verilmesi

## 6. Uygulama Dosyaları

| Dosya | Görevi |
|---|---|
| `index.html` | Kullanıcı arayüzü |
| `motor.js` | Random Forest tahmin motoru |
| `rapor.js` | PDF raporlarından CBC değerlerinin çıkarılması |
| `model.js` | Uygulamada kullanılan model |
| `model.json` | Modelin JSON formatındaki gösterimi |
| `model.joblib` | Python ortamında kaydedilen eğitilmiş model |
| `model_bilgi.json` | Model ve sınıf bilgileri |
| `pdf.lib.js` | PDF okuma kütüphanesi |
| `pdf.worker.js` | PDF işleme bileşeni |
| `donustur.html` | JSON modelini JavaScript formatına dönüştürme aracı |

## 7. Deney Sonuçları

- `cv_sonuclari.csv`: Çapraz doğrulama sonuçları.
- `sonuclar.zip`: Model değerlendirme çıktıları.
- `rapor_ek_sonuclar.zip`: Ek analiz ve deney çıktıları.

## 8. Uygulamanın Çalıştırılması

1. GitHub üzerinden Code > Download ZIP seçeneği ile proje dosyaları indirilir.
2. ZIP dosyası açılır.
3. Uygulama dosyalarının aynı klasörde bulunduğundan emin olunur.
4. `index.html` dosyası tarayıcıda açılır.
5. CBC değerleri manuel olarak girilir veya metin içeren bir PDF raporu yüklenir.
6. Değerler kontrol edildikten sonra Analiz Et düğmesine basılır.

Makine öğrenmesi aşamaları Google Colab ortamında ilgili veri seti kullanılarak sırasıyla çalıştırılabilir.

## 9. Veri Seti ve Kaynaklar

Kılıçarslan, Çelik ve Şahin (2022). Anemia Dataset. Mendeley Data, V1.

- DOI: 10.17632/dt89jydgnv.1
- Veri seti lisansı: CC BY 4.0
- Veri seti: https://doi.org/10.17632/dt89jydgnv.1

PDF okuma işlemlerinde Apache 2.0 lisanslı Mozilla PDF.js kütüphanesi kullanılmıştır.

## 10. Projenin Sınırlılıkları

Bu proje akademik ve eğitim amaçlı geliştirilmiştir. Tıbbi tanı koymak amacıyla kullanılmamalıdır. Model sonuçları klinik değerlendirme ve uzman hekim görüşünün yerine geçmez.

Taranmış veya görüntü biçimindeki PDF raporları otomatik olarak okunamayabilir.
