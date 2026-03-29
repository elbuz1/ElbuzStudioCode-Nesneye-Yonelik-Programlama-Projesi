// TurkDil - Anahtar Kelime Tablosu
export const KEYWORDS = {
  // Veri Tipleri
  tamsayi: 'TYPE_INT',
  tutucu: 'TYPE_STRING',
  karakter: 'TYPE_CHAR',
  ikili: 'TYPE_BOOL',
  'küsüratlısayi': 'TYPE_FLOAT',
  dizi: 'TYPE_ARRAY',

  // Kontrol Akışı
  eger: 'IF',
  degilse: 'ELSE',

  // Döngüler
  'koşulludöngü': 'WHILE',
  'kurallıdöngü': 'FOR',
  enazbirkez: 'DOWHILE',
  atlayarakokuma: 'FOREACH',

  // I/O
  yazdirma: 'PRINT',
  alma: 'INPUT',

  // Boolean Sabitleri
  dogru: 'BOOL_TRUE',
  'doğru': 'BOOL_TRUE',
  yanlis: 'BOOL_FALSE',
  yanlış: 'BOOL_FALSE',

  // İçinde Sabit
  icin: 'IN', // foreach x icin dizi
};

export const TYPE_KEYWORDS = new Set([
  'TYPE_INT', 'TYPE_STRING', 'TYPE_CHAR', 'TYPE_BOOL', 'TYPE_FLOAT', 'TYPE_ARRAY'
]);

export const OPERATORS = new Set([
  '+', '-', '*', '/', '%',
  '=', '==', '!=', '<', '>', '<=', '>=',
  '+=', '-=', '*=', '/=',
  '&&', '||', '!'
]);

export const PUNCTUATION = new Set([';', ',', '(', ')', '{', '}', '[', ']', '.']);

export const TOKEN_TYPES = {
  KEYWORD: 'KEYWORD',
  IDENTIFIER: 'IDENTIFIER',
  NUMBER_INT: 'NUMBER_INT',
  NUMBER_FLOAT: 'NUMBER_FLOAT',
  STRING: 'STRING',
  CHAR: 'CHAR',
  BOOL: 'BOOL',
  OPERATOR: 'OPERATOR',
  PUNCTUATION: 'PUNCTUATION',
  EOF: 'EOF',
  UNKNOWN: 'UNKNOWN',
};
