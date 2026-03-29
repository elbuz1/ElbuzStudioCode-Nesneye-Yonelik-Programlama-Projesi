import React, { useState } from 'react';
import { examples } from '../data/examples.js';
import { FiArrowRight, FiFilter } from 'react-icons/fi';

const categories = ['Tümü', 'Temel', 'Koşul', 'Döngü', 'Dizi'];

export default function ExamplesPage({ onLoadExample }) {
  const [activeCategory, setActiveCategory] = useState('Tümü');

  const filtered = activeCategory === 'Tümü'
    ? examples
    : examples.filter(e => e.category === activeCategory);

  const handleOpen = (code) => {
    onLoadExample(code);
  };

  return (
    <div className="examples-page fade-in">
      <div className="page-hero">
        <h1>Örnek Programlar</h1>
        <p>TurkDil'in tüm özelliklerini gösteren hazır programlar. Editörde açıp çalıştırın.</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <FiFilter size={14} style={{ color: 'var(--text-muted)' }} />
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Kategori:</span>
      </div>
      <div className="category-tabs">
        {categories.map(cat => (
          <button
            key={cat}
            className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
            <span style={{ marginLeft: 6, opacity: 0.6 }}>
              ({cat === 'Tümü' ? examples.length : examples.filter(e => e.category === cat).length})
            </span>
          </button>
        ))}
      </div>

      <div className="examples-grid">
        {filtered.map(ex => (
          <div className="example-card fade-in" key={ex.id}>
            <div className="example-card-header">
              <div className="example-card-meta">
                <div className="example-card-title">{ex.title}</div>
                <div className="example-card-desc">{ex.description}</div>
              </div>
              <span className="example-badge">{ex.category}</span>
            </div>
            <div className="example-code-block">{ex.code}</div>
            <div className="example-card-actions">
              <button
                className="btn btn-primary btn-sm"
                onClick={() => handleOpen(ex.code)}
              >
                <FiArrowRight size={13} />
                Editörde Aç
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  navigator.clipboard?.writeText(ex.code);
                }}
              >
                Kopyala
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
