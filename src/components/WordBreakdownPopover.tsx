import React, { useMemo, useState } from 'react';
import { Puzzle, Volume2, X } from 'lucide-react';
import { LearningDirection } from '../types';
import { getVocabForDirection } from '../data/curriculum';
import { analyzeWordMorphemes, MorphemePart } from '../utils/wordBreakdown';
import { speakText } from '../utils/speech';
import { getTargetLangCode } from '../utils/i18n';

const KIND_STYLE: Record<MorphemePart['kind'], { bg: string; color: string; border: string }> = {
  root: { bg: '#FFFDF7', color: '#1B1A18', border: '#1B1A18' },
  plural: { bg: '#E3F6E8', color: '#1F5E34', border: '#5EC483' },
  possessive: { bg: '#FFF3CC', color: '#7A5400', border: '#E5B43C' },
  case: { bg: '#E3F2FF', color: '#1A4B7A', border: '#7EB8F0' },
  tense: { bg: '#F0EAFF', color: '#49308A', border: '#9A78E8' },
  person: { bg: '#FFE7E1', color: '#8A2B18', border: '#EC7C63' },
  deriv: { bg: '#FFEAF3', color: '#8A2454', border: '#E07AA8' },
  prefix: { bg: '#E3F2FF', color: '#1A4B7A', border: '#7EB8F0' },
};

interface WordBreakdownCardProps {
  word: string;
  direction: LearningDirection;
  onClose?: () => void;
  onListenAudio?: () => void;
  compact?: boolean;
}

export const WordBreakdownCard: React.FC<WordBreakdownCardProps> = ({
  word,
  direction,
  onClose,
  onListenAudio,
  compact = false,
}) => {
  const isTr = direction === 'tr-nl';
  const targetLang = getTargetLangCode(direction);
  const vocabList = useMemo(() => getVocabForDirection(direction), [direction]);
  const analysis = useMemo(
    () => analyzeWordMorphemes(word, direction, vocabList),
    [word, direction, vocabList]
  );

  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1.5px solid #1B1A18',
        borderRadius: compact ? 16 : 20,
        padding: compact ? '11px 13px' : '14px 16px',
        textAlign: 'left',
        marginTop: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            className="mono-label"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              color: '#49308A',
              fontWeight: 700,
              fontSize: 10.5,
            }}
          >
            <Puzzle size={12} /> {isTr ? 'KELİME ÇÖZÜMLEME' : 'WOORDONTLEDING'}
          </span>
          <strong style={{ fontSize: 16, color: '#111827' }}>{analysis.word}</strong>
          <button
            type="button"
            onClick={() => {
              speakText(analysis.word, targetLang);
              onListenAudio?.();
            }}
            aria-label="Luister woord"
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: '#1B1A18',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Volume2 size={12} />
          </button>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'rgba(31,30,28,0.08)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Colored Morpheme Puzzle Blocks: [ ev ] + [ -imiz ] + [ -de ] */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          flexWrap: 'wrap',
          marginTop: 10,
        }}
      >
        {analysis.parts.map((part, idx) => {
          const st = KIND_STYLE[part.kind];
          return (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <span style={{ fontWeight: 800, color: 'var(--ink-muted)', fontSize: 14 }}>+</span>
              )}
              <span
                style={{
                  background: st.bg,
                  color: st.color,
                  border: `1.5px solid ${st.border}`,
                  borderRadius: 12,
                  padding: '4px 10px',
                  fontWeight: 800,
                  fontSize: 14.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                {part.text}
                <span style={{ fontWeight: 600, fontSize: 11.5, opacity: 0.85 }}>
                  ({part.meaning})
                </span>
              </span>
            </React.Fragment>
          );
        })}
      </div>

      {/* Clear line-by-line grammatical explanation of each piece */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 10 }}>
        {analysis.parts.map((part, idx) => (
          <div key={idx} style={{ fontSize: 12.5, color: '#1F2937', lineHeight: 1.4 }}>
            <strong>{part.text}</strong> → <span style={{ fontWeight: 600 }}>{part.role}</span>:{' '}
            {part.meaning}
            {part.ruleHint && (
              <span style={{ color: '#49308A', fontWeight: 600 }}> • {part.ruleHint}</span>
            )}
          </div>
        ))}
      </div>

      {analysis.relatedForms && analysis.relatedForms.length > 0 && (
        <div
          style={{
            marginTop: 10,
            padding: '9px 11px',
            borderRadius: 13,
            background: '#FAF7F0',
            border: '1px solid rgba(27,26,24,0.12)',
          }}
        >
          <div className="mono-label" style={{ fontSize: 10, fontWeight: 700, marginBottom: 6, color: '#49308A' }}>
            🔄 {isTr ? 'TÜM ÇEKİMLER / DİĞER FORMLAR' : 'ALLE VORMEN / VERVOEGINGEN'}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {analysis.relatedForms.map((rf, idx) => (
              <span
                key={idx}
                style={{
                  padding: '4px 9px',
                  borderRadius: 10,
                  fontSize: 12,
                  background: rf.highlight ? '#1B1A18' : '#FFFFFF',
                  color: rf.highlight ? '#FFFFFF' : '#1F2937',
                  border: `1.5px solid ${rf.highlight ? '#1B1A18' : 'rgba(27,26,24,0.14)'}`,
                  fontWeight: rf.highlight ? 800 : 600,
                }}
              >
                <span style={{ opacity: rf.highlight ? 0.78 : 0.6, fontSize: 10.5, marginRight: 4 }}>
                  {rf.label}:
                </span>
                {rf.value}
              </span>
            ))}
          </div>
        </div>
      )}

      {analysis.grammarTip && (
        <div
          style={{
            marginTop: 8,
            padding: '7px 10px',
            borderRadius: 11,
            background: 'var(--cream-deep)',
            fontSize: 12,
            color: '#374151',
            lineHeight: 1.4,
          }}
        >
          💡 {analysis.grammarTip}
        </div>
      )}
    </div>
  );
};

interface WordBreakdownBarProps {
  sentence: string;
  direction: LearningDirection;
  onListenAudio?: () => void;
  defaultOpen?: boolean;
  label?: string;
}

/**
 * Compact button ("🔍 Ontleed woorden") that reveals clickable word pills for any target sentence
 * so the learner can inspect how any Turkish/Dutch word is built!
 */
export const WordBreakdownBar: React.FC<WordBreakdownBarProps> = ({
  sentence,
  direction,
  onListenAudio,
  defaultOpen = false,
  label,
}) => {
  const isTr = direction === 'tr-nl';
  const [open, setOpen] = useState(defaultOpen);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const tokens = useMemo(() => {
    const primary = sentence.split('/')[0].trim();
    const seen = new Set<string>();
    const list: string[] = [];
    for (const raw of primary.split(/\s+/)) {
      const clean = raw.replace(/^[“”"'«»(¿¡]+|[.,!?;:”“"'»)]+$/g, '').trim();
      const key = clean.toLocaleLowerCase('tr-TR');
      if ((clean.length >= 2 || key === 'u' || key === 'o') && !seen.has(key)) {
        seen.add(key);
        list.push(clean);
      }
    }
    return list;
  }, [sentence]);

  if (tokens.length === 0) return null;

  return (
    <div style={{ marginTop: 8 }}>
      {!open ? (
        <button
          type="button"
          className="btn-soft"
          style={{ padding: '5px 11px', fontSize: 12 }}
          onClick={() => {
            setOpen(true);
            if (tokens.length === 1) {
              setSelectedWord(tokens[0]);
            }
          }}
        >
          <Puzzle size={13} />{' '}
          {label ||
            (tokens.length === 1
              ? isTr
                ? 'Kelimeyi çözümle'
                : 'Ontleed woord (grammatica)'
              : isTr
              ? 'Kelimeleri çözümle'
              : 'Ontleed woorden (grammatica)')}
        </button>
      ) : (
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px dashed var(--border-ink)',
            borderRadius: 16,
            padding: '10px 12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 8,
            }}
          >
            <span className="mono-label" style={{ fontSize: 10.5, fontWeight: 700 }}>
              🧩 {isTr ? 'ÇÖZÜMLEMEK İÇİN KELİMEYE TIKLA' : 'KLIK OP EEN WOORD VOOR GRAMMATICA-ONTLEDING'}
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSelectedWord(null);
              }}
              style={{
                fontSize: 11.5,
                color: 'var(--ink-muted)',
                fontWeight: 700,
              }}
            >
              {isTr ? 'Kapat' : 'Sluit'}
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {tokens.map((tok, i) => {
              const active = selectedWord === tok;
              return (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  onClick={() => setSelectedWord(active ? null : tok)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    border: `1.5px solid ${active ? '#1B1A18' : 'var(--border-ink)'}`,
                    background: active ? '#1B1A18' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#1B1A18',
                    fontSize: 13.5,
                    fontWeight: 700,
                  }}
                >
                  {tok}
                </button>
              );
            })}
          </div>
          {selectedWord && (
            <WordBreakdownCard
              word={selectedWord}
              direction={direction}
              onListenAudio={onListenAudio}
              onClose={() => setSelectedWord(null)}
              compact
            />
          )}
        </div>
      )}
    </div>
  );
};
