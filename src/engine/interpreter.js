// TurkDil - Interpreter (AST Yorumlayıcı)

export class RuntimeError extends Error {
  constructor(message, line) {
    super(`[Satır ${line ?? '?'}] Çalışma Hatası: ${message}`);
    this.line = line;
  }
}

export class Interpreter {
  constructor(onOutput, onInput) {
    this.env = new Map();      // Variable store
    this.output = [];
    this.onOutput = onOutput;  // callback(string)
    this.onInput = onInput;    // async callback(varName) => value string
  }

  emit(text) {
    this.output.push(String(text));
    this.onOutput?.(String(text));
  }

  async run(ast) {
    for (const stmt of ast.body) {
      await this.execStatement(stmt);
    }
  }

  async execBlock(block) {
    for (const stmt of block.body) {
      await this.execStatement(stmt);
    }
  }

  async execStatement(node) {
    switch (node.type) {
      case 'VarDeclaration': return this.execVarDecl(node);
      case 'Assignment': return this.execAssignment(node);
      case 'ArrayIndexAssignment': return this.execArrayIndexAssign(node);
      case 'Print': return this.execPrint(node);
      case 'Input': return await this.execInput(node);
      case 'IfStatement': return await this.execIf(node);
      case 'WhileLoop': return await this.execWhile(node);
      case 'ForLoop': return await this.execFor(node);
      case 'DoWhileLoop': return await this.execDoWhile(node);
      case 'ForeachLoop': return await this.execForeach(node);
      case 'Block': return await this.execBlock(node);
      case 'ExpressionStatement': return this.evalExpr(node.expression);
      default:
        throw new RuntimeError(`Bilinmeyen ifade tipi: ${node.type}`, node.line);
    }
  }

  execVarDecl(node) {
    let value = null;
    if (node.init !== null) {
      value = this.evalExpr(node.init);
    } else {
      // Default values per type
      const defaults = {
        TYPE_INT: 0, TYPE_FLOAT: 0.0, TYPE_STRING: '',
        TYPE_CHAR: '\0', TYPE_BOOL: false, TYPE_ARRAY: [],
      };
      value = defaults[node.varType] ?? null;
    }
    this.env.set(node.name, { type: node.varType, value });
  }

  execAssignment(node) {
    const existing = this.env.get(node.name);
    if (!existing) throw new RuntimeError(`'${node.name}' değişkeni tanımlanmamış`, node.line);
    const rhs = this.evalExpr(node.value);
    switch (node.operator) {
      case '=':  existing.value = rhs; break;
      case '+=': existing.value += rhs; break;
      case '-=': existing.value -= rhs; break;
      case '*=': existing.value *= rhs; break;
      case '/=':
        if (rhs === 0) throw new RuntimeError('Sıfıra bölme hatası', node.line);
        existing.value /= rhs;
        break;
      default:
        throw new RuntimeError(`Bilinmeyen atama operatörü: ${node.operator}`, node.line);
    }
  }

  execArrayIndexAssign(node) {
    const arr = this.env.get(node.name);
    if (!arr) throw new RuntimeError(`'${node.name}' dizisi tanımlanmamış`, node.line);
    const index = this.evalExpr(node.index);
    if (index < 0 || index >= arr.value.length) {
      throw new RuntimeError(`Dizi indeksi sınır dışı: ${index}`, node.line);
    }
    const rhs = this.evalExpr(node.value);
    switch (node.operator) {
      case '=':  arr.value[index] = rhs; break;
      case '+=': arr.value[index] += rhs; break;
      case '-=': arr.value[index] -= rhs; break;
      case '*=': arr.value[index] *= rhs; break;
      case '/=': arr.value[index] /= rhs; break;
    }
  }

  execPrint(node) {
    const parts = node.args.map(a => {
      const val = this.evalExpr(a);
      if (Array.isArray(val)) return '[' + val.join(', ') + ']';
      return String(val);
    });
    this.emit(parts.join(''));
  }

  async execInput(node) {
    const variable = this.env.get(node.variable);
    if (!variable) throw new RuntimeError(`'${node.variable}' değişkeni tanımlanmamış`, node.line);
    const raw = await this.onInput(node.variable);
    switch (variable.type) {
      case 'TYPE_INT':   variable.value = parseInt(raw, 10) || 0; break;
      case 'TYPE_FLOAT': variable.value = parseFloat(raw) || 0.0; break;
      case 'TYPE_BOOL':  variable.value = raw === 'dogru' || raw === 'doğru' || raw === 'true'; break;
      default: variable.value = raw;
    }
  }

  async execIf(node) {
    const cond = this.evalExpr(node.condition);
    if (cond) {
      await this.execBlock(node.consequent);
    } else if (node.alternate) {
      if (node.alternate.type === 'IfStatement') {
        await this.execIf(node.alternate);
      } else {
        await this.execBlock(node.alternate);
      }
    }
  }

  async execWhile(node) {
    let guard = 0;
    while (this.evalExpr(node.condition)) {
      await this.execBlock(node.body);
      if (++guard > 100000) throw new RuntimeError('Sonsuz döngü koruyucusu devreye girdi (100k+)', node.line);
    }
  }

  async execFor(node) {
    // init
    if (node.init.type === 'VarDeclaration') this.execVarDecl(node.init);
    else this.execAssignment(node.init);

    let guard = 0;
    while (this.evalExpr(node.condition)) {
      await this.execBlock(node.body);
      this.execAssignment(node.update);
      if (++guard > 100000) throw new RuntimeError('Sonsuz döngü koruyucusu devreye girdi (100k+)', node.line);
    }
  }

  async execDoWhile(node) {
    let guard = 0;
    do {
      await this.execBlock(node.body);
      if (++guard > 100000) throw new RuntimeError('Sonsuz döngü koruyucusu devreye girdi (100k+)', node.line);
    } while (this.evalExpr(node.condition));
  }

  async execForeach(node) {
    const arr = this.env.get(node.array);
    if (!arr) throw new RuntimeError(`'${node.array}' dizisi tanımlanmamış`, node.line);
    if (!Array.isArray(arr.value)) throw new RuntimeError(`'${node.array}' bir dizi değil`, node.line);
    for (const item of arr.value) {
      this.env.set(node.item, { type: 'TYPE_ANY', value: item });
      await this.execBlock(node.body);
    }
  }

  evalExpr(node) {
    switch (node.type) {
      case 'Literal': return node.value;
      case 'Identifier': {
        const v = this.env.get(node.name);
        if (!v) throw new RuntimeError(`'${node.name}' değişkeni tanımlanmamış`);
        return v.value;
      }
      case 'ArrayLiteral':
        return node.elements.map(e => this.evalExpr(e));
      case 'ArrayAccess': {
        const arr = this.env.get(node.name);
        if (!arr) throw new RuntimeError(`'${node.name}' dizisi tanımlanmamış`);
        const idx = this.evalExpr(node.index);
        if (idx < 0 || idx >= arr.value.length) throw new RuntimeError(`Dizi indeksi sınır dışı: ${idx}`);
        return arr.value[idx];
      }
      case 'BinaryExpression': return this.evalBinary(node);
      case 'UnaryExpression': return this.evalUnary(node);
      default:
        throw new RuntimeError(`Bilinmeyen ifade tipi: ${node.type}`);
    }
  }

  evalBinary(node) {
    const l = this.evalExpr(node.left);
    const r = this.evalExpr(node.right);
    switch (node.operator) {
      case '+':  return l + r;
      case '-':  return l - r;
      case '*':  return l * r;
      case '/':
        if (r === 0) throw new RuntimeError('Sıfıra bölme hatası');
        return l / r;
      case '%':  return l % r;
      case '==': return l === r;
      case '!=': return l !== r;
      case '<':  return l < r;
      case '>':  return l > r;
      case '<=': return l <= r;
      case '>=': return l >= r;
      case '&&': return l && r;
      case '||': return l || r;
      default:
        throw new RuntimeError(`Bilinmeyen operatör: ${node.operator}`);
    }
  }

  evalUnary(node) {
    const v = this.evalExpr(node.operand);
    switch (node.operator) {
      case '-': return -v;
      case '!': return !v;
      default:
        throw new RuntimeError(`Bilinmeyen tekli operatör: ${node.operator}`);
    }
  }
}
