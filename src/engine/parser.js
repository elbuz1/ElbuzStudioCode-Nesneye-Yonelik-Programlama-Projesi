// TurkDil - Parser (AST Builder)
import { TOKEN_TYPES } from './keywords.js';

export class ParseError extends Error {
  constructor(message, line, col) {
    super(`[Satır ${line}, Sütun ${col}] Parse Hatası: ${message}`);
    this.line = line;
    this.col = col;
  }
}

export class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  current() { return this.tokens[this.pos]; }
  peek(offset = 1) { return this.tokens[this.pos + offset]; }

  advance() {
    const tok = this.tokens[this.pos];
    if (tok.type !== TOKEN_TYPES.EOF) this.pos++;
    return tok;
  }

  expect(type, value = null) {
    const tok = this.current();
    if (tok.type !== type) {
      throw new ParseError(
        `'${value || type}' beklendi, '${tok.value}' bulundu`,
        tok.line, tok.col
      );
    }
    if (value !== null && tok.value !== value) {
      throw new ParseError(
        `'${value}' beklendi, '${tok.value}' bulundu`,
        tok.line, tok.col
      );
    }
    return this.advance();
  }

  expectPunct(value) {
    const tok = this.current();
    if (tok.type !== TOKEN_TYPES.PUNCTUATION || tok.value !== value) {
      throw new ParseError(
        `'${value}' beklendi, '${tok.value === null ? 'EOF' : tok.value}' bulundu`,
        tok.line, tok.col
      );
    }
    return this.advance();
  }

  expectSemicolon() {
    return this.expectPunct(';');
  }

  isType(tok) {
    return tok.type === TOKEN_TYPES.KEYWORD && [
      'TYPE_INT', 'TYPE_STRING', 'TYPE_CHAR', 'TYPE_BOOL', 'TYPE_FLOAT', 'TYPE_ARRAY'
    ].includes(tok.value);
  }

  parse() {
    const body = [];
    while (this.current().type !== TOKEN_TYPES.EOF) {
      body.push(this.parseStatement());
    }
    return { type: 'Program', body };
  }

  parseStatement() {
    const tok = this.current();

    if (tok.type === TOKEN_TYPES.EOF) {
      throw new ParseError('Beklenmedik dosya sonu', tok.line, tok.col);
    }

    // Variable declaration
    if (tok.type === TOKEN_TYPES.KEYWORD && this.isType(tok)) {
      return this.parseVarDeclaration();
    }

    // Print statement
    if (tok.type === TOKEN_TYPES.KEYWORD && tok.value === 'PRINT') {
      return this.parsePrint();
    }

    // Input statement
    if (tok.type === TOKEN_TYPES.KEYWORD && tok.value === 'INPUT') {
      return this.parseInput();
    }

    // If statement
    if (tok.type === TOKEN_TYPES.KEYWORD && tok.value === 'IF') {
      return this.parseIf();
    }

    // While loop
    if (tok.type === TOKEN_TYPES.KEYWORD && tok.value === 'WHILE') {
      return this.parseWhile();
    }

    // For loop
    if (tok.type === TOKEN_TYPES.KEYWORD && tok.value === 'FOR') {
      return this.parseFor();
    }

    // Do-While loop
    if (tok.type === TOKEN_TYPES.KEYWORD && tok.value === 'DOWHILE') {
      return this.parseDoWhile();
    }

    // Foreach loop
    if (tok.type === TOKEN_TYPES.KEYWORD && tok.value === 'FOREACH') {
      return this.parseForeach();
    }

    // Assignment or expression statement
    if (tok.type === TOKEN_TYPES.IDENTIFIER) {
      return this.parseAssignmentOrExpr();
    }

    // Block
    if (tok.type === TOKEN_TYPES.PUNCTUATION && tok.value === '{') {
      return this.parseBlock();
    }

    throw new ParseError(`Beklenmedik ifade: '${tok.value}'`, tok.line, tok.col);
  }

  parseVarDeclaration() {
    const typeTok = this.advance(); // type keyword
    const nameTok = this.expect(TOKEN_TYPES.IDENTIFIER);

    // Array declaration: dizi sayilar = [1,2,3];
    if (typeTok.value === 'TYPE_ARRAY') {
      let init = null;
      if (this.current().type === TOKEN_TYPES.OPERATOR && this.current().value === '=') {
        this.advance();
        init = this.parseArrayLiteral();
      }
      this.expectSemicolon();
      return { type: 'VarDeclaration', varType: typeTok.value, name: nameTok.value, init, line: typeTok.line };
    }

    // Optional initializer
    let init = null;
    if (this.current().type === TOKEN_TYPES.OPERATOR && this.current().value === '=') {
      this.advance();
      init = this.parseExpression();
    }
    this.expectSemicolon();
    return { type: 'VarDeclaration', varType: typeTok.value, name: nameTok.value, init, line: typeTok.line };
  }

  parseArrayLiteral() {
    this.expectPunct('[');
    const elements = [];
    while (!(this.current().type === TOKEN_TYPES.PUNCTUATION && this.current().value === ']')) {
      elements.push(this.parseExpression());
      if (this.current().type === TOKEN_TYPES.PUNCTUATION && this.current().value === ',') {
        this.advance();
      } else {
        break;
      }
    }
    this.expectPunct(']');
    return { type: 'ArrayLiteral', elements };
  }

  parsePrint() {
    const tok = this.advance(); // PRINT keyword
    // yazdirma "str"; — no parens
    if (this.current().type === TOKEN_TYPES.STRING && this.peek().type === TOKEN_TYPES.PUNCTUATION && this.peek().value === ';') {
      const strTok = this.advance();
      this.expectSemicolon();
      return { type: 'Print', args: [{ type: 'Literal', value: strTok.value, kind: 'string' }], line: tok.line };
    }
    // yazdirma(expr);
    if (this.current().type === TOKEN_TYPES.PUNCTUATION && this.current().value === '(') {
      this.advance(); // (
      const args = [];
      while (!(this.current().type === TOKEN_TYPES.PUNCTUATION && this.current().value === ')')) {
        args.push(this.parseExpression());
        if (this.current().value === ',') this.advance();
      }
      this.expectPunct(')');
      this.expectSemicolon();
      return { type: 'Print', args, line: tok.line };
    }
    // yazdirma expr;
    const expr = this.parseExpression();
    this.expectSemicolon();
    return { type: 'Print', args: [expr], line: tok.line };
  }

  parseInput() {
    const tok = this.advance(); // INPUT keyword
    // alma degisken;
    const varTok = this.expect(TOKEN_TYPES.IDENTIFIER);
    this.expectSemicolon();
    return { type: 'Input', variable: varTok.value, line: tok.line };
  }

  parseIf() {
    const tok = this.advance(); // IF
    this.expectPunct('(');
    const condition = this.parseExpression();
    this.expectPunct(')');
    const consequent = this.parseBlock();
    let alternate = null;
    if (this.current().type === TOKEN_TYPES.KEYWORD && this.current().value === 'ELSE') {
      this.advance();
      if (this.current().type === TOKEN_TYPES.KEYWORD && this.current().value === 'IF') {
        alternate = this.parseIf();
      } else {
        alternate = this.parseBlock();
      }
    }
    return { type: 'IfStatement', condition, consequent, alternate, line: tok.line };
  }

  parseWhile() {
    const tok = this.advance(); // WHILE
    this.expectPunct('(');
    const condition = this.parseExpression();
    this.expectPunct(')');
    const body = this.parseBlock();
    return { type: 'WhileLoop', condition, body, line: tok.line };
  }

  parseFor() {
    const tok = this.advance(); // FOR
    this.expectPunct('(');
    // init: use comma as separator instead of semicolon
    const init = this.parseForInit();
    this.expectPunct(',');
    const condition = this.parseExpression();
    this.expectPunct(',');
    const update = this.parseForUpdate();
    this.expectPunct(')');
    const body = this.parseBlock();
    return { type: 'ForLoop', init, condition, update, body, line: tok.line };
  }

  parseForInit() {
    // type ident = expr   OR   ident = expr
    const tok = this.current();
    if (tok.type === TOKEN_TYPES.KEYWORD && this.isType(tok)) {
      const typeTok = this.advance();
      const nameTok = this.expect(TOKEN_TYPES.IDENTIFIER);
      this.expect(TOKEN_TYPES.OPERATOR, '=');
      const init = this.parseExpression();
      return { type: 'VarDeclaration', varType: typeTok.value, name: nameTok.value, init, line: typeTok.line };
    }
    return this.parseForUpdate();
  }

  parseForUpdate() {
    const nameTok = this.expect(TOKEN_TYPES.IDENTIFIER);
    const opTok = this.advance(); // operator
    const value = this.parseExpression();
    return { type: 'Assignment', name: nameTok.value, operator: opTok.value, value, line: nameTok.line };
  }

  parseDoWhile() {
    const tok = this.advance(); // DOWHILE
    const body = this.parseBlock();
    if (this.current().type === TOKEN_TYPES.KEYWORD && this.current().value === 'WHILE') {
      this.advance();
    } else {
      throw new ParseError("'koşulludöngü' beklendi (enazbirkez bloğundan sonra)", tok.line, tok.col);
    }
    this.expectPunct('(');
    const condition = this.parseExpression();
    this.expectPunct(')');
    this.expectSemicolon();
    return { type: 'DoWhileLoop', body, condition, line: tok.line };
  }

  parseForeach() {
    const tok = this.advance(); // FOREACH
    const itemTok = this.expect(TOKEN_TYPES.IDENTIFIER);
    // expect 'icin' keyword (IN)
    if (!(this.current().type === TOKEN_TYPES.KEYWORD && this.current().value === 'IN')) {
      throw new ParseError("'icin' beklendi (atlayarakokuma döngüsünde)", tok.line, tok.col);
    }
    this.advance();
    const arrayTok = this.expect(TOKEN_TYPES.IDENTIFIER);
    const body = this.parseBlock();
    return { type: 'ForeachLoop', item: itemTok.value, array: arrayTok.value, body, line: tok.line };
  }

  parseAssignmentOrExpr() {
    const nameTok = this.advance();
    const next = this.current();

    // Array index assignment: arr[i] = expr;
    if (next.type === TOKEN_TYPES.PUNCTUATION && next.value === '[') {
      this.advance();
      const index = this.parseExpression();
      this.expectPunct(']');
      const op = this.advance().value;
      const value = this.parseExpression();
      this.expectSemicolon();
      return { type: 'ArrayIndexAssignment', name: nameTok.value, index, operator: op, value, line: nameTok.line };
    }

    const assignOps = ['=', '+=', '-=', '*=', '/='];
    if (next.type === TOKEN_TYPES.OPERATOR && assignOps.includes(next.value)) {
      this.advance();
      const value = this.parseExpression();
      this.expectSemicolon();
      return { type: 'Assignment', name: nameTok.value, operator: next.value, value, line: nameTok.line };
    }

    // expression statement (e.g., function call - future extension)
    this.expectSemicolon();
    return { type: 'ExpressionStatement', expression: { type: 'Identifier', name: nameTok.value } };
  }

  parseBlock() {
    this.expectPunct('{');
    const body = [];
    while (!(this.current().type === TOKEN_TYPES.PUNCTUATION && this.current().value === '}')) {
      if (this.current().type === TOKEN_TYPES.EOF) {
        throw new ParseError("'}' beklendi, dosya sonu bulundu", this.current().line, this.current().col);
      }
      body.push(this.parseStatement());
    }
    this.expectPunct('}');
    return { type: 'Block', body };
  }

  // Expression parsing with precedence
  parseExpression() {
    return this.parseOr();
  }

  parseOr() {
    let left = this.parseAnd();
    while (this.current().type === TOKEN_TYPES.OPERATOR && this.current().value === '||') {
      const op = this.advance().value;
      left = { type: 'BinaryExpression', operator: op, left, right: this.parseAnd() };
    }
    return left;
  }

  parseAnd() {
    let left = this.parseEquality();
    while (this.current().type === TOKEN_TYPES.OPERATOR && this.current().value === '&&') {
      const op = this.advance().value;
      left = { type: 'BinaryExpression', operator: op, left, right: this.parseEquality() };
    }
    return left;
  }

  parseEquality() {
    let left = this.parseComparison();
    while (this.current().type === TOKEN_TYPES.OPERATOR && ['==', '!='].includes(this.current().value)) {
      const op = this.advance().value;
      left = { type: 'BinaryExpression', operator: op, left, right: this.parseComparison() };
    }
    return left;
  }

  parseComparison() {
    let left = this.parseAddSub();
    while (this.current().type === TOKEN_TYPES.OPERATOR && ['<', '>', '<=', '>='].includes(this.current().value)) {
      const op = this.advance().value;
      left = { type: 'BinaryExpression', operator: op, left, right: this.parseAddSub() };
    }
    return left;
  }

  parseAddSub() {
    let left = this.parseMulDiv();
    while (this.current().type === TOKEN_TYPES.OPERATOR && ['+', '-'].includes(this.current().value)) {
      const op = this.advance().value;
      left = { type: 'BinaryExpression', operator: op, left, right: this.parseMulDiv() };
    }
    return left;
  }

  parseMulDiv() {
    let left = this.parseUnary();
    while (this.current().type === TOKEN_TYPES.OPERATOR && ['*', '/', '%'].includes(this.current().value)) {
      const op = this.advance().value;
      left = { type: 'BinaryExpression', operator: op, left, right: this.parseUnary() };
    }
    return left;
  }

  parseUnary() {
    if (this.current().type === TOKEN_TYPES.OPERATOR && ['-', '!'].includes(this.current().value)) {
      const op = this.advance().value;
      return { type: 'UnaryExpression', operator: op, operand: this.parseUnary() };
    }
    return this.parsePrimary();
  }

  parsePrimary() {
    const tok = this.current();

    if (tok.type === TOKEN_TYPES.NUMBER_INT) {
      this.advance();
      return { type: 'Literal', value: tok.value, kind: 'int' };
    }
    if (tok.type === TOKEN_TYPES.NUMBER_FLOAT) {
      this.advance();
      return { type: 'Literal', value: tok.value, kind: 'float' };
    }
    if (tok.type === TOKEN_TYPES.STRING) {
      this.advance();
      return { type: 'Literal', value: tok.value, kind: 'string' };
    }
    if (tok.type === TOKEN_TYPES.CHAR) {
      this.advance();
      return { type: 'Literal', value: tok.value, kind: 'char' };
    }
    if (tok.type === TOKEN_TYPES.BOOL) {
      this.advance();
      return { type: 'Literal', value: tok.value, kind: 'bool' };
    }
    if (tok.type === TOKEN_TYPES.IDENTIFIER) {
      this.advance();
      // Array access: arr[i]
      if (this.current().type === TOKEN_TYPES.PUNCTUATION && this.current().value === '[') {
        this.advance();
        const index = this.parseExpression();
        this.expectPunct(']');
        return { type: 'ArrayAccess', name: tok.value, index };
      }
      // Property access: arr.uzunluk (future)
      return { type: 'Identifier', name: tok.value };
    }
    if (tok.type === TOKEN_TYPES.PUNCTUATION && tok.value === '(') {
      this.advance();
      const expr = this.parseExpression();
      this.expectPunct(')');
      return expr;
    }
    if (tok.type === TOKEN_TYPES.PUNCTUATION && tok.value === '[') {
      return this.parseArrayLiteral();
    }

    throw new ParseError(`Beklenmedik ifade: '${tok.value ?? 'EOF'}'`, tok.line, tok.col);
  }
}
