// TurkDil - Lexer (Tokenizer)
import { KEYWORDS, OPERATORS, PUNCTUATION, TOKEN_TYPES } from './keywords.js';

export class LexerError extends Error {
  constructor(message, line, col) {
    super(`[Satır ${line}, Sütun ${col}] Lexer Hatası: ${message}`);
    this.line = line;
    this.col = col;
  }
}

export class Lexer {
  constructor(source) {
    this.source = source;
    this.pos = 0;
    this.line = 1;
    this.col = 1;
    this.tokens = [];
  }

  current() { return this.source[this.pos]; }
  peek(offset = 1) { return this.source[this.pos + offset]; }

  advance() {
    const ch = this.source[this.pos++];
    if (ch === '\n') { this.line++; this.col = 1; }
    else { this.col++; }
    return ch;
  }

  skipWhitespaceAndComments() {
    while (this.pos < this.source.length) {
      const ch = this.current();
      if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
        this.advance();
      } else if (ch === '/' && this.peek() === '/') {
        // Tek satır yorum
        while (this.pos < this.source.length && this.current() !== '\n') {
          this.advance();
        }
      } else if (ch === '/' && this.peek() === '*') {
        // Çok satır yorum
        this.advance(); this.advance();
        while (this.pos < this.source.length) {
          if (this.current() === '*' && this.peek() === '/') {
            this.advance(); this.advance(); break;
          }
          this.advance();
        }
      } else {
        break;
      }
    }
  }

  readString() {
    const startLine = this.line, startCol = this.col;
    this.advance(); // opening "
    let str = '';
    while (this.pos < this.source.length && this.current() !== '"') {
      if (this.current() === '\\') {
        this.advance();
        const esc = this.advance();
        if (esc === 'n') str += '\n';
        else if (esc === 't') str += '\t';
        else if (esc === '"') str += '"';
        else if (esc === '\\') str += '\\';
        else str += esc;
      } else {
        str += this.advance();
      }
    }
    if (this.pos >= this.source.length) {
      throw new LexerError('Kapatılmamış tırnak işareti', startLine, startCol);
    }
    this.advance(); // closing "
    return { type: TOKEN_TYPES.STRING, value: str, line: startLine, col: startCol };
  }

  readChar() {
    const startLine = this.line, startCol = this.col;
    this.advance(); // opening '
    let ch = '';
    if (this.current() === '\\') {
      this.advance();
      ch = this.advance();
    } else {
      ch = this.advance();
    }
    if (this.current() !== "'") {
      throw new LexerError("Karakter değişmezi kapatılmadı (')", startLine, startCol);
    }
    this.advance(); // closing '
    return { type: TOKEN_TYPES.CHAR, value: ch, line: startLine, col: startCol };
  }

  readNumber() {
    const startLine = this.line, startCol = this.col;
    let num = '';
    let isFloat = false;
    while (this.pos < this.source.length && /\d/.test(this.current())) {
      num += this.advance();
    }
    if (this.pos < this.source.length && this.current() === '.' && /\d/.test(this.peek())) {
      isFloat = true;
      num += this.advance(); // .
      while (this.pos < this.source.length && /\d/.test(this.current())) {
        num += this.advance();
      }
    }
    return {
      type: isFloat ? TOKEN_TYPES.NUMBER_FLOAT : TOKEN_TYPES.NUMBER_INT,
      value: isFloat ? parseFloat(num) : parseInt(num, 10),
      line: startLine,
      col: startCol,
    };
  }

  readIdentifierOrKeyword() {
    const startLine = this.line, startCol = this.col;
    let word = '';
    while (this.pos < this.source.length && /[\wğüşöçıİĞÜŞÖÇ]/.test(this.current())) {
      word += this.advance();
    }
    const kwType = KEYWORDS[word];
    if (kwType) {
      const isBool = kwType === 'BOOL_TRUE' || kwType === 'BOOL_FALSE';
      return {
        type: isBool ? TOKEN_TYPES.BOOL : TOKEN_TYPES.KEYWORD,
        value: isBool ? (kwType === 'BOOL_TRUE') : kwType,
        raw: word,
        line: startLine,
        col: startCol,
      };
    }
    return { type: TOKEN_TYPES.IDENTIFIER, value: word, line: startLine, col: startCol };
  }

  readOperator() {
    const startLine = this.line, startCol = this.col;
    let op = this.advance();
    // Check two-char operators
    const two = op + this.current();
    if (OPERATORS.has(two)) {
      op = two;
      this.advance();
    }
    if (!OPERATORS.has(op)) {
      throw new LexerError(`Bilinmeyen operatör: '${op}'`, startLine, startCol);
    }
    return { type: TOKEN_TYPES.OPERATOR, value: op, line: startLine, col: startCol };
  }

  tokenize() {
    while (this.pos < this.source.length) {
      this.skipWhitespaceAndComments();
      if (this.pos >= this.source.length) break;

      const ch = this.current();
      const line = this.line, col = this.col;

      if (ch === '"') {
        this.tokens.push(this.readString());
      } else if (ch === "'") {
        this.tokens.push(this.readChar());
      } else if (/\d/.test(ch)) {
        this.tokens.push(this.readNumber());
      } else if (/[a-zA-ZğüşöçıİĞÜŞÖÇ_]/.test(ch)) {
        this.tokens.push(this.readIdentifierOrKeyword());
      } else if (PUNCTUATION.has(ch)) {
        this.tokens.push({ type: TOKEN_TYPES.PUNCTUATION, value: ch, line, col });
        this.advance();
      } else if ('+-*/%=!<>&|'.includes(ch)) {
        this.tokens.push(this.readOperator());
      } else {
        throw new LexerError(`Beklenmeyen karakter: '${ch}'`, line, col);
      }
    }

    this.tokens.push({ type: TOKEN_TYPES.EOF, value: null, line: this.line, col: this.col });
    return this.tokens;
  }
}
