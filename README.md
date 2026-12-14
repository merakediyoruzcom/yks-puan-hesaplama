# Rehberlik Servisi - YKS (TYT - AYT - YDT) Puan ve Yıllara Göre Sıralama Hesaplama Robotu
> **Genel Kullanıma Açık:** Okul rehberlik servisleri, öğretmenler ve öğrenciler için 5 yıl (2024, 2023, 2022, 2021, 2020) ÖSYM resmi yığınsal verilerine dayalı tahmini başarı sırası hesaplama simülasyonu.

---

## 🌟 Öne Çıkan Özellikler

1. **5 Yıllık Resmi Karşılaştırmalı Sıralama:**
   - **2024 YKS:** Güncel standart sınav dağılımı.
   - **2023 YKS:** Deprem senesi, LTİ (Limit-Türev-İntegral) muafiyetli yığılmalı sınav.
   - **2022 YKS:** Süre uzatımı ve barajsız dönemin kolay sınav simülasyonu.
   - **2021 YKS:** YKS tarihinin en zor matematik sınavı simülasyonu (düşük netle yüksek derece).
   - **2020 YKS:** Pandemi dönemi yığılma tablosu.

2. **Tüm Puan Türleri (Ham & Yerleştirme):**
   - **TYT** (Temel Yeterlilik Testi)
   - **SAY** (Sayısal)
   - **EA** (Eşit Ağırlık)
   - **SÖZ** (Sözel)
   - **DİL** (YDT - Yabancı Dil Testi)

3. **OBP ve Ek Puanlar:**
   - Diploma notu (50.00 - 100.00) ile anlık OBP hesaplama (250 - 500).
   - **Kırık OBP Switch:** Önceki yıl yerleşen adaylar için OBP katsayısının yarıya düşürülmesi (`×0.06`).
   - **Meslek Lisesi Ek Puanı:** Uygun önlisans/lisans bölümleri için ek katsayı (`+0.06`).

4. **Kullanıcı Deneyimi (UX):**
   - **Çift Giriş Modu:** "Doğru / Yanlış Girerek Hesapla" veya "Doğrudan Net Girerek Hesapla".
   - **Hazır Şablonlar (Presets):** Tıp, Hukuk, Mühendislik, Sözel Derece ve Dil hedeflerini tek tıkla yükleme.
   - **Rehberlik Danışmanı Değerlendirmesi:** ÖSYM baraj kontrolleri (Tıp 50 bin, Diş 80 bin, Eczacılık 100 bin, Hukuk 125 bin, Mühendislik 300 bin) ve tercih tavsiyesi.
   - **Yazdır / PDF:** Sonuç belgesi formatında temiz A4 çıktısı alma.
   - **Sonucu Kopyala:** WhatsApp ve sosyal medyada paylaşılabilir şık özet metni panoya kopyalama.

---

## 🚀 Yayınlama Rehberi

Bu proje tamamen saf ve modern web teknolojileri (HTML5, Vanilla CSS3, Vanilla ES6 JavaScript) ile geliştirilmiştir. Hiçbir framework, node_modules veya derleme (build) bağımlılığı **yoktur**. İndirdiğiniz gibi hemen yayına alabilirsiniz.

### Yöntem 1: GitHub Pages veya Statik Hosting (Önerilen)
1. Bu depoyu kendi hesabınıza fork'layın veya dosyaları (`index.html`, `style.css`, `app.js`) indirin.
2. GitHub Pages, Netlify, Vercel veya herhangi bir cPanel / FTP hosting hesabınıza yükleyin.
3. Doğrudan tarayıcı üzerinden veya kendi alan adınızdan kullanın.

---

### Yöntem 2: Web Sitenize iFrame ile Gömme
Web sitenizde herhangi bir yeni sayfa açıp (Örn: *YKS Puan ve Sıralama Hesaplama*) **Özel HTML (Custom HTML)** bloğu ekleyerek şu kodu yapıştırabilirsiniz:

```html
<iframe 
  src="https://SIZIN-SITENIZ.com/yks-hesaplama/" 
  width="100%" 
  height="1250" 
  style="border: none; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); overflow: hidden;"
  title="Rehberlik Servisi YKS Puan ve Sıralama Hesaplama">
</iframe>
```

---

### Yöntem 3: Yerel Kullanım
Dosyaları bilgisayarınıza indirin ve `index.html` dosyasına çift tıklayarak internet bağlantısı olmadan bile tarayıcınızda çalıştırın.

---

## 📁 Dosya Yapısı

```
rehberlik-servisi-yks-hesaplama/
│
├── index.html        # Ana kullanıcı arayüzü, sekmeler, formlar ve sonuç kartları
├── style.css         # Kurumsal Rehberlik Servisi teması, responsive ve print stilleri
├── app.js            # ÖSYM katsayıları, yığınsal dağılım interpolasyonu ve hesaplama motoru
└── README.md         # Yayınlama ve kurulum kılavuzu
```

## 📊 Hesaplama Motoru ve Formüller

- **Net:** `Doğru - (Yanlış / 4)`
- **Ham Puan Tabanı:** 100.00
- **TYT Katkısı:** Tüm lisans puan türlerinde (SAY, EA, SÖZ, DİL) %40 ağırlık.
- **AYT Katkısı:** İlgili alan testlerinde %60 ağırlık.
- **Yerleştirme Puanı:** `Ham Puan + (Diploma Notu × 5 × 0.12)` (Kırık OBP durumunda 0.06).
- **Sıralama Algoritması:** ÖSYM'nin ilgili yıllarda yayımladığı resmi puan yığınsal dağılım aralıkları üzerinde logaritmik spline interpolasyonu ile kesintisiz ve hassas başarı sırası üretir.
