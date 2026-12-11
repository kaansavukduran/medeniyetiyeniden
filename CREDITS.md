# Kaynaklar ve lisanslar

Kitapta kullanılan dış varlıklar. Her satır: varlık · kaynak · yazar · lisans · koşul · kullanıldığı yer · kontrol tarihi.
Bu liste yasal güvence değildir; ticari dağıtımdan önce bir uzmana gösterilmelidir.

| Varlık | Kaynak | Yazar | Lisans | Koşul | Kullanıldığı yer | Kontrol |
| --- | --- | --- | --- | --- | --- | --- |
| Source Serif 4 (400, 400 italik, 600, 700; latin ve latin-ext woff2) | https://fontsource.org/fonts/source-serif-4 (npm `@fontsource/source-serif-4` 5.3.2), özgün proje https://github.com/adobe-fonts/source-serif | The Source Serif 4 Project Authors | SIL Open Font License 1.1 | Lisans metni dosyalarla birlikte dağıtılır (`public/fonts/OFL-source-serif-4.txt`). Yazı tipi tek başına satılamaz. Dosyalar değiştirilmeden kullanılır. | Web kitabının bütün gövde metni ve başlıkları (`src/tokens.css`), Tauri ve Android paketleri | 2026-12-11 |
| IBM Plex Sans Condensed (400, 600; latin ve latin-ext woff2) | https://fontsource.org/fonts/ibm-plex-sans-condensed (npm `@fontsource/ibm-plex-sans-condensed` 5.3.1), özgün proje https://github.com/IBM/plex | IBM Corp. | SIL Open Font License 1.1, ayrılmış ad "Plex" | Lisans metni dosyalarla birlikte dağıtılır (`public/fonts/OFL-ibm-plex-sans-condensed.txt`). Dosyalar değiştirilmeden kullanılır; yeniden alt kümeleme veya düzenleme yapılırsa türev yazı tipi "Plex" adını taşıyamaz. Yazı tipi tek başına satılamaz. | Web kitabının etiketleri, düğmeleri, sekmeleri, tabloları (`src/tokens.css`), Tauri ve Android paketleri | 2026-12-11 |
| three.js 0.187.0 | https://github.com/mrdoob/three.js (npm `three`) | three.js authors | MIT | Telif ve izin bildirimi korunur (derlenmiş paketin içinde). | 3B sahneler | 2026-12-11 |
| DejaVu Sans ve DejaVu Serif | https://dejavu-fonts.github.io/ (sistem paketi `fonts-dejavu-core`) | DejaVu fonts team, Bitstream Vera temelli | Bitstream Vera lisansı ve DejaVu değişiklikleri (kamu malı) | Yazı tipi tek başına satılamaz; değiştirilirse "Bitstream" ve "Vera" adları kullanılamaz. | Teknik PDF (`public/el-kitabi.pdf`, `scripts/book.py`) | 2026-12-11 |

Stüdyo logosu (`public/art/fragaria-128.png`) ve teknik kitaptaki karşılaştırma levhaları (`public/art/diagrams/`) projenin kendi varlıklarıdır.

Yazı tiplerinin görünür atfı kitabın son sayfasının sonundaki tek satırdadır ve iki lisans metnine bağlanır.
