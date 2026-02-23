'use client';

import React, { useState, useCallback } from 'react';
import { SlideData, ChartDataPoint } from '../../presentations/example/data';

interface SlideEditorProps {
  slide: SlideData;
  slideIndex: number;
  totalSlides: number;
  onChange: (updated: SlideData) => void;
  onClose: () => void;
  onAddSlide: (afterIndex: number) => void;
  onDuplicateSlide: (index: number) => void;
  onDeleteSlide: (index: number) => void;
  onMoveSlide: (from: number, to: number) => void;
}

const SLIDE_TYPES: { value: SlideData['type']; label: string; icon: string }[] = [
  { value: 'title', label: 'Título', icon: '🏷️' },
  { value: 'content', label: 'Conteúdo', icon: '📝' },
  { value: 'quote', label: 'Citação', icon: '💬' },
  { value: 'two-column', label: 'Duas Colunas', icon: '📊' },
  { value: 'chart', label: 'Gráfico', icon: '📈' },
  { value: 'image', label: 'Imagem', icon: '🖼️' },
];

const VARIANTS: { value: string; label: string }[] = [
  { value: 'default', label: '🌑 Default' },
  { value: 'gradient', label: '🌈 Gradient' },
  { value: 'dark', label: '⚫ Dark' },
  { value: 'accent', label: '💚 Accent' },
  { value: 'video', label: '🎥 Video' },
];

const CHART_TYPES: { value: string; label: string }[] = [
  { value: 'bar', label: '📊 Barras' },
  { value: 'line', label: '📈 Linhas' },
  { value: 'pie', label: '🥧 Pizza' },
];

// Shared input style
const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 6,
  color: '#fff',
  padding: '8px 12px',
  fontSize: 13,
  width: '100%',
  outline: 'none',
  fontFamily: 'inherit',
};

const textareaStyle: React.CSSProperties = {
  ...inputStyle,
  minHeight: 80,
  resize: 'vertical',
};

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#888',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: 4,
  display: 'block',
};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  padding: '12px 0',
  borderBottom: '1px solid rgba(255,255,255,0.06)',
};

const btnSmall: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: '#aaa',
  fontSize: 11,
  padding: '4px 10px',
  borderRadius: 4,
  cursor: 'pointer',
  transition: 'all 0.15s',
};

export const SlideEditor: React.FC<SlideEditorProps> = ({
  slide,
  slideIndex,
  totalSlides,
  onChange,
  onClose,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide,
}) => {
  // Helper to update a field
  const updateField = useCallback(
    <K extends keyof SlideData>(field: K, value: SlideData[K]) => {
      onChange({ ...slide, [field]: value });
    },
    [slide, onChange]
  );

  // ── Bullet list editor ──
  const BulletEditor: React.FC<{
    bullets: string[];
    onBulletsChange: (bullets: string[]) => void;
    label: string;
  }> = ({ bullets, onBulletsChange, label }) => (
    <div>
      <label style={labelStyle}>{label}</label>
      {bullets.map((b, i) => (
        <div key={i} style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
          <input
            style={{ ...inputStyle, flex: 1 }}
            value={b}
            onChange={(e) => {
              const updated = [...bullets];
              updated[i] = e.target.value;
              onBulletsChange(updated);
            }}
          />
          <button
            style={{ ...btnSmall, color: '#e63946', borderColor: 'rgba(230,57,70,0.2)' }}
            onClick={() => {
              const updated = bullets.filter((_, idx) => idx !== i);
              onBulletsChange(updated);
            }}
            title="Remover"
          >
            ×
          </button>
          {i > 0 && (
            <button
              style={btnSmall}
              onClick={() => {
                const updated = [...bullets];
                [updated[i - 1], updated[i]] = [updated[i], updated[i - 1]];
                onBulletsChange(updated);
              }}
              title="Mover para cima"
            >
              ↑
            </button>
          )}
        </div>
      ))}
      <button
        style={{ ...btnSmall, color: '#7ACD7C', borderColor: 'rgba(122,205,124,0.2)', marginTop: 4 }}
        onClick={() => onBulletsChange([...bullets, ''])}
      >
        + Adicionar bullet
      </button>
    </div>
  );

  // ── Chart data editor ──
  const ChartDataEditor: React.FC<{
    data: ChartDataPoint[];
    onDataChange: (data: ChartDataPoint[]) => void;
  }> = ({ data, onDataChange }) => (
    <div>
      <label style={labelStyle}>Dados do Gráfico</label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 70px 28px', gap: 4, marginBottom: 4 }}>
        <span style={{ fontSize: 9, color: '#666' }}>Label</span>
        <span style={{ fontSize: 9, color: '#666' }}>Valor</span>
        <span style={{ fontSize: 9, color: '#666' }}>Cor</span>
        <span />
      </div>
      {data.map((d, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 60px 70px 28px', gap: 4, marginBottom: 4, alignItems: 'center' }}>
          <input
            style={inputStyle}
            value={d.label}
            onChange={(e) => {
              const updated = [...data];
              updated[i] = { ...updated[i], label: e.target.value };
              onDataChange(updated);
            }}
          />
          <input
            style={{ ...inputStyle, textAlign: 'right' }}
            type="number"
            value={d.value}
            onChange={(e) => {
              const updated = [...data];
              updated[i] = { ...updated[i], value: parseFloat(e.target.value) || 0 };
              onDataChange(updated);
            }}
          />
          <input
            type="color"
            value={d.color || '#61DAFB'}
            onChange={(e) => {
              const updated = [...data];
              updated[i] = { ...updated[i], color: e.target.value };
              onDataChange(updated);
            }}
            style={{
              width: '100%',
              height: 32,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              padding: 0,
            }}
          />
          <button
            style={{ ...btnSmall, color: '#e63946', borderColor: 'rgba(230,57,70,0.2)', padding: '4px 6px' }}
            onClick={() => {
              onDataChange(data.filter((_, idx) => idx !== i));
            }}
          >
            ×
          </button>
        </div>
      ))}
      <button
        style={{ ...btnSmall, color: '#7ACD7C', borderColor: 'rgba(122,205,124,0.2)', marginTop: 4 }}
        onClick={() => onDataChange([...data, { label: 'Novo', value: 50 }])}
      >
        + Adicionar dado
      </button>
    </div>
  );

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        width: 360,
        height: '100vh',
        background: '#0d0d14',
        borderLeft: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        boxShadow: '-10px 0 40px rgba(0,0,0,0.5)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>
            ✏️ Editar Slide {slideIndex + 1}
          </div>
          <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
            {SLIDE_TYPES.find((t) => t.value === slide.type)?.icon}{' '}
            {SLIDE_TYPES.find((t) => t.value === slide.type)?.label}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: '#888',
            fontSize: 20,
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          ✕
        </button>
      </div>

      {/* Scrollable content */}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '0 20px 20px',
        }}
      >
        {/* Slide type selector */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Tipo de Slide</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SLIDE_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => updateField('type', t.value)}
                style={{
                  ...btnSmall,
                  background:
                    slide.type === t.value
                      ? 'rgba(122,205,124,0.15)'
                      : 'rgba(255,255,255,0.03)',
                  border:
                    slide.type === t.value
                      ? '1px solid rgba(122,205,124,0.4)'
                      : '1px solid rgba(255,255,255,0.06)',
                  color: slide.type === t.value ? '#7ACD7C' : '#888',
                  fontWeight: slide.type === t.value ? 600 : 400,
                }}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Variant selector */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Background</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {VARIANTS.map((v) => (
              <button
                key={v.value}
                onClick={() => updateField('variant', v.value as SlideData['variant'])}
                style={{
                  ...btnSmall,
                  background:
                    slide.variant === v.value
                      ? 'rgba(122,205,124,0.15)'
                      : 'rgba(255,255,255,0.03)',
                  border:
                    slide.variant === v.value
                      ? '1px solid rgba(122,205,124,0.4)'
                      : '1px solid rgba(255,255,255,0.06)',
                  color: slide.variant === v.value ? '#7ACD7C' : '#888',
                }}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Type-specific fields */}
        {(slide.type === 'title' || slide.type === 'content' || slide.type === 'two-column' || slide.type === 'chart') && (
          <div style={sectionStyle}>
            <div>
              <label style={labelStyle}>Título</label>
              <input
                style={inputStyle}
                value={slide.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Título do slide"
              />
            </div>
          </div>
        )}

        {slide.type === 'title' && (
          <div style={sectionStyle}>
            <div>
              <label style={labelStyle}>Subtítulo</label>
              <input
                style={inputStyle}
                value={slide.subtitle || ''}
                onChange={(e) => updateField('subtitle', e.target.value)}
                placeholder="Subtítulo"
              />
            </div>
            <div>
              <label style={labelStyle}>Autor</label>
              <input
                style={inputStyle}
                value={slide.author || ''}
                onChange={(e) => updateField('author', e.target.value)}
                placeholder="Nome do autor"
              />
            </div>
            <div>
              <label style={labelStyle}>Data</label>
              <input
                style={inputStyle}
                value={slide.date || ''}
                onChange={(e) => updateField('date', e.target.value)}
                placeholder="Ex: Fevereiro 2026"
              />
            </div>
          </div>
        )}

        {slide.type === 'content' && (
          <div style={sectionStyle}>
            <div>
              <label style={labelStyle}>Ícone</label>
              <input
                style={{ ...inputStyle, width: 60 }}
                value={slide.icon || ''}
                onChange={(e) => updateField('icon', e.target.value)}
                placeholder="🚀"
              />
            </div>
            <BulletEditor
              bullets={slide.bullets || []}
              onBulletsChange={(bullets) => updateField('bullets', bullets)}
              label="Bullet Points"
            />
          </div>
        )}

        {slide.type === 'quote' && (
          <div style={sectionStyle}>
            <div>
              <label style={labelStyle}>Citação</label>
              <textarea
                style={textareaStyle}
                value={slide.quote || ''}
                onChange={(e) => updateField('quote', e.target.value)}
                placeholder="Texto da citação..."
              />
            </div>
            <div>
              <label style={labelStyle}>Autor da Citação</label>
              <input
                style={inputStyle}
                value={slide.quoteAuthor || ''}
                onChange={(e) => updateField('quoteAuthor', e.target.value)}
                placeholder="Nome do autor"
              />
            </div>
            <div>
              <label style={labelStyle}>Cargo / Descrição</label>
              <input
                style={inputStyle}
                value={slide.quoteRole || ''}
                onChange={(e) => updateField('quoteRole', e.target.value)}
                placeholder="Ex: CEO da Empresa"
              />
            </div>
          </div>
        )}

        {slide.type === 'two-column' && (
          <div style={sectionStyle}>
            <div>
              <label style={labelStyle}>Título Esquerda</label>
              <input
                style={inputStyle}
                value={slide.leftTitle || ''}
                onChange={(e) => updateField('leftTitle', e.target.value)}
                placeholder="Título da coluna esquerda"
              />
            </div>
            <BulletEditor
              bullets={slide.leftBullets || []}
              onBulletsChange={(bullets) => updateField('leftBullets', bullets)}
              label="Bullets Esquerda"
            />
            <div style={{ marginTop: 8 }}>
              <label style={labelStyle}>Título Direita</label>
              <input
                style={inputStyle}
                value={slide.rightTitle || ''}
                onChange={(e) => updateField('rightTitle', e.target.value)}
                placeholder="Título da coluna direita"
              />
            </div>
            <BulletEditor
              bullets={slide.rightBullets || []}
              onBulletsChange={(bullets) => updateField('rightBullets', bullets)}
              label="Bullets Direita"
            />
          </div>
        )}

        {slide.type === 'chart' && (
          <div style={sectionStyle}>
            <div>
              <label style={labelStyle}>Tipo de Gráfico</label>
              <div style={{ display: 'flex', gap: 6 }}>
                {CHART_TYPES.map((ct) => (
                  <button
                    key={ct.value}
                    onClick={() => updateField('chartType', ct.value as SlideData['chartType'])}
                    style={{
                      ...btnSmall,
                      background:
                        slide.chartType === ct.value
                          ? 'rgba(122,205,124,0.15)'
                          : 'rgba(255,255,255,0.03)',
                      border:
                        slide.chartType === ct.value
                          ? '1px solid rgba(122,205,124,0.4)'
                          : '1px solid rgba(255,255,255,0.06)',
                      color: slide.chartType === ct.value ? '#7ACD7C' : '#888',
                    }}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>
            </div>
            <ChartDataEditor
              data={slide.chartData || []}
              onDataChange={(data) => updateField('chartData', data)}
            />
          </div>
        )}

        {slide.type === 'image' && (
          <div style={sectionStyle}>
            <div>
              <label style={labelStyle}>Título</label>
              <input
                style={inputStyle}
                value={slide.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Título do slide"
              />
            </div>
            <div>
              <label style={labelStyle}>Subtítulo</label>
              <input
                style={inputStyle}
                value={slide.subtitle || ''}
                onChange={(e) => updateField('subtitle', e.target.value)}
                placeholder="Subtítulo"
              />
            </div>
            <div>
              <label style={labelStyle}>URL da Imagem</label>
              <input
                style={inputStyle}
                value={slide.imageSrc || ''}
                onChange={(e) => updateField('imageSrc', e.target.value)}
                placeholder="/images/foto.jpg"
              />
            </div>
            <div>
              <label style={labelStyle}>Posição</label>
              <select
                style={inputStyle}
                value={slide.imagePosition || 'center'}
                onChange={(e) => updateField('imagePosition', e.target.value as SlideData['imagePosition'])}
              >
                <option value="left">Esquerda</option>
                <option value="right">Direita</option>
                <option value="center">Centro</option>
                <option value="background">Background</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Footer — slide management controls */}
      <div
        style={{
          padding: '12px 20px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <button
          style={{ ...btnSmall, color: '#7ACD7C', borderColor: 'rgba(122,205,124,0.2)' }}
          onClick={() => onAddSlide(slideIndex)}
          title="Adicionar slide após este"
        >
          + Novo
        </button>
        <button
          style={btnSmall}
          onClick={() => onDuplicateSlide(slideIndex)}
          title="Duplicar este slide"
        >
          📋 Duplicar
        </button>
        {slideIndex > 0 && (
          <button
            style={btnSmall}
            onClick={() => onMoveSlide(slideIndex, slideIndex - 1)}
            title="Mover para cima"
          >
            ← Mover
          </button>
        )}
        {slideIndex < totalSlides - 1 && (
          <button
            style={btnSmall}
            onClick={() => onMoveSlide(slideIndex, slideIndex + 1)}
            title="Mover para baixo"
          >
            Mover →
          </button>
        )}
        {totalSlides > 1 && (
          <button
            style={{
              ...btnSmall,
              color: '#e63946',
              borderColor: 'rgba(230,57,70,0.2)',
              marginLeft: 'auto',
            }}
            onClick={() => {
              if (confirm('Deletar este slide?')) {
                onDeleteSlide(slideIndex);
              }
            }}
            title="Deletar este slide"
          >
            🗑 Deletar
          </button>
        )}
      </div>
    </div>
  );
};
