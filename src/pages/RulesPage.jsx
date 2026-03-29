import React from 'react';

const keywordData = [
  { kw: 'tamsayi', eq: 'int', desc: 'Tam sayı değişkeni' },
  { kw: 'tutucu', eq: 'string', desc: 'Metin (yazı) değişkeni' },
  { kw: 'karakter', eq: 'char', desc: 'Tek karakter değişkeni' },
  { kw: 'ikili', eq: 'bool', desc: 'doğru/yanlış mantıksal değer' },
  { kw: 'küsüratlısayi', eq: 'float', desc: 'Ondalıklı sayı değişkeni' },
  { kw: 'dizi', eq: 'array', desc: 'Dizi (liste) değişkeni' },
  { kw: 'eger', eq: 'if', desc: 'Koşul başlangıcı' },
  { kw: 'degilse', eq: 'else', desc: 'Koşul alternatifi' },
  { kw: 'koşulludöngü', eq: 'while', desc: 'Koşullu döngü' },
  { kw: 'kurallıdöngü', eq: 'for', desc: 'Sayaçlı döngü' },
  { kw: 'enazbirkez', eq: 'do-while', desc: 'En az bir kez çalışan döngü' },
  { kw: 'atlayarakokuma', eq: 'foreach', desc: 'Dizi üzerinde döngü' },
  { kw: 'yazdirma', eq: 'print', desc: 'Ekrana yazı yazdır' },
  { kw: 'alma', eq: 'scanf/input', desc: 'Kullanıcıdan girdi al' },
  { kw: 'doğru', eq: 'true', desc: 'Mantıksal doğru değeri' },
  { kw: 'yanlış', eq: 'false', desc: 'Mantıksal yanlış değeri' },
];

const rules = [
  { icon: '⚡', title: 'Noktalı Virgül Zorunlu', desc: 'Her ifadenin sonuna ; (noktalı virgül) eklenmelidir. Eksik olursa hata verir.', code: 'tamsayi x = 5;\nyazdirma x;' },
  { icon: '🔤', title: 'Atama ve Sorgulama', desc: '"=" atama operatörü, "==" ise eşitlik sorgulama operatörüdür. Karıştırmayın.', code: 'tamsayi a = 10;\neger (a == 10) { yazdirma "On!"; }' },
  { icon: '🔢', title: 'Bileşik Operatörler', desc: '+=, -=, *=, /= kısaltma operatörleri desteklenir.', code: 'tamsayi n = 5;\nn += 3;  // n artık 8\nn -= 2;  // n artık 6' },
  { icon: '📦', title: 'Parantez Dengesi', desc: '"(" açıldıysa ")" ile kapatılmalı; "{" açıldıysa "}" ile kapatılmalıdır.', code: 'eger (x > 0) {\n  yazdirma "Pozitif";\n}' },
  { icon: '🖨️', title: 'yazdirma Kullanımı', desc: 'Parantez olmadan da kullanılabilir; metin tırnak içinde, değişken direkt yazılır.', code: 'yazdirma "Merhaba Dünya";\nyazdirma x;' },
  { icon: '📥', title: 'alma (Girdi)', desc: 'Değişkeni önceden tanımlamanız gerekmektedir. alma komutu değeri alır.', code: 'tamsayi yas;\nalma yas;\nyadırma yas;' },
  { icon: '🔁', title: 'kurallıdöngü (for) Sözdizimi', desc: 'for döngüsünde "; " yerine "," kullanılır. Başlangıç, koşul ve güncelleme virgülle ayrılır.', code: 'kurallıdöngü (tamsayi i = 0, i < 5, i += 1) {\n  yazdirma i;\n}' },
  { icon: '🔄', title: 'koşulludöngü (while)', desc: 'koşul doğru olduğu sürece döngü çalışır.', code: 'tamsayi n = 3;\nkoşulludöngü (n > 0) {\n  yazdirma n;\n  n -= 1;\n}' },
  { icon: '▶️', title: 'enazbirkez (do-while)', desc: 'Döngü en az bir kez çalışır. koşulludöngü ile biter ve sonunda ; gerekir.', code: 'enazbirkez {\n  yazdirma "Çalışıyor";\n} koşulludöngü (yanlış);' },
  { icon: '📋', title: 'Dizi Tanımlama', desc: 'dizi anahtar kelimesi ile tanımlanır. Elemanlara [indeks] ile erişilir.', code: 'dizi renkler = ["kırmızı", "mavi"];\nyazdirma renkler[0];' },
  { icon: '🔀', title: 'atlayarakokuma (foreach)', desc: '"atlayarakokuma eleman icin dizi" sözdizimi ile dizi elemanları gezilir.', code: 'atlayarakokuma x icin sayilar {\n  yazdirma x;\n}' },
  { icon: '💬', title: 'Yorumlar', desc: 'Tek satır // ile başlar. Çok satır /* ... */ arasına yazılır.', code: '// Bu tek satır yorumdur\n/* Bu çok\n   satır yorum */\ntamsayi x = 5;' },
];

const operatorData = [
  { op: '+', desc: 'Toplama / Metin birleştirme' },
  { op: '-', desc: 'Çıkarma' },
  { op: '*', desc: 'Çarpma' },
  { op: '/', desc: 'Bölme' },
  { op: '%', desc: 'Mod (kalan)' },
  { op: '=', desc: 'Atama' },
  { op: '==', desc: 'Eşitlik sorgulama' },
  { op: '!=', desc: 'Eşit değil' },
  { op: '<, >, <=, >=', desc: 'Karşılaştırma operatörleri' },
  { op: '+=, -=, *=, /=', desc: 'Bileşik atama operatörleri' },
  { op: '&&', desc: 'Mantıksal VE' },
  { op: '||', desc: 'Mantıksal VEYA' },
  { op: '!', desc: 'Mantıksal DEĞİL' },
];

export default function RulesPage() {
  return (
    <div className="rules-page fade-in">
      <div className="page-hero">
        <h1>Dil Kuralları</h1>
        <p>TurkDil'in tüm sözdizimi kuralları, anahtar kelimeleri ve operatörleri.</p>
      </div>

      {/* Keywords */}
      <section className="rules-section">
        <div className="section-title">📚 Anahtar Kelimeler</div>
        <div className="keyword-grid">
          {keywordData.map(item => (
            <div className="keyword-card" key={item.kw}>
              <span className="keyword-tag">{item.kw}</span>
              <div className="keyword-info">
                <span className="keyword-equivalent">{item.eq}</span>
                <span className="keyword-desc">{item.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Operators */}
      <section className="rules-section">
        <div className="section-title">⚙️ Operatörler</div>
        <div className="keyword-grid">
          {operatorData.map(item => (
            <div className="keyword-card" key={item.op}>
              <span className="keyword-tag" style={{ fontFamily: 'var(--font-code)', background: 'var(--accent-purple-dim)', color: 'var(--accent-purple-light)', borderColor: 'var(--accent-purple)' }}>{item.op}</span>
              <div className="keyword-info">
                <span className="keyword-desc" style={{ color: 'var(--text-secondary)' }}>{item.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rules */}
      <section className="rules-section">
        <div className="section-title">📖 Sözdizimi Kuralları</div>
        <div className="rule-list">
          {rules.map(r => (
            <div className="rule-item" key={r.title}>
              <span className="rule-icon">{r.icon}</span>
              <div className="rule-content">
                <h4>{r.title}</h4>
                <p>{r.desc}</p>
                <div className="code-snippet">{r.code}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Type table */}
      <section className="rules-section">
        <div className="section-title">🏷️ Veri Tipleri ve Varsayılan Değerler</div>
        <div className="rule-list">
          {[
            { type: 'tamsayi', default: '0', example: 'tamsayi sayi = 42;', desc: 'Tam sayı. Ondalık nokta içermez.' },
            { type: 'küsüratlısayi', default: '0.0', example: 'küsüratlısayi pi = 3.14;', desc: 'Ondalıklı sayı. Nokta ile ayrılır.' },
            { type: 'tutucu', default: '""', example: 'tutucu isim = "Ali";', desc: 'Metin. Çift tırnak içinde yazılır.' },
            { type: 'karakter', default: "'\\0'", example: "karakter harf = 'A';", desc: 'Tek karakter. Tek tırnak içinde.' },
            { type: 'ikili', default: 'yanlış', example: 'ikili aktif = doğru;', desc: 'Mantıksal tip. doğru veya yanlış.' },
            { type: 'dizi', default: '[]', example: 'dizi liste = [1, 2, 3];', desc: 'Sıralı eleman listesi.' },
          ].map(t => (
            <div className="rule-item" key={t.type}>
              <div className="rule-content" style={{ width: '100%' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 6 }}>
                  <span className="keyword-tag" style={{ minWidth: 'auto' }}>{t.type}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{t.desc}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--text-muted)' }}>varsayılan: <code style={{ fontFamily: 'var(--font-code)', color: 'var(--accent-cyan)' }}>{t.default}</code></span>
                </div>
                <div className="code-snippet">{t.example}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
