'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';

const emptySubscribe = () => () => {};

/**
 * Preserved Web Speech API Audio Narration Bar from legacy novel/Layaretak.html
 * allowing readers to listen to articles / novels in Indonesian or system voices.
 */
export function AudioNarrationBar({ targetSelector = '#articleBody' }: { targetSelector?: string }) {
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
    () => false,
  );
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState('');
  const chunksRef = useRef<string[]>([]);
  const idxRef = useRef(0);
  const activeRef = useRef(false);

  useEffect(() => {
    if (!supported) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      const idVoices = list.filter((v) => v.lang.toLowerCase().includes('id'));
      setVoices(idVoices.length ? idVoices : list.slice(0, 12));
    };

    const timer = setTimeout(loadVoices, 0);
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      clearTimeout(timer);
      activeRef.current = false;
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  function collectChunks(): string[] {
    const container = document.querySelector(targetSelector);
    if (!container) return [];
    const nodes = container.querySelectorAll('h2, h3, p');
    return Array.from(nodes)
      .map((n) => (n.textContent || '').trim())
      .filter((t) => t.length > 0 && t !== '---');
  }

  function speakChunk() {
    if (!activeRef.current || idxRef.current >= chunksRef.current.length) {
      activeRef.current = false;
      setPlaying(false);
      setPaused(false);
      idxRef.current = 0;
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunksRef.current[idxRef.current]);
    utterance.lang = 'id-ID';
    utterance.rate = 0.95;
    if (selectedVoiceName) {
      const match = voices.find((v) => v.name === selectedVoiceName);
      if (match) utterance.voice = match;
    }

    utterance.onend = () => {
      if (activeRef.current) {
        idxRef.current += 1;
        speakChunk();
      }
    };
    utterance.onerror = (ev) => {
      if (activeRef.current && ev.error !== 'canceled' && ev.error !== 'interrupted') {
        idxRef.current += 1;
        speakChunk();
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  function handlePlay() {
    if (paused) {
      window.speechSynthesis.resume();
      activeRef.current = true;
      setPaused(false);
      setPlaying(true);
      return;
    }
    const chunks = collectChunks();
    if (!chunks.length) return;
    chunksRef.current = chunks;
    idxRef.current = 0;
    activeRef.current = true;
    setPlaying(true);
    setPaused(false);
    window.speechSynthesis.cancel();
    setTimeout(speakChunk, 80);
  }

  function handlePause() {
    window.speechSynthesis.pause();
    activeRef.current = false;
    setPaused(true);
    setPlaying(false);
  }

  function handleStop() {
    activeRef.current = false;
    idxRef.current = 0;
    setPlaying(false);
    setPaused(false);
    window.speechSynthesis.cancel();
  }

  return (
    <div
      className="forest-panel"
      style={{
        padding: '14px 20px',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 24,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Volume2 size={18} color="var(--accent)" />
        <strong style={{ fontSize: '0.9rem' }}>Audio Reader (Web Speech API)</strong>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        {!playing ? (
          <button
            type="button"
            onClick={handlePlay}
            disabled={!supported}
            className="btn btn-gold btn-sm"
            style={{ opacity: supported ? 1 : 0.65 }}
          >
            <Play size={14} /> {paused ? 'Lanjutkan' : 'Dengarkan'}
          </button>
        ) : (
          <button type="button" onClick={handlePause} className="btn btn-secondary btn-sm">
            <Pause size={14} /> Jeda
          </button>
        )}
        {(playing || paused) && (
          <button type="button" onClick={handleStop} className="btn btn-secondary btn-sm">
            <Square size={14} /> Stop
          </button>
        )}

        <label htmlFor="voiceSelect" className="sr-only">
          Pilih suara
        </label>
        <select
          id="voiceSelect"
          value={selectedVoiceName}
          onChange={(e) => setSelectedVoiceName(e.target.value)}
          className="form-control"
          style={{ width: 'auto', minHeight: 36, padding: '4px 10px', fontSize: '0.8rem', background: 'var(--forest-2)', color: 'var(--forest-text)' }}
        >
          <option value="">Suara Default (id-ID)</option>
          {voices.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
