# TicketTrack™
> İzlediğin her film yırtılan bir bilet olur ve koleksiyonunda birikir.

Erdo ekosisteminin **Track serisinden** dördüncü uygulama ([SportTrack®](https://github.com/erdoganfurkan10-maker/SportTrack), [FoodTrack®](https://github.com/erdoganfurkan10-maker/FoodTrack), [JarTrack®](https://github.com/erdoganfurkan10-maker/JarTrack)). [Erdo UI](https://github.com/erdoganfurkan10-maker/erdo-ui) kitiyle yapıldı.

**Aç:** https://erdoganfurkan10-maker.github.io/TicketTrack/
iPhone'da Safari → Paylaş → **Ana Ekrana Ekle** ile kurulur.

<p>
<img src="docs/biletler.png" width="240" alt="İzlenen filmler: üçlü sıralar halinde yırtılmış biletler">
<img src="docs/bilet.png" width="240" alt="Stalker bileti ve kopan parçası">
<img src="docs/arsiv.png" width="240" alt="Arşivde açılmış bilimkurgu destesi">
</p>

## Problem
Kült filmleri tanımak istiyorum ama film takip uygulamaları puan, yorum ve sosyal akışla dolu. Bana gereken, neyi izlediğimi sakince biriktiren ve sırada ne olduğunu gösteren sade bir yerdi: Apple Wallet kadar basit.

## Yaklaşım
Her film bir **sinema bileti**. "İzledim" deyince bilet sesle yırtılır, kopan parçanın üzerine tarih damgalanır ve ikisi birlikte koleksiyona girer.

- **Biletler**: ana sayfa. İzlenen film sayısı ve bir satırda üç bilet, altlarında kopan parçalarıyla.
- **Arşiv**: 1083 film, konulara ayrılmış tek bir deste. Konuya dokununca başlık yukarı çıkar, rengi aşağı açılır, filmler desteden yayılır; bitince sıradaki konu devam eder.
- **Basılı tut**: bilet desteden çekilir, resmi görünür; bırakınca geri girer.
- **Biletin arkası**: izlenen gün, tek cümlelik not ve "iz bıraktı" işareti. Yıldız ve puan yok.
- **Arama, filtre, rastgele seçim, sıra** arşivin üstünde, tek satırda.
- **Yedek**: kayıtlar kopyalanır ya da dosyaya kaydedilir, başka cihazda geri yüklenir.

## Tasarım
- Düz renk, kalın kontur ve iki renk baskı hissi: simgenin arkasında kaymış koyu gölge.
- 14 konunun her birinin kendi arka deseni var (bilimkurguda halkalı gezegen, western'de batan güneş).
- Kâğıt ve gren dokuları Track serisinin ortak gürültü görsellerinden. Arşivde 10 doku, her filmde farklı çevrilir; gradyan yok.
- Yırtık kenarda kâğıdın beyaz lifi görünür, her kopan parça kendine özgü açıyla durur.

## AI ile nasıl çalıştım
Fikir ve kararlar benim: bilet metaforunun seçimi, dikey bilet, Wallet sadeliği, ana sayfada yalnızca sayı ve biletler, kopan parçanın kaybolmaması, konuların aynı sayfada aşağı açılması, orijinal ad ve parantez içinde Türkçesi, dokuların çeşitlenmesi, isim ve renk. Claude seçenek çizdi, film listelerini birleştirdi, kodu yazdı ve telefon boyutunda ekran görüntüleriyle test etti. Beğenmediğim denemeler (kontur halinde bekleyen biletler, Wallet gibi üst üste binen koleksiyon, ayrı konu sayfaları) değişti.

## Teknolojiler
Saf HTML, CSS ve JavaScript. Kütüphane yok, derleme adımı yok.
- Biletler: SVG, gölge ve doku katmanları CSS
- Yırtılma sesi: Web Audio API ile üretilir, ses dosyası yok
- PWA: manifest + service worker, internetsiz açılır
- Veri: yalnızca cihazda (`localStorage`); film arşivi `films.json`

## Film arşivi
Kült film listeleri, MUBI Top 1000 ve IMDb Top 1000 listelerinden seçildi; en az iki listede geçenlerin hepsi var. Kaynaklar ve bilinen eksikler: [KAYNAKLAR.md](KAYNAKLAR.md).

## Öğrendiklerim
- Bir metafor (bilet) seçince geri kalan kararlar kolaylaşıyor: yırtmak kaydetmek, koçan tarih, damga kült demek.
- Eksiltmek eklemekten zor: her turda bir ekran ya da düğme çıktı.
- Farklı listeleri birleştirirken en çok iş film adlarında: aynı filmin üç dilde üç adı var.

## Yeni sürüm yayınlarken
`sw.js` içindeki `CACHE` sonundaki sayıyı artır (`v1` → `v2`); uygulama "Yeni sürüm hazır" der.

## Sonraki adımlar
- Simgeleri kendi çizimlerimle değiştirmek
- "Neden kült?" metinlerini ilk 100 filmden bütün kült filmlere genişletmek
