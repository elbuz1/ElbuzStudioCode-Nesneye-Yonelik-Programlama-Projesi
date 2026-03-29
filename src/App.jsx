import React, { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { runTurkDil } from './engine/index.js';
import { openFolder, openFile, saveFile, saveFileAs } from './helpers/fileSystem.js';
import RulesPage from './pages/RulesPage.jsx';
import ExamplesPage from './pages/ExamplesPage.jsx';

import {
  VscFiles,
  VscSearch,
  VscPlayCircle,
  VscExtensions,
  VscSettingsGear,
  VscClose,
  VscChevronRight,
  VscChevronDown,
  VscNewFile,
  VscNewFolder,
  VscCollapseAll,
  VscRefresh,
  VscPlay,
  VscCheck,
  VscWarning,
  VscError,
  VscTerminal,
  VscEdit
} from 'react-icons/vsc';

function InputModal({ varName, onSubmit }) {
  const [val, setVal] = useState('');
  return (
    <div className="input-overlay">
      <div className="input-modal fade-in">
        <h3>📥 Girdi Bekleniyor</h3>
        <p>
          <strong style={{ fontFamily: 'var(--font-code)', color: 'var(--text-secondary)' }}>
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
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
          <button className="compile-btn" onClick={() => onSubmit(val)}>Gönder</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // --- Theme State ---
  const [theme, setTheme] = useState('dark');
  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  // --- UI State ---
  const [activeActivity, setActiveActivity] = useState('explorer');
  const [panelOpen, setPanelOpen] = useState(true);
  
  // --- File System State ---
  const [folderHandle, setFolderHandle] = useState(null);
  const [files, setFiles] = useState([]); // Flat or tree structure of the open folder
  const [openTabs, setOpenTabs] = useState([]); // [{ id, name, content, originalContent, handle }]
  const [activeTabId, setActiveTabId] = useState(null);

  // --- Terminal State ---
  const [terminalLines, setTerminalLines] = useState([
    { text: 'ElbuzStudioCode - TurkDil Derleyicisi Hazır.', type: 'info' }
  ]);
  const [activePanelTab, setActivePanelTab] = useState('terminal'); // 'problems', 'output', 'terminal', 'ports'
  const [isRunning, setIsRunning] = useState(false);
  const [inputModal, setInputModal] = useState(null);
  
  // --- Menus State ---
  const [activeMenu, setActiveMenu] = useState(null); // 'file', 'edit', etc.
  const menuRef = useRef(null);
  const terminalRef = useRef(null);

  // --- Helpers ---
  const activeTab = openTabs.find(t => t.id === activeTabId);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // --- Menu Handlers ---
  const handleMenuClick = (menu) => {
    if (activeMenu === menu) setActiveMenu(null);
    else setActiveMenu(menu);
  };

  const executeAction = async (action) => {
    setActiveMenu(null);
    switch (action) {
      case 'open_folder':
        const folderData = await openFolder();
        if (folderData) {
          setFolderHandle(folderData.handle);
          setFiles(folderData.files);
        }
        break;
      case 'open_file':
        const fileData = await openFile();
        if (fileData) openOrActivateTab(fileData);
        break;
      case 'new_file':
        const newTab = { id: Date.now(), name: 'Adsız.td', content: '', originalContent: '', handle: null };
        setOpenTabs(prev => [...prev, newTab]);
        setActiveTabId(newTab.id);
        break;
      case 'new_folder':
        alert("Web ortamındaki güvenlik kısıtlamaları nedeniyle direkt klasör oluşturulamıyor. Lütfen Windows üzerinden klasörünüzü oluşturup 'Klasör Aç' ile tekrar seçin.");
        break;
      case 'save':
        if (activeTab) {
          if (activeTab.handle) {
            const success = await saveFile(activeTab.handle, activeTab.content);
            if (success) {
              setOpenTabs(tabs => tabs.map(t => t.id === activeTab.id ? { ...t, originalContent: t.content } : t));
            }
          } else {
            executeAction('save_as');
          }
        }
        break;
      case 'save_as':
        if (activeTab) {
          const handle = await saveFileAs(activeTab.content);
          if (handle) {
            setOpenTabs(tabs => tabs.map(t => 
              t.id === activeTab.id ? { ...t, handle, name: handle.name, originalContent: t.content } : t
            ));
          }
        }
        break;
      case 'copy': document.execCommand('copy'); break;
      case 'paste': document.execCommand('paste'); break;
    }
  };

  const openOrActivateTab = (fileObj) => {
    // If already open, just activate
    const existing = openTabs.find(t => t.handle && t.handle.name === fileObj.handle.name && t.name === fileObj.name);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    const newTab = {
      id: Date.now(),
      name: fileObj.name,
      content: fileObj.content || '',
      originalContent: fileObj.content || '',
      handle: fileObj.handle
    };
    setOpenTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const openSpecialTab = (kind, name) => {
    const existing = openTabs.find(t => t.kind === kind);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    const newTab = { id: Date.now(), name, kind, content: '', originalContent: '' };
    setOpenTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const closeTab = (e, id) => {
    e.stopPropagation();
    const newTabs = openTabs.filter(t => t.id !== id);
    setOpenTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs.length > 0 ? newTabs[newTabs.length - 1].id : null);
    }
  };

  const handleRenameTab = (e, tab) => {
    e.stopPropagation();
    if (tab.handle) {
      alert('Kaydedilmiş dosyaların ismini değiştirmek için Dosya menüsünden "Farklı Kaydet..." seçeneğini kullanın.');
      return;
    }
    const newName = prompt('Yeni dosya adı:', tab.name);
    if (newName && newName.trim()) {
      setOpenTabs(tabs => tabs.map(t => t.id === tab.id ? { ...t, name: newName.trim() } : t));
    }
  };

  // --- Runner ---
  const appendTerminal = (text, type = 'output') => {
    setTerminalLines(prev => [...prev, { text, type, id: Date.now() + Math.random() }]);
    setTimeout(() => {
      if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }, 50);
  };

  const handleRun = async () => {
    if (!activeTab) return;
    setPanelOpen(true);
    setActiveActivity('terminal'); // Pseudo activity focus
    setIsRunning(true);
    setTerminalLines([{ text: '> Koşturma işlemi başlatıldı...', type: 'info' }]);

    const start = Date.now();
    const result = await runTurkDil(
      activeTab.content,
      (line) => appendTerminal(line, 'output'),
      (varName) => new Promise(resolve => setInputModal({ varName, resolve }))
    );
    setInputModal(null);
    const ms = Date.now() - start;

    if (result.error) {
      appendTerminal(result.error, 'error');
      appendTerminal(`❌ Derleme hatayla sonlandı.`, 'error');
    } else {
      appendTerminal(`✅ Koşturma başarılı (${ms}ms).`, 'info');
    }
    setIsRunning(false);
  };

  return (
    <div className="ide-layout">
      {inputModal && (
        <InputModal varName={inputModal.varName} onSubmit={val => {
          inputModal.resolve(val);
          setInputModal(null);
        }} />
      )}

      {/* --- Titlebar / MenuBar --- */}
      <div className="titlebar">
        <div className="titlebar-logo">
          <img src="/logo.png" alt="ElbuzStudioCode" />
        </div>
        <div className="menubar" ref={menuRef}>
          <div className="menu-item" onClick={() => handleMenuClick('file')}>
            Dosya
            {activeMenu === 'file' && (
              <div className="menu-dropdown">
                <div className="menu-action" onClick={() => executeAction('new_file')}>
                  <span>Yeni Dosya</span><kbd>Ctrl+N</kbd>
                </div>
                <div className="menu-action" onClick={() => executeAction('new_folder')}>
                  <span>Yeni Klasör...</span><kbd>Ctrl+Shift+N</kbd>
                </div>
                <div className="menu-divider" />
                <div className="menu-action" onClick={() => executeAction('open_file')}>
                  <span>Dosya Aç...</span><kbd>Ctrl+O</kbd>
                </div>
                <div className="menu-action" onClick={() => executeAction('open_folder')}>
                  <span>Klasör Aç...</span><kbd>Ctrl+K Ctrl+O</kbd>
                </div>
                <div className="menu-divider" />
                <div className="menu-action" onClick={() => executeAction('save')}>
                  <span>Kaydet</span><kbd>Ctrl+S</kbd>
                </div>
                <div className="menu-action" onClick={() => executeAction('save_as')}>
                  <span>Farklı Kaydet...</span><kbd>Ctrl+Shift+S</kbd>
                </div>
              </div>
            )}
          </div>
          <div className="menu-item" onClick={() => handleMenuClick('edit')}>
            Düzenle
            {activeMenu === 'edit' && (
              <div className="menu-dropdown">
                <div className="menu-action" onClick={() => executeAction('copy')}>
                  <span>Kopyala</span><kbd>Ctrl+C</kbd>
                </div>
                <div className="menu-action" onClick={() => executeAction('paste')}>
                  <span>Yapıştır</span><kbd>Ctrl+V</kbd>
                </div>
              </div>
            )}
          </div>
          <div className="menu-item" onClick={() => handleMenuClick('selection')}>
            Seçim
            {activeMenu === 'selection' && (
              <div className="menu-dropdown">
                <div className="menu-action" onClick={() => setActiveMenu(null)}>
                  <span>Tümünü Seç</span><kbd>Ctrl+A</kbd>
                </div>
              </div>
            )}
          </div>
          <div className="menu-item" onClick={() => handleMenuClick('view')}>
            Görünüm
            {activeMenu === 'view' && (
              <div className="menu-dropdown">
                <div className="menu-action" onClick={() => { setActiveMenu(null); setTheme(theme === 'dark' ? 'light' : 'dark'); }}>
                  <span>Temayı Değiştir</span>
                </div>
              </div>
            )}
          </div>
          <div className="menu-item" onClick={() => activeTab && handleRun()}>Koştur</div>
          <div className="menu-item">Terminal</div>
          <div className="menu-item" onClick={() => handleMenuClick('help')}>
            Yardım
            {activeMenu === 'help' && (
              <div className="menu-dropdown">
                <div className="menu-action" onClick={() => { setActiveMenu(null); openSpecialTab('rules', 'Dil Kuralları'); }}>
                  <span>Dil Kuralları</span>
                </div>
                <div className="menu-action" onClick={() => { setActiveMenu(null); openSpecialTab('examples', 'Örnekler'); }}>
                  <span>Örnek Programlar</span>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="titlebar-center">
          {activeTab ? `${activeTab.name} - ElbuzStudioCode` : 'ElbuzStudioCode'}
        </div>

        <div className="titlebar-controls">
          <div className="window-control" onClick={() => window.electronAPI && window.electronAPI.windowMinimize()}><VscCollapseAll size={14} style={{ transform: 'rotate(180deg)', marginTop: '-8px' }} /></div>
          <div className="window-control" onClick={() => window.electronAPI && window.electronAPI.windowMaximize()}><VscCollapseAll size={13} /></div>
          <div className="window-control close" onClick={() => window.electronAPI && window.electronAPI.windowClose()}><VscClose size={16} /></div>
        </div>
      </div>

      {/* --- Activity Bar --- */}
      <div className="activitybar">
        <div className={`activity-icon ${activeActivity === 'explorer' ? 'active' : ''}`} onClick={() => setActiveActivity('explorer')}>
          <VscFiles size={24} />
        </div>
        <div className={`activity-icon ${activeActivity === 'search' ? 'active' : ''}`} onClick={() => setActiveActivity('search')}>
          <VscSearch size={22} />
        </div>
        <div className={`activity-icon ${activeActivity === 'run' ? 'active' : ''}`} onClick={() => setActiveActivity('run')}>
          <VscPlayCircle size={22} />
        </div>
        <div className={`activity-icon ${activeActivity === 'extensions' ? 'active' : ''}`} onClick={() => setActiveActivity('extensions')}>
          <VscExtensions size={22} />
        </div>
        
        <div style={{ flex: 1 }} />
        <div className={`activity-icon ${activeActivity === 'settings' ? 'active' : ''}`} onClick={() => openSpecialTab('settings', 'Ayarlar')}>
          <VscSettingsGear size={22} />
        </div>
      </div>

      {/* --- Sidebar (Explorer) --- */}
      <div className="sidebar">
        <div className="sidebar-header">
          Gezgin
          <div className="sidebar-actions">
            <VscNewFile className="sidebar-action-icon" size={16} onClick={() => executeAction('new_file')} />
            <VscNewFolder className="sidebar-action-icon" size={16} />
            <VscRefresh className="sidebar-action-icon" size={16} />
          </div>
        </div>
        
        <div className="sidebar-content">
          {activeActivity === 'explorer' && (
            folderHandle ? (
              <div>
                <div className="file-item folder">
                  <VscChevronDown size={14} /> 
                  {folderHandle.name}
                </div>
                {files.map(f => (
                  <div 
                    key={f.path} 
                    className={`file-item ${activeTab && activeTab.handle === f.handle ? 'active' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1 }} onClick={async () => {
                      if (f.kind === 'file') {
                        try {
                          const file = await f.handle.getFile();
                          const content = await file.text();
                          openOrActivateTab({ name: f.name, content, handle: f.handle });
                        } catch (e) { console.error(e); }
                      }
                    }}>
                      {f.kind === 'directory' ? <VscChevronRight size={14} /> : <VscFiles size={14} color="var(--text-primary)" />}
                      <span style={{ marginLeft: 4 }}>{f.name}</span>
                    </div>
                    {f.kind === 'file' && (
                       <VscEdit className="tab-close" size={14} style={{ opacity: 0.5 }} onClick={(e) => {
                         const openTab = openTabs.find(t => t.handle === f.handle);
                         if (openTab) handleRenameTab(e, openTab);
                         else alert('Farklı Kaydet (Ctrl+Shift+S) ile yapabilirsiniz.');
                       }} title="Kaydedilmiş Dosyayı Yeniden Adlandır (Farklı Kaydet gerekir)" />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '10px 0', textAlign: 'left' }}>
                {openTabs.filter(t => !t.kind).length > 0 ? (
                  <>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10, padding: '0 15px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Açık Düzenleyiciler</div>
                    {openTabs.filter(t => !t.kind).map(t => (
                      <div key={t.id} className={`file-item ${activeTabId === t.id ? 'active' : ''}`} onClick={() => setActiveTabId(t.id)}>
                        <VscFiles size={14} color="var(--text-primary)" />
                        <span style={{ marginLeft: 6, flex: 1 }}>{t.name}</span>
                        <VscEdit className="tab-close" size={14} style={{ opacity: (activeTabId === t.id && !t.handle) ? 0.8 : 0 }} onClick={(e) => handleRenameTab(e, t)} title="Yeniden Adlandır (Adsız Dosya)" />
                      </div>
                    ))}
                  </>
                ) : (
                  <div style={{ padding: '10px 15px', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 15, lineHeight: 1.5 }}>
                      Henüz bir klasör açmadınız.
                    </p>
                    <button className="compile-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => executeAction('open_folder')}>
                      Klasör Aç
                    </button>
                  </div>
                )}
              </div>
            )
          )}
          {activeActivity === 'search' && (
            <div style={{ padding: '20px 15px', color: 'var(--text-muted)' }}>
              Ara işlevi bu sürümde desteklenmiyor.
            </div>
          )}
          {activeActivity === 'run' && (
            <div style={{ padding: '20px 15px', color: 'var(--text-muted)' }}>
              Çalıştırma paneli yapılandırması burada olacak.
            </div>
          )}
          {activeActivity === 'extensions' && (
            <div style={{ padding: '20px 15px', color: 'var(--text-muted)' }}>
              Eklentiler:
              <br/><br/>
              • TurkDil Syntax (Yüklendi)
              <br/>
              • TurkDil Linter (Devre Dışı)
            </div>
          )}
        </div>
      </div>

      {/* --- Main Area --- */}
      <div className="main-area">
        {openTabs.length > 0 ? (
          <div className="editor-container">
            <div className="tabsbar">
              {openTabs.map(tab => (
                <div 
                  key={tab.id} 
                  className={`tab ${activeTabId === tab.id ? 'active' : ''} ${tab.content !== tab.originalContent ? 'unsaved' : ''}`}
                  onClick={() => setActiveTabId(tab.id)}
                >
                  <VscFiles size={14} color={activeTabId === tab.id ? "#06b6d4" : "inherit"} />
                  {tab.name}
                  <VscClose className="tab-close" size={16} onClick={(e) => closeTab(e, tab.id)} />
                </div>
              ))}
              <div className="editor-toolbar-actions">
                <button className="run-btn" onClick={handleRun} disabled={isRunning} title="Kodu Koştur">
                  <VscPlay size={12} /> {isRunning ? 'Koşturuluyor...' : 'Koştur'}
                </button>
                <button className="compile-btn" onClick={() => executeAction('save')} title="Kaydet ve Derle">
                  <VscSettingsGear size={12} /> Derle
                </button>
              </div>
            </div>

            <div className="editor-surface" style={{ overflowY: 'auto' }}>
              {(!activeTab || !activeTab.kind) && (
                <Editor
                  height="100%"
                  language="javascript" // Pseudo-syntax highlighting fallback for TurkDil
                  theme="vs-dark"
                  value={activeTab?.content || ''}
                  onChange={val => {
                    setOpenTabs(tabs => tabs.map(t => t.id === activeTabId ? { ...t, content: val || '' } : t));
                  }}
                  options={{
                    fontFamily: "var(--font-code)",
                    fontSize: 14,
                    minimap: { enabled: false },
                    wordWrap: 'on',
                    padding: { top: 10 },
                    lineHeight: 22,
                    renderLineHighlight: 'all',
                  }}
                />
              )}
              {activeTab && activeTab.kind === 'rules' && (
                <div style={{ height: '100%', width: '100%' }}>
                  <RulesPage />
                </div>
              )}
              {activeTab && activeTab.kind === 'examples' && (
                <div style={{ height: '100%', width: '100%' }}>
                  <ExamplesPage onLoadExample={code => {
                    openOrActivateTab({ name: 'Örnek.td', content: code, handle: null });
                  }} />
                </div>
              )}
              {activeTab && activeTab.kind === 'settings' && (
                <div style={{ padding: 40, maxWidth: 800, margin: '0 auto', color: 'var(--text-main)' }}>
                  <h2 style={{ fontSize: 24, marginBottom: 20, color: '#fff' }}>Ayarlar</h2>
                  <div style={{ background: 'var(--bg-panel)', padding: 20, borderRadius: 8, border: '1px solid var(--border-color)' }}>
                    <h3 style={{ marginBottom: 10, color: 'var(--accent-cyan)' }}>Tema ve Görünüm</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Görünüm modunuzu seçin (Açık/Koyu):</p>
                    <button className="btn btn-primary" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={{ marginTop: 10, marginBottom: 20, padding: '6px 16px', background: 'var(--text-primary)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
                      Tema Değiştir: {theme === 'dark' ? 'Koyu (VS Code)' : 'Açık (Light)'}
                    </button>
                    
                    <h3 style={{ marginBottom: 10, color: 'var(--accent-cyan)' }}>Uygulama Bilgisi</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>ElbuzStudioCode TurkDil Sürüm 1.0 (Electron ile masaüstü entegreli).</p>
                    <br />
                    <button className="btn btn-secondary" onClick={() => executeAction('save_as')} style={{ marginTop: 10, padding: '6px 16px', background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--text-primary)', borderRadius: 4, cursor: 'pointer' }}>Dışa Aktar</button>
                  </div>
                </div>
              )}
            </div>

            {/* Terminal Panel */}
            {panelOpen && (
              <div className="panel-area">
                <div className="panel-header">
                  <div className={`panel-tab ${activePanelTab === 'problems' ? 'active' : ''}`} onClick={() => setActivePanelTab('problems')}>SORUNLAR</div>
                  <div className={`panel-tab ${activePanelTab === 'output' ? 'active' : ''}`} onClick={() => setActivePanelTab('output')}>ÇIKIŞ</div>
                  <div className={`panel-tab ${activePanelTab === 'terminal' ? 'active' : ''}`} onClick={() => setActivePanelTab('terminal')}>TERMİNAL</div>
                  <div className={`panel-tab ${activePanelTab === 'ports' ? 'active' : ''}`} onClick={() => setActivePanelTab('ports')}>BAĞLANTI NOKTALARI</div>
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                    <VscClose size={16} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setPanelOpen(false)} />
                  </div>
                </div>
                <div className="panel-content" ref={terminalRef}>
                  {activePanelTab === 'terminal' && (
                    <>
                      {terminalLines.map(line => (
                        <div key={line.id} className={`terminal-line ${line.type}`}>
                          {line.text}
                        </div>
                      ))}
                      {isRunning && <span className="terminal-cursor" style={{display:'inline-block', width:8, height:15, background:'#10b981', animation:'blink 1s step-end infinite'}} />}
                    </>
                  )}
                  {activePanelTab === 'problems' && (
                    <div style={{ color: 'var(--text-muted)' }}>Şu an hiçbir sorun algılanmadı. Çalışma alanı temiz.</div>
                  )}
                  {activePanelTab === 'output' && (
                    <div style={{ color: 'var(--text-muted)' }}>Mevcut çıktı logları bulunmuyor. Programı koşturtun.</div>
                  )}
                  {activePanelTab === 'ports' && (
                    <div style={{ color: 'var(--text-muted)' }}>ElbuzStudioCode için aktif bağlantı noktası yok.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="welcome-screen">
            <div className="welcome-logo">
              <img src="/logo.png" alt="ElbuzStudioCode" />
            </div>
            <h1 className="welcome-title">ElbuzStudioCode</h1>
            <p className="welcome-subtitle">Editing evolved. TurkDil için özelleştirildi.</p>
            
            <div className="welcome-sections">
              <div>
                <h3 className="section-header">Başlangıç</h3>
                <div className="welcome-action" onClick={() => executeAction('new_file')}>
                  <VscNewFile size={20} color="var(--text-primary)" />
                  <span>Yeni Dosya...</span>
                </div>
                <div className="welcome-action" onClick={() => executeAction('open_file')}>
                  <VscFiles size={20} color="var(--text-primary)" />
                  <span>Dosya Aç...</span>
                </div>
                <div className="welcome-action" onClick={() => executeAction('open_folder')}>
                  <VscNewFolder size={20} color="var(--text-primary)" />
                  <span>Klasör Aç...</span>
                </div>
              </div>

              <div>
                <h3 className="section-header">Walkthroughs</h3>
                <div className="welcome-action" onClick={() => openSpecialTab('rules', 'Dil Kuralları')}>
                  <VscSettingsGear size={20} color="var(--text-secondary)" />
                  <span>TurkDil'i Öğrenin - Başlarken</span>
                </div>
                <div className="welcome-action" onClick={() => openSpecialTab('examples', 'Örnekler')}>
                  <VscTerminal size={20} color="var(--text-secondary)" />
                  <span>Derleyici ve Terminal Kullanımı</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- Statusbar --- */}
      <div className="statusbar">
        <div className="statusbar-item" style={{ background: 'var(--text-primary)' }}>
          <VscSettingsGear size={14} />
        </div>
        <div className="statusbar-item">
          <VscError size={12} /> 0 <VscWarning size={12} style={{marginLeft: 6}} /> 0
        </div>
        <div className="statusbar-spacer" />
        <div className="statusbar-item">Satır 1, Sütun 1</div>
        <div className="statusbar-item">Boşluklar: 4</div>
        <div className="statusbar-item">UTF-8</div>
        <div className="statusbar-item">CRLF</div>
        <div className="statusbar-item">{activeTab ? 'TurkDil' : ''}</div>
      </div>
    </div>
  );
}
