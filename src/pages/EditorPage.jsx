import React, { useState, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { runTurkDil } from '../engine/index.js';
import { FiPlay, FiTrash2, FiDownload, FiUpload } from 'react-icons/fi';

const STARTER_CODE = `// TurkDil - Hoşgeldiniz! 🚀
// Kendi programınızı buraya yazın.

tamsayi x = 10;
tamsayi y = 20;
tamsayi toplam = x + y;

yazdirma "TurkDil'e Hoşgeldiniz!";
yazdirma "Toplam: ";
yazdirma toplam;

eger (toplam > 25) {
  yazdirma "Toplam 25'ten büyük!";
} degilse {
  yazdirma "Toplam 25 veya daha az.";
}

dizi sayilar = [1, 2, 3, 4, 5];
tamsayi carpim = 1;
atlayarakokuma s icin sayilar {
  carpim *= s;
}
yazdirma "5! = ";
yazdirma carpim;
`;

function InputModal({ varName, onSubmit }) {
  const [val, setVal] = useState('');
  return (
    <div className="input-overlay">
      <div className="input-modal fade-in">
        <h3>📥 Girdi Bekleniyor</h3>
        <p>
          <strong style={{ fontFamily: 'var(--font-code)', color: 'var(--accent-cyan)' }}>
            {varName}
          </strong>{' '}
          değişkeni için bir değer girin:
        </p>
        <input
          autoFocus
          className="modal-input"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && onSubmit(val)}
          placeholder="Değer girin..."
        />
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-run" onClick={() => onSubmit(val)}>Gönder</button>
        </div>
      </div>
    </div>
  );
}

export default function EditorPage({ initialCode }) {
  const [code, setCode] = useState(initialCode || STARTER_CODE);
  const [terminalLines, setTerminalLines] = useState([
    { text: 'TurkDil Derleyicisi hazır. Çalıştır butonuna basın.', type: 'system' },
  ]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('ready'); // ready | running | error
  const [inputModal, setInputModal] = useState(null); // { varName, resolve }
  const terminalRef = useRef(null);

  const appendLine = useCallback((text, type = 'output') => {
    setTerminalLines(prev => [...prev, { text, type, id: Date.now() + Math.random() }]);
    setTimeout(() => {
      terminalRef.current?.scrollTo({ top: 99999, behavior: 'smooth' });
    }, 30);
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setStatus('running');
    setTerminalLines([{ text: '▶ Program çalıştırılıyor...', type: 'info' }]);

    const startTime = Date.now();

    const result = await runTurkDil(
      code,
      (line) => appendLine(line, 'output'),
      (varName) =>
        new Promise(resolve => {
          setInputModal({ varName, resolve });
        })
    );

    setInputModal(null);
    const elapsed = Date.now() - startTime;

    if (result.error) {
      appendLine(result.error, 'error');
      setStatus('error');
    } else {
      appendLine(`✓ Program ${elapsed}ms'de tamamlandı.`, 'system');
      setStatus('ready');
    }
    setRunning(false);
  };

  const handleClear = () => {
    setTerminalLines([{ text: 'Terminal temizlendi.', type: 'system' }]);
    setStatus('ready');
  };

  const handleSave = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'program.td';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoad = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.td,.txt';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => setCode(ev.target.result);
      reader.readAsText(file);
    };
    input.click();
  };

  const statusColor = {
    ready: 'var(--accent-green)',
    running: 'var(--accent-orange)',
    error: 'var(--accent-red)',
  }[status];

  const statusLabel = {
    ready: 'Hazır',
    running: 'Çalışıyor...',
    error: 'Hata',
  }[status];

  return (
    <>
      {inputModal && (
        <InputModal
          varName={inputModal.varName}
          onSubmit={(val) => {
            inputModal.resolve(val);
            setInputModal(null);
          }}
        />
      )}
      <div className="editor-page">
        <div className="editor-toolbar">
          <div className="status-bar">
            <div className="status-indicator" style={{ background: statusColor, boxShadow: `0 0 8px ${statusColor}` }} />
            <span style={{ color: statusColor }}>{statusLabel}</span>
            <span style={{ color: 'var(--text-muted)' }}>|</span>
            <span>TurkDil v1.0</span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={handleLoad} title="Dosya Aç">
              <FiUpload size={13} /> Aç
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleSave} title="Kaydet">
              <FiDownload size={13} /> Kaydet
            </button>
            <button className="btn btn-danger btn-sm" onClick={handleClear}>
              <FiTrash2 size={13} /> Temizle
            </button>
            <button
              className="btn btn-run"
              onClick={handleRun}
              disabled={running}
            >
              <FiPlay size={15} />
              {running ? 'Çalışıyor...' : 'Çalıştır'}
            </button>
          </div>
        </div>

        <div className="editor-main">
          {/* Code Editor Panel */}
          <div className="editor-panel">
            <div className="editor-panel-header">
              <div className="panel-header-dot dot-red" />
              <div className="panel-header-dot dot-yellow" />
              <div className="panel-header-dot dot-green" />
              <span className="editor-panel-title">program.td — TurkDil Editörü</span>
            </div>
            <div className="editor-panel-body">
              <Editor
                height="100%"
                defaultLanguage="plaintext"
                theme="vs-dark"
                value={code}
                onChange={v => setCode(v || '')}
                options={{
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', monospace",
                  lineNumbers: 'on',
                  minimap: { enabled: false },
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  cursorBlinking: 'smooth',
                  smoothScrolling: true,
                  automaticLayout: true,
                  padding: { top: 14, bottom: 14 },
                  renderLineHighlight: 'all',
                  lineDecorationsWidth: 8,
                  contextmenu: false,
                }}
              />
            </div>
          </div>

          {/* Terminal Panel */}
          <div className="editor-panel">
            <div className="editor-panel-header">
              <div className="panel-header-dot dot-red" />
              <div className="panel-header-dot dot-yellow" />
              <div className="panel-header-dot dot-green" />
              <span className="editor-panel-title">Terminal — Çıktı</span>
            </div>
            <div className="editor-panel-body">
              <div className="terminal" ref={terminalRef}>
                {terminalLines.map((line, i) => (
                  <div key={i} className={`terminal-line ${line.type}`}>
                    {line.text}
                  </div>
                ))}
                {running && <span className="terminal-cursor" />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
