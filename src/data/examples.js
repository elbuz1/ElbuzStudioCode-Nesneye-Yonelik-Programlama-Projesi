// TurkDil - Örnek Programlar

export const examples = [
  {
    id: 1,
    title: 'Merhaba Dünya',
    category: 'Temel',
    description: 'En basit TurkDil programı.',
    code: `// Merhaba Dünya - TurkDil
yazdirma "Merhaba, Dünya!";
yazdirma "TurkDil ile programlama başlıyor...";`,
  },
  {
    id: 2,
    title: 'Değişken ve İşlemler',
    category: 'Temel',
    description: 'Değişken tanımlama, atama ve matematiksel işlemler.',
    code: `// Değişken ve Aritmetik İşlemler
tamsayi x = 10;
tamsayi y = 3;

tamsayi toplam = x + y;
tamsayi fark = x - y;
tamsayi carpim = x * y;
tamsayi bolum = x / y;
tamsayi kalan = x % y;

yazdirma "Toplam: ";
yazdirma toplam;
yazdirma "Fark: ";
yazdirma fark;
yazdirma "Çarpım: ";
yazdirma carpim;
yazdirma "Bölüm: ";
yazdirma bolum;
yazdirma "Kalan: ";
yazdirma kalan;`,
  },
  {
    id: 3,
    title: 'Koşul ifadesi (eger/degilse)',
    category: 'Koşul',
    description: 'eger ve degilse anahtar kelimeleriyle koşullu dallanma.',
    code: `// eger / degilse örneği
tamsayi yas = 20;

eger (yas >= 18) {
  yazdirma "Yetişkinsiniz!";
} degilse {
  yazdirma "Henüz yetişkin değilsiniz.";
}

tamsayi not = 75;

eger (not >= 90) {
  yazdirma "Pekiyi (AA)";
} degilse {
  eger (not >= 70) {
    yazdirma "İyi (BB)";
  } degilse {
    eger (not >= 50) {
      yazdirma "Orta (CC)";
    } degilse {
      yazdirma "Başarısız (FF)";
    }
  }
}`,
  },
  {
    id: 4,
    title: 'for Döngüsü (kurallıdöngü)',
    category: 'Döngü',
    description: 'kurallıdöngü ile 1\'den 5\'e kadar sayma.',
    code: `// kurallıdöngü örneği
// Not: for döngüsünde ; yerine , kullanılır!
kurallıdöngü (tamsayi i = 1, i <= 5, i += 1) {
  yazdirma i;
}

yazdirma "--- Faktöriyel hesabı ---";
tamsayi sonuc = 1;
kurallıdöngü (tamsayi j = 1, j <= 5, j += 1) {
  sonuc *= j;
}
yazdirma "5! = ";
yazdirma sonuc;`,
  },
  {
    id: 5,
    title: 'while Döngüsü (koşulludöngü)',
    category: 'Döngü',
    description: 'koşulludöngü ile geri sayım.',
    code: `// koşulludöngü örneği
tamsayi sayac = 5;

koşulludöngü (sayac > 0) {
  yazdirma sayac;
  sayac -= 1;
}
yazdirma "Geri sayım tamamlandı!";`,
  },
  {
    id: 6,
    title: 'do-while (enazbirkez)',
    category: 'Döngü',
    description: 'enazbirkez döngüsü en az bir kez çalışır.',
    code: `// enazbirkez örneği
tamsayi n = 0;

enazbirkez {
  yazdirma "Bu satır en az bir kez çalışır.";
  yazdirma n;
  n += 1;
} koşulludöngü (n < 3);`,
  },
  {
    id: 7,
    title: 'Diziler (dizi)',
    category: 'Dizi',
    description: 'Dizi tanımlama, elemanlarına erişim ve değiştirme.',
    code: `// Dizi kullanımı
dizi notlar = [85, 92, 78, 95, 60];

yazdirma "İlk not: ";
yazdirma notlar[0];

yazdirma "Son not: ";
yazdirma notlar[4];

// Eleman değiştir
notlar[2] = 88;
yazdirma "Değiştirilen not: ";
yazdirma notlar[2];

// Tüm diziyi yazdır
yazdirma notlar;`,
  },
  {
    id: 8,
    title: 'foreach (atlayarakokuma)',
    category: 'Dizi',
    description: 'atlayarakokuma ile dizi üzerinde döngü.',
    code: `// atlayarakokuma örneği
dizi meyveler = ["elma", "armut", "muz", "kiraz"];

yazdirma "Meyveler:";
atlayarakokuma meyve icin meyveler {
  yazdirma meyve;
}

// Sayısal toplam
dizi sayilar = [10, 20, 30, 40, 50];
tamsayi toplam = 0;
atlayarakokuma sayi icin sayilar {
  toplam += sayi;
}
yazdirma "Toplam: ";
yazdirma toplam;`,
  },
  {
    id: 9,
    title: 'Float (küsüratlısayi)',
    category: 'Temel',
    description: 'Ondalıklı sayı işlemleri.',
    code: `// küsüratlısayi örneği
küsüratlısayi pi = 3.14;
küsüratlısayi yariçap = 5.0;
küsüratlısayi alan = pi * yariçap * yariçap;

yazdirma "Daire Alanı: ";
yazdirma alan;

küsüratlısayi fiyat = 199.99;
küsüratlısayi kdv = 0.18;
küsüratlısayi toplamFiyat = fiyat + (fiyat * kdv);

yazdirma "KDV'li Fiyat: ";
yazdirma toplamFiyat;`,
  },
  {
    id: 10,
    title: 'Boolean (ikili)',
    category: 'Temel',
    description: 'Mantıksal değişkenler ve koşullar.',
    code: `// ikili (bool) örneği
ikili ogrenciMi = doğru;
ikili mezunMu = yanlış;

eger (ogrenciMi == doğru) {
  yazdirma "Öğrenci indirimi uygulandı!";
}

eger (ogrenciMi && !mezunMu) {
  yazdirma "Aktif öğrenci.";
}

tamsayi a = 10;
tamsayi b = 20;
ikili aKucukMu = a < b;
yazdirma "a, b'den küçük mü?";
yazdirma aKucukMu;`,
  },
];
