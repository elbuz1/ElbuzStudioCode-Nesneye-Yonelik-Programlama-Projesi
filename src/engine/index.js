// TurkDil - Derleyici Giriş Noktası
import { Lexer } from './lexer.js';
import { Parser } from './parser.js';
import { Interpreter } from './interpreter.js';

/**
 * TurkDil programını çalıştırır.
 * @param {string} source - TurkDil kaynak kodu
 * @param {function} onOutput - Çıktı callback: (line: string) => void
 * @param {function} onInput - Giriş callback: async (varName: string) => string
 * @returns {Promise<{success: boolean, lines: string[], error: string|null}>}
 */
export async function runTurkDil(source, onOutput, onInput) {
  const lines = [];
  const collector = (line) => {
    lines.push(line);
    onOutput?.(line);
  };

  try {
    // 1. Tokenize
    const lexer = new Lexer(source);
    const tokens = lexer.tokenize();

    // 2. Parse
    const parser = new Parser(tokens);
    const ast = parser.parse();

    // 3. Interpret
    const interp = new Interpreter(collector, onInput ?? (async () => '0'));
    await interp.run(ast);

    return { success: true, lines, error: null };
  } catch (err) {
    return { success: false, lines, error: err.message };
  }
}
