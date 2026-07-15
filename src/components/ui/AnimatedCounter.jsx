import { useEffect, useRef, useState } from 'react';

export default function AnimatedCounter({ value = 0, duration = 1000, prefix = '', suffix = '', decimals = 0, className = '' }) {
  const [display, setDisplay] = useState(0);
  const start = useRef(0);
  const raf   = useRef(null);

  useEffect(() => {
    const from = start.current;
    const to   = value;
    const diff = to - from;
    if (diff === 0) return;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + diff * eased);
      if (progress < 1) {
        raf.current = requestAnimationFrame(step);
      } else {
        start.current = to;
      }
    };

    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [value, duration]);

  const formatted = display.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return (
    <span className={className}>
      {prefix}{formatted}{suffix}
    </span>
  );
}
