"use client"
// Heading text whose words fade from a muted tint to full color as the reader
// scrolls. Wrap words in *asterisks* to set them in the italic serif accent
// (e.g. "What I can *do for you*").
// Optionally put {rotate} in the text and pass `rotate={[...]}`: that slot
// cycles through the phrases (e.g. "{rotate}, made *actionable*").
import { useEffect, useState } from 'react';
import { useWordReveal } from '../hooks/useWordReveal';

const ROTATE_TOKEN = '{rotate}';
const ROTATE_INTERVAL = 2800;

const TONES = {
  light: {
    lit: 'text-dark dark:text-white',
    dim: 'text-dark/25 dark:text-white/25',
    accentLit: 'text-primary dark:text-secondary',
  },
  dark: {
    lit: 'text-white',
    dim: 'text-white/25',
    accentLit: 'text-secondary',
  },
};

// "Insights from *real projects*" -> [{ word, accent }]
function toWords(text = '') {
  return text.split('*').flatMap((part, i) =>
    part
      .split(' ')
      .filter(Boolean)
      .map((word) => ({ word, accent: i % 2 === 1 }))
  );
}

// Cycles an index through `count` items; holds on the first for reduced motion.
function useRotatingIndex(count) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (count < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), ROTATE_INTERVAL);
    return () => clearTimeout(timer);
  }, [index, count]);

  return index;
}

const RevealText = ({ text, as: Tag = 'h2', className = '', tone = 'light', start, span, rotate = [] }) => {
  const { ref, progress } = useWordReveal({ start, span });
  const rotateIndex = useRotatingIndex(rotate.length);
  const colors = TONES[tone] || TONES.light;
  const words = toWords(text);
  const litCount = Math.round(progress * words.length);

  return (
    <Tag ref={ref} className={className}>
      {words.map(({ word, accent }, i) => {
        const lit = i < litCount;
        const color = lit ? (accent ? colors.accentLit : colors.lit) : colors.dim;
        const isRotating = rotate.length > 0 && word.startsWith(ROTATE_TOKEN);
        return (
          <span
            key={i}
            className={`transition-colors duration-300 ${accent ? 'font-display-serif tracking-normal' : ''} ${color}`}
          >
            {isRotating ? (
              <>
                <span key={rotateIndex} className="inline-block animate-role-in motion-reduce:animate-none">
                  {rotate[rotateIndex]}
                </span>
                {word.slice(ROTATE_TOKEN.length)}
              </>
            ) : (
              word
            )}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </Tag>
  );
};

export default RevealText;
