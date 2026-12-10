import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Search,
  Shuffle,
  Volume2,
} from 'lucide-react';
import { CATEGORIES, VOCAB_ITEMS } from '../data/curriculum';
import { CategoryId, UserProgress, VocabItem } from '../types';
import { WordIllustration } from './WordIllustration';
import { LaleMascot } from './LaleMascot';
import { QuizMode } from './QuizMode';
import { speakTurkish } from '../utils/speech';

interface WordListViewProps {
  progress: UserProgress;
  onStartLearning: () => void;
  onListenAudio: () => void;
  onMarkLearned?: (wordId: string) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WordListView: React.FC<WordListViewProps> = ({
  progress,
  onStartLearning,
  onListenAudio,
  onMarkLearned,
}) => {
  const [filterMode, setFilterMode] = useState<'learned' | 'all'>('learned');
  const [catFilter, setCatFilter] = useState<CategoryId | 'all'>('all');
  const [query, setQuery] = useState('');

  // Shuffle Study Session state
  const [shuffleDeck, setShuffleDeck] = useState<VocabItem[] | null>(null);
  const [shuffleMode, setShuffleMode] = useState<'flashcards' | 'quiz'>('flashcards');
  const [shuffleIdx, setShuffleIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reverseCard, setReverseCard] = useState(false);

  const filteredWords = VOCAB_ITEMS.filter((item) => {
    if (filterMode === 'learned' && !progress.learnedWordIds.includes(item.id)) {
      return false;
    }
    if (catFilter !== 'all' && item.categoryId !== catFilter) {
      return false;
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.turkish.toLowerCase().includes(q) ||
        item.dutch.toLowerCase().includes(q) ||
        item.phonetic.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const startShuffleStudy = () => {
    const source =
      filteredWords.length > 0
        ? filteredWords
        : VOCAB_ITEMS.filter((w) => progress.learnedWordIds.includes(w.id));
    if (source.length === 0) return;
    setShuffleDeck(shuffleArray(source));
    setShuffleIdx(0);
    setFlipped(false);
  };

  // SHUFFLE STUDY OVERLAY VIEW
  if (shuffleDeck && shuffleDeck.length > 0) {
    const current = shuffleDeck[shuffleIdx % shuffleDeck.length];
    const currentCat =
      CATEGORIES.find((c) => c.id === current.categoryId) || CATEGORIES[0];

    return (
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 14,
            flexWrap: 'wrap',
          }}
        >
          <button className="btn-soft" onClick={() => setShuffleDeck(null)}>
            <ArrowLeft size={15} /> Terug naar woordenlijst
          </button>

          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(31, 30, 28, 0.06)',
              padding: 4,
              borderRadius: 999,
              gap: 4,
            }}
          >
            <button
              className={`quick-chip ${shuffleMode === 'flashcards' ? 'primary' : ''}`}
              style={{ border: 'none', padding: '6px 13px', fontSize: 12 }}
              onClick={() => setShuffleMode('flashcards')}
            >
              Flashcards
            </button>
            <button
              className={`quick-chip ${shuffleMode === 'quiz' ? 'primary' : ''}`}
              style={{ border: 'none', padding: '6px 13px', fontSize: 12 }}
              onClick={() => setShuffleMode('quiz')}
            >
              Quiz & Typen
            </button>
          </div>

          <button
            className="btn-dark"
            style={{ padding: '7px 14px', fontSize: 12.5 }}
            onClick={() => {
              setShuffleDeck(shuffleArray(shuffleDeck));
              setShuffleIdx(0);
              setFlipped(false);
            }}
          >
            <Shuffle size={14} /> Opnieuw shufflen
          </button>
        </div>

        <div
          style={{
            background: 'var(--yellow-soft)',
            border: '1.5px solid var(--border-ink)',
            borderRadius: 20,
            padding: '12px 16px',
            marginBottom: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <strong>🔀 Shuffle Oefensessie ({shuffleDeck.length} woorden)</strong>
          <span className="mono-label">
            WOORD {(shuffleIdx % shuffleDeck.length) + 1}/{shuffleDeck.length}
          </span>
        </div>

        {shuffleMode === 'quiz' ? (
          <QuizMode
            category={currentCat}
            words={shuffleDeck}
            onCorrectAnswer={(id) => onMarkLearned?.(id)}
            onListenAudio={onListenAudio}
          />
        ) : (
          <div className="flashcard-wrap">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
              <button
                className="btn-soft"
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => {
                  setReverseCard((r) => !r);
                  setFlipped(false);
                }}
              >
                <RotateCcw size={13} />
                {reverseCard ? 'NL → Turks' : 'Turks → NL'}
              </button>
            </div>

            <div className="flashcard-scene" onClick={() => setFlipped((f) => !f)}>
              <div className={`flashcard-inner ${flipped ? 'flipped' : ''}`}>
                <div className="flashcard-face">
                  <span className="mono-label" style={{ marginBottom: 8 }}>
                    {currentCat.name} • TIK OM OM TE DRAAIEN
                  </span>
                  <WordIllustration
                    name={current.illustration}
                    emoji={current.emoji}
                    bg={currentCat.softBg}
                    size={130}
                  />
                  <div className="turkish-word-big" style={{ fontSize: 32 }}>
                    {reverseCard ? current.dutch : current.turkish}
                  </div>
                  {!reverseCard && (
                    <button
                      className="btn-soft"
                      style={{ marginTop: 14 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        speakTurkish(current.turkish);
                        onListenAudio();
                      }}
                    >
                      <Volume2 size={15} /> Luister
                    </button>
                  )}
                </div>

                <div className="flashcard-face flashcard-back">
                  <span className="mono-label" style={{ marginBottom: 6 }}>
                    {reverseCard ? 'TURKS' : 'NEDERLANDS'}
                  </span>
                  <div className="turkish-word-big" style={{ fontSize: 32 }}>
                    {reverseCard ? current.turkish : current.dutch}
                  </div>
                  <div className="phonetic-pill">🗣️ {current.phonetic}</div>
                  <p
                    style={{
                      fontSize: 14,
                      color: 'var(--ink-muted)',
                      maxWidth: 340,
                      marginTop: 6,
                      lineHeight: 1.45,
                    }}
                  >
                    <strong>{current.exampleTr}</strong>
                    <br />
                    {current.exampleNl}
                  </p>
                  <button
                    className="btn-dark"
                    style={{ marginTop: 14 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      speakTurkish(current.turkish);
                      onListenAudio();
                    }}
                  >
                    <Volume2 size={15} /> Luister uitspraak
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <button
                className="btn-soft"
                onClick={() => {
                  setFlipped(false);
                  setShuffleIdx(
                    (i) => (i - 1 + shuffleDeck.length) % shuffleDeck.length
                  );
                }}
              >
                <ArrowLeft size={16} /> Vorige
              </button>
              <button
                className="btn-coral"
                style={{ flex: 1 }}
                onClick={() => {
                  setFlipped(false);
                  setShuffleIdx((i) => (i + 1) % shuffleDeck.length);
                }}
              >
                Volgende woord <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 14,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <span className="mono-label">OVERZICHT • WOORDENSCHAT</span>
          <h1 className="serif-title" style={{ fontSize: 30, marginTop: 2 }}>
            Mijn Woordenlijst
          </h1>
          <p style={{ fontSize: 14, color: 'var(--ink-muted)', marginTop: 4 }}>
            Je hebt <strong>{progress.learnedWordIds.length}</strong> van de{' '}
            {VOCAB_ITEMS.length} woorden & zinnen geleerd.
          </p>
        </div>

        <button
          className="btn-coral"
          style={{ padding: '11px 18px', fontSize: 13.5 }}
          disabled={filteredWords.length === 0}
          onClick={startShuffleStudy}
        >
          <Shuffle size={15} />
          Oefen lijst in Shuffle ({filteredWords.length})
        </button>
      </div>

      {/* Controls row: Toggle + Search */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 12,
          marginBottom: 14,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 6,
            background: 'rgba(31, 30, 28, 0.06)',
            padding: 5,
            borderRadius: 16,
          }}
        >
          <button
            className={`mode-tab ${filterMode === 'learned' ? 'active' : ''}`}
            style={{ flexDirection: 'row', justifyContent: 'center', padding: '10px' }}
            onClick={() => setFilterMode('learned')}
          >
            Geleerd ({progress.learnedWordIds.length})
          </button>
          <button
            className={`mode-tab ${filterMode === 'all' ? 'active' : ''}`}
            style={{ flexDirection: 'row', justifyContent: 'center', padding: '10px' }}
            onClick={() => setFilterMode('all')}
          >
            Alle woorden ({VOCAB_ITEMS.length})
          </button>
        </div>

        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 15,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--ink-muted)',
            }}
          />
          <input
            type="text"
            className="search-input"
            placeholder="Zoek op Turks of Nederlands woord..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Wrapping category filter pills */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          marginBottom: 16,
        }}
      >
        <button
          className={`quick-chip ${catFilter === 'all' ? 'primary' : ''}`}
          style={{ padding: '6px 12px', fontSize: 12 }}
          onClick={() => setCatFilter('all')}
        >
          Alles
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`quick-chip ${catFilter === cat.id ? 'primary' : ''}`}
            style={{ padding: '6px 12px', fontSize: 12, whiteSpace: 'nowrap' }}
            onClick={() => setCatFilter(cat.id)}
          >
            {cat.iconEmoji} {cat.name}
          </button>
        ))}
      </div>

      {filteredWords.length === 0 ? (
        <div className="companion-card" style={{ textAlign: 'center', padding: '32px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <LaleMascot mood="curious" size={82} />
          </div>
          <h2 className="serif-title" style={{ fontSize: 22 }}>
            {filterMode === 'learned' && progress.learnedWordIds.length === 0
              ? 'Je lijst is nog leeg!'
              : 'Geen woorden gevonden'}
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginTop: 6 }}>
            {filterMode === 'learned' && progress.learnedWordIds.length === 0
              ? 'Zodra je in een les op "Geleerd!" klikt, verschijnt elk woord hier overzichtelijk met vertaling.'
              : 'Probeer een ander zoekwoord of bekijk alle woorden.'}
          </p>
          {filterMode === 'learned' && progress.learnedWordIds.length === 0 && (
            <button
              className="btn-coral"
              style={{ marginTop: 16 }}
              onClick={onStartLearning}
            >
              Leer je eerste woord
            </button>
          )}
        </div>
      ) : (
        <div className="word-grid">
          {filteredWords.slice(0, 150).map((word) => {
            const cat = CATEGORIES.find((c) => c.id === word.categoryId);
            const isLearned = progress.learnedWordIds.includes(word.id);

            return (
              <div key={word.id} className="word-row">
                <WordIllustration
                  name={word.illustration}
                  emoji={word.emoji}
                  bg={cat?.softBg}
                  size={52}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 15.5 }}>{word.turkish}</strong>
                    {isLearned && <CheckCircle2 size={15} color="#2E8B57" />}
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--ink)' }}>{word.dutch}</div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      marginTop: 4,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="mono-label">{word.phonetic}</span>
                    {cat && (
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: cat.softBg,
                          color: cat.accentText,
                        }}
                      >
                        {cat.name}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => {
                    speakTurkish(word.turkish);
                    onListenAudio();
                  }}
                  aria-label={`Luister naar ${word.turkish}`}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'var(--bg-cream)',
                    border: '1.5px solid var(--border-ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Volume2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
      {filteredWords.length > 150 && (
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-muted)', marginTop: 14 }}>
          Toont de eerste 150 van {filteredWords.length} woorden — gebruik de zoekbalk of categoriefilters om gericht te zoeken, of oefen alles in Shuffle!
        </p>
      )}
    </div>
  );
};
