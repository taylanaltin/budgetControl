# Kişisel Bütçe Planı — Kurulum

İki kişinin aynı veriye eriştiği, parola korumalı aylık bütçe uygulaması.
Veriler Netlify Blobs'ta tutulur; tarayıcı hafızası yalnızca çevrimdışı önbellektir.

## Dosyalar

```
index.html                     Uygulama
netlify/functions/budget.mjs   Veri API'si (/api/budget)
netlify.toml                   Yayın ayarları
package.json                   Bağımlılık (@netlify/blobs)
```

Önizleme dosyası (`kisisel-butce-onizleme.html`) bu klasöre **konulmamalıdır**.
İçinde sahte bir API vardır ve hiçbir şey kaydetmez.

## Kurulum

### 1. Depoyu oluşturun

```bash
cd kisisel-butce
git init
git add .
git commit -m "Initial budget planner"
git branch -M main
git remote add origin <depo-adresi>
git push -u origin main
```

Depoyu **private** yapın.

### 2. Netlify'a bağlayın

Netlify panelinde `Add new site` → `Import an existing project` → Git sağlayıcınızı
ve depoyu seçin. Build ayarları `netlify.toml` dosyasından okunur:

| Ayar | Değer |
|---|---|
| Build command | (boş) |
| Publish directory | `.` |
| Functions directory | `netlify/functions` |

Sürükle-bırak yöntemi **çalışmaz**; fonksiyonun derlenmesi gerektiği için
Git'ten deploy zorunludur.

### 3. Parolayı tanımlayın

Site ayarları → `Environment variables` → `Add a variable`:

| Anahtar | Değer |
|---|---|
| `BUDGET_PASSWORD` | seçtiğiniz ortak parola |

**Sonra siteyi yeniden deploy edin.** Ortam değişkeni deploy sırasında okunur;
eklemek tek başına yetmez. Atlanırsa giriş ekranı
"Sunucuda parola tanımlı değil" der.

### 4. İlk giriş

1. Adresi açın, isminizi ve ortak parolayı girin.
2. `Ayarlar` sekmesinde **Başlangıç birikimi** tutarını girin. İlk ayın devredeni budur.
3. `Ay` sekmesinde sabit gelir, sabit gider ve tahsis kalemlerini doldurun.

Parola tarayıcıda saklanır, her açılışta sorulmaz. Telefonda tarayıcı menüsünden
**Ana Ekrana Ekle** yapın; uygulama gibi açılır.

Özge aynı adresi açar, **kendi ismini** ve aynı parolayı girer. İsim yalnızca
"son güncelleme kimden" bilgisini göstermek içindir.

## Çalışma kuralları

- Her değişiklik ~0,7 saniye sonra sunucuya yazılır; hızlı düzenlemeler tek istekte birleşir.
- Sekmeye geri dönünce veri tazelenir; diğer kişinin girdiği rakamlar görünür.
- Aynı anda iki kayıt olursa ikincisi reddedilir, güncel veri yüklenir ve uyarı çıkar.
  Hiçbir kayıt sessizce ezilmez.
- Bağlantı yoksa giriş ekranı gelmez; önbellekteki rakamlar görünür, bağlantı
  dönünce senkronize olur.
- Sonraki ay, ayın **25'inden** itibaren açılır. Açılan gelecek ay düzenlenebilir
  ama takvim o aya gelene kadar birikime dahil edilmez. Erken dahil etmek için
  ay sayfasındaki **Şimdiden birikime dahil et** butonu kullanılır.

## Bakım

- **Yedek:** `Ayarlar` → `Yedek al` tüm ayları JSON dosyasına indirir. Ayda bir alın.
  Geri yükleme birleştirir, üzerine yazmaz: eski bir yedek yeni ayları silmez.
- **Parola değiştirme:** Ortam değişkenini güncelleyip yeniden deploy edin.
  Herkes tekrar giriş yapar.
- **Kredi kullanımı:** Ücretsiz planda aylık 300 kredi sert tavandır, fatura çıkmaz.
  Uygulamayı kullanmak neredeyse kredi harcamaz; asıl tüketen deploy başına ~15 kredidir.

## Yerelde test (isteğe bağlı)

```bash
npm install -g netlify-cli
cd kisisel-butce
BUDGET_PASSWORD=deneme netlify dev
```

`localhost:8888` adresinde fonksiyonlar ve Blobs yerelde çalışır, deploy kredisi harcanmaz.
